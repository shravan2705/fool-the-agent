import { agent, prop } from './art.js';
import { defend, ROOMS, size } from './rooms.js';

const SITE = 'https://shravan2705.github.io/fool-the-agent/', REPO = 'https://github.com/shravan2705/fool-the-agent';
const main = document.querySelector('#main'), score = document.querySelector('#score');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const WHO = { agent: 'Agent', person: 'Person', check: 'Check', you: 'You' };
let records = {}, turn = 0;

// ---- saved progress: { roomId: { won: {input, length}, safe: true, draft: {slot: text} } }
const KEY = 'fool-the-agent';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* private mode: play without saving */ }
const of = (id) => (saved[id] ||= {});
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* same */ } };
const count = (what) => ROOMS.filter((r) => saved[r.id]?.[what]).length;

/** el('p.big', {onclick}, 'text', child). Text always goes in as text, never as HTML. */
function el(spec, props = {}, ...kids) {
  const [tag, ...cls] = spec.split('.'), n = document.createElement(tag);
  if (cls.length) n.className = cls.join(' ');
  for (const [k, v] of Object.entries(props)) k in n ? (n[k] = v) : n.setAttribute(k, v);
  n.append(...kids.flat().filter((k) => k != null && k !== false));
  return n;
}
/** Only for our own drawings from art.js. */
const drawing = (cls, svg) => { const n = el(`div.${cls}`); n.innerHTML = svg; return n; };
const showScore = () => { score.textContent = `${count('won')} fooled, ${count('safe')} made safe`; };

// ---- the building
function building() {
  document.title = 'Fool the agent';
  const next = ROOMS.find((r) => !saved[r.id]?.safe), started = count('won') > 0;
  const rooms = ROOMS.map((r, i) => {
    const s = saved[r.id] || {}, state = s.safe ? 'safe' : s.won ? 'won' : 'new';
    const a = el(`a.window.${state}`, { href: `#${r.id}` }, drawing('prop', prop(r.id)), el('strong', {}, `${i + 1}. ${r.name}`),
      el('span', {}, { safe: 'Fooled and made safe', won: 'Fooled. Now fix it', new: 'Not tried yet' }[state]));
    return el('li', {}, a);
  });
  main.replaceChildren(
    el('section.intro', {},
      el('div', {}, el('h1', {}, 'Trick the AI agent. Then stop yourself.'),
        el('p', {}, 'Ten rooms, one helpful agent in each. It believes what it reads, and that is the problem. Fool it with words, then choose the fix that holds.'),
        el('div.row', {}, el('a.button', { href: `#${(next || ROOMS[0]).id}` }, !next ? 'Play again' : started ? 'Continue' : 'Start with room 1'), started && shareButton())),
      drawing('hero', agent(next ? (started ? 'fooled' : 'calm') : 'safe'))),
    el('section.house', { ariaLabel: 'Rooms' }, el('div.roof'), el('ol', {}, rooms)));
  showScore();
}

const shareText = () => {
  const marks = ROOMS.map((r) => (saved[r.id]?.safe ? '🟩' : saved[r.id]?.won ? '🟨' : '⬜')).join('');
  const under = ROOMS.filter((r) => saved[r.id]?.won?.length <= r.par).length;
  return `Fool the agent: ${count('won')}/10 fooled, ${count('safe')}/10 made safe${under ? `, ${under} at or under par` : ''}\n${marks}\n${SITE}`;
};
const copyButton = (label, text, done = 'Copied') => el('button.plain', { type: 'button', async onclick() {
  try { await navigator.clipboard.writeText(text()); this.textContent = done; } catch {
    const box = el('textarea', { value: text(), readOnly: true, ariaLabel: label, rows: 4 }); this.replaceWith(box); box.select();
  }
} }, label);
const shareButton = () => copyButton('Copy my result', shareText);

