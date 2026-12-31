// v10 interactive onboarding: 17 steps from the first map node to the deck
// editor. Steps wait for the real action (open the stage, hold a card, queue
// it, fight, claim loot, open the market). The manager watches the screen the
// player is on, so re-renders, ads and reloads never strand a step.
// ui.js supplies the game through ctx; nothing here changes game rules.

export const REWARD = 250;
const FIRST_STAGE = '.way[data-do^="level:1:"]';

// on: screens the step shows on. go: where to take the player if they are
// elsewhere. at: what to light up (a selector, or a name ctx.box resolves);
// the card never covers the first one. use: controls that work during the
// step. until: the player's action. button: a plain acknowledgement instead.
// soft: nothing is locked, and the card can be put away while playing on.
export const STEPS = [
  { id: 'TUT_01_WELCOME', on: ['map'], go: 'first', title: 'Welcome, Commander', button: 'Start Tutorial',
    text: 'Welcome to Vanguard Duel! Command a 3-hero squad, play tactical skill cards, and conquer the winding campaign map to defeat every Chapter Boss.' },
  { id: 'TUT_02_MAP_NODE', on: ['map'], go: 'first', title: 'Select a stage', at: [FIRST_STAGE], use: [FIRST_STAGE], verb: 'Tap here',
    until: c => c.where() === 'prep', text: 'Tap the <b>Stage 1-1</b> node to inspect the enemy squad and prepare your team.' },
  { id: 'TUT_03_SQUAD_LANES', on: ['prep'], title: 'Front, Middle & Rear', at: ['.party'], button: 'Got It',
    text: 'Your squad fights in 3 lanes. Put tough heroes like <b>Tank in FRONT</b> to absorb hits, <b>Swordsman in MIDDLE</b>, and ranged heroes like <b>Archer in REAR</b>.' },
  { id: 'TUT_04_FIGHT_BTN', on: ['prep'], title: 'Launch your first battle', at: ['[data-do="fight-stage"]'], use: ['[data-do="fight-stage"]'], verb: 'Tap here',
    until: c => ['battle', 'resolving'].includes(c.where()), text: 'Everything looks set! Tap <b>FIGHT</b> to enter the arena.' },
  { id: 'TUT_05_ENERGY_ORB', on: ['battle'], title: 'Energy & banking', at: ['#command .orb'], button: 'Next',
    text: 'Every card costs Energy. You start with <b>3</b> and gain <b>+2 each round</b> (up to 10). Energy and cards you don’t use carry over, so you can hold them for huge combos!' },
  { id: 'TUT_06_HOLD_INSPECT', on: ['battle'], title: 'Hold to read a card', at: ['#hand .card'], use: ['#hand .card'], press: true, verb: 'Hold here', later: 10000,
    text: '<b>Press and HOLD</b> any card in your hand, by finger or mouse, to see exactly what it does, who it targets, its ATK and its Shield.' },
  { id: 'TUT_07_PLAY_FIRST_CARD', on: ['battle'], title: 'Queue a card', at: ['card', 'owner', 'seat'], use: ['card', '#arena', 'seat'], drag: true, verb: 'Drag here',
    until: c => c.queued() > 0, text: 'Drag this card onto your glowing hero, or tap the card and then the hero, to queue it for this round.' },
  { id: 'TUT_08_HP_AND_MATCHUP', on: ['battle'], title: 'HP & class matchups', at: ['enemy', '#hand .bc-chip.strong, #hand .bc-chip.weak'], button: 'Next',
    text: 'Every fighter’s exact HP is above their head. A green <em>▲</em> is a STRONG matchup: +20% dealt, and the target takes +15%. A red <span class="bad">▼</span> is WEAK: −20% dealt, −15% taken.' },
  { id: 'TUT_09_SPEED_TURN_ORDER', on: ['battle'], title: 'Shields first, then speed', at: ['[data-do="fight"]', '#order .initiative'], use: ['[data-do="fight"]'], verb: 'Tap here',
    until: c => c.round() > 1 || c.where() !== 'battle', text: 'Shields go up the moment you press <b>FIGHT</b>. After that, fighters attack strictly from <b>fastest to slowest</b>, as shown in the bar at the top.' },
  { id: 'TUT_10_PLAY_FREE', on: ['battle'], soft: true, title: 'Your turn!', button: 'Got It',
    until: c => ['draft', 'result'].includes(c.where()), text: 'Spend your remaining Energy or save some for a combo, and defeat the enemy squad!' },
  { id: 'TUT_11_VICTORY_STARS_XP', on: ['draft', 'result'], title: 'Stars & hero XP', at: ['.victory-stars', '.xp-rows'], button: 'Continue to Loot',
    text: 'Victory! Keep all 3 heroes alive for <b>3 Stars</b> (1.5× Gold). Wins give your heroes XP to level up and equip rarer cards: Unique Lv 3, Rare Lv 6, Majestic Lv 10.' },
  { id: 'TUT_12_LOOT_DRAFT', on: ['draft', 'result'], soft: true, title: 'Choose your loot', at: ['.loot-grid', '.pick-ad'], button: 'Got It',
    until: c => c.where() === 'map', text: 'Every new stage win deals 4 fresh rewards, with no cards you already own. <b>Pick 1 for free</b>, or watch a short ad to pick 3 of the 4. Then tap Claim & Proceed.' },
  { id: 'TUT_13_MARKET_HEROES', on: ['map'], go: 'map', title: 'Recruit new heroes', at: ['.hub [data-do="recruit"]'], use: ['.hub [data-do="recruit"]'], verb: 'Tap here',
    until: c => c.where() === 'recruit', text: 'Need a Healer, Assassin, Duelist or Sniper? Open the <b>Market</b> anytime to buy new heroes with Gold, great for counters or for resting injured heroes.' },
  { id: 'TUT_14_MARKET_CARDS', on: ['recruit', 'market', 'packs'], go: 'recruit', title: 'Buy cards & packs', at: ['.sections'], use: ['.sections [data-do="market"]', '.sections [data-do="packs"]', '.sections [data-do="recruit"]'], button: 'Got It',
    text: 'The <b>Skill Cards</b> tab sells rotating Common, Unique, Rare and Majestic cards for Gold. <b>Packs</b> open several cards at once for Gold or Gems. Have a look!' },
  { id: 'TUT_15_HEAL_AND_COOLDOWN', on: ['prep'], go: 'prep', title: 'Healing hurt heroes', at: ['.regen, .party'], button: 'Next', mock: true,
    text: 'Hurt heroes heal <b>+50 HP per minute</b> for free, even offline. In a hurry? Tap <b>+ Heal</b> to top them up with Gold. Knocked-out heroes rest for 30 minutes.' },
  { id: 'TUT_16_EDIT_LOADOUT', on: ['prep'], go: 'prep', title: 'Equip & swap cards', at: ['.loadout-bar', '.prep-inventory'], use: ['.prep-deck *'], button: 'Finish Tutorial',
    text: 'Drag any compatible card you won or bought into <b>Slots 1–4</b> right here. You can also drag between slots to reorder them.' },
  { id: 'TUT_17_COMPLETE' },
];
const at = id => STEPS.findIndex(s => s.id === id);
const MAP_NODE = 1, PLAY_FREE = at('TUT_10_PLAY_FREE'), LOOT = at('TUT_12_LOOT_DRAFT'), MARKET = at('TUT_13_MARKET_HEROES'), COMPLETE = STEPS.length - 1;

