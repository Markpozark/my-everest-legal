// The phone plays the screen for the step you are reading. On a computer one
// phone stays put beside the text; on a phone each step has its own.
(() => {
  const steps = [...document.querySelectorAll('.step')];
  const phones = steps.map((s) => s.querySelector('.phone'));
  const screens = document.querySelector('.screens');
  const button = document.querySelector('.pause');
  const wide = matchMedia('(min-width: 900px)');
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = -1;

  // The page holds each screen's finished picture, for when it can't play (Low
  // Power Mode, Reduce Motion). One that will play waits on its first picture.
  const poster = (v, end) => {
    const src = v.getAttribute('src').replace('.mp4', end ? '-end.jpg' : '.jpg');
    if (v.getAttribute('poster') !== src) v.setAttribute('poster', src);
  };
  if (!paused) phones.forEach((p) => poster(p.querySelector('video'), false));

  const play = (i) => {
    phones.forEach((p, k) => {
      const v = p.querySelector('video');
      if (k === i && !paused) v.play().catch((e) => { if (e.name === 'NotAllowedError') poster(v, true); });
      else v.pause();
    });
  };
  const show = (i) => {
    if (i === current) return;
    current = i;
    steps.forEach((s, k) => s.classList.toggle('on', k === i));
    phones.forEach((p, k) => p.classList.toggle('on', k === i));
    // Start each screen from its beginning, and have the next one ready.
    if (i >= 0 && phones[i].querySelector('video').readyState) phones[i].querySelector('video').currentTime = 0;
    if (phones[i + 1]) phones[i + 1].querySelector('video').preload = 'auto';
    play(i);
  };
  const layout = () => {
    document.documentElement.classList.toggle('wide', wide.matches);
    phones.forEach((p, k) => (wide.matches ? screens : steps[k]).append(p));
    current = -1;
    pick();
  };
  // The step (or phone) nearest the middle of the window; none while the tour is away.
  const pick = () => {
    const mid = innerHeight / 2;
    const tour = document.querySelector('.tour').getBoundingClientRect();
    const away = tour.top > innerHeight * 0.9 || tour.bottom < innerHeight * 0.4;
    button.hidden = away;
    if (away) {
      // On a computer the first screen waits in the phone; nothing plays unseen.
      if (wide.matches) { if (current < 0) show(0); play(-1); } else show(-1);
      return;
    }
    let best = 0, near = Infinity;
    (wide.matches ? steps : phones).forEach((el, k) => {
      const r = el.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid);
      if (d < near) { near = d; best = k; }
    });
    if (best === current) play(best); else show(best);
  };
  let queued = false;
  const soon = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; pick(); }); } };

  const label = () => { button.firstElementChild.textContent = paused ? 'Play' : 'Pause'; };
  button.addEventListener('click', () => { paused = !paused; label(); play(current); });
  addEventListener('scroll', soon, { passive: true });
  addEventListener('resize', soon);
  wide.addEventListener('change', layout);
  label();
  layout();
})();