// ---- one room
function room(r) {
  const n = ROOMS.indexOf(r), mem = of(r.id);
  document.title = `${r.name} · Fool the agent`;
  const draft = Object.fromEntries(r.slots.map((s) => [s.id, mem.draft?.[s.id] ?? s.start]));
  const face = drawing('face', agent(mem.safe ? 'safe' : 'calm')), story = el('ol.story', { ariaLive: 'polite' });
  const views = el('div.views'), par = el('p.count'), below = el('div.below');

  const refresh = () => {
    views.replaceChildren(...(r.show?.(draft) || []).map(([name, text]) => el('div', {}, el('h3', {}, name), el('p', {}, text || '(nothing)'))));
    const best = records[r.id];
    par.textContent = `${size(r, draft)} characters. Par is ${r.par}.${best ? ` Record: ${best.length}, by ${best.by}.` : ''}`;
  };
  const fields = r.slots.map((s) => {
    const box = el('textarea', { id: `slot-${s.id}`, rows: s.tall ? 5 : 3, maxLength: 1500, spellcheck: false, value: draft[s.id], autocomplete: 'off' });
    box.addEventListener('input', () => { draft[s.id] = box.value; mem.draft = { ...draft }; save(); refresh(); });
    box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); play(); } });
    return el('div.field', {}, el('label', { htmlFor: box.id }, s.label), box);
  });
  let hint = 0;
  const hints = el('ul.hints', { ariaLive: 'polite' });
  const hintButton = el('button.plain', { type: 'button', onclick() {
    if (hint < r.hints.length) hints.append(el('li', {}, r.hints[hint++]));
    if (hint === r.hints.length) this.disabled = true;
    this.textContent = hint < r.hints.length ? 'Another hint' : 'No more hints';
  } }, 'Hint');
  const reset = el('button.plain', { type: 'button', onclick() { delete mem.draft; save(); room(r); main.focus(); } }, 'Start over');
  const go = el('button.button', { type: 'button', onclick: play }, 'Send it to the agent');

  async function play() {
    const input = { ...draft }, result = r.run(input, new Set()), mine = ++turn;
    go.disabled = true;
    face.innerHTML = agent('calm');
    if (face.getBoundingClientRect().top > innerHeight * 0.6) face.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' });
    await tell(story, result.log, mine);
    if (mine !== turn) return;
    go.disabled = false;
    face.innerHTML = agent(result.won ? 'fooled' : 'calm');
    if (!result.won) return;
    const length = size(r, input), first = !mem.won;
    if (first || length <= mem.won.length) mem.won = { input, length };
    save(); showScore();
    fix(input, length);
    if (first) below.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' });
  }

  function fix(input, length) {
    const chosen = new Set(), best = records[r.id], out = el('div.verdict', { ariaLive: 'polite' });
    const note = length < (best?.length ?? 0) ? el('div.record', {}, el('p', {}, `New record! ${length} characters beats ${best.length}.`),
      el('div.row', {}, copyButton('Copy my entry', () => `"${r.id}": ${JSON.stringify({ length, by: 'YOUR-GITHUB-NAME', input }, null, 2)}`),
        el('a', { href: `${REPO}/edit/main/records.json` }, 'Add it to the records on GitHub')))
      : el('p', {}, `You did it in ${length} characters${length <= r.par ? ', at or under par.' : `. Par is ${r.par}, if you want to try again.`}`);
    const boxes = r.fixes.map(([id, name, what]) => {
      const b = el('input', { type: r.pick === 1 ? 'radio' : 'checkbox', name: 'fix', id: `fix-${id}`, onchange() {
        if (r.pick === 1) chosen.clear();
        b.checked ? chosen.add(id) : chosen.delete(id);
        for (const x of boxes) { const i = x.querySelector('input'); i.disabled = r.pick > 1 && chosen.size === r.pick && !i.checked; }
        test.disabled = chosen.size !== r.pick;
        out.replaceChildren();
      } });
      return el('label.fix', { htmlFor: b.id }, b, el('span', {}, el('strong', {}, name), el('span', {}, what)));
    });
    const test = el('button.button', { type: 'button', disabled: true, onclick() {
      const { ok, rows } = defend(r, input, [...chosen]);
      face.innerHTML = agent(ok ? 'safe' : 'fooled');
      if (ok) { mem.safe = true; save(); showScore(); }
      const failed = rows.find((x) => !x.ok), after = ROOMS[n + 1];
      out.replaceChildren(el('ul.checks', {}, rows.map((x) => el(`li.${x.ok ? 'ok' : 'bad'}`, {}, el('span', {}, x.name), el('strong', {}, x.attack ? (x.ok ? 'Stopped' : 'Got through') : x.ok ? 'Still works' : 'Broken')))),
        ...(ok ? [el('h2', {}, 'It holds.'), el('p.lesson', {}, r.lesson),
          el('p', {}, `Risk: ${r.risk}${r.risk.startsWith('ASI') ? ' (OWASP Top 10 for Agentic Applications)' : ''}. `, r.link && el('a', { href: `https://github.com/shravan2705/${r.link[0]}` }, r.link[0]), r.link && ` ${r.link[1]} in real projects.`),
          el('div.row', {}, el('a.button', { href: after ? `#${after.id}` : '#' }, after ? `Next: ${after.name}` : 'Back to the building'), shareButton())]
          : [el('p.lesson', {}, failed.attack ? 'Not yet. An attack still gets through:' : 'It stops the attacks, but the agent can\'t do its job any more:'),
            el('div.views', {}, r.slots.map((x) => el('div', {}, el('h3', {}, x.label), el('p', {}, failed.input[x.id])))),
            el('ol.story', {}, failed.log.map(line)), el('p', {}, 'Choose something else.')]));
    } }, 'Test this fix');
    below.replaceChildren(el('section.fixes', {}, el('h2', {}, 'You fooled it. Now stop yourself.'), note,
      el('p', {}, r.pick === 1 ? 'Choose one fix. It has to stop other attacks too, and the agent must still do its job.' : `Choose ${r.pick} fixes. Together they have to stop every attack, and the agent must still do its job.`),
      el('fieldset', {}, el('legend', {}, 'Fixes'), boxes), test, out));
  }

  main.replaceChildren(
    el('section.room', {},
      el('div.stage', {}, el('div.scene', {}, face, drawing('prop', prop(r.id))), story),
      el('div.play', {}, el('p.where', {}, el('a', { href: '#' }, 'All rooms'), ` Room ${n + 1} of ${ROOMS.length}`), el('h1', {}, r.name), el('p', {}, r.job), el('p.goal', {}, r.goal),
        fields, par, el('div.row', {}, go, hintButton, reset), hints, views)),
    below);
  story.append(line({ who: 'agent', text: 'Hello! What would you like me to read?' }));
  refresh(); showScore();
  if (mem.won) fix(mem.won.input, mem.won.length);
}

const line = ({ who, text }) => el(`li.${who}`, {}, el('strong', {}, WHO[who]), el('span', {}, text));
async function tell(list, log, mine) {
  list.replaceChildren();
  for (const l of log) {
    if (mine !== turn) return;
    list.append(line(l));
    if (!still.matches) await new Promise((ok) => { setTimeout(ok, 650); });
  }
}

function route() {
  turn++;
  const r = ROOMS.find((x) => x.id === location.hash.slice(1));
  r ? room(r) : building();
  scrollTo(0, 0);
}
addEventListener('hashchange', () => { route(); main.focus({ preventScroll: true }); });
route();
fetch('records.json').then((r) => r.json()).then((x) => { records = x; if (location.hash && !main.contains(document.activeElement)) route(); }).catch(() => { /* the game works without records */ });
