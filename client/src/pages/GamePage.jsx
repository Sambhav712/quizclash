import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useRoom } from '../hooks/useRoom.js';
import { useSocket } from '../hooks/useSocket.js';
import { useServerClock } from '../hooks/useServerClock.js';
import { useVisibilityGuard } from '../hooks/useVisibilityGuard.js';
import { useE2eeChat } from '../hooks/useE2eeChat.js';
import { useVideoCall } from '../hooks/useVideoCall.js';
import { useAuth } from '../hooks/useAuth.js';
import { usePublicConfig } from '../hooks/usePublicConfig.js';
import { useRoomStore } from '../store/roomStore.js';
import { buildResultPath } from '../constants/routes.constants.js';
import { SOCKET_EVENTS } from '../constants/socket.constants.js';
import { ROOM_STATUSES } from '../constants/game.constants.js';
import { QuestionCard } from '../components/QuestionCard.jsx';
import { CircularTimer } from '../components/ui/Progress.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { Scoreboard } from '../components/Scoreboard.jsx';
import { ChatPanel } from '../components/ChatPanel.jsx';
import { VideoGrid } from '../components/VideoGrid.jsx';
import { SolutionPanel } from '../components/SolutionPanel.jsx';
import { WinnerBanner } from '../components/WinnerBanner.jsx';
import { WarningModal } from '../components/WarningModal.jsx';
import { Loader } from '../components/Loader.jsx';
import { Toast } from '../components/Toast.jsx';
import { t } from '../i18n/index.js';
import './GamePage.css';

