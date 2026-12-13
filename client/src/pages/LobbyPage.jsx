import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Check, Copy, Link2, Play, Send, UserX } from 'lucide-react';
import { useRoom } from '../hooks/useRoom.js';
import { useSocket } from '../hooks/useSocket.js';
import { useRoomStore } from '../store/roomStore.js';
import { useAuth } from '../hooks/useAuth.js';
import { roomApi } from '../services/roomApi.js';
import { socialApi } from '../services/socialApi.js';
import { buildGamePath, buildResultPath } from '../constants/routes.constants.js';
import { ROOM_STATUSES } from '../constants/game.constants.js';
import { t } from '../i18n/index.js';
import { Avatar } from '../components/ui/Avatar.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { ErrorState, Skeleton } from '../components/ui/Feedback.jsx';
import './LobbyPage.css';

export default function LobbyPage() {
  const { id: roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isLoading, error: loadError, refetch } = useRoom(roomId);
  useSocket(roomId);

  const room = useRoomStore((s) => s.room);
  const scoreboard = useRoomStore((s) => s.scoreboard);
  const [starting, setStarting] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [invitedIds, setInvitedIds] = useState({});
  const [actionError, setActionError] = useState('');

  const { data: friendsOverview } = useQuery({
    queryKey: ['social-friends'],
    queryFn: socialApi.getFriends,
  });

  const inviteMutation = useMutation({
    mutationFn: (targetUserId) => socialApi.sendRoomInvite({ targetUserId, roomId }),
    onSuccess: (_, targetUserId) => {
      setInvitedIds((prev) => ({ ...prev, [targetUserId]: true }));
    },
    onError: (err) => setActionError(err.message),
  });

  useEffect(() => {
    if (room?.status === ROOM_STATUSES.LIVE) {
      navigate(buildGamePath(roomId), { replace: true });
    } else if (room?.status === ROOM_STATUSES.FINISHED) {
      navigate(buildResultPath(roomId), { replace: true });
    }
  }, [room?.status, roomId, navigate]);

  if (isLoading) {
    return (
      <main className="container page-shell">
        <Skeleton className="lobby-page__skeleton" />
      </main>
    );
  }
  if (loadError) {
    return (
      <main className="container page-shell">
        <ErrorState
          title={t('app.errorTitle')}
          message={loadError.message}
          action={
            <Button variant="secondary" onClick={() => refetch()}>
              {t('app.retry')}
            </Button>
          }
        />
      </main>
    );
  }
  if (!room) return null;

  const isHost = String(room.hostId) === String(user?.id);

  const handleCopyCode = async () => {
    await navigator.clipboard?.writeText(room.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyLink = async () => {
    await navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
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

  const handleKick = async (targetUserId) => {
    setActionError('');
    try {
      await roomApi.kick(roomId, targetUserId);
    } catch (err) {
      setActionError(err.message);
    }
  };

  return (
    <main className="container page-shell">
      <Card className="lobby-page__header">
        <div className="stack-sm">
          <div className="lobby-page__badges">
            <Badge variant="primary">{room.topic}</Badge>
            <Badge variant="secondary">{room.difficulty}</Badge>
            <Badge variant="neutral">{room.totalQuestions} Qs</Badge>
          </div>
          <h2>{t('lobby.title')}</h2>
        </div>

        <div className="lobby-page__share">
          <div className="lobby-page__code-box">
            <span className="lobby-page__code-label">{t('lobby.shareCode')}</span>
            <strong className="lobby-page__code">{room.code}</strong>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleCopyCode}
            iconLeft={copiedCode ? <Check size={14} /> : <Copy size={14} />}
          >
            {copiedCode ? t('lobby.copied') : t('lobby.copy')}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleCopyLink}
            iconLeft={copiedLink ? <Check size={14} /> : <Link2 size={14} />}
          >
            {copiedLink ? t('lobby.copied') : t('lobby.copyLink')}
          </Button>
        </div>
      </Card>

      <div className="lobby-page__grid">
        <Card className="stack-md">
          <h4>{t('lobby.playersTitle', { count: scoreboard.length })}</h4>
          <div className="lobby-page__players">
            {scoreboard.map((p) => {
              const playerIsHost = String(p.userId) === String(room.hostId);
              return (
                <div key={p.userId} className="lobby-page__player">
                  <div className="lobby-page__player-info">
                    <Avatar name={p.username} color={p.color} size="sm" />
                    <div>
                      <strong>{p.username}</strong>
                      <div className="lobby-page__player-meta">
                        {playerIsHost ? (
                          <Badge variant="primary">{t('lobby.hostBadge')}</Badge>
                        ) : (
                          <Badge variant="success">{t('lobby.readyBadge')}</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  {isHost && !playerIsHost ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleKick(p.userId)}
                      iconLeft={<UserX size={14} />}
                    >
                      {t('lobby.kickPlayer')}
                    </Button>
                  ) : null}
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="stack-md">
          <h4>{t('lobby.controls')}</h4>
          <div className="lobby-page__summary">
            <div className="lobby-page__summary-row">
              <span className="text-muted">{t('dashboard.topic')}</span>
              <strong>{room.topic}</strong>
            </div>
            <div className="lobby-page__summary-row">
              <span className="text-muted">{t('dashboard.difficulty')}</span>
              <strong>{room.difficulty}</strong>
            </div>
            <div className="lobby-page__summary-row">
              <span className="text-muted">{t('dashboard.questions')}</span>
              <strong>{room.totalQuestions}</strong>
            </div>
          </div>

          {isHost ? (
            <>
              <p className="text-muted">{t('lobby.hostHint')}</p>
              {actionError ? <p className="error-text">{actionError}</p> : null}
              <Button
                loading={starting}
                onClick={handleStart}
                iconLeft={<Play size={16} aria-hidden="true" />}
              >
                {starting ? t('lobby.starting') : t('lobby.startRace')}
              </Button>
            </>
          ) : (
            <p className="text-muted">{t('lobby.waitingHost')}</p>
          )}
        </Card>
      </div>

      <Card className="stack-md">
        <h4>{t('lobby.inviteFriends')}</h4>
        {(friendsOverview?.friends || []).length === 0 ? (
          <p className="text-muted">{t('lobby.noFriendsToInvite')}</p>
        ) : (
          <div className="lobby-page__players">
            {friendsOverview.friends.map((friend) => {
              const alreadyInRoom = scoreboard.some(
                (p) => String(p.userId) === String(friend.id)
              );
              const isInvited = Boolean(invitedIds[friend.id]);
              return (
                <div key={friend.id} className="lobby-page__player">
                  <div className="lobby-page__player-info">
                    <Avatar name={friend.username} color={friend.color} size="sm" />
                    <strong>{friend.username}</strong>
                  </div>
                  {alreadyInRoom ? (
                    <Badge variant="success">{t('lobby.readyBadge')}</Badge>
                  ) : (
                    <Button
                      size="sm"
                      variant={isInvited ? 'secondary' : 'primary'}
                      disabled={isInvited || inviteMutation.isPending}
                      onClick={() => inviteMutation.mutate(friend.id)}
                      iconLeft={isInvited ? <Check size={14} /> : <Send size={14} />}
                    >
                      {isInvited ? t('lobby.invited') : t('lobby.inviteButton')}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </main>
  );
}
