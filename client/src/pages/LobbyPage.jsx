import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useRoom } from '../hooks/useRoom.js';
import { useSocket } from '../hooks/useSocket.js';
import { useRoomStore } from '../store/roomStore.js';
import { useAuth } from '../hooks/useAuth.js';
import { roomApi } from '../services/roomApi.js';
import { buildGamePath, buildResultPath } from '../constants/routes.constants.js';
import { ROOM_STATUSES } from '../constants/game.constants.js';
import { Scoreboard } from '../components/Scoreboard.jsx';
import { Loader } from '../components/Loader.jsx';
import { t } from '../i18n/index.js';
import './LobbyPage.css';

export default function LobbyPage() {
  const { id: roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isLoading, error: loadError } = useRoom(roomId);
  useSocket(roomId);

  const room = useRoomStore((s) => s.room);
  const scoreboard = useRoomStore((s) => s.scoreboard);
  const [starting, setStarting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (room?.status === ROOM_STATUSES.LIVE) {
      navigate(buildGamePath(roomId), { replace: true });
    } else if (room?.status === ROOM_STATUSES.FINISHED) {
      navigate(buildResultPath(roomId), { replace: true });
    }
  }, [room?.status, roomId, navigate]);

  if (isLoading) return <Loader label={t('lobby.loading')} />;
  if (loadError) {
    return (
      <main className="container page-shell">
        <p className="error-text">{loadError.message}</p>
      </main>
    );
  }
  if (!room) return null;

  const isHost = String(room.hostId) === String(user?.id);

  const handleCopyCode = async () => {
    await navigator.clipboard?.writeText(room.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStart = async () => {
    setActionError('');
    setStarting(true);
    try {
      await roomApi.start(roomId);
      navigate(buildGamePath(roomId));
    } catch (err) {
      setActionError(err.message);
      setStarting(false);
    }
  };

  return (
    <main className="container page-shell">
      <section className="card lobby-page__header">
        <div className="stack-sm">
          <h1>{t('lobby.title')}</h1>
          <p className="text-muted">
            {room.topic} · {room.difficulty} · {room.totalQuestions}
          </p>
        </div>

        <div className="lobby-page__code-box">
          <span className="lobby-page__code-label">{t('lobby.shareCode')}</span>
          <strong className="lobby-page__code">{room.code}</strong>
          <button type="button" className="btn btn--secondary" onClick={handleCopyCode}>
            {copied ? t('lobby.copied') : t('lobby.copy')}
          </button>
        </div>
      </section>

      <div className="lobby-page__grid">
        <section className="card">
          <Scoreboard players={scoreboard} hostId={room.hostId} />
        </section>

        <section className="card stack-md">
          <h2>{t('lobby.controls')}</h2>
          {isHost ? (
            <>
              <p className="text-muted">{t('lobby.hostHint')}</p>
              {actionError ? <p className="error-text">{actionError}</p> : null}
              <button
                type="button"
                className="btn btn--primary"
                disabled={starting}
                onClick={handleStart}
              >
                {starting ? t('lobby.starting') : t('lobby.startRace')}
              </button>
            </>
          ) : (
            <p className="text-muted">{t('lobby.waitingHost')}</p>
          )}
        </section>
      </div>
    </main>
  );
}
