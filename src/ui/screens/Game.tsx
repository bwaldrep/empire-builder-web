import { useCallback, useEffect, useMemo, useState } from 'react';
import { buildCost, deliverableDemands, findPath, reachable } from '../../engine';
import type { GameContent, GameState, MilepostId, TrainType } from '../../engine/types';
import { exportGame } from '../../storage';
import { PlayerChip } from '../components/PlayerChip';
import { useToast } from '../components/Toasts';
import { contractById, money, safe } from '../engine-helpers';
import type { MapPreview, MapScene } from '../map/draw';
import { edgeKeyOf, mapModel } from '../map/geometry';
import { type MapFocus, MapCanvas } from '../map/MapCanvas';
import { ActionsPanel, type Mode } from '../panels/ActionsPanel';
import { CityStrip } from '../panels/CityStrip';
import { ContractsPanel, type DemandRef } from '../panels/ContractsPanel';
import { LogPanel } from '../panels/LogPanel';
import { TrainPanel } from '../panels/TrainPanel';
import { useSettings } from '../settings';
import { useGameController } from '../useGameController';
import { GameOver } from './GameOver';
import { HandOff } from './HandOff';
import { RulesBody } from './Rules';

type Tab = 'contracts' | 'train' | 'actions' | 'log';

type Pending =
  | { kind: 'build'; path: MilepostId[]; cost: number; ok: boolean; note: string; label: string }
  | { kind: 'ferry'; ferryId: string; path: MilepostId[]; ok: boolean; note: string; label: string }
  | { kind: 'move'; path: MilepostId[]; ok: boolean; note: string; label: string }
  | { kind: 'place'; at: MilepostId; path: MilepostId[]; ok: boolean; note: string; label: string };

interface Props {
  content: GameContent;
  saveId: string;
  initial: GameState;
  onExit: () => void;
  onNewGame: () => void;
}

