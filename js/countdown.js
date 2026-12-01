/* Hero countdown: one look per phase of the hackathon (times in config.js TIMELINE).
   Each phase shows what participants should be doing now and counts down to the next phase.
   The look of each phase lives in style.css under .cd-wrap[data-stage=…].
   Uses $, $$ from main.js. */
(() => {
  const wrap = $('#cd'); if (!wrap || typeof TIMELINE === 'undefined') return;
  const T = Object.fromEntries(Object.entries(TIMELINE).map(([k, v]) => [k, +new Date(v)]));
  const H = 36e5;
  // in order; each phase runs until the next one starts. Edit `brief` to change what participants are told.
  const STAGES = [
    { id: 'pre',     from: T.open,       c: '--spring', name: 'Registration',  label: 'Until kickoff',
      brief: 'Form a squad of 3–5 and register before kickoff.' },
    { id: 'kickoff', from: T.kickoff,    c: '--spring', name: 'Kickoff',       label: 'Until build day',
      brief: 'Join the opening ceremony, pick your track and lock in your idea. Workshops run tonight.' },
    { id: 'build',   from: T.build,      c: '--orchid', name: 'Build',         label: 'Until the final hour',
      brief: 'Build with your squad. Mentors are online, so ask early when you get stuck.' },
    { id: 'crunch',  from: T.submit - H, c: '--orchid', name: 'Final hour',    label: 'Until submissions close',
      brief: 'Stop adding features. Submit your project now: late entries are not accepted.' },
    { id: 'demo',    from: T.submit,     c: '--peach',  name: 'Demo Day',      label: 'Until the awards',
      brief: 'Finalists pitch to the judges at UNMC. Everyone else, come and cheer them on.' },
    { id: 'awards',  from: T.awards,     c: '--peach',  name: 'Awards',        label: 'Until we wrap up',
      brief: 'Winners are announced, then the Music Society plays us out.' },
    { id: 'done',    from: T.end,        c: '--peri',   name: "That's a wrap", label: '',
      brief: "Thanks for hacking with us. See you at NottsHack '28." }
  ];
  STAGES.forEach((s, i) => s.to = STAGES[i + 1] ? STAGES[i + 1].from : 0);
  const LIVE = STAGES.length - 1; // phases that count down (all but "done")
  const stageAt = t => STAGES.filter(s => t >= s.from).pop() || STAGES[0];

  const timer = $('.cd', wrap), track = $('.cd-track', wrap);
  track.innerHTML = '<li></li>'.repeat(LIVE);
  const boxes = $$('.cd > div', wrap), nums = $$('[data-cd]', wrap), segs = $$('li', track);
  const cl = v => Math.min(1, Math.max(0, v)), pad = n => String(n).padStart(2, '0');
  let cur = null, lastTxt = '';

  (function frame() {
    const t = Date.now(), s = stageAt(t), k = STAGES.indexOf(s);
    if (s !== cur) {
      cur = s; wrap.dataset.stage = s.id; wrap.style.setProperty('--sc', `var(${s.c})`);
      $('#cds').textContent = s.name; $('#cdb').textContent = s.brief; $('#cdl').textContent = s.label;
      $('#cdn').textContent = k < LIVE ? `Phase ${k + 1} of ${LIVE}` : '';
      timer.setAttribute('aria-label', s.label);
      segs.forEach((li, i) => { li.className = i < k ? 'past' : i === k ? 'now' : '' });
    }
    // remaining time in this phase; each tile's fill is how much of its unit is left (Days: of the whole phase)
    const ms = s.to ? Math.max(0, s.to - t) : 0, sec = ms / 1000;
    const v = [sec / 86400 | 0, sec % 86400 / 3600 | 0, sec % 3600 / 60 | 0, sec % 60 | 0];
    const txt = v.join(); if (txt !== lastTxt) { lastTxt = txt; nums.forEach((e, i) => e.textContent = pad(v[i])) }
    const f = [s.to ? ms / (s.to - s.from) : 0, sec % 86400 / 86400, sec % 3600 / 3600, sec % 60 / 60];
    boxes.forEach((b, i) => b.style.setProperty('--f', cl(f[i]).toFixed(4)));
    if (segs[k]) segs[k].style.setProperty('--f', cl(1 - f[0]).toFixed(4));
    requestAnimationFrame(frame);
  })();
})();
