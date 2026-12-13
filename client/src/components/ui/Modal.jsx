import { X } from 'lucide-react';
import { t } from '../../i18n/index.js';
import { Button } from './Button.jsx';
import { IconButton } from './IconButton.jsx';
import './Modal.css';

export function Modal({ open, title, onClose, children, footer = null }) {
  if (!open) return null;

  return (
    <div className="qc-modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="qc-modal__backdrop" onClick={onClose} />
      <div className="qc-modal__panel card">
        <div className="qc-modal__header">
          <h3 className="qc-modal__title">{title}</h3>
          <IconButton label={t('app.close')} size="sm" onClick={onClose}>
            <X size={18} aria-hidden="true" />
          </IconButton>
        </div>
        <div className="qc-modal__body">{children}</div>
        {footer ? <div className="qc-modal__footer">{footer}</div> : null}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel, onConfirm, onCancel, danger = false }) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>
            {t('app.cancel')}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel || t('app.confirm')}
          </Button>
        </>
      }
    >
      <p className="text-muted">{message}</p>
    </Modal>
  );
}

