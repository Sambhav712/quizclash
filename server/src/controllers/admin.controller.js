import { asyncHandler } from '../utils/asyncHandler.js';

export function createAdminController(adminService, auditService) {
  return {
    listQuestions: asyncHandler(async (req, res) => {
      const data = await adminService.listQuestions({
        topic: req.query.topic,
        difficulty: req.query.difficulty,
        status: req.query.status,
        search: req.query.search,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 25,
      });
      res.json({ data });
    }),

    createQuestion: asyncHandler(async (req, res) => {
      const item = await adminService.createQuestion(req.user.id, req.body, req.ip);
      res.status(201).json({ data: item });
    }),

    updateQuestion: asyncHandler(async (req, res) => {
      const item = await adminService.updateQuestion(req.user.id, req.params.id, req.body, req.ip);
      res.json({ data: item });
    }),

    updateQuestionStatus: asyncHandler(async (req, res) => {
      const item = await adminService.updateQuestionStatus(
        req.user.id,
        req.params.id,
        req.body.status,
        req.ip
      );
      res.json({ data: item });
    }),

    deleteQuestion: asyncHandler(async (req, res) => {
      const result = await adminService.deleteQuestion(req.user.id, req.params.id, req.ip);
      res.json({ data: result });
    }),

    bulkImportQuestions: asyncHandler(async (req, res) => {
      const result = await adminService.bulkImportQuestions(req.user.id, req.body, req.ip);
      res.status(201).json({ data: result });
    }),

    uploadPdfQuestions: asyncHandler(async (req, res) => {
      const result = await adminService.importQuestionsFromPdf(
        req.user.id,
        {
          fileBuffer: req.file.buffer,
          topic: req.body.topic,
          count: Number(req.body.count) || 10,
          difficulty: req.body.difficulty,
          status: req.body.status,
        },
        req.ip
      );
      res.status(201).json({ data: result });
    }),

    listTopics: asyncHandler(async (_req, res) => {
      const items = await adminService.listTopics();
      res.json({ data: items });
    }),

    createTopic: asyncHandler(async (req, res) => {
      const item = await adminService.createTopic(req.user.id, req.body, req.ip);
      res.status(201).json({ data: item });
    }),

    updateTopic: asyncHandler(async (req, res) => {
      const item = await adminService.updateTopic(req.user.id, req.params.id, req.body, req.ip);
      res.json({ data: item });
    }),

    deleteTopic: asyncHandler(async (req, res) => {
      const result = await adminService.deleteTopic(req.user.id, req.params.id, req.ip);
      res.json({ data: result });
    }),

    getSettings: asyncHandler(async (_req, res) => {
      const settings = await adminService.getSettings();
      res.json({ data: settings });
    }),

    updateSettings: asyncHandler(async (req, res) => {
      const settings = await adminService.updateSettings(req.user.id, req.body, req.ip);
      res.json({ data: settings });
    }),

    listUsers: asyncHandler(async (req, res) => {
      const data = await adminService.listUsers({
        search: req.query.search,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 25,
      });
      res.json({ data });
    }),

    banUser: asyncHandler(async (req, res) => {
      const user = await adminService.setUserBan(req.user.id, req.params.id, req.body, req.ip);
      res.json({ data: user });
    }),

    changeUserRole: asyncHandler(async (req, res) => {
      const user = await adminService.setUserRole(
        req.user.id,
        req.params.id,
        req.body.role,
        req.ip
      );
      res.json({ data: user });
    }),

    getUserActivity: asyncHandler(async (req, res) => {
      const data = await adminService.getUserActivity(req.params.id);
      res.json({ data });
    }),

    listRooms: asyncHandler(async (req, res) => {
      const data = await adminService.listRooms({
        status: req.query.status,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 25,
      });
      res.json({ data });
    }),

    endRoom: asyncHandler(async (req, res) => {
      const room = await adminService.endRoom(req.user.id, req.params.id, req.ip);
      res.json({ data: room });
    }),

    removePlayer: asyncHandler(async (req, res) => {
      const member = await adminService.removePlayerFromRoom(
        req.user.id,
        req.params.id,
        req.params.userId,
        req.ip
      );
      res.json({ data: member });
    }),

    listReports: asyncHandler(async (req, res) => {
      const items = await adminService.listReports({
        status: req.query.status,
        targetType: req.query.targetType,
      });
      res.json({ data: items });
    }),

    resolveReport: asyncHandler(async (req, res) => {
      const report = await adminService.resolveReport(req.user.id, req.params.id, req.body, req.ip);
      res.json({ data: report });
    }),

    getAnalytics: asyncHandler(async (_req, res) => {
      const data = await adminService.getAnalytics();
      res.json({ data });
    }),

    listAuditLogs: asyncHandler(async (req, res) => {
      const data = await auditService.list({
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 50,
      });
      res.json({ data });
    }),
  };
}

