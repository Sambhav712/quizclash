export class RoundManager {
  constructor(roundRepo, questionRepo) {
    this.roundRepo = roundRepo;
    this.questionRepo = questionRepo;
  }

  async openRound(roomId, questionIndex, timeLimitSec) {
    const openedAt = new Date();
    const deadlineAt = new Date(openedAt.getTime() + timeLimitSec * 1000);
    return this.roundRepo.createRound({
      roomId,
      questionIndex,
      status: 'open',
      openedAt,
      deadlineAt,
    });
  }

  async getRound(roomId, questionIndex) {
    return this.roundRepo.findByRoomAndIndex(roomId, questionIndex);
  }

  async checkAnswerCorrect(questionId, chosenOption) {
    const answer = await this.questionRepo.findAnswerByQuestionId(questionId);
    if (!answer) return { answer: null, isCorrect: false };
    return {
      answer,
      isCorrect: answer.correctOption === chosenOption,
    };
  }

  async tryClaimWinner(roomId, questionIndex, userId, now = new Date()) {
    // MongoDB serializes single-document updates: only one concurrent request gets modifiedCount === 1
    const res = await this.roundRepo.claimWinnerAtomic(roomId, questionIndex, userId, now);
    return res.modifiedCount === 1;
  }

  async closeOnTimeout(roomId, questionIndex) {
    const res = await this.roundRepo.closeExpiredAtomic(roomId, questionIndex);
    return res.modifiedCount === 1;
  }

  async markClosed(roomId, questionIndex) {
    return this.roundRepo.markClosed(roomId, questionIndex);
  }
}

