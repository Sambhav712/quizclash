import { create } from 'zustand';

export const useRoomStore = create((set) => ({
  room: null,
  scoreboard: [],
  me: null,
  currentQuestion: null,
  currentRound: null,
  reveal: null,
  winnerBanner: null,
  messages: [],
  warningModal: null,
  cooldownUntil: null,
  isReconnecting: false,

  applySnapshot: (snapshot) =>
    set({
      room: snapshot.room,
      scoreboard: snapshot.scoreboard || [],
      me: snapshot.me || null,
      currentQuestion: snapshot.currentQuestion || null,
      currentRound: snapshot.currentRound || null,
      reveal: snapshot.reveal || null,
      messages: snapshot.messages || [],
      cooldownUntil: snapshot.me?.wrongCooldownUntil || null,
      winnerBanner: null,
    }),

  setQuestion: ({ question, questionIndex, openedAt, deadlineAt, serverNow }) =>
    set((state) => ({
      room: state.room ? { ...state.room, status: 'live', currentIndex: questionIndex } : null,
      currentQuestion: question,
      currentRound: { questionIndex, status: 'open', openedAt, deadlineAt, serverNow },
      reveal: null,
      winnerBanner: null,
      cooldownUntil: null,
    })),

  setWinnerBanner: (winner) => set({ winnerBanner: winner }),

  setReveal: (reveal) =>
    set((state) => ({
      reveal,
      currentRound: state.currentRound ? { ...state.currentRound, status: 'revealing' } : null,
    })),

  setScoreboard: (scoreboard) => set({ scoreboard }),

  setCooldown: (cooldownUntil) => set({ cooldownUntil }),

  addMessage: (msg) =>
    set((state) => ({
      messages: [...state.messages.slice(-99), msg],
    })),

  setWarningModal: (warningModal) => set({ warningModal }),

  setReconnecting: (isReconnecting) => set({ isReconnecting }),

  setFinished: (scoreboard) =>
    set((state) => ({
      room: state.room ? { ...state.room, status: 'finished' } : null,
      scoreboard: scoreboard || state.scoreboard,
    })),

  resetRoom: () =>
    set({
      room: null,
      scoreboard: [],
      me: null,
      currentQuestion: null,
      currentRound: null,
      reveal: null,
      winnerBanner: null,
      messages: [],
      warningModal: null,
      cooldownUntil: null,
      isReconnecting: false,
    }),
}));

