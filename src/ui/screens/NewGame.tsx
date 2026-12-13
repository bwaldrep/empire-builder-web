import { useState } from 'react';
import type { SeatSetup } from '../../storage';
import { PALETTE, SHAPE_GLYPH } from '../palette';
import { useSettings } from '../settings';

export type SeatConfig = SeatSetup;

export const DEFAULT_SETUP: SeatConfig[] = [
  { name: 'You', color: PALETTE[0].color, kind: 'human' },
  { name: 'Ada', color: PALETTE[1].color, kind: 'ai' },
  { name: 'Bram', color: PALETTE[2].color, kind: 'ai' },
];

interface Props {
  onStart: (players: SeatConfig[], seed: number) => void;
  onBack: () => void;
}

const AI_NAMES = ['Ada', 'Bram', 'Cleo', 'Dov', 'Esme', 'Finn', 'Gus'];

function makeSeat(s: SeatConfig[]): SeatConfig {
  const name = AI_NAMES.find((n) => !s.some((x) => x.name === n)) ?? `Player ${s.length + 1}`;
  return { name, color: freeColor(s), kind: 'ai' };
}

function freeColor(seats: SeatConfig[]): string {
  return PALETTE.find((p) => !seats.some((s) => s.color === p.color))?.color ?? PALETTE[0].color;
}

export function NewGame({ onStart, onBack }: Props) {
  const [settings] = useSettings();
  const [seats, setSeats] = useState<SeatConfig[]>(() =>
    settings.lastSetup && settings.lastSetup.length >= 2 ? settings.lastSetup : DEFAULT_SETUP,
  );
  const [seed, setSeed] = useState('');
  const [picker, setPicker] = useState<number | null>(null);

  const update = (i: number, patch: Partial<SeatConfig>) =>
    setSeats((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  const setCount = (n: number) => {
    setPicker(null);
    setSeats((s) => {
      const next = s.slice(0, n);
      while (next.length < n) next.push(makeSeat(next));
      return next;
    });
  };

  const names = seats.map((s) => s.name.trim());
  const problems: string[] = [];
  if (names.some((n) => !n)) problems.push('Every player needs a name.');
  if (new Set(names.map((n) => n.toLowerCase())).size !== names.length) problems.push('Names must be different.');
  if (new Set(seats.map((s) => s.color)).size !== seats.length) problems.push('Pick a different colour for each player.');

  const start = () => {
    if (problems.length) return;
    const parsed = Number.parseInt(seed, 10);
    const s = Number.isFinite(parsed) ? parsed >>> 0 : Math.floor(Math.random() * 2 ** 32);
    onStart(
      seats.map((x) => ({ ...x, name: x.name.trim() })),
      s,
    );
  };

  return (
    <main className="screen page">
      <header className="page-head">
        <button className="btn btn-ghost" onClick={onBack} aria-label="Back">
          ‹ Back
        </button>
        <h1>New game</h1>
      </header>
      <section className="page-body">
        <h2 className="section-label">Players</h2>
        <div className="seg seg-wide seat-count" role="group" aria-label="Number of players">
          {[2, 3, 4, 5, 6].map((n) => (
            <button key={n} className={seats.length === n ? 'on' : ''} onClick={() => setCount(n)}>
              {n}
            </button>
          ))}
        </div>
        <ul className="seat-list">
          {seats.map((s, i) => {
            const pal = PALETTE.find((p) => p.color === s.color) ?? PALETTE[0];
            return (
              <li key={i} className="seat">
                <div className="seat-row">
                  <button
                    className="swatch"
                    style={{ color: s.color, borderColor: s.color }}
                    onClick={() => setPicker(picker === i ? null : i)}
                    aria-label={`Colour: ${pal.name}. Change colour`}
                  >
                    {SHAPE_GLYPH[pal.shape]}
                  </button>
                  <input
                    className="input"
                    value={s.name}
                    maxLength={16}
                    onChange={(e) => update(i, { name: e.target.value })}
                    aria-label={`Seat ${i + 1} name`}
                  />
                  <div className="seg" role="group" aria-label="Player type">
                    {(['human', 'ai'] as const).map((k) => (
                      <button key={k} className={s.kind === k ? 'on' : ''} onClick={() => update(i, { kind: k })}>
                        {k === 'human' ? 'Human' : 'AI'}
                      </button>
                    ))}
                  </div>
                  {seats.length > 2 && (
                    <button
                      className="btn btn-ghost btn-icon"
                      onClick={() => {
                        setSeats((x) => x.filter((_, j) => j !== i));
                        setPicker(null);
                      }}
                      aria-label={`Remove ${s.name}`}
                    >
                      ✕
                    </button>
                  )}
                </div>
                {picker === i && (
                  <div className="palette">
                    {PALETTE.map((p) => {
                      const taken = seats.some((x, j) => j !== i && x.color === p.color);
                      return (
                        <button
                          key={p.color}
                          className={`swatch${s.color === p.color ? ' on' : ''}`}
                          style={{ color: p.color, borderColor: p.color }}
                          disabled={taken}
                          onClick={() => {
                            update(i, { color: p.color });
                            setPicker(null);
                          }}
                          aria-label={`${p.name}${taken ? ' (taken)' : ''}`}
                          title={p.name}
                        >
                          {SHAPE_GLYPH[p.shape]}
                        </button>
                      );
                    })}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <details className="advanced">
          <summary>Advanced: seed</summary>
          <input
            className="input"
            inputMode="numeric"
            placeholder="Random"
            value={seed}
            onChange={(e) => setSeed(e.target.value.replace(/[^\d]/g, ''))}
            aria-label="Game seed"
          />
          <p className="hint">Same seed + same players = same game. Seat order is shuffled by the seed.</p>
        </details>
        {problems.map((p) => (
          <p key={p} className="warn">
            {p}
          </p>
        ))}
      </section>
      <footer className="page-foot">
        <button className="btn btn-primary btn-big" disabled={problems.length > 0} onClick={start}>
          Start game
        </button>
      </footer>
    </main>
  );
}
