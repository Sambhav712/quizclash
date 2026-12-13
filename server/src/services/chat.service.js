import { ChatMessage } from '../models/chatMessage.model.js';
import { CHAT_KINDS } from '../constants/game.constants.js';

const BLOCKED_WORDS_REGEX = /\b(fuck|shit|bitch|asshole|bastard)\b/gi;

export class ChatService {
  constructor(settingsService) {
    this.settingsService = settingsService;
  }

  filterProfanity(text, maxLength) {
    return String(text)
      .slice(0, maxLength)
      .trim()
      .replace(BLOCKED_WORDS_REGEX, '***');
  }

  async saveMessage({ roomId, userId, body = '', ciphertext = '', iv = '', keyVersion = 0, kind = CHAT_KINDS.CHAT }) {
    if (ciphertext && iv) {
      // E2EE message: server stores ciphertext verbatim (cannot inspect plaintext)
      return ChatMessage.create({
        roomId,
        userId,
        body: '',
        ciphertext,
        iv,
        keyVersion,
        kind,
      });
    }

    const settings = this.settingsService ? await this.settingsService.getSettings() : null;
    const maxLength = settings?.game?.chatMaxLength ?? 300;
    const cleanBody = this.filterProfanity(body, maxLength);
    return ChatMessage.create({
      roomId,
      userId,
      body: cleanBody,
      kind,
    });
  }

  async getRecentMessages(roomId, limit = 50) {
    const docs = await ChatMessage.find({ roomId })
      .populate('userId', 'username color')
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return docs.reverse().map((m) => ({
      id: String(m._id),
      userId: String(m.userId?._id || m.userId),
      username: m.userId?.username || '',
      color: m.userId?.color || '',
      body: m.body || '',
      ciphertext: m.ciphertext || '',
      iv: m.iv || '',
      keyVersion: m.keyVersion || 0,
      kind: m.kind,
      createdAt: m.createdAt,
    }));
  }
}
