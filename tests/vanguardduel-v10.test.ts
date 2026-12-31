// @vitest-environment node
// @ts-nocheck The game modules are untyped.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as meta from '../meta.js';
import { REWARD, STEPS, completeTutorial, merge, placeCard, resumeAt, tutorialState } from '../tutorial.js';

const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('Vanguard Duel v10 tutorial', () => {
  let store;
  beforeEach(() => {
    store = {};
    vi.stubGlobal('localStorage', { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('has the 17 steps in order, each with a way forward', () => {
    expect(STEPS).toHaveLength(17);
    STEPS.forEach((s, i) => expect(s.id).toMatch(new RegExp(`^TUT_${String(i + 1).padStart(2, '0')}_`)));
    for (const s of STEPS.slice(0, -1)) expect(Boolean(s.button || s.until || s.press)).toBe(true);
  });

  it('waits for the real action on the hands-on steps', () => {
    const acted = STEPS.filter(s => s.verb).map(s => +s.id.slice(4, 6));
    expect(acted).toEqual([2, 4, 6, 7, 9, 13]);
    for (const s of STEPS.filter(s => s.verb)) { expect(s.button).toBeUndefined(); expect(s.use.length).toBeGreaterThan(0); }
  });

  it('opens for a new player but not for one who has already won a stage', () => {
    expect(meta.newProfile().tutorial).toEqual({ completed: false, skipped: false, rewarded: false, currentStepId: null, completedSteps: [] });
    const p = meta.newProfile();
    p.frontier = 5;
    meta.save(p);
    const old = JSON.parse(store['vanguardduel.v1']);
    delete old.tutorial;
    store['vanguardduel.v1'] = JSON.stringify(old);
    expect(meta.load().tutorial).toMatchObject({ completed: false, skipped: true, rewarded: false });
  });

  it('keeps progress in the save and drops anything invalid', () => {
    const p = meta.newProfile();
    p.tutorial.currentStepId = 'TUT_13_MARKET_HEROES';
    p.tutorial.completedSteps = ['TUT_01_WELCOME'];
    meta.save(p);
    expect(meta.load().tutorial).toEqual(p.tutorial);
    expect(tutorialState({ currentStepId: 'nope', completedSteps: ['x', 'TUT_02_MAP_NODE'], completed: 1 }))
      .toEqual({ completed: true, skipped: false, rewarded: false, currentStepId: null, completedSteps: ['TUT_02_MAP_NODE'] });
  });

  it('resumes where a reload leaves the player', () => {
    const go = (currentStepId, frontier, pendingDraft = null) => STEPS[resumeAt({ currentStepId }, { frontier, pendingDraft })].id;
    expect(go(null, 1)).toBe('TUT_01_WELCOME');
    expect(go('TUT_08_HP_AND_MATCHUP', 1)).toBe('TUT_02_MAP_NODE');
    expect(go('TUT_10_PLAY_FREE', 1, {})).toBe('TUT_12_LOOT_DRAFT');
    expect(go('TUT_12_LOOT_DRAFT', 2)).toBe('TUT_13_MARKET_HEROES');
    expect(go('TUT_16_EDIT_LOADOUT', 2)).toBe('TUT_16_EDIT_LOADOUT');
  });

  it('pays the welcome gold once, however often it is replayed', () => {
    const p = meta.newProfile();
    expect(completeTutorial(p)).toBe(REWARD);
    expect([p.gold, p.tutorial.completed, p.tutorial.completedSteps.length]).toEqual([250, true, 17]);
    meta.save(p);
    const again = meta.load();
    expect(completeTutorial(again)).toBe(0);
    expect(again.gold).toBe(250);
  });

  it('places the card on screen and off the lit control', () => {
    const view = { w: 360, h: 640 }, size = { w: 340, h: 170 };
    for (const hole of [{ x: 5, y: 570, w: 60, h: 60 }, { x: 10, y: 10, w: 340, h: 60 }, { x: 20, y: 240, w: 320, h: 110 }, { x: 150, y: 580, w: 200, h: 55 }]) {
      const spot = { ...placeCard(size, [hole], view), ...size };
      expect(hit(spot, hole)).toBe(false);
      expect(spot.x >= 0 && spot.y >= 0 && spot.x + spot.w <= view.w && spot.y + spot.h <= view.h).toBe(true);
    }
  });

  it('joins overlapping lit areas', () => {
    expect(merge([{ x: 0, y: 0, w: 10, h: 10 }, { x: 50, y: 0, w: 5, h: 5 }, { x: 5, y: 5, w: 10, h: 10 }]))
      .toEqual([{ x: 50, y: 0, w: 5, h: 5 }, { x: 0, y: 0, w: 15, h: 15 }]);
  });
});