export default function GamePage() {
  const { id: roomId } = useParams();
  const navigate = useNavigate();
  const { isLoading, data: snapshot, error } = useRoom(roomId);
  const socket = useSocket(roomId);

  const room = useRoomStore((s) => s.room);
  const scoreboard = useRoomStore((s) => s.scoreboard);
  const me = useRoomStore((s) => s.me);
  const currentQuestion = useRoomStore((s) => s.currentQuestion);
  const currentRound = useRoomStore((s) => s.currentRound);
  const reveal = useRoomStore((s) => s.reveal);
  const winnerBanner = useRoomStore((s) => s.winnerBanner);
  const messages = useRoomStore((s) => s.messages);
  const warningModal = useRoomStore((s) => s.warningModal);
  const cooldownUntil = useRoomStore((s) => s.cooldownUntil);
  const isReconnecting = useRoomStore((s) => s.isReconnecting);
  const setWarningModal = useRoomStore((s) => s.setWarningModal);

  const [selectedOption, setSelectedOption] = useState(null);
  const [cooldownLeftSec, setCooldownLeftSec] = useState(0);
  const [mobileTab, setMobileTab] = useState('scoreboard');
  const [displayMessages, setDisplayMessages] = useState([]);
  const [hasUnreadChat, setHasUnreadChat] = useState(false);
  const [chatBubble, setChatBubble] = useState(null);
  const seenMsgCountRef = useRef(0);
  const { user } = useAuth();
  const { data: publicConfig } = usePublicConfig();

  const { e2eeReady, encryptPayload, decryptMessage } = useE2eeChat({
    socket,
    roomId,
    isHost: Boolean(room && user && String(room.hostId) === String(user.id)),
    enabled: Boolean(room && room.mode !== 'solo' && room.settings?.chatEnabled !== false),
    playerCount: scoreboard.length,
  });

  const videoCall = useVideoCall({
    socket,
    roomId,
    myUserId: user?.id,
    players: scoreboard,
    iceServers: publicConfig?.iceServers,
  });

  useEffect(() => {
    let active = true;
    Promise.all(messages.map((m) => decryptMessage(m))).then((list) => {
      if (!active) return;
      setDisplayMessages(list);

      if (list.length > seenMsgCountRef.current) {
        const latest = list[list.length - 1];
        seenMsgCountRef.current = list.length;
        const isFromOther = String(latest?.userId) !== String(user?.id);
        if (isFromOther && mobileTab !== 'chat') {
          setHasUnreadChat(true);
          setChatBubble({
            id: latest.id || Date.now(),
            username: latest.username,
            body: latest.body,
            color: latest.color,
          });
        }
      } else {
        seenMsgCountRef.current = list.length;
      }
    });
    return () => {
      active = false;
    };
  }, [messages, e2eeReady, decryptMessage, mobileTab, user?.id]);

  useEffect(() => {
    if (mobileTab === 'chat') {
      setHasUnreadChat(false);
      setChatBubble(null);
    }
  }, [mobileTab]);

  useEffect(() => {
    if (!chatBubble) return undefined;
    const id = setTimeout(() => setChatBubble(null), 4000);
    return () => clearTimeout(id);
  }, [chatBubble]);

  const roundDurationMs = currentQuestion?.timeLimitSec
    ? currentQuestion.timeLimitSec * 1000
    : null;

  const { remainingMs, progressPct } = useServerClock(
    currentRound?.deadlineAt,
    currentRound?.serverNow ?? snapshot?.serverNow,
    Boolean(reveal),
    roundDurationMs
  );

  useVisibilityGuard({
    roomId,
    enabled: room?.mode !== 'solo' && room?.status === ROOM_STATUSES.LIVE,
  });

  useEffect(() => {
    setSelectedOption(null);
  }, [currentQuestion?.id]);

  useEffect(() => {
    if (!cooldownUntil) {
      setCooldownLeftSec(0);
      return undefined;
    }
    const target = new Date(cooldownUntil).getTime();
    const update = () => {
      const left = Math.max(0, Math.ceil((target - Date.now()) / 1000));
      setCooldownLeftSec(left);
    };
    update();
    const id = setInterval(update, 250);
    return () => clearInterval(id);
  }, [cooldownUntil]);

  useEffect(() => {
    if (room?.status === ROOM_STATUSES.FINISHED) {
      navigate(buildResultPath(roomId), { replace: true });
    }
  }, [room?.status, roomId, navigate]);

  const isPlayerOutEarly = me?.status === 'out' || warningModal?.type === 'out';
  const isRoundOpenEarly = currentRound?.status === 'open' && remainingMs > 0;
  const answerDisabledEarly =
    !isRoundOpenEarly || cooldownLeftSec > 0 || isPlayerOutEarly || Boolean(reveal);

  useEffect(() => {
    const onKeyDown = (event) => {
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.key >= '1' && event.key <= '4') {
        const idx = Number(event.key) - 1;
        if (currentQuestion?.options?.[idx] !== undefined && !answerDisabledEarly && socket) {
          setSelectedOption(idx);
          socket.emit(SOCKET_EVENTS.GAME_ANSWER, {
            roomId,
            questionId: currentQuestion.id,
            option: idx,
          });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [socket, roomId, currentQuestion, answerDisabledEarly]);

  if (isLoading) return <Loader label={t('game.joining')} />;
  if (error) {
    return (
      <main className="container page-shell">
        <p className="error-text">{error.message}</p>
      </main>
    );
  }
  if (!room) return null;

  const isPlayerOut = me?.status === 'out' || warningModal?.type === 'out';
  const isRoundOpen = currentRound?.status === 'open' && remainingMs > 0;
  const answerDisabled = !isRoundOpen || cooldownLeftSec > 0 || isPlayerOut || Boolean(reveal);

  const handleSelectOption = (optionIndex) => {
    if (!socket || !currentQuestion || answerDisabled) return;
    setSelectedOption(optionIndex);
    socket.emit(SOCKET_EVENTS.GAME_ANSWER, {
      roomId,
      questionId: currentQuestion.id,
      option: optionIndex,
    });
  };

  const handleSendChat = async (body) => {
    if (!socket) return;
    const encrypted = await encryptPayload(body);
    socket.emit(SOCKET_EVENTS.CHAT_SEND, { roomId, ...encrypted });
  };

  const handleHelp = () => {
    if (!currentQuestion) return;
    socket?.emit(SOCKET_EVENTS.CHAT_HELP, { roomId, questionId: currentQuestion.id });
  };

  return (
    <main className="container page-shell game-page">
      {isReconnecting ? <Toast message={t('game.reconnecting')} variant="warning" /> : null}

      <div className="game-page__layout">
        <div className="game-page__main">
          {isPlayerOut ? (
            <div className="error-text" role="status">
              {t('game.spectatorBanner')}
            </div>
          ) : null}

          {currentRound ? (
            <div className="game-page__hud">
              <div className="game-page__hud-meta">
                <Badge variant="primary">
                  {t('game.progress', {
                    current: (currentRound?.questionIndex ?? room.currentIndex ?? 0) + 1,
                    total: room.totalQuestions,
                  })}
                </Badge>
                <span className="text-muted">{t('game.keyboardHint')}</span>
              </div>
              <CircularTimer remainingMs={remainingMs} progressPct={progressPct} size={64} />
            </div>
          ) : null}

          <WinnerBanner winner={winnerBanner} timedOut={reveal?.timedOut} />

          <QuestionCard
            question={currentQuestion}
            questionIndex={currentRound?.questionIndex ?? room.currentIndex}
            totalQuestions={room.totalQuestions}
            selectedOption={selectedOption}
            correctOption={reveal?.correctOption ?? null}
            disabled={answerDisabled}
            cooldownLeftSec={cooldownLeftSec}
            onSelect={handleSelectOption}
          />

          <SolutionPanel reveal={reveal} question={currentQuestion} />
        </div>

        <aside className="game-page__sidebar card" aria-label={t('game.scoreboardTab')}>
          <Tabs
            label={t('game.scoreboardTab')}
            activeKey={mobileTab}
            onChange={setMobileTab}
            items={[
              { key: 'scoreboard', label: t('game.scoreboardTab') },
              { key: 'chat', label: t('game.chatTab'), dot: hasUnreadChat },
            ]}
          />

          {chatBubble && mobileTab !== 'chat' ? (
            <button
              type="button"
              className="game-page__chat-bubble"
              onClick={() => setMobileTab('chat')}
            >
              <strong style={{ '--player-color': chatBubble.color || 'var(--color-primary)' }}>
                {chatBubble.username}:
              </strong>{' '}
              <span>{chatBubble.body}</span>
            </button>
          ) : null}

          <div
            className={`game-page__panel ${mobileTab === 'scoreboard' ? 'game-page__panel--active' : ''}`.trim()}
          >
            <div className="stack-md">
              <Scoreboard players={scoreboard} hostId={room.hostId} />
              {room.mode !== 'solo' ? (
                <VideoGrid
                  players={scoreboard}
                  myUserId={user?.id}
                  inCall={videoCall.inCall}
                  camOn={videoCall.camOn}
                  micOn={videoCall.micOn}
                  error={videoCall.error}
                  localStream={videoCall.localStream}
                  remoteStreams={videoCall.remoteStreams}
                  peerStates={videoCall.peerStates}
                  onStart={videoCall.startCall}
                  onStop={videoCall.stopCall}
                  onToggleCam={videoCall.toggleCam}
                  onToggleMic={videoCall.toggleMic}
                />
              ) : null}
            </div>
          </div>

          <div
            className={`game-page__panel ${mobileTab === 'chat' ? 'game-page__panel--active' : ''}`.trim()}
          >
            <ChatPanel
              messages={displayMessages}
              onSend={handleSendChat}
              onHelp={handleHelp}
              disabled={room.mode === 'solo' || room.settings?.chatEnabled === false}
              hasQuestion={Boolean(currentQuestion)}
            />
          </div>
        </aside>
      </div>

      <WarningModal warning={warningModal} onClose={() => setWarningModal(null)} />
    </main>
  );
}
