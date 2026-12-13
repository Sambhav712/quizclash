import { useCallback, useEffect, useRef, useState } from 'react';
import { SOCKET_EVENTS } from '../constants/socket.constants.js';
import { t } from '../i18n/index.js';

const DEFAULT_ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

function attachLocalTracks(pc, stream) {
  if (!pc || !stream) return;
  const existingTrackIds = new Set(
    pc
      .getSenders()
      .map((sender) => sender.track?.id)
      .filter(Boolean)
  );
  for (const track of stream.getTracks()) {
    if (!existingTrackIds.has(track.id)) {
      pc.addTrack(track, stream);
    }
  }
}

export function useVideoCall({ socket, roomId, myUserId, players = [], iceServers = null }) {
  const iceConfigRef = useRef({
    iceServers: Array.isArray(iceServers) && iceServers.length > 0 ? iceServers : DEFAULT_ICE_SERVERS,
  });
  useEffect(() => {
    if (Array.isArray(iceServers) && iceServers.length > 0) {
      iceConfigRef.current = { iceServers };
    }
  }, [iceServers]);
  const [inCall, setInCall] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [error, setError] = useState('');
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState({});
  const [peerStates, setPeerStates] = useState({});

  const localStreamRef = useRef(null);
  const peersRef = useRef(new Map());
  const pendingIceRef = useRef(new Map());
  const makingOfferRef = useRef(new Map());
  const socketRef = useRef(socket);
  const roomIdRef = useRef(roomId);
  const myUserIdRef = useRef(myUserId);
  const inCallRef = useRef(inCall);
  const camOnRef = useRef(camOn);
  const micOnRef = useRef(micOn);

  useEffect(() => {
    socketRef.current = socket;
  }, [socket]);
  useEffect(() => {
    roomIdRef.current = roomId;
  }, [roomId]);
  useEffect(() => {
    myUserIdRef.current = myUserId;
  }, [myUserId]);
  useEffect(() => {
    inCallRef.current = inCall;
  }, [inCall]);
  useEffect(() => {
    camOnRef.current = camOn;
  }, [camOn]);
  useEffect(() => {
    micOnRef.current = micOn;
  }, [micOn]);

  const flushPendingIce = useCallback(async (targetId, pc) => {
    const queue = pendingIceRef.current.get(targetId);
    if (!queue || queue.length === 0) return;
    pendingIceRef.current.set(targetId, []);
    for (const candidate of queue) {
      await pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
    }
  }, []);

  const createPeerConnection = useCallback(
    (rawTargetUserId) => {
      const targetUserId = String(rawTargetUserId);
      const existing = peersRef.current.get(targetUserId);
      if (existing) {
        attachLocalTracks(existing, localStreamRef.current);
        return existing;
      }

      const pc = new RTCPeerConnection(iceConfigRef.current);
      attachLocalTracks(pc, localStreamRef.current);

      pc.onicecandidate = (event) => {
        if (event.candidate && socketRef.current && roomIdRef.current) {
          socketRef.current.emit(SOCKET_EVENTS.VIDEO_ICE, {
            roomId: roomIdRef.current,
            targetUserId,
            candidate: event.candidate,
          });
        }
      };

      pc.ontrack = (event) => {
        const [stream] = event.streams;
        if (stream) {
          setRemoteStreams((prev) => ({ ...prev, [targetUserId]: stream }));
        } else if (event.track) {
          setRemoteStreams((prev) => {
            const current = prev[targetUserId] || new MediaStream();
            if (!current.getTracks().some((tr) => tr.id === event.track.id)) {
              current.addTrack(event.track);
            }
            return { ...prev, [targetUserId]: new MediaStream(current.getTracks()) };
          });
        }
      };

      peersRef.current.set(targetUserId, pc);
      return pc;
    },
    []
  );

  const sendOffer = useCallback(
    async (rawTargetUserId) => {
      const targetUserId = String(rawTargetUserId);
      const activeSocket = socketRef.current;
      const activeRoomId = roomIdRef.current;
      if (!activeSocket || !activeRoomId) return;

      const pc = createPeerConnection(targetUserId);
      try {
        makingOfferRef.current.set(targetUserId, true);
        const offer = await pc.createOffer();
        if (pc.signalingState !== 'stable') return;
        await pc.setLocalDescription(offer);
        activeSocket.emit(SOCKET_EVENTS.VIDEO_OFFER, {
          roomId: activeRoomId,
          targetUserId,
          sdp: pc.localDescription,
        });
      } finally {
        makingOfferRef.current.set(targetUserId, false);
      }
    },
    [createPeerConnection]
  );

  const stopCall = useCallback(() => {
    for (const pc of peersRef.current.values()) {
      pc.close();
    }
    peersRef.current.clear();
    pendingIceRef.current.clear();
    makingOfferRef.current.clear();

    if (localStreamRef.current) {
      for (const track of localStreamRef.current.getTracks()) {
        track.stop();
      }
      localStreamRef.current = null;
    }

    setLocalStream(null);
    setRemoteStreams({});
    setInCall(false);
    if (socketRef.current && roomIdRef.current) {
      socketRef.current.emit(SOCKET_EVENTS.VIDEO_STATE, {
        roomId: roomIdRef.current,
        camOn: false,
        micOn: false,
      });
    }
  }, []);

  const startCall = useCallback(
    async ({ initialCam = true, initialMic = true } = {}) => {
      setError('');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        for (const track of stream.getVideoTracks()) {
          track.enabled = initialCam;
        }
        for (const track of stream.getAudioTracks()) {
          track.enabled = initialMic;
        }
        localStreamRef.current = stream;
        setLocalStream(stream);
        setCamOn(initialCam);
        setMicOn(initialMic);
        setInCall(true);

        socketRef.current?.emit(SOCKET_EVENTS.VIDEO_STATE, {
          roomId: roomIdRef.current,
          camOn: initialCam,
          micOn: initialMic,
        });

        const myId = String(myUserIdRef.current ?? '');
        for (const p of players) {
          const peerId = String(p.userId);
          if (peerId !== myId) {
            await sendOffer(peerId);
          }
        }
      } catch {
        setError(t('game.videoError'));
      }
    },
    [players, sendOffer]
  );

  const toggleCam = useCallback(async () => {
    const stream = localStreamRef.current;
    if (!stream) {
      await startCall({ initialCam: true, initialMic: micOn });
      return;
    }
    const next = !camOn;
    if (!next && !micOn) {
      setCamOn(false);
      stopCall();
      return;
    }
    for (const track of stream.getVideoTracks()) {
      track.enabled = next;
    }
    setCamOn(next);
    socketRef.current?.emit(SOCKET_EVENTS.VIDEO_STATE, {
      roomId: roomIdRef.current,
      camOn: next,
      micOn,
    });
  }, [camOn, micOn, startCall, stopCall]);

  const toggleMic = useCallback(async () => {
    const stream = localStreamRef.current;
    if (!stream) {
      await startCall({ initialCam: camOn, initialMic: true });
      return;
    }
    const next = !micOn;
    if (!next && !camOn) {
      setMicOn(false);
      stopCall();
      return;
    }
    for (const track of stream.getAudioTracks()) {
      track.enabled = next;
    }
    setMicOn(next);
    socketRef.current?.emit(SOCKET_EVENTS.VIDEO_STATE, {
      roomId: roomIdRef.current,
      camOn,
      micOn: next,
    });
  }, [camOn, micOn, startCall, stopCall]);

  useEffect(() => {
    if (!socket || !roomId) return undefined;

    const onVideoState = ({ userId, camOn: pCam, micOn: pMic }) => {
      const peerId = String(userId);
      setPeerStates((prev) => {
        const prevState = prev[peerId];
        if (prevState?.camOn === pCam && prevState?.micOn === pMic) {
          return prev;
        }
        return { ...prev, [peerId]: { camOn: pCam, micOn: pMic } };
      });
    };

    const onOffer = async ({ fromUserId, sdp }) => {
      const peerId = String(fromUserId);
      const pc = createPeerConnection(peerId);
      const isPolite = String(myUserIdRef.current ?? '') < peerId;
      const offerCollision =
        Boolean(makingOfferRef.current.get(peerId)) || pc.signalingState !== 'stable';

      if (offerCollision && !isPolite) {
        return;
      }

      if (offerCollision) {
        await Promise.all([
          pc.setLocalDescription({ type: 'rollback' }),
          pc.setRemoteDescription(new RTCSessionDescription(sdp)),
        ]);
      } else {
        await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      }

      await flushPendingIce(peerId, pc);
      attachLocalTracks(pc, localStreamRef.current);

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit(SOCKET_EVENTS.VIDEO_ANSWER, {
        roomId,
        targetUserId: peerId,
        sdp: pc.localDescription,
      });

      if (inCallRef.current) {
        socket.emit(SOCKET_EVENTS.VIDEO_STATE, {
          roomId,
          camOn: camOnRef.current,
          micOn: micOnRef.current,
        });
      }
    };

    const onAnswer = async ({ fromUserId, sdp }) => {
      const peerId = String(fromUserId);
      const pc = peersRef.current.get(peerId);
      if (pc && pc.signalingState === 'have-local-offer') {
        await pc.setRemoteDescription(new RTCSessionDescription(sdp));
        await flushPendingIce(peerId, pc);
      }
    };

    const onIce = async ({ fromUserId, candidate }) => {
      const peerId = String(fromUserId);
      if (!candidate) return;
      const pc = peersRef.current.get(peerId);
      if (pc && pc.remoteDescription) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
      } else {
        const queue = pendingIceRef.current.get(peerId) || [];
        queue.push(candidate);
        pendingIceRef.current.set(peerId, queue);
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
  }, [socket, roomId, createPeerConnection, flushPendingIce]);

  useEffect(() => {
    return () => {
      stopCall();
    };
  }, [stopCall]);

  return {
    inCall,
    camOn,
    micOn,
    error,
    localStream,
    remoteStreams,
    peerStates,
    startCall,
    stopCall,
    toggleCam,
    toggleMic,
  };
}

