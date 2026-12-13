import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import './Accordion.css';

export function Accordion({ items = [] }) {
  const [openKey, setOpenKey] = useState(items[0]?.key ?? null);

  return (
    <div className="qc-accordion">
      {items.map((item) => {
        const isOpen = openKey === item.key;
        return (
          <div key={item.key} className={`qc-accordion__item ${isOpen ? 'qc-accordion__item--open' : ''}`.trim()}>
            <button
              type="button"
              className="qc-accordion__trigger"
              aria-expanded={isOpen}
              onClick={() => setOpenKey(isOpen ? null : item.key)}
            >
              <span>{item.question}</span>
              <ChevronDown size={18} className="qc-accordion__chevron" aria-hidden="true" />
            </button>
            {isOpen ? <div className="qc-accordion__content">{item.answer}</div> : null}
          </div>
        );
      })}
    </div>
  );
}

