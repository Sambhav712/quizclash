export async function handleCloseRoundJob(gameEngine, { roomId, questionIndex }) {
  return gameEngine.closeRoundOnTimeout(roomId, questionIndex);
}

