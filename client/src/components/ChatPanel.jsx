import { useState } from 'react';
import { HelpButton } from './HelpButton.jsx';
import { t } from '../i18n/index.js';
import './ChatPanel.css';

export function ChatPanel({ messages = [], onSend, onHelp, disabled, hasQuestion }) {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
  };

  return (
    <section className="chat-panel" aria-label={t('game.chatTitle')}>
      <div className="chat-panel__header">
        <h3 className="chat-panel__title">{t('game.chatTitle')}</h3>
        <HelpButton onClick={onHelp} disabled={disabled || !hasQuestion} />
      </div>

      <ul className="chat-panel__messages" aria-live="polite">
        {messages.length === 0 ? (
          <li className="chat-panel__empty">{t('game.chatEmpty')}</li>
        ) : (
          messages.map((m, idx) => (
            <li
              key={m.id || idx}
              className={`chat-panel__message ${m.kind === 'help' ? 'chat-panel__message--help' : ''}`.trim()}
            >
              <span
                className="chat-panel__sender"
                style={{ '--player-color': m.color || 'var(--color-primary)' }}
              >
                {m.username}:
              </span>{' '}
              <span className="chat-panel__body">{m.body}</span>
            </li>
          ))
        )}
      </ul>

      <form className="chat-panel__form" onSubmit={handleSubmit}>
        <label htmlFor="chat-input" className="visually-hidden">
          {t('game.chatPlaceholder')}
        </label>
        <input
          id="chat-input"
          type="text"
          className="field__input chat-panel__input"
          value={text}
          placeholder={t('game.chatPlaceholder')}
          onChange={(e) => setText(e.target.value)}
          disabled={disabled}
        />
        <button type="submit" className="btn btn--primary" disabled={disabled || !text.trim()}>
          {t('game.send')}
        </button>
      </form>
    </section>
  );
}
