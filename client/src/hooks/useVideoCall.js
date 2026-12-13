import { useCallback, useEffect, useRef, useState } from 'react';
import { SOCKET_EVENTS } from '../constants/socket.constants.js';
import { t } from '../i18n/index.js';

const ICE_CONFIG = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

export function useVideoCall({ socket, roomId, myUserId, players = [] }) {
  const [inCall, setInCall] = useState(false);
  const [camOn, setCamOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [error, setError] = useState('');
  const [remoteStreams, setRemoteStreams] = useState({});
  const [peerStates, setPeerStates] = useState({});

  const localStreamRef = useRef(null);
  const peersRef = useRef(new Map());

  const createPeerConnection = useCallback(
    (targetUserId) => {
      if (peersRef.current.has(targetUserId)) {
        return peersRef.current.get(targetUserId);
      }

      const pc = new RTCPeerConnection(ICE_CONFIG);

      if (localStreamRef.current) {
        for (const track of localStreamRef.current.getTracks()) {
          pc.addTrack(track, localStreamRef.current);
        }
      }

      pc.onicecandidate = (event) => {
        if (event.candidate && socket) {
          socket.emit(SOCKET_EVENTS.VIDEO_ICE, {
            roomId,
            targetUserId,
            candidate: event.candidate,
          });
        }
      };

      pc.ontrack = (event) => {
        const [stream] = event.streams;
        if (stream) {
          setRemoteStreams((prev) => ({ ...prev, [targetUserId]: stream }));
        }
      };

      peersRef.current.set(targetUserId, pc);
      return pc;
    },
    [socket, roomId]
  );

  const stopCall = useCallback(() => {
    for (const pc of peersRef.current.values()) {
      pc.close();
    }
    peersRef.current.clear();

    if (localStreamRef.current) {
      for (const track of localStreamRef.current.getTracks()) {
        track.stop();
      }
      localStreamRef.current = null;
    }

    setRemoteStreams({});
    setInCall(false);
    socket?.emit(SOCKET_EVENTS.VIDEO_STATE, { roomId, camOn: false, micOn: false });
  }, [socket, roomId]);

  const startCall = useCallback(async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localStreamRef.current = stream;
      setCamOn(true);
      setMicOn(true);
      setInCall(true);

      socket?.emit(SOCKET_EVENTS.VIDEO_STATE, { roomId, camOn: true, micOn: true });

      for (const p of players) {
        if (String(p.userId) !== String(myUserId)) {
          const pc = createPeerConnection(p.userId);
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket?.emit(SOCKET_EVENTS.VIDEO_OFFER, {
            roomId,
            targetUserId: p.userId,
            sdp: pc.localDescription,
          });
        }
      }
    } catch {
      setError(t('game.videoError'));
    }
  }, [socket, roomId, players, myUserId, createPeerConnection]);

  const toggleCam = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const next = !camOn;
    for (const track of stream.getVideoTracks()) {
      track.enabled = next;
    }
    setCamOn(next);
    socket?.emit(SOCKET_EVENTS.VIDEO_STATE, { roomId, camOn: next, micOn });
  }, [camOn, micOn, socket, roomId]);

  const toggleMic = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const next = !micOn;
    for (const track of stream.getAudioTracks()) {
      track.enabled = next;
    }
    setMicOn(next);
    socket?.emit(SOCKET_EVENTS.VIDEO_STATE, { roomId, camOn, micOn: next });
  }, [camOn, micOn, socket, roomId]);

  useEffect(() => {
    if (!socket || !roomId) return undefined;

    const onVideoState = ({ userId, camOn: pCam, micOn: pMic }) => {
      setPeerStates((prev) => ({ ...prev, [userId]: { camOn: pCam, micOn: pMic } }));
    };

    const onOffer = async ({ fromUserId, sdp }) => {
      const pc = createPeerConnection(fromUserId);
      await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit(SOCKET_EVENTS.VIDEO_ANSWER, {
        roomId,
        targetUserId: fromUserId,
        sdp: pc.localDescription,
      });
    };

    const onAnswer = async ({ fromUserId, sdp }) => {
      const pc = peersRef.current.get(fromUserId);
      if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      }
    };

    const onIce = async ({ fromUserId, candidate }) => {
      const pc = peersRef.current.get(fromUserId);
      if (pc && candidate) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
      }
    };

    socket.on(SOCKET_EVENTS.VIDEO_STATE, onVideoState);
    socket.on(SOCKET_EVENTS.VIDEO_OFFER, onOffer);
    socket.on(SOCKET_EVENTS.VIDEO_ANSWER, onAnswer);
    socket.on(SOCKET_EVENTS.VIDEO_ICE, onIce);

    return () => {
      socket.off(SOCKET_EVENTS.VIDEO_STATE, onVideoState);
      socket.off(SOCKET_EVENTS.VIDEO_OFFER, onOffer);
      socket.off(SOCKET_EVENTS.VIDEO_ANSWER, onAnswer);
      socket.off(SOCKET_EVENTS.VIDEO_ICE, onIce);
    };
  }, [socket, roomId, createPeerConnection]);

  useEffect(() => stopCall, [stopCall]);

  return {
    inCall,
    camOn,
    micOn,
    error,
    localStream: localStreamRef.current,
    remoteStreams,
    peerStates,
    startCall,
    stopCall,
    toggleCam,
    toggleMic,
  };
}

