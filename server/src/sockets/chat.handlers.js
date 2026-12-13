import {
  chatHelpSchema,
  chatSendSchema,
  e2eePubkeySchema,
  e2eeWrappedKeySchema,
} from '../validators/chat.schema.js';
import { SOCKET_EVENTS } from '../constants/socket.constants.js';
import { CHAT_KINDS } from '../constants/game.constants.js';

export function registerChatHandlers(io, socket, { chatService, roomPlayerRepo, userRepo }) {
  const rateBuckets = new Map();

  function allowMessage() {
    const now = Date.now();
    const key = socket.user.id;
    const timestamps = (rateBuckets.get(key) || []).filter((t) => now - t < 10_000);
    if (timestamps.length >= 5) return false;
    timestamps.push(now);
    rateBuckets.set(key, timestamps);
    return true;
  }

  socket.on(SOCKET_EVENTS.CHAT_SEND, async (payload, ack) => {
    try {
      if (!allowMessage()) {
        return ack?.({ error: 'Rate limit exceeded' });
      }
      const parsed = chatSendSchema.safeParse(payload);
      if (!parsed.success) {
        return ack?.({ error: 'Invalid chat message' });
      }

      const { roomId, body, ciphertext, iv, keyVersion, kind } = parsed.data;
      const member = await roomPlayerRepo.findMember(roomId, socket.user.id);
      if (!member) return ack?.({ error: 'Not a room member' });

      const user = await userRepo.findById(socket.user.id);
      const saved = await chatService.saveMessage({
        roomId,
        userId: socket.user.id,
        body: body || '',
        ciphertext: ciphertext || '',
        iv: iv || '',
        keyVersion: keyVersion || 0,
        kind,
      });

      io.to(roomId).emit(SOCKET_EVENTS.CHAT_MESSAGE, {
        id: String(saved._id),
        userId: socket.user.id,
        username: user?.username || socket.user.username,
        color: user?.color || '',
        body: saved.body || '',
        ciphertext: saved.ciphertext || '',
        iv: saved.iv || '',
        keyVersion: saved.keyVersion || 0,
        kind: saved.kind,
        createdAt: saved.createdAt,
      });

      return ack?.({ ok: true });
    } catch (err) {
      return ack?.({ error: err.message });
    }
  });

  socket.on(SOCKET_EVENTS.E2EE_PUBKEY, async (payload) => {
    const parsed = e2eePubkeySchema.safeParse(payload);
    if (!parsed.success) return;

    const { roomId, publicKeyJwk } = parsed.data;
    const member = await roomPlayerRepo.findMember(roomId, socket.user.id);
    if (!member) return;

    socket.to(roomId).emit(SOCKET_EVENTS.E2EE_PUBKEY, {
      userId: socket.user.id,
      publicKeyJwk,
    });
  });

  socket.on(SOCKET_EVENTS.E2EE_WRAPPED_KEY, async (payload) => {
    const parsed = e2eeWrappedKeySchema.safeParse(payload);
    if (!parsed.success) return;

    const { roomId, targetUserId, wrappedKey, iv, keyVersion, senderPublicKeyJwk } = parsed.data;
    const member = await roomPlayerRepo.findMember(roomId, socket.user.id);
    if (!member) return;

    // Relay wrapped (encrypted) room key only to the intended room member
    const socketsInRoom = await io.in(roomId).fetchSockets();
    for (const s of socketsInRoom) {
      if (s.user?.id === targetUserId) {
        s.emit(SOCKET_EVENTS.E2EE_WRAPPED_KEY, {
          fromUserId: socket.user.id,
          wrappedKey,
          iv,
          keyVersion,
          senderPublicKeyJwk,
        });
      }
    }
  });

  socket.on(SOCKET_EVENTS.CHAT_HELP, async (payload, ack) => {
    try {
      if (!allowMessage()) {
        return ack?.({ error: 'Rate limit exceeded' });
      }
      const parsed = chatHelpSchema.safeParse(payload);
      if (!parsed.success) return ack?.({ error: 'Invalid help payload' });

      const { roomId, questionId } = parsed.data;
      const member = await roomPlayerRepo.findMember(roomId, socket.user.id);
      if (!member) return ack?.({ error: 'Not a room member' });

      const user = await userRepo.findById(socket.user.id);
      const saved = await chatService.saveMessage({
        roomId,
        userId: socket.user.id,
        body: `${user?.username || socket.user.username}`,
        kind: CHAT_KINDS.HELP,
      });

      io.to(roomId).emit(SOCKET_EVENTS.HELP_REQUEST, {
        id: String(saved._id),
        userId: socket.user.id,
        username: user?.username || socket.user.username,
        color: user?.color || '',
        questionId,
        body: saved.body,
        kind: CHAT_KINDS.HELP,
        createdAt: saved.createdAt,
      });

      return ack?.({ ok: true });
    } catch (err) {
      return ack?.({ error: err.message });
    }
  });
}
