import { h } from '../dom.ts';

export type ToastKind = 'info' | 'error' | 'success' | 'ai';

let host: HTMLElement | null = null;

function container(): HTMLElement {
  if (!host || !host.isConnected) {
    host = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' });
    document.body.appendChild(host);
  }
  return host;
}

export function toast(text: string, kind: ToastKind = 'info'): void {
  const box = container();
  for (const el of Array.from(box.children)) if (el.textContent === text) el.remove();
  while (box.children.length >= 3) box.firstElementChild?.remove();
  const el = h('button', { class: `toast toast-${kind}`, onclick: () => el.remove() }, text);
  box.appendChild(el);
  const ms = kind === 'error' ? 4200 : kind === 'ai' ? 5200 : 2600;
  setTimeout(() => el.remove(), ms);
}

/**
 * A toast with rich content (e.g. a fact + "Learn more" button). Not a single
 * button itself, so it can hold buttons; a close × dismisses it.
 */
export function richToast(body: Node, kind: ToastKind = 'info', ms = 7000): () => void {
  const box = container();
  while (box.children.length >= 3) box.firstElementChild?.remove();
  const el = h(
    'div',
    { class: `toast toast-rich toast-${kind}` },
    body,
    h('button', { class: 'toast-x', 'aria-label': 'Dismiss', onclick: () => el.remove() }, '×'),
  );
  box.appendChild(el);
  const t = setTimeout(() => el.remove(), ms);
  return () => {
    clearTimeout(t);
    el.remove();
  };
}
