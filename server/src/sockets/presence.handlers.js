import { visibilityPayloadSchema } from '../validators/game.schema.js';
import { SOCKET_EVENTS } from '../constants/socket.constants.js';
import {
  PLAYER_STATUSES,
  ROOM_MODES,
  ROOM_STATUSES,
  TAB_SWITCH_POLICIES,
} from '../constants/game.constants.js';

export function registerPresenceHandlers(
  io,
  socket,
  { presenceService, roomRepo, roomService, gameEngine, settingsService }
) {
  socket.on(SOCKET_EVENTS.PRESENCE_VISIBILITY, async (payload) => {
    const parsed = visibilityPayloadSchema.safeParse(payload);
    if (!parsed.success || !parsed.data.hidden) return;

    const { roomId } = parsed.data;
    const room = await roomRepo.findById(roomId);
    if (!room || room.status !== ROOM_STATUSES.LIVE || room.mode === ROOM_MODES.SOLO) return;

    const outcome = await presenceService.handleVisibilityHidden(
      roomId,
      socket.user.id,
      room.settings?.tabSwitchPolicy || TAB_SWITCH_POLICIES.WARNING_THEN_OUT
    );

    if (outcome.action === 'warning') {
      socket.emit(SOCKET_EVENTS.PLAYER_WARNING, {
        warnings: outcome.warnings,
        maxWarnings: outcome.maxWarnings,
      });
    } else if (outcome.action === PLAYER_STATUSES.OUT) {
      socket.emit(SOCKET_EVENTS.PLAYER_OUT, {
        reason: outcome.reason,
      });
      await gameEngine.broadcastScoreboard(roomId);
    }
  });

  socket.on('disconnect', async () => {
    const roomId = socket.data.activeRoomId;
    if (!roomId) return;

    const settings = settingsService ? await settingsService.getSettings() : null;
    const graceMs = settings?.game?.hostDisconnectGraceMs ?? 30000;

    const timer = setTimeout(async () => {
      try {
        const socketsInRoom = await io.in(roomId).fetchSockets();
        const stillConnected = socketsInRoom.some((s) => s.user?.id === socket.user.id);
        if (stillConnected) return;

        const updatedRoom = await roomService.transferHostIfNeeded(roomId, socket.user.id);
        if (updatedRoom) {
          io.to(roomId).emit(SOCKET_EVENTS.ROOM_HOST_CHANGED, {
            hostId: String(updatedRoom.hostId),
          });
        }
      } catch {
        // Ignore cleanup errors on disconnect
      }
    }, graceMs);

    if (timer.unref) timer.unref();
  });
}
