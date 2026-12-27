// The result of check_fit, drawn from the tool's own data. The model never retypes a verdict or a link.

import type { ChatTurn } from '@tensorpass/aiconnect-react';
import type { FitRow } from '../lib/fit.ts';

const LABELS: Record<FitRow['verdict'], string> = {
  shown: 'Shown', partial: 'Partly shown', 'no evidence': 'No evidence',
};

export function fitRowsOf(turn: ChatTurn): FitRow[] {
  return turn.tools.flatMap(({ call, result }) => {
    if (call.name !== 'check_fit' || !result) {
      return [];
    }
    // A failed call returns a sentence in place of the rows.
    try {
      const rows: unknown = JSON.parse(result);
      return Array.isArray(rows) ? rows as FitRow[] : [];
    } catch {
      return [];
    }
  });
}

export function FitTable({ rows }: { rows: FitRow[] }) {
  return (
    <ul className="fit" aria-label="Requirements and evidence">
      {rows.map((row, index) => (
        <li key={`${index}-${row.requirement}`} data-verdict={row.verdict}>
          <div className="requirement">
            <strong>{row.requirement}</strong>
            <span>{LABELS[row.verdict]}</span>
          </div>
          {row.evidence.map((item) => (
            <a key={item.url} href={item.url} target="_blank" rel="noreferrer">
              {item.claim} <small>{item.project}</small>
            </a>
          ))}
        </li>
      ))}
    </ul>
  );
}
