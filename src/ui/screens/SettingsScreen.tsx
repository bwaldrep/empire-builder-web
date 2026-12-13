import type { AiSpeed, AnimationSpeed } from '../../storage';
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
            <small>In hot-seat games, hide contracts when play passes to a different human.</small>
          </span>
          <input type="checkbox" checked={s.handOffScreen} onChange={(e) => update({ handOffScreen: e.target.checked })} />
        </label>
        <div className="toggle-row">
          <span>
            AI turns
            <small>Watch: ~0.4s per action with moves animated. Fast: ~0.1s. Instant: no replay.</small>
          </span>
        </div>
        <div className="seg seg-wide" role="group" aria-label="AI turn speed">
          {(['watch', 'fast', 'instant'] as AiSpeed[]).map((v) => (
            <button key={v} className={s.aiSpeed === v ? 'on' : ''} onClick={() => update({ aiSpeed: v })}>
              {v[0].toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
        <div className="toggle-row">
          <span>
            Train animation
            <small>Your own train's movement along its path.</small>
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
