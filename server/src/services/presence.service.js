import { PLAYER_STATUSES, TAB_SWITCH_POLICIES } from '../constants/game.constants.js';

export class PresenceService {
  constructor(roomPlayerRepo, settingsService) {
    this.roomPlayerRepo = roomPlayerRepo;
    this.settingsService = settingsService;
  }

  async handleVisibilityHidden(roomId, userId, policy = TAB_SWITCH_POLICIES.WARNING_THEN_OUT) {
    if (policy === TAB_SWITCH_POLICIES.OFF) return { action: 'none' };

    const settings = await this.settingsService.getSettings();
    const maxWarnings = settings?.game?.tabSwitchMaxWarnings ?? 1;

    const player = await this.roomPlayerRepo.incrementWarning(roomId, userId, maxWarnings);
    if (!player) return { action: 'none' };

    if (player.status === PLAYER_STATUSES.OUT) {
      return {
        action: PLAYER_STATUSES.OUT,
        warnings: player.warnings,
        reason: 'tab_switch',
      };
    }

    return {
      action: 'warning',
      warnings: player.warnings,
      maxWarnings,
    };
  }
}
