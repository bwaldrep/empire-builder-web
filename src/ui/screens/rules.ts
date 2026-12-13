import { pageHead } from '../components/common.ts';
import { h, mount } from '../dom.ts';
import { renderMarkdown } from '../markdown.ts';
import type { Nav } from '../nav.ts';

let cached: string | null = null;

/** Rules article, loaded from ./RULES.md (copied to dist by the build; precached by the SW). */
export function rulesBody(): HTMLElement {
  const el = h('article', { class: 'rules' }, h('p', { class: 'hint' }, 'Loading rules…'));
  const show = (md: string) => mount(el, renderMarkdown(md));
  if (cached) show(cached);
  else
    fetch('./RULES.md')
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((t) => {
        cached = t;
        show(t);
      })
      .catch(() => mount(el, h('p', { class: 'warn' }, 'Could not load the rules.')));
  return el;
}

export function rulesScreen(root: HTMLElement, nav: Nav): () => void {
  mount(root, h('main', { class: 'screen page' }, pageHead('Rules', nav.home), h('section', { class: 'page-body' }, rulesBody())));
  return () => undefined;
}
