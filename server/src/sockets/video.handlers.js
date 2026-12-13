import { SOCKET_EVENTS } from '../constants/socket.constants.js';

export function registerVideoHandlers(io, socket, { roomPlayerRepo }) {
  socket.on(SOCKET_EVENTS.VIDEO_STATE, async (payload) => {
    if (!payload?.roomId) return;
    const member = await roomPlayerRepo.findMember(payload.roomId, socket.user.id);
    if (!member) return;

    socket.to(payload.roomId).emit(SOCKET_EVENTS.VIDEO_STATE, {
      userId: socket.user.id,
      username: socket.user.username,
      camOn: Boolean(payload.camOn),
      micOn: Boolean(payload.micOn),
    });
  });

  socket.on(SOCKET_EVENTS.VIDEO_OFFER, async (payload) => {
    if (!payload?.roomId || !payload?.targetUserId || !payload?.sdp) return;
    const targetId = String(payload.targetUserId);
    const socketsInRoom = await io.in(payload.roomId).fetchSockets();
    for (const s of socketsInRoom) {
      if (String(s.user?.id) === targetId) {
        s.emit(SOCKET_EVENTS.VIDEO_OFFER, {
          fromUserId: String(socket.user.id),
          sdp: payload.sdp,
        });
      }
    }
  });

  socket.on(SOCKET_EVENTS.VIDEO_ANSWER, async (payload) => {
    if (!payload?.roomId || !payload?.targetUserId || !payload?.sdp) return;
    const targetId = String(payload.targetUserId);
    const socketsInRoom = await io.in(payload.roomId).fetchSockets();
    for (const s of socketsInRoom) {
      if (String(s.user?.id) === targetId) {
        s.emit(SOCKET_EVENTS.VIDEO_ANSWER, {
          fromUserId: String(socket.user.id),
          sdp: payload.sdp,
        });
      }
    }
  });

  socket.on(SOCKET_EVENTS.VIDEO_ICE, async (payload) => {
    if (!payload?.roomId || !payload?.targetUserId || !payload?.candidate) return;
    const targetId = String(payload.targetUserId);
    const socketsInRoom = await io.in(payload.roomId).fetchSockets();
    for (const s of socketsInRoom) {
      if (String(s.user?.id) === targetId) {
        s.emit(SOCKET_EVENTS.VIDEO_ICE, {
          fromUserId: String(socket.user.id),
          candidate: payload.candidate,
        });
      }
    }
  });
}

