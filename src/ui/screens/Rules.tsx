import rulesMd from '../../../docs/RULES.md?raw';
import { Markdown } from '../components/Markdown';

export function RulesBody() {
  return (
    <article className="rules">
      <Markdown source={rulesMd} />
    </article>
  );
}

export function Rules({ onBack }: { onBack: () => void }) {
  return (
    <main className="screen page">
      <header className="page-head">
        <button className="btn btn-ghost" onClick={onBack}>
          ‹ Back
        </button>
        <h1>Rules</h1>
      </header>
      <section className="page-body">
        <RulesBody />
      </section>
    </main>
  );
}
