/**
 * Quiz UI: one quick question before a human turn, or a standalone 10-question
 * round from the Atlas screen. One tap answers; feedback shows the correct
 * answer plus the atlas summary that explains it. Answers feed the per-pack
 * streak / accuracy stats shown on the Atlas screen.
 */
import type { GameContent } from '../../engine/types.ts';
import { h } from '../dom.ts';
import { openAtlasCard } from './atlas-card.ts';
import { entryOf } from './atlas-data.ts';
import { openModal } from './modal.ts';
import type { Modal } from './modal.ts';
import { accuracy, loadProgress, recordAnswer } from './progress.ts';
import { generateQuestion, generateQuiz, hashSeed } from './quiz-gen.ts';
import type { QuizQuestion } from './quiz-gen.ts';

function renderQuestion(
  modal: Modal,
  content: GameContent,
  q: QuizQuestion,
  o: { kicker: string; onAnswer: (correct: boolean) => void; next: { label: string; run: () => void }; onSkip?: () => void },
): void {
  let answered = -1;
  const draw = () => {
    const done = answered >= 0;
    const right = answered === q.answer;
    const entry = entryOf(content, q.entryId);
    modal.set(
      h(
        'div',
        { class: 'atlas-head' },
        h('span', { class: 'atlas-kicker' }, h('span', { 'aria-hidden': 'true' }, '?'), ' ', o.kicker),
        h('button', { class: 'btn btn-ghost btn-icon atlas-close', 'aria-label': 'Close quiz', onclick: () => modal.close() }, '×'),
      ),
      h('h2', { class: 'atlas-title quiz-prompt', tabindex: '-1', 'data-autofocus': !done || undefined }, q.prompt),
      q.note && h('p', { class: 'hint' }, q.note),
      h(
        'div',
        { class: 'quiz-options', role: 'group', 'aria-label': 'Answers' },
        q.options.map((opt, i) =>
          h(
            'button',
            {
              class: `quiz-option${done && i === q.answer ? ' right' : ''}${done && i === answered && !right ? ' wrong' : ''}`,
              disabled: done,
              'aria-pressed': done ? String(i === answered) : undefined,
              onclick: () => {
                if (answered >= 0) return;
                answered = i;
                o.onAnswer(i === q.answer);
                draw();
              },
            },
            opt,
            done && i === q.answer && h('span', { class: 'quiz-mark', 'aria-label': 'correct answer' }, ' ✓'),
            done && i === answered && !right && h('span', { class: 'quiz-mark', 'aria-label': 'your answer' }, ' ✗'),
          ),
        ),
      ),
      done && [
        h(
          'p',
          { class: `quiz-verdict ${right ? 'ok' : 'no'}`, role: 'status', tabindex: '-1', 'data-autofocus': true },
          right ? 'Correct!' : `Not quite — it’s ${q.options[q.answer]}.`,
        ),
        entry && h('p', { class: 'atlas-summary' }, entry.summary),
      ],
      h(
        'div',
        { class: 'atlas-foot row-2' },
        done
          ? [
              entry &&
                h(
                  'button',
                  {
                    class: 'btn',
                    // opens on top of the quiz; closing the card returns here
                    onclick: () => openAtlasCard(content, entry.id),
                  },
                  `Learn more`,
                ),
              h('button', { class: 'btn btn-primary', onclick: o.next.run }, o.next.label),
            ]
          : o.onSkip && h('button', { class: 'btn btn-ghost', onclick: o.onSkip }, 'Skip'),
      ),
    );
  };
  draw();
}

/**
 * One quick question at the start of a human turn. Resolves when dismissed.
 * `onCorrect` lets the game award an in-game bonus.
 * TODO(quiz bonus): the engine will gain a `quizBonus` action; once it exists,
 * set QUIZ_BONUS_AVAILABLE in learn-settings.ts, un-hide the setting in the
 * Settings screen, and dispatch the action from game.ts's onCorrect. The UI
 * must never mutate GameState directly.
 */
export async function askTurnQuestion(content: GameContent, seedParts: (string | number)[], onCorrect?: () => void): Promise<void> {
  const progress = await loadProgress(content.map.id);
  const q = generateQuestion(content, { seed: hashSeed(...seedParts), unlocked: new Set(Object.keys(progress.unlocked)) });
  if (!q) return;
  await new Promise<void>((resolve) => {
    const modal = openModal({ label: 'Quick question', className: 'quiz-card', onClose: resolve });
    renderQuestion(modal, content, q, {
      kicker: 'Quick question',
      onAnswer: (ok) => {
        void recordAnswer(content.map.id, ok);
        if (ok) onCorrect?.();
      },
      next: { label: 'Continue', run: () => modal.close() },
      onSkip: () => modal.close(),
    });
  });
}

/** Standalone 10-question round (Atlas screen). `onFinish` refreshes the caller's stats. */
export async function runQuizRound(content: GameContent, n = 10, onFinish?: () => void): Promise<void> {
  const progress = await loadProgress(content.map.id);
  const qs = generateQuiz(content, n, { seed: hashSeed('round', Date.now()), unlocked: new Set(Object.keys(progress.unlocked)) });
  if (qs.length === 0) return;
  let i = 0;
  let score = 0;
  const modal = openModal({ label: 'Atlas quiz', className: 'quiz-card', onClose: onFinish });
  const finish = async () => {
    const stats = (await loadProgress(content.map.id)).quiz;
    modal.set(
      h(
        'div',
        { class: 'atlas-head' },
        h('span', { class: 'atlas-kicker' }, 'Quiz complete'),
        h('button', { class: 'btn btn-ghost btn-icon atlas-close', 'aria-label': 'Close quiz', onclick: () => modal.close() }, '×'),
      ),
      h('h2', { class: 'atlas-title', tabindex: '-1', 'data-autofocus': true }, `${score} / ${qs.length}`),
      h('p', { class: 'atlas-summary' }, score === qs.length ? 'A perfect round!' : score >= qs.length * 0.7 ? 'Great geography.' : 'Every card you collect makes the next round easier.'),
      h('p', { class: 'hint' }, `Best streak ${stats.best} · overall accuracy ${accuracy(stats)}%`),
      h(
        'div',
        { class: 'atlas-foot row-2' },
        h('button', { class: 'btn', onclick: () => (modal.close(), void runQuizRound(content, n, onFinish)) }, 'Play again'),
        h('button', { class: 'btn btn-primary', onclick: () => modal.close() }, 'Done'),
      ),
    );
  };
  const show = () => {
    renderQuestion(modal, content, qs[i], {
      kicker: `Question ${i + 1} of ${qs.length}`,
      onAnswer: (ok) => {
        if (ok) score++;
        void recordAnswer(content.map.id, ok);
      },
      next: {
        label: i + 1 < qs.length ? 'Next' : 'See score',
        run: () => {
          i++;
          if (i < qs.length) show();
          else void finish();
        },
      },
    });
  };
  show();
}
