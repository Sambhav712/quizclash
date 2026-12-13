import { useEffect, useRef } from 'react';
import { Mic, MicOff, PhoneOff, Video, VideoOff } from 'lucide-react';
import { PlayerAvatar } from './PlayerAvatar.jsx';
import { Button } from './ui/Button.jsx';
import { t } from '../i18n/index.js';
import './VideoGrid.css';

const MAX_VISIBLE_TILES = 7;

function VideoTile({ username, color, stream, camActive, micActive, muted, speaking = false }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const el = videoRef.current;
    if (el && stream && camActive) {
      if (el.srcObject !== stream) {
        el.srcObject = stream;
      }
      el.play?.().catch(() => {});
    }
  }, [stream, camActive]);

  return (
    <div
      className={`video-grid__tile ${speaking ? 'video-grid__tile--speaking' : ''}`.trim()}
      style={{ '--player-color': color || 'var(--color-primary)' }}
    >
      {stream && camActive ? (
        <video
          ref={videoRef}
          className="video-grid__video"
          autoPlay
          playsInline
          muted={muted}
        />
      ) : (
        <div className="video-grid__avatar-box">
          <PlayerAvatar username={username} color={color} />
        </div>
      )}
      <div className="video-grid__footer">
        <span className="video-grid__name">{username}</span>
        {!micActive ? (
          <span className="video-grid__muted-badge" aria-label={t('game.videoMicOff')}>
            <MicOff size={12} aria-hidden="true" />
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function VideoGrid({
  players = [],
  myUserId,
  inCall,
  camOn,
  micOn,
  error,
  localStream,
  remoteStreams,
  peerStates,
  onStart,
  onStop,
  onToggleCam,
  onToggleMic,
}) {
  const visiblePlayers = players.slice(0, MAX_VISIBLE_TILES);
  const overflowCount = Math.max(0, players.length - visiblePlayers.length);

  return (
    <section className="video-grid" aria-label={t('game.videoTab')}>
      <div className="video-grid__controls">
        {!inCall ? (
          <Button variant="primary" size="sm" onClick={onStart} iconLeft={<Video size={14} />}>
            {t('game.videoJoin')}
          </Button>
        ) : (
          <>
            <Button
              variant={camOn ? 'secondary' : 'danger'}
              size="sm"
              onClick={onToggleCam}
              iconLeft={camOn ? <Video size={14} /> : <VideoOff size={14} />}
            >
              {camOn ? t('game.videoCamOn') : t('game.videoCamOff')}
            </Button>
            <Button
              variant={micOn ? 'secondary' : 'danger'}
              size="sm"
              onClick={onToggleMic}
              iconLeft={micOn ? <Mic size={14} /> : <MicOff size={14} />}
            >
              {micOn ? t('game.videoMicOn') : t('game.videoMicOff')}
            </Button>
            <Button variant="danger" size="sm" onClick={onStop} iconLeft={<PhoneOff size={14} />}>
              {t('game.videoLeave')}
            </Button>
          </>
        )}
      </div>

      {error ? (
        <p className="error-text" role="alert">
          {error}
        </p>
      ) : null}

      <div className="video-grid__tiles">
        {visiblePlayers.map((p) => {
          const peerId = String(p.userId);
          const isMe = peerId === String(myUserId);
          const stream = isMe ? localStream : remoteStreams[peerId];
          const remoteState = peerStates[peerId];
          const hasLiveVideoTrack = Boolean(
            stream && stream.getVideoTracks().some((track) => track.readyState === 'live')
          );
          const camActive = isMe
            ? inCall && camOn
            : remoteState
              ? Boolean(remoteState.camOn)
              : hasLiveVideoTrack;
          const micActive = isMe ? inCall && micOn : remoteState ? Boolean(remoteState.micOn) : true;

          return (
            <VideoTile
              key={peerId}
              username={p.username}
              color={p.color}
              stream={stream}
              camActive={camActive}
              micActive={micActive}
              muted={isMe}
            />
          );
        })}

        {overflowCount > 0 ? (
          <div className="video-grid__tile video-grid__overflow">
            <span>{t('game.videoMore', { count: overflowCount })}</span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
