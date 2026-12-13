import { useEffect } from 'react';
import { getSocket } from '../services/socketClient.js';
import { useRoomStore } from '../store/roomStore.js';
import { SOCKET_EVENTS } from '../constants/socket.constants.js';
import { t } from '../i18n/index.js';

export function useSocket(roomId) {
  const applySnapshot = useRoomStore((s) => s.applySnapshot);
  const setQuestion = useRoomStore((s) => s.setQuestion);
  const setWinnerBanner = useRoomStore((s) => s.setWinnerBanner);
  const setReveal = useRoomStore((s) => s.setReveal);
  const setScoreboard = useRoomStore((s) => s.setScoreboard);
  const setCooldown = useRoomStore((s) => s.setCooldown);
  const addMessage = useRoomStore((s) => s.addMessage);
  const setWarningModal = useRoomStore((s) => s.setWarningModal);
  const setReconnecting = useRoomStore((s) => s.setReconnecting);
  const setFinished = useRoomStore((s) => s.setFinished);

  useEffect(() => {
    if (!roomId) return undefined;
    const socket = getSocket();
    if (!socket) return undefined;

    const joinRoom = () => {
      setReconnecting(false);
      socket.emit(SOCKET_EVENTS.ROOM_JOIN, { roomId });
    };

    const onDisconnect = () => setReconnecting(true);
    const onSnapshot = (snap) => applySnapshot(snap);
    const onQuestion = (q) => setQuestion(q);
    const onWinner = (w) => setWinnerBanner(w);
    const onReveal = (r) => setReveal(r);
    const onScoreboard = ({ scoreboard }) => setScoreboard(scoreboard);
    const onWrong = ({ cooldownUntil }) => setCooldown(cooldownUntil);
    const onChat = (msg) => addMessage(msg);
    const onHelp = (msg) =>
      addMessage({
        ...msg,
        body: t('game.helpRequested', { username: msg.username }),
      });
    const onWarning = () =>
      setWarningModal({ type: 'warning', message: t('game.warningMessage') });
    const onOut = () =>
      setWarningModal({ type: 'out', message: t('game.outMessage') });
    const onFinished = ({ scoreboard }) => setFinished(scoreboard);

    if (socket.connected) joinRoom();
    socket.on('connect', joinRoom);
    socket.on('disconnect', onDisconnect);
    socket.on(SOCKET_EVENTS.ROOM_SNAPSHOT, onSnapshot);
    socket.on(SOCKET_EVENTS.GAME_QUESTION, onQuestion);
    socket.on(SOCKET_EVENTS.GAME_WINNER, onWinner);
    socket.on(SOCKET_EVENTS.GAME_REVEAL, onReveal);
    socket.on(SOCKET_EVENTS.GAME_SCOREBOARD, onScoreboard);
    socket.on(SOCKET_EVENTS.GAME_WRONG, onWrong);
    socket.on(SOCKET_EVENTS.CHAT_MESSAGE, onChat);
    socket.on(SOCKET_EVENTS.HELP_REQUEST, onHelp);
    socket.on(SOCKET_EVENTS.PLAYER_WARNING, onWarning);
    socket.on(SOCKET_EVENTS.PLAYER_OUT, onOut);
    socket.on(SOCKET_EVENTS.GAME_FINISHED, onFinished);

    return () => {
      socket.emit(SOCKET_EVENTS.ROOM_LEAVE, { roomId });
      socket.off('connect', joinRoom);
      socket.off('disconnect', onDisconnect);
      socket.off(SOCKET_EVENTS.ROOM_SNAPSHOT, onSnapshot);
      socket.off(SOCKET_EVENTS.GAME_QUESTION, onQuestion);
      socket.off(SOCKET_EVENTS.GAME_WINNER, onWinner);
      socket.off(SOCKET_EVENTS.GAME_REVEAL, onReveal);
      socket.off(SOCKET_EVENTS.GAME_SCOREBOARD, onScoreboard);
      socket.off(SOCKET_EVENTS.GAME_WRONG, onWrong);
      socket.off(SOCKET_EVENTS.CHAT_MESSAGE, onChat);
      socket.off(SOCKET_EVENTS.HELP_REQUEST, onHelp);
      socket.off(SOCKET_EVENTS.PLAYER_WARNING, onWarning);
      socket.off(SOCKET_EVENTS.PLAYER_OUT, onOut);
      socket.off(SOCKET_EVENTS.GAME_FINISHED, onFinished);
    };
  }, [
    roomId,
    applySnapshot,
    setQuestion,
    setWinnerBanner,
    setReveal,
    setScoreboard,
    setCooldown,
    addMessage,
    setWarningModal,
    setReconnecting,
    setFinished,
  ]);

  return getSocket();
}
