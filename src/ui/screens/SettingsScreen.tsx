import type { AnimationSpeed } from '../../storage';
import { useSettings } from '../settings';

export function SettingsScreen({ onBack }: { onBack: () => void }) {
  const [s, update] = useSettings();
  return (
    <main className="screen page">
      <header className="page-head">
        <button className="btn btn-ghost" onClick={onBack}>
          ‹ Back
        </button>
        <h1>Settings</h1>
      </header>
      <section className="page-body">
        <label className="toggle-row">
          <span>
            Confirm before committing
            <small>Preview builds and moves, then tap Confirm.</small>
          </span>
          <input
            type="checkbox"
            checked={s.confirmBeforeCommit}
            onChange={(e) => update({ confirmBeforeCommit: e.target.checked })}
          />
        </label>
        <label className="toggle-row">
          <span>
            Pass-the-phone screen
            <small>Hide contracts between human players' turns.</small>
          </span>
          <input type="checkbox" checked={s.handOffScreen} onChange={(e) => update({ handOffScreen: e.target.checked })} />
        </label>
        <div className="toggle-row">
          <span>
            Animation speed
            <small>Train movement and AI turn replay.</small>
          </span>
        </div>
        <div className="seg seg-wide" role="group" aria-label="Animation speed">
          {(['off', 'fast', 'normal', 'slow'] as AnimationSpeed[]).map((v) => (
            <button key={v} className={s.animationSpeed === v ? 'on' : ''} onClick={() => update({ animationSpeed: v })}>
              {v[0].toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
