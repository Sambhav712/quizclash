import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { Button } from './Button.jsx';
import { t } from '../../i18n/index.js';
import './DataDisplay.css';

export function BarChart({ items = [], valueSuffix = '%' }) {
  if (!items.length) return null;
  const maxValue = Math.max(...items.map((item) => Number(item.value) || 0), 1);

  return (
    <div className="qc-barchart">
      {items.map((item) => {
        const val = Number(item.value) || 0;
        const pct = Math.max(2, Math.round((val / maxValue) * 100));
        return (
          <div key={item.label} className="qc-barchart__row">
            <div className="qc-barchart__meta">
              <span className="qc-barchart__label">{item.label}</span>
              <strong className="qc-barchart__value">
                {val}
                {valueSuffix}
              </strong>
            </div>
            <div className="qc-barchart__track">
              <div className="qc-barchart__fill" style={{ '--bar-width': `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Pagination({ page = 1, totalPages = 1, onPageChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="qc-pagination">
      <Button
        variant="secondary"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        {t('app.previous')}
      </Button>
      <span className="qc-pagination__info">
        {page} / {totalPages}
      </span>
      <Button
        variant="secondary"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        {t('app.next')}
      </Button>
    </div>
  );
}

export function DataTable({ columns = [], rows = [], emptyLabel }) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');

  const sortedRows = useMemo(() => {
    if (!sortKey) return rows;
    return [...rows].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av === bv) return 0;
      const cmp = typeof av === 'number' && typeof bv === 'number'
        ? av - bv
        : String(av ?? '').localeCompare(String(bv ?? ''));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [rows, sortKey, sortDir]);

  if (!rows.length) {
    return <p className="qc-table-empty">{emptyLabel || t('app.noResults')}</p>;
  }

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  return (
    <div className="qc-table-wrap">
      <table className="qc-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>
                {col.sortable ? (
                  <button
                    type="button"
                    className="qc-table__sort"
                    onClick={() => handleSort(col.key)}
                  >
                    <span>{col.label}</span>
                    {sortKey === col.key ? (
                      sortDir === 'asc' ? (
                        <ArrowUp size={13} aria-hidden="true" />
                      ) : (
                        <ArrowDown size={13} aria-hidden="true" />
                      )
                    ) : null}
                  </button>
                ) : (
                  col.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedRows.map((row, idx) => (
            <tr key={row.id || row._id || idx}>
              {columns.map((col) => (
                <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