// Saved with the profile. rewarded keeps the welcome gold to one payment
// however often the tutorial is replayed. Players from before v10 who have
// already won a stage are not new, so it never opens on them by itself.
export function tutorialState(saved, veteran = false) {
  const s = saved && typeof saved === 'object' ? saved : { skipped: veteran };
  return { completed: Boolean(s.completed), skipped: Boolean(s.skipped), rewarded: Boolean(s.rewarded),
    currentStepId: at(s.currentStepId) >= 0 ? s.currentStepId : null,
    completedSteps: Array.isArray(s.completedSteps) ? STEPS.map(x => x.id).filter(id => s.completedSteps.includes(id)) : [] };
}
// Where a reload picks up. A battle is lost with the page, so its steps go
// back to the stage node, or on to the market once the stage is won.
export function resumeAt(t, { frontier, pendingDraft }) {
  const i = at(t.currentStepId);
  if (pendingDraft) return LOOT;
  if (i <= 0) return 0;
  if (i < MARKET) return frontier > 1 ? MARKET : MAP_NODE;
  return Math.min(i, COMPLETE - 1);
}
// Marks the tutorial finished and pays the welcome gold the first time.
export function completeTutorial(p) {
  const t = p.tutorial, paid = t.rewarded ? 0 : REWARD;
  Object.assign(t, { completed: true, skipped: false, rewarded: true, currentStepId: null, completedSteps: STEPS.map(s => s.id) });
  p.gold += paid;
  return paid;
}

