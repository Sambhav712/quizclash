import { useCallback, useEffect, useRef, useState } from 'react';
import { SOCKET_EVENTS } from '../constants/socket.constants.js';
import { t } from '../i18n/index.js';
import {
  decryptChatMessage,
  deriveWrappingKey,
  encryptChatMessage,
  exportPublicKeyJwk,
  generateEcdhKeyPair,
  generateRoomKey,
  importPublicKeyJwk,
  unwrapRoomKey,
  wrapRoomKey,
} from '../utils/e2ee.js';

export function useE2eeChat({ socket, roomId, isHost, enabled, playerCount = 0 }) {
  const keyPairRef = useRef(null);
  const myPubJwkRef = useRef(null);
  const roomKeyRef = useRef(null);
  const keyVersionRef = useRef(1);
  const peerPubKeysRef = useRef(new Map());
  const [e2eeReady, setE2eeReady] = useState(false);

  const shareKeyWithPeer = useCallback(
    async (targetUserId, peerPubJwk) => {
      if (!socket || !roomKeyRef.current || !keyPairRef.current || !myPubJwkRef.current) return;
      const peerPubKey = await importPublicKeyJwk(peerPubJwk);
      const wrappingKey = await deriveWrappingKey(keyPairRef.current.privateKey, peerPubKey);
      const { wrappedKey, iv } = await wrapRoomKey(roomKeyRef.current, wrappingKey);

      socket.emit(SOCKET_EVENTS.E2EE_WRAPPED_KEY, {
        roomId,
        targetUserId,
        wrappedKey,
        iv,
        keyVersion: keyVersionRef.current,
        senderPublicKeyJwk: myPubJwkRef.current,
      });
    },
    [socket, roomId]
  );

  const announcePubkey = useCallback(() => {
    if (socket && myPubJwkRef.current) {
      socket.emit(SOCKET_EVENTS.E2EE_PUBKEY, { roomId, publicKeyJwk: myPubJwkRef.current });
    }
  }, [socket, roomId]);

  useEffect(() => {
    if (!enabled || !socket || !roomId || !globalThis.crypto?.subtle) return undefined;

    let active = true;

    async function init() {
      if (!keyPairRef.current) {
        const pair = await generateEcdhKeyPair();
        const pubJwk = await exportPublicKeyJwk(pair.publicKey);
        if (!active) return;
        keyPairRef.current = pair;
        myPubJwkRef.current = pubJwk;
      }

      if (isHost && !roomKeyRef.current) {
        roomKeyRef.current = await generateRoomKey();
        keyVersionRef.current = 1;
        setE2eeReady(true);

        // Flush any peers whose pubkeys arrived before host key was ready
        for (const [uid, peerJwk] of peerPubKeysRef.current.entries()) {
          await shareKeyWithPeer(uid, peerJwk);
        }
      }

      announcePubkey();
    }

    init().catch(() => {
      setE2eeReady(false);
    });

    const onPeerPubkey = async ({ userId, publicKeyJwk }) => {
      peerPubKeysRef.current.set(userId, publicKeyJwk);
      if (isHost && roomKeyRef.current) {
        await shareKeyWithPeer(userId, publicKeyJwk);
      } else if (!isHost && !roomKeyRef.current) {
        // Re-announce our pubkey so newly-arrived host sees us
        announcePubkey();
      }
    };

    const onWrappedKey = async ({ wrappedKey, iv, keyVersion, senderPublicKeyJwk }) => {
      try {
        if (!keyPairRef.current) return;
        const senderPub = await importPublicKeyJwk(senderPublicKeyJwk);
        const wrappingKey = await deriveWrappingKey(keyPairRef.current.privateKey, senderPub);
        roomKeyRef.current = await unwrapRoomKey(wrappedKey, iv, wrappingKey);
        keyVersionRef.current = keyVersion;
        setE2eeReady(true);
      } catch {
        // Ignore invalid/outdated wrapped keys
      }
    };

    socket.on(SOCKET_EVENTS.E2EE_PUBKEY, onPeerPubkey);
    socket.on(SOCKET_EVENTS.E2EE_WRAPPED_KEY, onWrappedKey);

    return () => {
      active = false;
      socket.off(SOCKET_EVENTS.E2EE_PUBKEY, onPeerPubkey);
      socket.off(SOCKET_EVENTS.E2EE_WRAPPED_KEY, onWrappedKey);
    };
  }, [enabled, socket, roomId, isHost, shareKeyWithPeer, announcePubkey]);

  // Re-announce pubkey when room player count changes so late/early joiners sync
  useEffect(() => {
    if (enabled && playerCount > 1) {
      announcePubkey();
    }
  }, [enabled, playerCount, announcePubkey]);

  const encryptPayload = useCallback(async (plaintext) => {
    if (!roomKeyRef.current) return { body: plaintext };
    return encryptChatMessage(roomKeyRef.current, plaintext, keyVersionRef.current);
  }, []);

  const decryptMessage = useCallback(
    async (msg) => {
      if (!msg?.ciphertext || !msg?.iv) return msg;
      if (!roomKeyRef.current) {
        announcePubkey();
        return { ...msg, body: t('game.encryptedSyncing') };
      }
      try {
        const body = await decryptChatMessage(roomKeyRef.current, msg.ciphertext, msg.iv);
        return { ...msg, body };
      } catch {
        announcePubkey();
        return { ...msg, body: t('game.encryptedSyncing') };
      }
    },
    [announcePubkey]
  );

  return { e2eeReady, encryptPayload, decryptMessage };
}
