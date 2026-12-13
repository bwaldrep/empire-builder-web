import { useEffect, useState } from 'react';
import { listSaves, type SaveMeta } from '../../storage';
import { Logo } from '../components/Logo';

interface Props {
  onContinue: (id: string) => void;
  onNew: () => void;
  onLoad: () => void;
  onRules: () => void;
  onSettings: () => void;
}

export function Home({ onContinue, onNew, onLoad, onRules, onSettings }: Props) {
  const [latest, setLatest] = useState<SaveMeta | null | undefined>(undefined);
  useEffect(() => {
    listSaves().then(
      (s) => setLatest(s.find((m) => m.phase !== 'gameOver') ?? null),
      () => setLatest(null),
    );
  }, []);
  return (
    <main className="screen home">
      <div className="home-hero">
        <Logo size={104} />
        <h1 className="title">Chalkline Rails</h1>
        <p className="tagline">Draw track. Haul goods. Link the capitals.</p>
      </div>
      <nav className="home-menu">
        {latest && (
          <button className="btn btn-primary btn-big" onClick={() => onContinue(latest.id)}>
            Continue
            <span className="btn-sub">
              {latest.name} · {latest.phase === 'initialBuild' ? 'opening' : `turn ${latest.turn}`}
            </span>
          </button>
        )}
        <button className={`btn btn-big${latest ? '' : ' btn-primary'}`} onClick={onNew}>
          New game
        </button>
        <button className="btn btn-big" onClick={onLoad}>
          Load game
        </button>
        <div className="row-2">
          <button className="btn" onClick={onRules}>
            Rules
          </button>
          <button className="btn" onClick={onSettings}>
            Settings
          </button>
        </div>
      </nav>
      <p className="fineprint">Plays offline. Games are saved on this device only.</p>
    </main>
  );
}
