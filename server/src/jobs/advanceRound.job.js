export async function handleAdvanceRoundJob(gameEngine, { roomId, questionIndex }) {
  return gameEngine.advanceRound(roomId, questionIndex);
}

