/** Tiny Markdown subset renderer (headings, lists, tables, bold/italic/code, paragraphs) to DOM. */
import { h } from './dom.ts';
import type { Child } from './dom.ts';

function inline(text: string): Child[] {
  const out: Child[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    if (t.startsWith('**')) out.push(h('strong', null, t.slice(2, -2)));
    else if (t.startsWith('`')) out.push(h('code', null, t.slice(1, -1)));
    else out.push(h('em', null, t.slice(1, -1)));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((c) => c.trim());

const LIST = /^\s*([-*]|\d+\.)\s+/;

export function renderMarkdown(source: string): HTMLElement {
  const root = h('div', { class: 'md' });
  const lines = source.replace(/\r/g, '').split('\n');
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const hm = /^(#{1,4})\s+(.*)$/.exec(line);
    if (hm) {
      const tag = hm[1].length === 1 ? 'h1' : hm[1].length === 2 ? 'h2' : 'h3';
      root.appendChild(h(tag, null, inline(hm[2])));
      i++;
      continue;
    }
    if (line.trim().startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        if (!/^\s*\|[\s|:-]+\|\s*$/.test(lines[i])) rows.push(cells(lines[i]));
        i++;
      }
      const [head, ...body] = rows;
      root.appendChild(
        h(
          'div',
          { class: 'md-table' },
          h(
            'table',
            null,
            h('thead', null, h('tr', null, head.map((c) => h('th', null, inline(c))))),
            h('tbody', null, body.map((r) => h('tr', null, r.map((c) => h('td', null, inline(c)))))),
          ),
        ),
      );
      continue;
    }
    if (LIST.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && lines[i].trim()) {
        const l = lines[i];
        if (LIST.test(l)) items.push(l.replace(LIST, ''));
        else items[items.length - 1] += ' ' + l.trim();
        i++;
      }
      root.appendChild(h(ordered ? 'ol' : 'ul', null, items.map((it) => h('li', null, inline(it)))));
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#|\|)/.test(lines[i]) && !LIST.test(lines[i])) {
      para.push(lines[i].trim());
      i++;
    }
    root.appendChild(h('p', null, inline(para.join(' '))));
  }
  return root;
}
