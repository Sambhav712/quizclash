import './OptionButton.css';

export function OptionButton({ index, label, status, disabled, selected, onSelect }) {
  const modifierClass =
    status === 'correct'
      ? 'option-button--correct'
      : status === 'wrong'
        ? 'option-button--wrong'
        : selected
          ? 'option-button--selected'
          : '';

  return (
    <button
      type="button"
      className={`option-button ${modifierClass}`.trim()}
      disabled={disabled}
      onClick={() => onSelect(index)}
      aria-label={`Option ${index + 1}: ${label}`}
    >
      <span className="option-button__key">{index + 1}</span>
      <span className="option-button__text">{label}</span>
    </button>
  );
}