export function Game({ content, saveId, initial, onExit, onNewGame }: Props) {
  const { state, apply, anim, aiBusy, aiLog, skipAi } = useGameController(content, saveId, initial);
  const [settings] = useSettings();
  const toast = useToast();
  const model = mapModel(content);
  const rules = content.rules;

  const cur = state.turn.player;
  const me = state.players[cur];
  const humans = state.players.filter((p) => p.kind === 'human');
  const over = state.phase === 'gameOver';
  const isHumanTurn = me.kind === 'human' && !over;

  // ------------------------------------------------------- hot-seat privacy
  // The cover is shown only when control passes between two *different* humans.
  const [lastHuman, setLastHuman] = useState<number | null>(() =>
    humans.length === 1 ? humans[0].id : isHumanTurn ? cur : null,
  );
  const needHandOff = settings.handOffScreen && humans.length > 1 && isHumanTurn && lastHuman !== cur;
  useEffect(() => {
    if (isHumanTurn && !needHandOff && lastHuman !== cur) setLastHuman(cur);
  }, [isHumanTurn, needHandOff, lastHuman, cur]);
  const viewer: number | null = isHumanTurn ? (needHandOff ? null : cur) : lastHuman;
  const canAct = isHumanTurn && !needHandOff && !aiBusy;

  // --------------------------------------------------------------- UI state
  const [tab, setTab] = useState<Tab>('contracts');
  const [sheetOpen, setSheetOpen] = useState(true);
  const [mode, setMode] = useState<Mode>('move');
  const [buildStart, setBuildStart] = useState<MilepostId | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [selDemand, setSelDemand] = useState<DemandRef | null>(null);
  const [focus, setFocus] = useState<MapFocus | null>(null);
  const [menu, setMenu] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [overDismissed, setOverDismissed] = useState(false);

  const lock: 'initial' | 'place' | null =
    state.phase === 'initialBuild' ? 'initial' : state.phase === 'play' && me.position == null ? 'place' : null;
  const effMode: Mode | 'place' = lock === 'initial' ? 'build' : lock === 'place' ? 'place' : mode;

  const turnKey = `${state.turn.number}:${cur}`;
  useEffect(() => {
    setPending(null);
    setBuildStart(null);
    setMode('move');
    setSelDemand(null);
  }, [turnKey]);
  useEffect(() => {
    if (lock === 'place' && canAct) setTab('actions');
  }, [lock, canAct]);

  // ------------------------------------------------------- engine queries
  const reach = useMemo(
    () =>
      canAct && effMode === 'move' && me.position != null
        ? safe(() => reachable(content, state, cur), new Map<MilepostId, { cost: number; fee: number }>())
        : null,
    [canAct, effMode, me.position, content, state, cur],
  );
  const reachSet = useMemo(() => (reach ? new Set(reach.keys()) : null), [reach]);
  const cityHere = me.position != null ? model.cityAt.get(me.position) : undefined;

  const deliverable = useMemo<DemandRef[]>(() => {
    if (viewer !== cur || state.phase !== 'play' || !cityHere) return [];
    return safe(() => deliverableDemands(content, state, cur), [])
      .filter((d) => (d.demand ?? contractById(content, d.cardId)?.demands[d.demandIndex])?.cityId === cityHere.id)
      .map((d) => ({ cardId: d.cardId, demandIndex: d.demandIndex }));
  }, [viewer, cur, state, content, cityHere]);

  const movesLeft = Math.max(0, state.turn.speed - state.turn.moved);
  const budgetLeft = Math.max(0, rules.buildBudgetPerTurn - state.turn.spent);

  // ---------------------------------------------------------------- commit
  const commit = useCallback(
    (p: Pending) => {
      if (!p.ok) return;
      switch (p.kind) {
        case 'build': {
          const r = apply({ type: 'build', player: cur, path: p.path });
          if (r.ok) {
            setBuildStart(p.path[p.path.length - 1]);
            setPending(null);
          }
          break;
        }
        case 'ferry':
          if (apply({ type: 'buildFerry', player: cur, ferryId: p.ferryId }).ok) {
            setBuildStart(p.path[p.path.length - 1]);
            setPending(null);
          }
          break;
        case 'move':
          if (apply({ type: 'move', player: cur, path: p.path }).ok) setPending(null);
          break;
        case 'place':
          if (apply({ type: 'placeTrain', player: cur, at: p.at }).ok) {
            setPending(null);
            setMode('move');
          }
          break;
      }
    },
    [apply, cur],
  );

  const propose = useCallback(
    (p: Pending) => {
      if (p.ok && !settings.confirmBeforeCommit) commit(p);
      else setPending(p);
    },
    [commit, settings.confirmBeforeCommit],
  );

  // ------------------------------------------------------------- map taps
  const onTap = useCallback(
    (id: MilepostId | null) => {
      if (!canAct) return;
      if (id == null) {
        setPending(null);
        return;
      }
      if (effMode === 'place') {
        const city = model.cityAt.get(id);
        if (!city) {
          toast('Tap a city on your track to place your train');
          return;
        }
        propose({ kind: 'place', at: id, path: [id], ok: true, note: `Start your train in ${city.name}`, label: 'Start here' });
        return;
      }
      if (effMode === 'build') {
        if (buildStart == null || (id === buildStart && !pending)) {
          setBuildStart(id === buildStart ? null : id);
          setPending(null);
          return;
        }
        if (id === buildStart) {
          setPending(null);
          return;
        }
        const ferry = content.map.ferries.find(
          (f) => (f.ends[0] === buildStart && f.ends[1] === id) || (f.ends[1] === buildStart && f.ends[0] === id),
        );
        if (ferry) {
          const ok = ferry.cost <= budgetLeft && ferry.cost <= me.cash;
          propose({
            kind: 'ferry',
            ferryId: ferry.id,
            path: [buildStart, id],
            ok,
            note: ok ? `Build ${ferry.name} ferry for ${money(ferry.cost)}` : `${ferry.name} costs ${money(ferry.cost)} — over budget`,
            label: money(ferry.cost),
          });
          return;
        }
        const path = safe(() => findPath(content, state, cur, buildStart, id, 'build'), null);
        if (!path || path.length < 2) {
          toast('No buildable route from the selected start', 'error');
          setPending(null);
          return;
        }
        let cost = 0;
        let bad = false;
        let segs = 0;
        for (let i = 1; i < path.length; i++) {
          const a = path[i - 1];
          const b = path[i];
          if (state.track[edgeKeyOf(a, b)] !== undefined) continue;
          const c = safe(() => buildCost(content, state, cur, a, b), null);
          if (c == null) {
            bad = true;
            break;
          }
          cost += c;
          segs++;
        }
        const over = cost > budgetLeft || cost > me.cash;
        propose({
          kind: 'build',
          path,
          cost,
          ok: !bad && !over,
          label: bad ? 'blocked' : money(cost),
          note: bad
            ? 'That route crosses a segment you cannot build'
            : over
              ? `${money(cost)} — over this turn's budget (${money(Math.min(budgetLeft, me.cash))} left)`
              : `Build ${segs} segment${segs === 1 ? '' : 's'} for ${money(cost)} (${money(budgetLeft - cost)} left)`,
        });
        return;
      }
      // move
      const pos = me.position;
      if (pos == null || id === pos) {
        setPending(null);
        return;
      }
      let path = safe(() => findPath(content, state, cur, pos, id, 'move'), null);
      if (!path || path.length < 2) {
        toast('No route along track to there', 'error');
        setPending(null);
        return;
      }
      const r = reach?.get(id);
      if (r) {
        const left = movesLeft - r.cost;
        propose({
          kind: 'move',
          path,
          ok: true,
          label: `${left} left`,
          note: `Move ${r.cost}${r.fee ? ` · track fees ${money(r.fee)}` : ''} · ${left} moves left`,
        });
        return;
      }
      let i = path.length - 1;
      while (i > 0 && !reach?.has(path[i])) i--;
      if (i > 0) {
        const full = path.length - 1;
        path = path.slice(0, i + 1);
        const rr = reach!.get(path[i])!;
        propose({
          kind: 'move',
          path,
          ok: true,
          label: 'partway',
          note: `Too far (${full}) — move partway: ${rr.cost} moves${rr.fee ? `, fees ${money(rr.fee)}` : ''}`,
        });
      } else {
        setPending({ kind: 'move', path, ok: false, label: 'too far', note: `No moves left this turn` });
      }
    },
    [canAct, effMode, model, toast, propose, buildStart, pending, content, state, cur, budgetLeft, me, reach, movesLeft],
  );

  // ----------------------------------------------------------------- scene
  const selDem = selDemand && viewer != null ? contractById(content, selDemand.cardId)?.demands[selDemand.demandIndex] : undefined;
  const scene: MapScene = useMemo(() => {
    const preview: MapPreview | null = pending
      ? { kind: pending.kind, path: pending.path, label: pending.label, ok: pending.ok }
      : null;
    return {
      state,
      selected: effMode === 'build' && canAct ? buildStart : pending?.kind === 'place' ? pending.at : null,
      preview,
      reach: reachSet,
      reachColor: me.color,
      targetCities: selDem ? [selDem.cityId] : [],
      supplyCities: selDem ? (model.suppliers.get(selDem.goodId) ?? []).map((c) => c.id) : [],
      anim,
    };
  }, [state, effMode, canAct, buildStart, pending, reachSet, me.color, selDem, model, anim]);

  const focusCity = (cityId: string) => {
    const c = model.cityById.get(cityId);
    if (!c) return;
    setFocus({ milepost: c.milepost, nonce: Date.now() });
    setSheetOpen(false);
  };
  const locate = () => {
    const p = state.players[viewer ?? cur].position;
    if (p != null) setFocus({ milepost: p, nonce: Date.now() });
  };

  const endTurn = () => apply({ type: 'endTurn', player: cur });
  const phaseText =
    state.phase === 'initialBuild'
      ? `Opening ${state.initialIndex < state.players.length ? 1 : 2}/${rules.initialBuildTurns}`
      : over
        ? 'Game over'
        : `Turn ${state.turn.number}`;

  // ---------------------------------------------------------- above-sheet bar
  let bar: React.ReactNode = null;
  if (aiBusy) {
    bar = (
      <div className="ctx-bar">
        <span className="ctx-text">
          <PlayerChip name={me.name} color={me.color} seat={cur} small /> is playing…
        </span>
        <button className="btn btn-small" onClick={skipAi}>
          Skip ›
        </button>
      </div>
    );
  } else if (canAct && pending) {
    bar = (
      <div className={`ctx-bar${pending.ok ? '' : ' ctx-bad'}`}>
        <span className="ctx-text">{pending.note}</span>
        <button className="btn btn-small btn-ghost" onClick={() => setPending(null)}>
          Cancel
        </button>
        {pending.ok && (
          <button className="btn btn-small btn-primary" onClick={() => commit(pending)}>
            Confirm
          </button>
        )}
      </div>
    );
  } else if (canAct && state.phase === 'play' && cityHere && me.position != null) {
    bar = (
      <CityStrip
        content={content}
        state={state}
        city={cityHere}
        deliverable={deliverable}
        onPickup={(g) => apply({ type: 'pickup', player: cur, goodId: g })}
        onDeliver={(d) => apply({ type: 'deliver', player: cur, cardId: d.cardId, demandIndex: d.demandIndex as 0 | 1 | 2 })}
      />
    );
  } else if (canAct && effMode === 'build') {
    bar = (
      <div className="ctx-bar ctx-hint">
        <span className="ctx-text">
          {buildStart == null ? 'Build: tap a start milepost' : 'Now tap a destination'} · {money(budgetLeft)} left
        </span>
        {lock !== 'initial' && (
          <button className="btn btn-small btn-ghost" onClick={() => setMode('move')}>
            Move mode
          </button>
        )}
      </div>
    );
  } else if (canAct && effMode === 'place') {
    bar = (
      <div className="ctx-bar ctx-hint">
        <span className="ctx-text">Tap a city on your track to place your train</span>
      </div>
    );
  } else if (canAct && effMode === 'move' && state.phase === 'play') {
    bar = (
      <div className="ctx-bar ctx-hint">
        <span className="ctx-text">Move: tap a destination · {movesLeft} moves left</span>
        <button className="btn btn-small btn-ghost" onClick={() => setMode('build')}>
          Build mode
        </button>
      </div>
    );
  }

  return (
    <main className="screen game">
      <header className="topbar">
        <button className="btn btn-ghost btn-icon" onClick={() => setMenu(true)} aria-label="Menu">
          ☰
        </button>
        <div className="topbar-player">
          <PlayerChip name={me.name} color={me.color} seat={cur} kind={me.kind} />
          <span className="cash">{money(me.cash)}</span>
        </div>
        <div className="topbar-phase">
          <span>{phaseText}</span>
          {lock === 'initial' && <span className="pill">Build only</span>}
        </div>
      </header>

      <div className="map-area">
        <MapCanvas content={content} scene={scene} onTap={onTap} focus={focus} />
        {me.position != null && (
          <button className="fab" onClick={locate} aria-label="Centre on train">
            ⌖
          </button>
        )}
      </div>

      <section className={`sheet${sheetOpen ? ' open' : ''}`}>
        {bar}
        <div className="sheet-tabs" role="tablist">
          {(
            [
              ['contracts', 'Contracts'],
              ['train', 'Train'],
              ['actions', 'Actions'],
              ['log', 'Log'],
            ] as [Tab, string][]
          ).map(([t, label]) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              className={`tab${tab === t ? ' on' : ''}`}
              onClick={() => {
                if (tab === t) setSheetOpen((o) => !o);
                else {
                  setTab(t);
                  setSheetOpen(true);
                }
              }}
            >
              {label}
              {t === 'contracts' && deliverable.length > 0 && <span className="dot" />}
            </button>
          ))}
          <button className="btn btn-small btn-primary tab-end" disabled={!canAct} onClick={endTurn}>
            End turn
          </button>
        </div>
        {sheetOpen && (
          <div className="sheet-body">
            {tab === 'contracts' && (
              <ContractsPanel
                content={content}
                state={state}
                viewer={viewer}
                deliverable={deliverable}
                selected={selDemand}
                onSelect={setSelDemand}
                onFocusCity={focusCity}
              />
            )}
            {tab === 'train' && (
              <TrainPanel
                content={content}
                state={state}
                viewer={viewer}
                canAct={canAct && viewer === cur}
                onDump={(g) => apply({ type: 'dump', player: cur, goodId: g })}
                onLocate={locate}
              />
            )}
            {tab === 'actions' && (
              <ActionsPanel
                content={content}
                state={state}
                canAct={canAct}
                mode={mode}
                lock={lock}
                onMode={(m) => {
                  setMode(m);
                  setPending(null);
                }}
                onUpgrade={(to: TrainType) => apply({ type: 'upgrade', player: cur, to })}
                onDiscard={() => apply({ type: 'discardHand', player: cur })}
                onEndTurn={endTurn}
              />
            )}
            {tab === 'log' && (
              <>
                {aiLog.length > 0 && (
                  <div className="pad ai-log">
                    <h3 className="section-label">Recent AI turns</h3>
                    <ul>
                      {aiLog.slice(0, 6).map((l, i) => (
                        <li key={i}>{l}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <LogPanel content={content} state={state} />
              </>
            )}
          </div>
        )}
      </section>

      {menu && (
        <div className="overlay" onClick={() => setMenu(false)}>
          <div className="menu" onClick={(e) => e.stopPropagation()} role="menu">
            <button className="btn btn-big" onClick={() => setMenu(false)}>
              Resume
            </button>
            <button
              className="btn btn-big"
              onClick={() => {
                setMenu(false);
                setRulesOpen(true);
              }}
            >
              Rules
            </button>
            <button
              className="btn btn-big"
              onClick={() => exportGame(saveId).catch((e: Error) => toast(e.message, 'error'))}
            >
              Export save file
            </button>
            <button className="btn btn-big" onClick={onExit}>
              Save &amp; exit
            </button>
            <p className="hint">Your game saves automatically after every action.</p>
          </div>
        </div>
      )}

      {rulesOpen && (
        <div className="overlay overlay-page">
          <header className="page-head">
            <button className="btn btn-ghost" onClick={() => setRulesOpen(false)}>
              ‹ Back to game
            </button>
            <h1>Rules</h1>
          </header>
          <div className="page-body">
            <RulesBody />
          </div>
        </div>
      )}

      {over && !overDismissed && (
        <GameOver content={content} state={state} onHome={onExit} onNew={onNewGame} onViewMap={() => setOverDismissed(true)} />
      )}

      {needHandOff && <HandOff player={me} onReveal={() => setLastHuman(cur)} />}
    </main>
  );
}
