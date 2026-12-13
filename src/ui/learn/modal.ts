/**
 * Accessible bottom-sheet modal: focus trap, Esc / backdrop / close button,
 * focus restored on close. Content is re-rendered via `set()`.
 */
import { h, mount } from '../dom.ts';
import type { Child } from '../dom.ts';

export interface Modal {
  el: HTMLElement;
  panel: HTMLElement;
  set(...children: Child[]): void;
  close(): void;
  readonly closed: boolean;
}

/** Open modals, bottom first. Only the top one is visible; closing it reveals the next. */
const stack: HTMLElement[] = [];

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

export function openModal(opts: { label: string; className?: string; onClose?: () => void; dismissable?: boolean }): Modal {
  const restore = document.activeElement as HTMLElement | null;
  const panel = h('div', { class: `learn-sheet ${opts.className ?? ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': opts.label, tabindex: '-1' });
  const el = h('div', { class: 'learn-overlay' }, panel);
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey, true);
    el.remove();
    const i = stack.indexOf(el);
    if (i >= 0) stack.splice(i, 1);
    const top = stack[stack.length - 1];
    if (top) {
      top.hidden = false;
      top.querySelector<HTMLElement>('.learn-sheet')?.focus({ preventScroll: true });
    }
    opts.onClose?.();
    if (restore && restore.isConnected) restore.focus({ preventScroll: true });
  };
  const onKey = (e: KeyboardEvent) => {
    if (stack[stack.length - 1] !== el) return; // only the top modal handles keys
    if (e.key === 'Escape' && opts.dismissable !== false) {
      e.stopImmediatePropagation();
      close();
    } else if (e.key === 'Tab') {
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((x) => x.offsetParent !== null);
      if (items.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };
  el.addEventListener('click', (e) => {
    if (e.target === el && opts.dismissable !== false) close();
  });
  document.addEventListener('keydown', onKey, true);
  for (const other of stack) other.hidden = true;
  stack.push(el);
  document.body.appendChild(el);
  const modal: Modal = {
    el,
    panel,
    set: (...children: Child[]) => {
      mount(panel, ...children);
      panel.scrollTop = 0;
      // focus the first control (heading-first reading order is kept by the DOM)
      const target = panel.querySelector<HTMLElement>('[data-autofocus]') ?? panel;
      target.focus({ preventScroll: true });
    },
    close,
    get closed() {
      return closed;
    },
  };
  return modal;
}