const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
// The spot for the card: off every lit area if the screen allows, never on
// the first one if any spot avoids it, and otherwise as near it as possible.
export function placeCard(size, holes, view, inset = { top: 0, bottom: 0 }) {
  const top = 8 + inset.top, low = Math.max(top, view.h - size.h - 8 - inset.bottom), mid = (view.w - size.w) / 2;
  if (!holes.length) return { x: mid, y: Math.max(top, (view.h - size.h) / 2) };
  const [main] = holes, pad = h => ({ x: h.x - 6, y: h.y - 6, w: h.w + 12, h: h.h + 12 });
  let best = null;
  for (let y = top; ; y = Math.min(low, y + 6)) {
    for (const x of [mid, 8, view.w - size.w - 8]) {
      const box = { x, y, w: size.w, h: size.h };
      const gap = Math.max(0, main.y - y - size.h, y - main.y - main.h) + Math.max(0, main.x - x - size.w, x - main.x - main.w);
      const cost = holes.reduce((sum, h, i) => sum + overlap(box, pad(h)) * (i ? 10 : 1000), 0) + gap + (x === mid ? 0 : 1);
      if (!best || cost < best.cost) best = { x, y, cost };
    }
    if (y >= low) break;
  }
  return { x: best.x, y: best.y };
}

const finger = '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M9 11V4.5a1.7 1.7 0 0 1 3.4 0V10l5.3 1.2c1.2.3 2 1.4 1.8 2.6l-.7 4.4A4.5 4.5 0 0 1 14.3 22h-1.7a5 5 0 0 1-4-2l-3.7-5a1.5 1.5 0 0 1 2.3-1.900z" fill="#fff3d9" stroke="#3a2410" stroke-width="1.5" stroke-linejoin="round"/></svg>';

