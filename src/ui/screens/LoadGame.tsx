import { useEffect, useRef, useState } from 'react';
import { deleteGame, exportGame, importGame, listSaves, type SaveMeta } from '../../storage';
import { ConfirmButton } from '../components/ConfirmButton';
import { PlayerChip } from '../components/PlayerChip';
import { useToast } from '../components/Toasts';

interface Props {
  onOpen: (id: string) => void;
  onBack: () => void;
}

export function LoadGame({ onOpen, onBack }: Props) {
  const [saves, setSaves] = useState<SaveMeta[] | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const refresh = () => listSaves().then(setSaves, () => setSaves([]));
  useEffect(() => {
    void refresh();
  }, []);

  return (
    <main className="screen page">
      <header className="page-head">
        <button className="btn btn-ghost" onClick={onBack}>
          ‹ Back
        </button>
        <h1>Saved games</h1>
      </header>
      <section className="page-body">
        {saves === null && <p className="hint">Loading…</p>}
        {saves?.length === 0 && <p className="hint">No saved games yet. Games save automatically after every move.</p>}
        <ul className="save-list">
          {saves?.map((s) => (
            <li key={s.id} className="save-card">
              <button className="save-main" onClick={() => onOpen(s.id)}>
                <span className="save-name">{s.name}</span>
                <span className="save-meta">
                  {s.phase === 'gameOver' ? 'Finished' : s.phase === 'initialBuild' ? 'Opening build' : `Turn ${s.turn}`} ·{' '}
                  {new Date(s.updatedAt).toLocaleString()}
                </span>
                <span className="save-players">
                  {s.players.map((p, i) => (
                    <PlayerChip key={i} name={p.name} color={p.color} seat={i} kind={p.kind} small />
                  ))}
                </span>
              </button>
              <div className="save-actions">
                <button
                  className="btn btn-small"
                  onClick={() => exportGame(s.id).catch((e: Error) => toast(e.message, 'error'))}
                >
                  Export
                </button>
                <ConfirmButton
                  className="btn btn-small btn-danger"
                  confirmLabel="Delete?"
                  onConfirm={() => deleteGame(s.id).then(refresh)}
                >
                  Delete
                </ConfirmButton>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <footer className="page-foot">
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            try {
              await importGame(f);
              toast('Game imported', 'success');
              void refresh();
            } catch (err) {
              toast((err as Error).message, 'error');
            }
          }}
        />
        <button className="btn btn-big" onClick={() => fileRef.current?.click()}>
          Import from file…
        </button>
      </footer>
    </main>
  );
}
