'use strict';
(() => {
  const stories = [
    ['A summer evening', 'Along the same Leeds street, people are winding down for the night. Their homes may cool at different speeds.'],
    ['A parent and child', 'Upstairs, a child turns over the pillow. The parent stays by the bed, waiting for the room to cool.'],
    ['An older resident', 'Across the street, an older resident settles with a glass of water. Getting to a cooler room can be difficult when moving around the home takes effort.'],
    ['A resident changes their routine', 'A person with a breathing condition changes when they open the window and when they go out. The same hot evening can change daily routines in different ways.'],
    ['A household pet', 'A dog settles on a cooler surface indoors.'],
    ['Same city. Different evenings.', 'Why can the heat linger in one home while another cools? Start with the streets outside.']
  ];
  const leadForStep = [-1, 0, 1, 2, 3, -1];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const ease = n => n * n * (3 - 2 * n);
  const make = (tag, klass, content) => {
    const node = document.createElement(tag);
    if (klass) node.className = klass;
    if (content) node.textContent = content;
    return node;
  };
  const script = document.currentScript;
  const streetUrl = new URL('assets/houses.png', script.src).href;
  for (const root of document.querySelectorAll('[data-heat-crowd]')) {
    root.classList.add('crowd-story');
    const stage = make('div', 'crowd-stage');
    stage.setAttribute('aria-hidden', 'true');
    const street = make('img','crowd-street');
    street.src = streetUrl;
    street.alt = '';
    const caption = make('div', 'crowd-caption');
    const label = make('strong');
    caption.append(label);
    stage.append(street, caption);
    const members = Array.from({length: 30}, (_, i) => {
      const figure = make('div', 'crowd-figure crowd-member');
      const art = (i * 7 + Math.floor(i / 12)) % 12;
      figure.style.backgroundPosition = (art % 4) * (100 / 3) + '% ' + Math.floor(art / 4) * 50 + '%';
      stage.append(figure);
      return figure;
    });
    const walker = make('div', 'crowd-figure crowd-walker');
    stage.append(walker);
    const leads = Array.from({length: 4}, (_, i) => {
      const figure = make('div', 'crowd-figure crowd-lead' + (i === 3 ? ' pet' : ''));
      if (i < 3) figure.style.backgroundPosition = (i % 2) * 100 + '% ' + Math.floor(i / 2) * 100 + '%';
      stage.append(figure);
      return figure;
    });
    const list = make('div', 'crowd-steps');
    const steps = stories.map(([title, copy], i) => {
      const step = make('article', 'crowd-step');
      step.id = 'heat-voice-' + (i + 1);
      const card = make('div', 'crowd-card');
      card.append(make('h3', '', title), make('p', '', copy));
      step.append(card);
      list.append(step);
      return step;
    });
    const jump = make('a', 'crowd-first', 'Skip the animation');
    jump.href = '#heat-voices-end';
    const note = make('p', 'crowd-note', 'Fictional illustrated scenes. Health context: Leeds Director of Public Health Annual Report 2025, pp. 38–43.');
    note.id = 'heat-voices-end';
    note.tabIndex = -1;
    root.append(jump, stage, list, note);

    function progress() {
      const anchor = stage.getBoundingClientRect().bottom + 12;
      const tops = steps.map(step => step.getBoundingClientRect().top);
      const last = tops.length - 1;
      if (anchor <= tops[0]) return 0;
      for (let i = 0; i < last; i++) {
        if (anchor < tops[i + 1]) return i + clamp((anchor - tops[i]) / (tops[i + 1] - tops[i]), 0, 1);
      }
      return last;
    }

    function draw() {
      let p = (typeof window.__CROWD_PROGRESS === 'number') ? window.__CROWD_PROGRESS : progress();
      if (motion.matches) p = Math.round(p);
      const lo = Math.floor(p);
      const hi = Math.min(lo + 1, stories.length - 1);
      const t = ease(p - lo);
      const focus = index => leadForStep[index] >= 0 ? 1 : 0;
      const split = mix(focus(lo), focus(hi), t);
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      const current = stories[Math.round(p)][0];
      if (label.textContent !== current) label.textContent = current;
      members.forEach((figure, i) => {
        const row = Math.floor(i / 10);
        const column = i % 10;
        const base = (column + .5) / 10 + Math.sin(i * 5.7) * .032;
        const bank = base < .5 ? base * .57 : 1 - (1 - base) * .57;
        const x = mix(base, bank, split) * width - figure.offsetWidth / 2;
        const y = -height * (.02 + (2 - row) * .085);
        figure.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + (.68 + row * .12) + ')';
        figure.style.opacity = String(mix(.83, .56, split));
        figure.style.filter = 'saturate(' + mix(.68,.25,split) + ')';
        figure.style.zIndex = row === 0 ? '0' : '1';
      });
      const stride = Math.floor(t * 18) % 6;
      const walkX = width * mix(.2,.41,t) - walker.offsetWidth / 2;
      walker.style.backgroundPosition = (stride % 3) * 50 + '% ' + (stride < 3 ? 0 : 100) + '%';
      walker.style.transform = 'translate(' + walkX + 'px,' + (-height * .035) + 'px)';
      walker.style.opacity = String(motion.matches ? 0 : .7 * Math.sin(Math.PI * t));
      leads.forEach((figure, i) => {
        const visibility = mix(Number(leadForStep[lo] === i), Number(leadForStep[hi] === i), t);
        const x = width * mix(i % 2 === 0 ? .27 : .73, .5, visibility) - figure.offsetWidth / 2;
        figure.style.opacity = String(visibility);
        figure.style.transform = 'translate(' + x + 'px,' + (-height * .06) + 'px) scale(' + mix(.66, 1, visibility) + ')';
      });
    }

    let pending = false;
    function schedule() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => { pending = false; draw(); });
    }
    addEventListener('scroll', schedule, {passive:true});
    addEventListener('resize', schedule, {passive:true});
    addEventListener('crowd-progress', schedule);
    motion.addEventListener('change',schedule);
    schedule();
  }
})();
