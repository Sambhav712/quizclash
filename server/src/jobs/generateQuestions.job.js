export async function handleGenerateQuestionsJob(questionService, payload) {
  return questionService.generateAndStoreForRoom(payload);
}

