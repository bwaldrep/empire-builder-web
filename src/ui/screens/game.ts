/**
 * Game screen: top bar, full-bleed map, contextual action bar and a tabbed
 * bottom sheet. All rule decisions come from the engine; this file only
 * turns taps into previews and Actions.
 */
import { checkBuildPath, checkMove, deliverableDemands, findPath, pathBuildCost, pickupableGoods, reachable } from '../../engine/index.ts';
import type { EdgeKey, EventCard, GameContent, GameState, MilepostId } from '../../engine/types.ts';
import { exportGame } from '../../storage/index.ts';
import { playerChip } from '../components/common.ts';
import { toast } from '../components/toasts.ts';
import { h, mount } from '../dom.ts';
import type { Child } from '../dom.ts';
import { contractById, money, safe } from '../engine-helpers.ts';
import type { MapScene, RouteDraft } from '../map/draw.ts';
import { canStartAt, dropLast, evaluateRoute, extendRoute, trimRoute } from '../map/draw-route.ts';
import type { RouteEval } from '../map/draw-route.ts';
import { mapModel } from '../map/geometry.ts';
import { MapCanvas } from '../map/MapCanvas.ts';
import type { WorldPoint } from '../map/MapCanvas.ts';
import { atlasAt, drawnEvents, entryMilepost } from '../learn/atlas-data.ts';
import { openEventCard } from '../learn/atlas-card.ts';
import { eventArea, eventLabel, removedTrack } from '../map/event-area.ts';
import type { EventArea } from '../map/event-area.ts';
import { eventChip } from '../map/event-chips.ts';
import type { EventChip } from '../map/event-chips.ts';
import { LearnController } from '../learn/controller.ts';
import { getLearn, quizDue } from '../learn/learn-settings.ts';
import { askTurnQuestion } from '../learn/quiz.ts';
import { S } from '../map/geometry.ts';
import { atlasView } from './atlas.ts';
import type { Nav } from '../nav.ts';
import { actionsPanel, cityStrip, contractsPanel, logPanel, trainPanel } from '../panels/panels.ts';
import type { DemandRef, Mode } from '../panels/panels.ts';
import { getSettings, onSettings, updateSettings } from '../settings.ts';
import type { BuildRoute } from '../../storage/index.ts';
import { GameStore } from '../store.ts';
import { gameOverCard, handOffCover } from './overlays.ts';
import { rulesBody } from './rules.ts';

type Tab = 'contracts' | 'train' | 'actions' | 'log';

interface Pending {
  kind: 'build' | 'ferry' | 'move' | 'place';
  path: MilepostId[];
  ok: boolean;
  note: string;
  label: string;
  ferryId?: string;
  /** Drawn with the finger (Draw route mode): offers "Undo last". */
  drawn?: boolean;
}

/** A route being drawn with the finger. */
interface Draft {
  player: number;
  state: GameState;
  path: readonly MilepostId[];
  ev: RouteEval;
  finger: { x: number; y: number } | null;
}

const TABS: [Tab, string][] = [
  ['contracts', 'Contracts'],
  ['train', 'Train'],
  ['actions', 'Actions'],
  ['log', 'Log'],
];

