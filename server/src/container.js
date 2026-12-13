import { UserRepository } from './repositories/user.repo.js';
import { RoomRepository } from './repositories/room.repo.js';
import { RoomPlayerRepository } from './repositories/roomPlayer.repo.js';
import { RoundRepository } from './repositories/round.repo.js';
import { QuestionRepository } from './repositories/question.repo.js';
import { SubmissionRepository } from './repositories/submission.repo.js';
import { WrongQuestionRepository } from './repositories/wrongQuestion.repo.js';

import { SettingsService } from './services/settings.service.js';
import { AuditService } from './services/audit.service.js';
import { AdminService } from './services/admin.service.js';
import { AuthService } from './services/auth.service.js';
import { EmailService } from './services/email.service.js';
import { RoomService } from './services/room.service.js';
import { ScoringService } from './services/scoring.service.js';
import { AiClient } from './services/ai.client.js';
import { QuestionService } from './services/question.service.js';
import { RoundManager } from './services/round.manager.js';
import { PresenceService } from './services/presence.service.js';
import { ChatService } from './services/chat.service.js';
import { SummaryService } from './services/summary.service.js';
import { WrongQuestionService } from './services/wrongQuestion.service.js';
import { SocialService } from './services/social.service.js';
import { GameEngine } from './services/game.engine.js';
import { RoundScheduler } from './jobs/queues.js';

export function createContainer() {
  const userRepo = new UserRepository();
  const roomRepo = new RoomRepository();
  const roomPlayerRepo = new RoomPlayerRepository();
  const roundRepo = new RoundRepository();
  const questionRepo = new QuestionRepository();
  const submissionRepo = new SubmissionRepository();
  const wrongQuestionRepo = new WrongQuestionRepository();

  const settingsService = new SettingsService();
  const auditService = new AuditService();
  const aiClient = new AiClient(settingsService);
  const adminService = new AdminService(settingsService, auditService, aiClient);

  const emailService = new EmailService();
  const authService = new AuthService(userRepo, settingsService, emailService, aiClient);
  const roomService = new RoomService(roomRepo, roomPlayerRepo, settingsService);
  const scoringService = new ScoringService();
  const questionService = new QuestionService(questionRepo, aiClient, settingsService);
  const roundManager = new RoundManager(roundRepo, questionRepo);
  const presenceService = new PresenceService(roomPlayerRepo, settingsService);
  const chatService = new ChatService(settingsService);
  const summaryService = new SummaryService(roomRepo, roomPlayerRepo, submissionRepo, aiClient);
  const wrongQuestionService = new WrongQuestionService(wrongQuestionRepo, questionRepo, aiClient);
  const socialService = new SocialService();
  const scheduler = new RoundScheduler();

  const gameEngine = new GameEngine({
    roomRepo,
    roomPlayerRepo,
    questionRepo,
    submissionRepo,
    wrongQuestionRepo,
    userRepo,
    roundManager,
    scoringService,
    questionService,
    roomService,
    settingsService,
    scheduler,
  });

  scheduler.attachEngine(gameEngine);

  return {
    repos: {
      userRepo,
      roomRepo,
      roomPlayerRepo,
      roundRepo,
      questionRepo,
      submissionRepo,
      wrongQuestionRepo,
    },
    services: {
      settingsService,
      emailService,
      auditService,
      adminService,
      authService,
      roomService,
      scoringService,
      aiClient,
      questionService,
      roundManager,
      presenceService,
      chatService,
      summaryService,
      wrongQuestionService,
      socialService,
      gameEngine,
      scheduler,
    },
  };
}