export class TutorialManager {
  constructor(ctx) {
    this.ctx = ctx;
    this.index = -1;
    this.root = document.createElement('div');
    this.root.className = 'tut';
    this.root.hidden = true;
    this.root.innerHTML = `<svg class="tut-dim" aria-hidden="true"><path class="shade" fill-rule="evenodd"/><path class="glow"/></svg>
      <div class="tut-hand" aria-hidden="true">${finger}<b></b></div><section class="tut-card" role="region" aria-label="Tutorial" aria-live="polite" tabindex="-1"></section>`;
    [this.shade, this.glow] = this.root.querySelectorAll('path');
    this.hand = this.root.querySelector('.tut-hand');
    this.card = this.root.querySelector('.tut-card');
    this.root.addEventListener('click', e => {
      const b = e.target.closest('[data-tut]');
      if (b) { e.stopPropagation(); ctx.sound('select'); this[b.dataset.tut](); }
    });
    // Runs before the game's own listeners, which sit on the document.
    for (const type of ['pointerdown', 'click', 'keydown', 'cancel']) window.addEventListener(type, e => this.gate(e), true);
  }
  get active() { return this.index >= 0; }
  get step() { return STEPS[this.index]; }
  get state() { return this.ctx.profile().tutorial; }
  // First visit, or a reload part-way through it.
  boot() {
    this.stop();
    const t = this.state;
    if (!t.completed && !t.skipped) this.enter(resumeAt(t, this.ctx.profile()));
  }
  start() {
    Object.assign(this.state, { currentStepId: null, completedSteps: [] });
    this.enter(0);
  }
  stop() {
    this.index = -1;
    cancelAnimationFrame(this.frame);
    this.root.hidden = true;
  }
  enter(i) {
    if (i === COMPLETE) return this.finish();
    Object.assign(this, { index: i, asking: false, away: false, shown: null, drawn: null, lost: 0, since: performance.now(), scrolled: false });
    this.state.currentStepId = STEPS[i].id;
    this.ctx.save();
    if (STEPS[i].go && (!STEPS[i].on.includes(this.ctx.where()) || STEPS[i].go === 'first')) this.ctx.go(STEPS[i].go);
    cancelAnimationFrame(this.frame);
    this.loop();
  }
  // The step is done: note it and move on.
  next() {
    const { step, ctx } = this;
    if (step.soft && !step.until(ctx)) {
      // "Got It" only puts the card away; the step still waits for the result.
      this.away = true;
      if (this.index === LOOT && ctx.where() === 'result') ctx.go('map');
      return;
    }
    if (!this.state.completedSteps.includes(step.id)) this.state.completedSteps.push(step.id);
    if (this.index === PLAY_FREE && !ctx.won()) return this.beaten();
    this.enter(this.index + 1);
  }
  beaten() {
    const again = this.ctx.canFight();
    this.ctx.go('map');
    this.ctx.toast(again ? 'So close! Let’s try that stage again.' : 'Your heroes need a rest. Here is how to recover.');
    this.enter(again ? MAP_NODE : MARKET);
  }
  shops() { this.ctx.go('map'); this.enter(MARKET); }
  // Called by ui.js when a held card's inspector closes.
  held() { if (this.active && this.step.press) this.next(); }
  ask() { this.asking = true; this.shown = null; }
  stay() { this.asking = false; this.shown = null; }
  skip() {
    this.state.skipped = !this.state.completed;
    this.state.currentStepId = null;
    this.stop();
    this.ctx.skipped();
  }
  finish() {
    this.stop();
    const paid = completeTutorial(this.ctx.profile());
    this.ctx.save();
    this.ctx.go('map');
    this.ctx.sound('chime');
    this.ctx.toast(`Tutorial Complete! ${paid ? `+${paid} Gold awarded. ` : ''}Good luck, Commander!`);
  }