export function gameScreen(root: HTMLElement, nav: Nav, content: GameContent, saveId: string, initial: GameState): () => void {
  const store = new GameStore(content, saveId, initial);
  const model = mapModel(content);
  const rules = content.rules;
  const map = new MapCanvas(content);

  const humansOf = (s: GameState) => s.players.filter((p) => p.kind === 'human');
  const firstHumans = humansOf(initial);
  const ui = {
    tab: 'contracts' as Tab,
    sheetOpen: true,
    mode: 'move' as Mode,
    buildStart: null as MilepostId | null,
    pending: null as Pending | null,
    draft: null as Draft | null,
    selDemand: null as DemandRef | null,
    menu: false,
    rules: false,
    atlas: false,
    quizKey: '',
    overDismissed: false,
    turnKey: '',
    // Hot-seat privacy: the cover shows only when control passes between two *different* humans.
    lastHuman: (firstHumans.length === 1 ? firstHumans[0].id : null) as number | null,
  };

  // ------------------------------------------------------------ derived state
  const derive = () => {
    const state = store.state;
    const cur = state.turn.player;
    const me = state.players[cur];
    const humans = humansOf(state);
    const over = state.phase === 'gameOver';
    const isHumanTurn = me.kind === 'human' && !over;
    const needHandOff = getSettings().handOffScreen && humans.length > 1 && isHumanTurn && ui.lastHuman !== cur;
    if (isHumanTurn && !needHandOff) ui.lastHuman = cur;
    const viewer: number | null = isHumanTurn ? (needHandOff ? null : cur) : ui.lastHuman;
    const canAct = isHumanTurn && !needHandOff && !store.aiBusy;
    const lock: 'initial' | 'place' | null =
      state.phase === 'initialBuild' ? 'initial' : state.phase === 'play' && me.position == null ? 'place' : null;
    const effMode: Mode | 'place' = lock === 'initial' ? 'build' : lock === 'place' ? 'place' : ui.mode;
    const reach =
      canAct && effMode === 'move' && me.position != null
        ? safe(() => reachable(content, state, cur), new Map<MilepostId, { cost: number; fee: number }>())
        : null;
    const cityHere = me.position != null ? model.cityAt.get(me.position) : undefined;
    const deliverable: DemandRef[] =
      viewer === cur && state.phase === 'play' && cityHere
        ? safe(() => deliverableDemands(content, state, cur), []).map((d) => ({ cardId: d.cardId, demandIndex: d.demandIndex }))
        : [];
    const pickupable = canAct && cityHere ? safe(() => pickupableGoods(content, state, cur), []) : [];
    const movesLeft = state.turn.buildStarted ? 0 : Math.max(0, state.turn.speed - state.turn.moved);
    const budgetLeft = state.turn.upgraded ? 0 : Math.max(0, rules.buildBudgetPerTurn - state.turn.spent);
    // Boarding a ferry costs no movement, even after the last land step.
    const port = me.position;
    const canBoard = !movesLeft && port != null && content.map.ferries.some(({ ends: [a, b] }) => {
      if (port !== a && port !== b) return false;
      return checkMove(content, state, cur, [port, port === a ? b : a]).ok;
    });
    return { canBoard, state, cur, me, over, needHandOff, viewer, canAct, lock, effMode, reach, cityHere, deliverable, pickupable, movesLeft, budgetLeft };
  };
  let d = derive();

  // ------------------------------------------------------------------ actions
  const commit = (p: Pending) => {
    if (!p.ok) return;
    const cur = store.state.turn.player;
    const end = p.path[p.path.length - 1];
    if (p.kind === 'build') {
      if (store.dispatch({ type: 'build', player: cur, path: p.path }).ok) {
        // drawn routes start from wherever the next drag begins; taps continue from the end
        ui.buildStart = p.drawn ? null : end;
        ui.pending = null;
      }
    } else if (p.kind === 'ferry' && p.ferryId) {
      if (store.dispatch({ type: 'buildFerry', player: cur, ferryId: p.ferryId }).ok) {
        ui.buildStart = end;
        ui.pending = null;
      }
    } else if (p.kind === 'move') {
      if (store.dispatch({ type: 'move', player: cur, path: p.path }).ok) ui.pending = null;
    } else if (p.kind === 'place') {
      if (store.dispatch({ type: 'placeTrain', player: cur, at: end }).ok) {
        ui.pending = null;
        ui.mode = 'move';
      }
    }
    schedule();
  };

  const propose = (p: Pending) => {
    if (p.ok && !getSettings().confirmBeforeCommit) commit(p);
    else {
      ui.pending = p;
      schedule();
    }
  };

  // ------------------------------------------------------------ draw your route
  const routeMode = (): BuildRoute => (getSettings().buildRoute === 'draw' ? 'draw' : 'auto');
  const setRouteMode = (r: BuildRoute) => {
    ui.buildStart = null;
    ui.pending = null;
    updateSettings({ buildRoute: r });
    schedule();
  };
  const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tick = () => {
    if (typeof navigator.vibrate === 'function' && !reducedMotion()) {
      try {
        navigator.vibrate(5);
      } catch {
        /* not allowed (no user activation) */
      }
    }
  };
  const routeCtx = (dr: Pick<Draft, 'state' | 'player'>) => ({ content, state: dr.state, player: dr.player });

  /** Scene layer for the route being drawn. */
  const routeOf = (dr: Draft): RouteDraft => {
    const { ev } = dr;
    const left = Math.max(0, rules.buildBudgetPerTurn - dr.state.turn.spent - ev.cost);
    const first = ev.segs.find((x) => x.status === 'over' || x.status === 'bad');
    const tone = first ? (first.status === 'bad' ? 'bad' : 'over') : 'ok';
    const note = !first
      ? null
      : first.status === 'bad'
        ? (first.error ?? 'That track cannot be built.')
        : /cash/i.test(first.error ?? '')
          ? 'Not enough cash for the amber part'
          : 'Over budget: the amber part will be trimmed';
    return {
      path: [...dr.path],
      segs: ev.segs.map((x) => x.status),
      color: dr.state.players[dr.player].color,
      label: `${money(ev.cost)} · ${ev.newSegs} seg · ${money(left)} left`,
      note,
      tone,
      finger: dr.finger,
    };
  };
  let lastScene: MapScene | null = null;
  /** Repaint just the map while drawing (no DOM work per finger move). */
  const paintDraft = () => {
    if (lastScene && ui.draft) map.setScene({ ...lastScene, route: routeOf(ui.draft) });
  };

  /** Show the Confirm/Cancel proposal for a drawn (already trimmed) path. */
  const proposeDrawn = (path: MilepostId[], trimNote: string | null, ask: boolean) => {
    const { state, cur, budgetLeft } = derive();
    const chk = safe(() => checkBuildPath(content, state, cur, path), { ok: false as const, error: 'That route cannot be built' });
    let p: Pending;
    if (!chk.ok) p = { kind: 'build', path, ok: false, label: 'blocked', note: chk.error, drawn: true };
    else {
      const segs = chk.segments.length;
      const segText = `${segs} segment${segs === 1 ? '' : 's'}`;
      const leftText = `${money(Math.max(0, budgetLeft - chk.cost))} left after`;
      const note = trimNote ? `${trimNote}: ${money(chk.cost)} · ${segText} · ${leftText}` : `Build ${segText} for ${money(chk.cost)} · ${leftText}`;
      p = { kind: 'build', path, ok: true, label: money(chk.cost), note, drawn: true };
    }
    if (ask || trimNote) {
      ui.pending = p;
      schedule();
    } else propose(p);
  };

  const finishDraft = () => {
    const dr = ui.draft;
    ui.draft = null;
    if (!dr) return schedule();
    const t = trimRoute(dr.ev);
    if (t.path.length < 2) {
      if (dr.path.length < 2) return schedule(); // a touch without a stroke
      toast(
        t.reason === 'bad'
          ? (t.error ?? 'That track cannot be built')
          : t.reason === 'over'
            ? 'You cannot afford any of that route this turn'
            : 'Nothing new to build: that is already your track',
        t.reason ? 'error' : undefined,
      );
      return schedule();
    }
    const trimNote = !t.trimmed
      ? null
      : t.reason === 'over'
        ? 'Trimmed to what you can afford'
        : `${(t.error ?? 'That track cannot be built').replace(/\.$/, '')} — trimmed`;
    proposeDrawn(t.path, trimNote, false);
  };

  /** "Undo last" on a drawn proposal: drop the final segment (and any track that is already yours). */
  const undoLast = () => {
    const p = ui.pending;
    if (!p || !p.drawn) return;
    const { state, cur } = derive();
    const t = trimRoute(evaluateRoute({ content, state, player: cur }, dropLast(p.path)));
    if (t.path.length < 2) {
      ui.pending = null;
      return schedule();
    }
    proposeDrawn(t.path, null, true);
  };

  map.drawGesture = {
    canStart: (id) => {
      d = derive();
      if (!d.canAct || !d.budgetLeft || d.effMode !== 'build' || routeMode() !== 'draw') return false;
      return safe(() => canStartAt({ content, state: d.state, player: d.cur }, id), false);
    },
    start: (id) => {
      d = derive();
      ui.pending = null;
      ui.buildStart = null;
      const base = { player: d.cur, state: d.state };
      ui.draft = { ...base, path: [id], ev: evaluateRoute(routeCtx(base), [id]), finger: null };
      tick();
      render();
      paintDraft();
    },
    move: (id, x, y) => {
      const dr = ui.draft;
      if (!dr) return;
      dr.finger = { x, y };
      if (id != null) {
        const next = extendRoute(content, dr.path, id);
        if (next !== dr.path) {
          if (next.length > dr.path.length) tick();
          dr.path = next;
          dr.ev = safe(() => evaluateRoute(routeCtx(dr), next, dr.ev), dr.ev);
        }
      }
      paintDraft();
    },
    end: finishDraft,
    cancel: () => {
      ui.draft = null;
      schedule();
    },
  };

  const onTap = (id: MilepostId | null) => {
    d = derive();
    const { state, cur, me, effMode, budgetLeft, reach, movesLeft } = d;
    if (!d.canAct) return;
    if (id == null) {
      ui.pending = null;
      return schedule();
    }
    if (effMode === 'place') {
      const city = model.cityAt.get(id);
      if (!city) return toast('Tap a city on your track to place your train');
      return propose({ kind: 'place', path: [id], ok: true, note: `Start your train in ${city.name}`, label: 'Start here' });
    }
    if (effMode === 'build') {
      if (!budgetLeft) return toast('Building complete for this turn.');
      const start = ui.buildStart;
      if (start == null || (id === start && !ui.pending)) {
        ui.buildStart = id === start ? null : id;
        ui.pending = null;
        return schedule();
      }
      if (id === start) {
        ui.pending = null;
        return schedule();
      }
      const ferry = content.map.ferries.find(
        (f) => (f.ends[0] === start && f.ends[1] === id) || (f.ends[1] === start && f.ends[0] === id),
      );
      if (ferry) {
        const ok = ferry.cost <= budgetLeft && ferry.cost <= me.cash;
        return propose({
          kind: 'ferry',
          ferryId: ferry.id,
          path: [start, id],
          ok,
          label: money(ferry.cost),
          note: ok ? `Build the ${ferry.name} ferry for ${money(ferry.cost)}` : `${ferry.name} costs ${money(ferry.cost)} — over budget`,
        });
      }
      let path = safe(() => findPath(content, state, cur, start, id, 'build'), null);
      // Both ends already on your network: the cheapest route is your existing track (nothing to
      // build). Plan a route of new track only, so loops and shortcuts can be built.
      if (path && path.length >= 2 && (safe(() => pathBuildCost(content, state, cur, path!), null) ?? 1) === 0) {
        path = safe(() => findPath(content, state, cur, start, id, 'build', { newOnly: true }), null);
      }
      if (!path || path.length < 2) {
        ui.pending = null;
        toast('No buildable route from the selected start', 'error');
        return schedule();
      }
      const chk = safe(
        () => checkBuildPath(content, state, cur, path),
        { ok: false as const, error: 'That route cannot be built' },
      );
      if (!chk.ok) {
        return propose({ kind: 'build', path, ok: false, label: 'blocked', note: chk.error });
      }
      const segs = chk.segments.length;
      return propose({
        kind: 'build',
        path,
        ok: true,
        label: money(chk.cost),
        note: `Build ${segs} segment${segs === 1 ? '' : 's'} for ${money(chk.cost)} · ${money(Math.max(0, budgetLeft - chk.cost))} left after`,
      });
    }
    // move
    const pos = me.position;
    if (pos == null || id === pos) {
      ui.pending = null;
      return schedule();
    }
    const path = safe(() => findPath(content, state, cur, pos, id, 'move'), null);
    if (!path || path.length < 2) {
      ui.pending = null;
      toast('No route along track to there', 'error');
      return schedule();
    }
    const describe = (pth: MilepostId[], prefix: string): Pending | null => {
      const chk = safe(() => checkMove(content, state, cur, pth), { ok: false as const, error: 'Cannot move there' });
      if (!chk.ok) return null;
      const { cost, feeTotal, ferry } = chk.plan;
      const left = Math.max(0, movesLeft - cost);
      return {
        kind: 'move',
        path: pth,
        ok: true,
        label: ferry ? 'ferry' : `${left} left`,
        note: `${prefix}Move ${cost}${feeTotal ? ` · track fees ${money(feeTotal)}` : ''}${ferry ? ' · boards the ferry (ends movement)' : ` · ${left} move${left === 1 ? '' : 's'} left`}`,
      };
    };
    const full = describe(path, '');
    if (full) return propose(full);
    // Too far (or blocked): offer the furthest reachable point along the same path.
    let i = path.length - 1;
    while (i > 0 && !reach?.has(path[i])) i--;
    const part = i > 0 ? describe(path.slice(0, i + 1), `Too far (${path.length - 1}) — partway: `) : null;
    if (part) return propose({ ...part, label: 'partway' });
    const why = safe(() => checkMove(content, state, cur, path), { ok: false as const, error: 'Cannot move there' });
    ui.pending = { kind: 'move', path, ok: false, label: 'no', note: why.ok ? 'Cannot move there' : why.error };
    schedule();
  };
  // ------------------------------------------------------------------ learning
  let alive = true;
  const showOnMap = (id: string) => {
    const m = entryMilepost(content, id);
    if (m == null) return;
    map.focus(m);
    ui.sheetOpen = false;
    schedule();
  };
  // ------------------------------------------------------------------ events on the map
  /** Track a flood washed away when it was drawn (shown faint while the flood lasts). */
  const washed = new Map<number, EdgeKey[]>();
  /** Instant events (derailment) kept on the map until the drawer's next turn begins. */
  let recent: { area: EventArea; drawer: number; turn: number }[] = [];
  const pruneEvents = (state: GameState) => {
    for (const id of washed.keys()) if (!state.activeEvents.some((a) => a.cardId === id)) washed.delete(id);
    recent = recent.filter((r) => !(state.turn.player === r.drawer && state.turn.number > r.turn) && state.phase !== 'gameOver');
  };
  const activeAreas = (state: GameState): EventArea[] => {
    const out: EventArea[] = [];
    for (const a of state.activeEvents) {
      const area = eventArea(content, state, a.cardId, washed.get(a.cardId));
      if (area) out.push(area);
    }
    for (const r of recent) out.push(r.area);
    return out;
  };
  const areaOf = (cardId: number): EventArea | null =>
    activeAreas(store.state).find((a) => a.cardId === cardId) ?? eventArea(content, store.state, cardId, washed.get(cardId));
  const unsubEvents = store.onAction((a, prev, next) => {
    for (const ev of drawnEvents(content, prev, next)) {
      if (ev.effect.type === 'flood') washed.set(ev.id, removedTrack(prev, next));
      // trains are judged where they stood when the card was drawn
      const area = eventArea(content, ev.effect.type === 'derailment' ? prev : next, ev.id, washed.get(ev.id));
      if (!area || !area.bounds.length) continue;
      if (ev.effect.type === 'derailment') recent.push({ area, drawer: a.player, turn: next.turn.number });
      map.flash(area); // a short pulse where it hit (the camera stays put)
    }
  });
  /** Collapse the sheet, fit the map to the event's area and pulse it. */
  const showEvent = (cardId: number) => {
    const area = areaOf(cardId);
    if (!area || !area.bounds.length) return;
    ui.sheetOpen = false;
    render();
    // wait for the sheet to collapse (the map grows) before fitting
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!alive) return;
        map.fitTo(area.bounds);
        map.flash(area, 250);
      }),
    );
  };
  const learn = new LearnController(content, { onShowOnMap: showOnMap, onShowEvent: (ev) => showEvent(ev.id) });
  const unsubLearn = store.onAction((a, prev, next) => learn.onAction(a, prev, next));
  const learnAt = (at: WorldPoint) => {
    const id = atlasAt(content, at.wx, at.wy, Math.max(S * 1.2, 24 * at.perPx));
    if (id) learn.open(id);
  };
  const onLearn = learn.enabled ? (id: string) => learn.open(id) : undefined;

  // Tap-to-learn: any tap while you cannot act (AI turn, game over), a tap on
  // your own train's city in move mode, or a long-press anywhere.
  map.onTap = (id, at) => {
    d = derive();
    if (learn.enabled && !d.canAct) return learnAt(at);
    if (learn.enabled && d.effMode === 'move' && !ui.pending && id != null && id === d.me.position) {
      const city = model.cityAt.get(id);
      if (city) return learn.open(`city:${city.id}`);
    }
    onTap(id);
  };
  map.onLongPress = learn.enabled ? learnAt : null;

  const focusCity = (cityId: string) => {
    const c = model.cityById.get(cityId);
    if (!c) return;
    map.focus(c.milepost);
    ui.sheetOpen = false;
    schedule();
  };
  /** Centre on the train; when already centred (or not placed yet), show the whole map. */
  const locate = () => {
    const p = store.state.players[d.viewer ?? d.cur].position;
    if (p == null || map.isCentredOn(p)) map.fit(true);
    else map.focus(p);
  };
  const endTurn = () => {
    store.dispatch({ type: 'endTurn', player: store.state.turn.player });
  };

  // ------------------------------------------------------------------- layout
  const topbar = h('header', { class: 'topbar' });
  const fab = h('button', { class: 'fab', 'aria-label': 'Centre on train, tap again for the whole map', onclick: locate }, '⌖');
  const chipsEl = h('div', { class: 'event-chips', role: 'list', 'aria-label': 'Events in force' });
  const mapArea = h('div', { class: 'map-area' }, map.el, chipsEl, fab);
  const barEl = h('div', { class: 'bar-slot' });
  const tabsEl = h('div', { class: 'sheet-tabs', role: 'tablist' });
  const bodyEl = h('div', { class: 'sheet-body' });
  // Drag handle: tap toggles, swipe down collapses to the tab bar, swipe up expands.
  const handle = h('button', { class: 'sheet-handle', 'aria-label': 'Collapse or expand the panel' }, h('span', { class: 'sheet-grip' }));
  let handleY: number | null = null;
  handle.addEventListener('pointerdown', (e) => {
    handleY = e.clientY;
    handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointerup', (e) => {
    if (handleY == null) return;
    const dy = e.clientY - handleY;
    handleY = null;
    ui.sheetOpen = dy > 24 ? false : dy < -24 ? true : !ui.sheetOpen;
    schedule();
  });
  handle.addEventListener('pointercancel', () => (handleY = null));
  handle.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      ui.sheetOpen = !ui.sheetOpen;
      schedule();
    }
  });
  const sheet = h('section', { class: 'sheet open' }, handle, barEl, tabsEl, bodyEl);
  const overlayEl = h('div', { class: 'overlay-slot' });
  const screen = h('main', { class: 'screen game' }, topbar, mapArea, sheet, overlayEl);
  mount(root, screen);

  let lastOverlayKey = '';
  let lastBodyTab: Tab | null = null;

  const renderModes = (): Child => {
    const { canAct, lock, effMode, movesLeft, budgetLeft, cityHere, canBoard } = d;
    if (!canAct || lock || ui.pending) return null;
    const moveLabel = movesLeft ? `Move · ${movesLeft} left` : canBoard ? 'Board ferry' : cityHere ? 'City actions' : 'Move complete';
    return h(
      'div',
      { class: 'seg seg-wide turn-modes', role: 'group', 'aria-label': 'Map mode' },
      h('button', {
        class: effMode === 'move' ? 'on' : '',
        'aria-pressed': String(effMode === 'move'),
        disabled: !movesLeft && !canBoard && !cityHere,
        onclick: () => setMode('move'),
      }, moveLabel),
      h('button', {
        class: effMode === 'build' ? 'on' : '',
        'aria-pressed': String(effMode === 'build'),
        disabled: !budgetLeft,
        onclick: () => setMode('build'),
      }, budgetLeft ? `Build · ${money(budgetLeft)} left` : 'Build complete'),
    );
  };

  const renderBar = (): Child => {
    const { me, cur, canAct, cityHere, effMode, lock, budgetLeft, movesLeft, state } = d;
    const p = ui.pending;
    if (store.aiBusy) {
      return h(
        'div',
        { class: 'ctx-bar' },
        h('span', { class: 'ctx-text' }, playerChip(me, cur, true), ' is playing…'),
        h('button', { class: 'btn btn-small', onclick: () => store.skipAi() }, 'Skip ›'),
      );
    }
    if (canAct && p) {
      return h(
        'div',
        { class: `ctx-bar${p.ok ? '' : ' ctx-bad'}${p.drawn ? ' ctx-propose' : ''}` },
        h(
          'span',
          { class: 'ctx-text' },
          p.note,
          p.ok && !lock && (movesLeft > 0 || d.canBoard) && (p.kind === 'build' || p.kind === 'ferry') && ' · Ends movement',
        ),
        p.drawn && p.path.length > 2 && h('button', { class: 'btn btn-small btn-ghost', onclick: undoLast, 'aria-label': 'Undo the last segment' }, 'Undo last'),
        h('button', { class: 'btn btn-small btn-ghost', onclick: () => ((ui.pending = null), schedule()) }, 'Cancel'),
        p.ok && h('button', { class: 'btn btn-small btn-primary', onclick: () => commit(p) }, 'Confirm'),
      );
    }
    if (canAct && state.phase === 'play' && cityHere && effMode === 'move') {
      return cityStrip({
        content,
        state,
        city: cityHere,
        deliverable: d.deliverable,
        pickupable: d.pickupable,
        onPickup: (g) => store.dispatch({ type: 'pickup', player: cur, goodId: g }),
        onDeliver: (x) => store.dispatch({ type: 'deliver', player: cur, cardId: x.cardId, demandIndex: x.demandIndex }),
        onLearn,
      });
    }
    if (canAct && !budgetLeft && effMode === 'build') {
      return h('div', { class: 'ctx-bar ctx-hint' }, 'Building complete. End your turn when ready.');
    }
    if (canAct && effMode === 'build') {
      const route = routeMode();
      // While drawing, keep this bar's layout (same height): a resize would shift the map under the finger.
      const text = ui.draft
        ? 'Drag back to undo · Lift to finish'
        : route === 'draw' && ui.buildStart == null
          ? 'Drag from your track or a capital'
          : ui.buildStart == null
            ? 'Tap a capital or your track'
            : 'Now tap a destination';
      return h(
        'div',
        { class: 'ctx-bar ctx-hint ctx-build' },
        h('span', { class: 'ctx-text' }, lock === 'initial' && !ui.draft ? `${text} · ${money(budgetLeft)} left` : text),
        h(
          'div',
          { class: 'seg seg-mini', role: 'radiogroup', 'aria-label': 'Route: Auto picks the cheapest route between two taps; Draw lets you drag your own' },
          h('span', { class: 'seg-label', 'aria-hidden': 'true' }, 'Route'),
          (['auto', 'draw'] as const).map((r) =>
            h(
              'button',
              { class: route === r ? 'on' : '', role: 'radio', 'aria-checked': String(route === r), onclick: () => setRouteMode(r) },
              r === 'auto' ? 'Auto' : 'Draw',
            ),
          ),
        ),
        !lock && (movesLeft > 0 || d.canBoard) && h('span', { class: 'hint' }, 'Building ends movement.'),
      );
    }
    if (canAct && effMode === 'place') {
      return h('div', { class: 'ctx-bar ctx-hint' }, h('span', { class: 'ctx-text' }, 'Tap a city on your track to place your train'));
    }
    if (canAct && effMode === 'move' && state.phase === 'play') {
      const hint = movesLeft ? 'Tap a destination on track.'
        : d.canBoard ? 'Tap the far port to board.'
        : budgetLeft ? 'Movement complete. Build or end your turn.'
        : 'Movement and building complete.';
      return h('div', { class: 'ctx-bar ctx-hint' }, h('span', { class: 'ctx-text' }, hint));
    }
    return null;
  };

  const setMode = (m: Mode) => {
    ui.mode = m;
    ui.pending = null;
    schedule();
  };

  const renderBody = (): Child => {
    const { state, viewer, canAct, cur, lock } = d;
    switch (ui.tab) {
      case 'contracts':
        return contractsPanel({
          content,
          state,
          viewer,
          deliverable: d.deliverable,
          selected: ui.selDemand,
          onSelect: (x) => {
            ui.selDemand = x;
            schedule();
          },
          onFocusCity: focusCity,
          onLearn,
        });
      case 'train':
        return trainPanel({
          content,
          state,
          viewer,
          canAct: canAct && viewer === cur,
          onDump: (g) => store.dispatch({ type: 'dump', player: cur, goodId: g }),
          onLocate: locate,
        });
      case 'actions':
        return actionsPanel({
          content,
          state,
          canAct,
          mode: ui.mode,
          lock,
          onUpgrade: (to) => {
            if (store.dispatch({ type: 'upgrade', player: cur, to }).ok) setMode('move');
          },
          onDiscard: () => store.dispatch({ type: 'discardHand', player: cur }),
        });
      default:
        return logPanel(content, state, store.aiLog);
    }
  };

  const renderOverlays = () => {
    const key = `${ui.menu}|${ui.rules}|${ui.atlas}|${d.over && !ui.overDismissed}|${d.needHandOff ? d.cur : -1}`;
    if (key === lastOverlayKey) return;
    lastOverlayKey = key;
    const parts: Child[] = [];
    if (ui.menu) {
      const close = () => ((ui.menu = false), schedule());
      const menu = h(
        'div',
        { class: 'menu', role: 'menu' },
        h('button', { class: 'btn btn-big', onclick: close }, 'Resume'),
        h('button', { class: 'btn btn-big', onclick: () => ((ui.menu = false), (ui.rules = true), schedule()) }, 'Rules'),
        learn.enabled && h('button', { class: 'btn btn-big', onclick: () => ((ui.menu = false), (ui.atlas = true), schedule()) }, 'Atlas & quiz'),
        h('button', { class: 'btn btn-big', onclick: () => exportGame(saveId).catch((e: Error) => toast(e.message, 'error')) }, 'Export save file'),
        h('button', { class: 'btn btn-big', onclick: nav.home }, 'Save & exit'),
        h('p', { class: 'hint' }, 'Your game saves automatically after every action.'),
      );
      menu.addEventListener('click', (e) => e.stopPropagation());
      parts.push(h('div', { class: 'overlay', onclick: close }, menu));
    }
    if (ui.rules) {
      parts.push(
        h(
          'div',
          { class: 'overlay overlay-page' },
          h('header', { class: 'page-head' }, h('button', { class: 'btn btn-ghost', onclick: () => ((ui.rules = false), schedule()) }, '‹ Back to game'), h('h1', null, 'Rules')),
          h('div', { class: 'page-body' }, rulesBody()),
        ),
      );
    }
    if (ui.atlas) {
      parts.push(
        h(
          'div',
          { class: 'overlay overlay-page' },
          h('header', { class: 'page-head' }, h('button', { class: 'btn btn-ghost', onclick: () => ((ui.atlas = false), schedule()) }, '‹ Back to game'), h('h1', null, 'Atlas')),
          h(
            'div',
            { class: 'page-body' },
            atlasView(content, {
              onShowOnMap: (id) => {
                ui.atlas = false;
                showOnMap(id);
              },
            }),
          ),
        ),
      );
    }
    if (d.over && !ui.overDismissed) {
      parts.push(gameOverCard(content, d.state, { onHome: nav.home, onNew: nav.newGame, onViewMap: () => ((ui.overDismissed = true), schedule()) }));
    }
    if (d.needHandOff) {
      parts.push(
        handOffCover(d.me, () => {
          ui.lastHuman = d.cur;
          schedule();
        }),
      );
    }
    mount(overlayEl, parts);
  };

  let lastChipsKey = '';
  const renderChips = (state: GameState) => {
    const humans = humansOf(state);
    const untilOf = (p: number) => {
      const pl = state.players[p];
      if (!pl) return null;
      return humans.length === 1 && pl.kind === 'human' ? 'until your turn' : `until ${pl.name}’s turn`;
    };
    const items: (EventChip & { by: number })[] = [];
    const add = (card: EventCard | undefined, by: number) => {
      if (!card || items.some((i) => i.card.id === card.id)) return;
      const l = eventLabel(content, card);
      items.push({ card, icon: l.icon, text: l.text, until: untilOf(by), kind: card.effect.type, by });
    };
    for (const a of state.activeEvents) add(content.events.find((e) => e.id === a.cardId), a.expiresAtTurnOf);
    for (const r of recent) add(content.events.find((e) => e.id === r.area.cardId), r.drawer);
    const key = items.map((i) => `${i.card.id}:${i.until}`).join('|');
    if (key === lastChipsKey) return;
    lastChipsKey = key;
    // keep the chip row clear when fitting the map (after layout, so its height is known)
    requestAnimationFrame(() => alive && map.setInsetTop(chipsEl.childElementCount ? chipsEl.offsetHeight + 4 : 0));
    mount(
      chipsEl,
      items.map((i) =>
        h(
          'div',
          { role: 'listitem' },
          eventChip(
            i,
            () => showEvent(i.card.id),
            () =>
              openEventCard(content, i.card, store.state.players[i.by]?.name ?? null, learn.enabled && getLearn().learningToasts, {
                onShowOnMap: showOnMap,
                onShowEvent: (ev) => showEvent(ev.id),
              }),
          ),
        ),
      ),
    );
  };

  const render = () => {
    d = derive();
    const { state, me, cur, over, lock, canAct } = d;
    pruneEvents(state);

    // reset per-turn UI state
    const turnKey = `${state.turn.number}:${cur}`;
    if (turnKey !== ui.turnKey) {
      ui.turnKey = turnKey;
      ui.pending = null;
      ui.draft = null;
      ui.buildStart = null;
      ui.mode = 'move';
      ui.selDemand = null;
      if (lock === 'place' && me.kind === 'human') ui.tab = 'actions';
      d = derive();
    }

    const { effMode, reach } = d;

    // optional quick quiz question at the start of a human turn (once the turn is revealed)
    if (learn.enabled && canAct && state.phase === 'play' && ui.quizKey !== turnKey) {
      ui.quizKey = turnKey;
      const round = Math.floor(state.turn.number / Math.max(1, state.players.length));
      if (quizDue(getLearn().quizFrequency, round)) {
        setTimeout(() => {
          if (!alive || store.state.turn.number !== state.turn.number) return;
          const bonus = getLearn().quizBonus;
          const player = state.turn.player;
          void askTurnQuestion(content, [saveId, turnKey], bonus === 'off' ? undefined : () => {
            store.dispatch({ type: 'quizBonus', player, amount: Number(bonus) });
          });
        }, 400);
      }
    }

    const phaseText =
      state.phase === 'initialBuild'
        ? `Opening ${state.initialIndex < state.players.length ? 1 : 2}/${rules.initialBuildTurns}`
        : over
          ? 'Game over'
          : `Turn ${state.turn.number}`;
    mount(
      topbar,
      h('button', { class: 'btn btn-ghost btn-icon', 'aria-label': 'Menu', onclick: () => ((ui.menu = true), schedule()) }, '☰'),
      h('div', { class: 'topbar-player' }, playerChip(me, cur), h('span', { class: 'cash' }, money(me.cash))),
      h('div', { class: 'topbar-phase' }, h('span', null, phaseText), lock === 'initial' && h('span', { class: 'pill' }, 'Build only')),
    );
    handle.setAttribute('aria-expanded', String(ui.sheetOpen));

    const refocusMode = barEl.querySelector('.turn-modes button:focus');
    mount(barEl, renderModes(), renderBar());
    if (refocusMode) barEl.querySelector<HTMLButtonElement>('.turn-modes .on')?.focus({ preventScroll: true });
    mount(
      tabsEl,
      TABS.map(([t, label]) =>
        h(
          'button',
          {
            role: 'tab',
            'aria-selected': String(ui.tab === t),
            class: `tab${ui.tab === t ? ' on' : ''}`,
            onclick: () => {
              if (ui.tab === t) ui.sheetOpen = !ui.sheetOpen;
              else {
                ui.tab = t;
                ui.sheetOpen = true;
              }
              schedule();
            },
          },
          label,
          t === 'contracts' && d.deliverable.length > 0 && h('span', { class: 'dot' }),
        ),
      ),
      h('button', { class: 'btn btn-small btn-primary tab-end', disabled: !canAct, onclick: endTurn }, 'End turn'),
    );
    sheet.classList.toggle('open', ui.sheetOpen);
    const keepScroll = lastBodyTab === ui.tab ? bodyEl.scrollTop : 0;
    if (ui.sheetOpen) {
      mount(bodyEl, renderBody());
      bodyEl.scrollTop = keepScroll;
    } else bodyEl.replaceChildren();
    lastBodyTab = ui.tab;

    // map scene
    const selDem =
      ui.selDemand && d.viewer != null ? contractById(content, ui.selDemand.cardId)?.demands[ui.selDemand.demandIndex] : undefined;
    const p = ui.pending;
    const scene: MapScene = {
      state,
      selected: effMode === 'build' && canAct ? ui.buildStart : p?.kind === 'place' ? p.path[0] : null,
      preview: p && canAct ? { kind: p.kind, path: p.path, label: p.label, ok: p.ok } : null,
      route: ui.draft && canAct ? routeOf(ui.draft) : null,
      reach: reach ? new Set(reach.keys()) : null,
      reachColor: me.color,
      targetCities: selDem ? [selDem.cityId] : [],
      supplyCities: selDem ? (model.suppliers.get(selDem.goodId) ?? []).map((c) => c.id) : [],
      anim: store.anim,
      events: activeAreas(state),
    };
    renderChips(state);
    lastScene = { ...scene, route: null };
    map.setScene(scene);
    renderOverlays();
  };

  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      render();
    });
  }

  // Test hook for local automation only (never on a deployed origin).
  if (location.hostname === 'localhost') {
    (window as unknown as Record<string, unknown>).__chalkline = { store, map, model, content, showEvent };
  }

  const unsub = store.subscribe(schedule);
  const unsubSettings = onSettings(schedule);
  render();
  store.start();

  return () => {
    alive = false;
    unsubLearn();
    unsubEvents();
    learn.dispose();
    unsub();
    unsubSettings();
    store.dispose();
    map.destroy();
  };
}
