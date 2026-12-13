import { useEffect, useRef } from 'react';
import { PlayerAvatar } from './PlayerAvatar.jsx';
import { t } from '../i18n/index.js';
import './VideoGrid.css';

function VideoTile({ username, color, stream, camActive, muted }) {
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
    <div className="video-grid__tile" style={{ '--player-color': color || 'var(--color-primary)' }}>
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
      <span className="video-grid__name">{username}</span>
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
  return (
    <section className="video-grid" aria-label={t('game.videoTab')}>
      <div className="video-grid__controls">
        {!inCall ? (
          <button type="button" className="btn btn--primary" onClick={onStart}>
            {t('game.videoJoin')}
          </button>
        ) : (
          <>
            <button type="button" className="btn btn--secondary" onClick={onToggleCam}>
              {camOn ? t('game.videoCamOn') : t('game.videoCamOff')}
            </button>
            <button type="button" className="btn btn--secondary" onClick={onToggleMic}>
              {micOn ? t('game.videoMicOn') : t('game.videoMicOff')}
            </button>
            <button type="button" className="btn btn--danger" onClick={onStop}>
              {t('game.videoLeave')}
            </button>
          </>
        )}
      </div>

      {error ? <p className="error-text">{error}</p> : null}

      <div className="video-grid__tiles">
        {players.slice(0, 8).map((p) => {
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

          return (
            <VideoTile
              key={peerId}
              username={p.username}
              color={p.color}
              stream={stream}
              camActive={camActive}
              muted={isMe}
            />
          );
        })}
      </div>
    </section>
  );
}