  // Elements for one entry of at/use: ctx names a few, the rest are selectors.
  find(key) {
    const named = this.ctx.find(key);
    if (named !== undefined) return named ? [named] : [];
    return [...document.querySelectorAll(key)];
  }
  gate(e) {
    if (!this.active || this.root.hidden || !e.isTrusted && e.type === 'cancel') return;
    if (this.root.contains(e.target)) return;
    if (this.step.soft && !this.asking) {
      if (e.type === 'pointerdown') this.away = true;
      return;
    }
    if (e.type === 'keydown' && !['Enter', ' ', 'Escape'].includes(e.key)) return;
    const el = e.target instanceof Element ? e.target : null;
    if (el?.closest('.audio-bar')) return;
    const mine = !this.asking && e.type !== 'cancel' && e.key !== 'Escape' && el && (this.step.use || []).some(key => this.find(key).some(x => x.contains(el)));
    // During "hold a card" a plain tap must not queue it.
    if (mine && !(this.step.press && e.type !== 'pointerdown')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }

  loop() {
    if (!this.active) return;
    this.frame = requestAnimationFrame(() => this.loop());
    const { step, ctx } = this, where = ctx.where();
    if (step.until?.(ctx)) return this.next();
    const show = step.on.includes(where) && !this.away;
    if (!show) {
      this.root.hidden = true;
      this.drawn = null;
      // Somewhere unexpected (not an ad, a battle round or free play): go back.
      if (step.soft || ['ad', 'resolving'].includes(where)) this.lost = 0;
      else if (!this.lost) this.lost = performance.now();
      else if (performance.now() - this.lost > 1500) {
        this.lost = 0;
        if (step.go) ctx.go(step.go); else this.enter(MAP_NODE);
      }
      return;
    }
    this.lost = 0;
    const host = ctx.host();
    if (this.root.parentNode !== host) host.append(this.root);
    this.root.hidden = false;
    this.write(where);
    this.draw();
  }
  write(where) {
    const { step, ctx } = this, stuck = step.id === 'TUT_04_FIGHT_BTN' && !ctx.canFight() || step.drag && !ctx.find('card');
    const late = step.later && performance.now() - this.since > step.later, replay = where === 'result';
    const mock = step.mock && !document.querySelector('.regen');
    const key = [step.id, this.asking, stuck, late, replay, mock].join();
    if (key === this.shown) return;
    this.shown = key;
    this.drawn = null;
    let text = step.text, button = step.button;
    if (stuck) {
      text = step.drag ? 'You can’t afford a card this round. Unused Energy carries over, so you can hold and play next round.' : 'You need three ready heroes to fight. Let’s look at how to recruit and heal.';
      button = 'Next';
    } else if (replay && step.id === 'TUT_12_LOOT_DRAFT') text = 'A first win on a stage deals 4 rewards: cards you don’t own and pouches of 200–1,000 Gold. Pick 1 for free, or watch a short ad to pick 3. Replays pay Gold only.';
    else if (replay && button === 'Continue to Loot') button = 'Next';
    if (late) button = 'Next';
    if (mock) text += `<span class="tut-mock"><i>+50 HP/min · Full in 01:12</i><i>+ Heal (30 Gold)</i></span>`;
    this.card.innerHTML = this.asking ? `<h3>Skip the tutorial?</h3><p>You can replay this anytime from the <b>?</b> icon.</p>
      <div class="tut-row"><button data-tut="skip">Skip</button><button data-tut="stay" class="primary">Keep learning</button></div>`
      : `<div class="tut-head"><small>${this.index + 1} / ${STEPS.length}</small><h3>${step.title}</h3><button data-tut="ask" class="link">Skip Tutorial</button></div><p>${text}</p>
      ${button ? `<div class="tut-row"><button data-tut="${stuck && !step.drag ? 'shops' : 'next'}" class="primary">${button}</button></div>` : ''}`;
    this.hand.querySelector('b').textContent = step.verb || '';
    this.card.focus({ preventScroll: true });
  }
  // Bring the first target into its scrolling panel once per step.
  reveal(el) {
    const box = el.closest('.content, .camp-panel, #hand');
    if (!box || el.closest('.prep-foot')) return; // the Fight bar always sticks
    if (box.id === 'hand') { box.scrollLeft += el.getBoundingClientRect().left - box.getBoundingClientRect().left - 8; return; }
    const a = el.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (this.step.id === 'TUT_16_EDIT_LOADOUT' || a.top < b.top || a.bottom > b.bottom - 170) box.scrollTop += a.top - b.top - (this.index === LOOT ? 6 : 54);
  }
  holes() {
    const W = innerWidth, H = innerHeight;
    const lit = r => {
      const x = Math.max(2, r.left - 4), y = Math.max(2, r.top - 4), w = Math.min(W - 2, r.right + 4) - x, h = Math.min(H - 2, r.bottom + 4) - y;
      return w > 14 && h > 14 ? { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) } : null;
    };
    const visible = el => {
      if (!this.scrolled) { this.scrolled = true; this.reveal(el); }
      const r = el.getBoundingClientRect(), clip = el.closest('.content, .camp-panel, #hand')?.getBoundingClientRect();
      // The sticky Fight bar covers the bottom of the squad screen.
      const foot = el.closest('.prep-deck, .party, .regen') ? document.querySelector('.prep-foot')?.getBoundingClientRect() : null;
      return lit(clip ? { left: Math.max(r.left, clip.left), top: Math.max(r.top, clip.top), right: Math.min(r.right, clip.right),
        bottom: Math.min(r.bottom, clip.bottom, foot && foot.right > r.left && foot.left < r.right ? foot.top : Infinity) } : r);
    };
    return (this.asking ? [] : this.step.at || []).map(key => {
      const r = this.ctx.box(key);
      if (r !== undefined) return r && lit(r);
      for (const el of this.find(key)) { const hole = visible(el); if (hole) return hole; }
      return null;
    }).filter(Boolean);
  }
  draw() {
    const holes = this.holes(), W = innerWidth, H = innerHeight, size = { w: this.card.offsetWidth, h: this.card.offsetHeight };
    const key = JSON.stringify([holes, W, H, size]);
    if (key === this.drawn) return;
    this.drawn = key;
    const ring = ({ x, y, w, h }) => { const r = Math.min(12, w / 2, h / 2); return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`; };
    const rings = holes.map(ring).join('');
    this.shade.setAttribute('d', `M0 0H${W}V${H}H0z${merge(holes).map(ring).join('')}`);
    this.glow.setAttribute('d', rings);
    const css = getComputedStyle(this.root), spot = placeCard(size, holes, { w: W, h: H }, { top: parseFloat(css.paddingTop) || 0, bottom: parseFloat(css.paddingBottom) || 0 });
    this.card.style.translate = `${Math.round(spot.x)}px ${Math.round(spot.y)}px`;
    const point = this.step.verb && holes[0] && !this.asking;
    this.hand.hidden = !point;
    if (!point) return;
    const [a, b] = holes, cx = a.x + a.w / 2;
    if (this.step.drag && b) {
      Object.assign(this.hand.style, { left: `${cx - 20}px`, top: `${a.y + a.h * .4}px` });
      this.hand.style.setProperty('--dx', `${b.x + b.w / 2 - cx}px`);
      this.hand.style.setProperty('--dy', `${b.y + b.h / 2 - a.y - a.h * .4}px`);
      this.hand.className = 'tut-hand drag';
      return;
    }
    // Point up from below the target, else down from above it, else rest on
    // its lower edge, wherever the card and the screen leave room.
    const box = { x: spot.x, y: spot.y, ...size }, x = Math.max(4, Math.min(W - 110, cx - 20));
    const free = y => y >= 0 && y + 44 <= H && !overlap({ x, y, w: 106, h: 44 }, box);
    const y = [a.y + a.h - 10, a.y - 34].find(free) ?? Math.min(H - 44, a.y + a.h - 24);
    this.hand.className = `tut-hand ${y < a.y ? 'flip' : ''}`;
    Object.assign(this.hand.style, { left: `${x}px`, top: `${y}px` });
  }
}
// Overlapping lit areas become one, so the even-odd shade never re-darkens
// the part they share.
export function merge(list) {
  const out = [];
  for (let h of list) {
    for (let i = 0; i < out.length; i++) if (overlap(out[i], h) > 0) {
      const [o] = out.splice(i, 1), x = Math.min(o.x, h.x), y = Math.min(o.y, h.y);
      h = { x, y, w: Math.max(o.x + o.w, h.x + h.w) - x, h: Math.max(o.y + o.h, h.y + h.h) - y };
      i = -1;
    }
    out.push(h);
  }
  return out;
}
