import { answerPayloadSchema, roomSocketSchema } from '../validators/game.schema.js';
import { SOCKET_EVENTS } from '../constants/socket.constants.js';

export function registerGameHandlers(io, socket, { gameEngine, roomPlayerRepo, chatService }) {
  socket.on(SOCKET_EVENTS.ROOM_JOIN, async (payload, ack) => {
    try {
      const parsed = roomSocketSchema.safeParse(payload);
      if (!parsed.success) {
        return ack?.({ error: 'Invalid roomId' });
      }
      const { roomId } = parsed.data;
      const member = await roomPlayerRepo.findMember(roomId, socket.user.id);
      if (!member) {
        return ack?.({ error: 'Not a member of this room' });
      }

      socket.join(roomId);
      socket.data.activeRoomId = roomId;

      const snapshot = await gameEngine.getSnapshot(roomId, socket.user.id);
      const messages = await chatService.getRecentMessages(roomId);

      socket.emit(SOCKET_EVENTS.ROOM_SNAPSHOT, { ...snapshot, messages });
      io.to(roomId).emit(SOCKET_EVENTS.GAME_SCOREBOARD, { scoreboard: snapshot.scoreboard });
      return ack?.({ ok: true });
    } catch (err) {
      return ack?.({ error: err.message });
    }
  });

  socket.on(SOCKET_EVENTS.ROOM_LEAVE, async (payload) => {
    const parsed = roomSocketSchema.safeParse(payload);
    if (!parsed.success) return;
    socket.leave(parsed.data.roomId);
    if (socket.data.activeRoomId === parsed.data.roomId) {
      socket.data.activeRoomId = null;
    }
  });

  socket.on(SOCKET_EVENTS.GAME_ANSWER, async (payload, ack) => {
    try {
      const parsed = answerPayloadSchema.safeParse(payload);
      if (!parsed.success) {
        return ack?.({ error: 'Invalid answer payload' });
      }

      const { roomId, questionId, option } = parsed.data;
      const result = await gameEngine.submitAnswer({
        roomId,
        userId: socket.user.id,
        questionId,
        option,
      });

      if (result.status === 'wrong' || result.status === 'cooldown') {
        socket.emit(SOCKET_EVENTS.GAME_WRONG, {
          cooldownUntil: result.cooldownUntil,
          scoreDelta: result.scoreDelta ?? 0,
        });
      }

      return ack?.({ ok: true, result });
    } catch (err) {
      return ack?.({ error: err.message });
    }
  });
}
