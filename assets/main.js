(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Open or closed right now, in Dhaka time (UTC+6, no daylight saving) */
  const now = new Date(Date.now() + 6 * 36e5);
  const day = now.getUTCDay();
  const mins = now.getUTCHours() * 60 + now.getUTCMinutes();
  const opens = d => (d === 5 ? 870 : 840);
  const label = d => (d === 5 ? '2:30 pm' : '2 pm');
  const status = $('[data-status]');
  if (mins >= opens(day) && mins < 1320) status.textContent = 'Open until 10 pm';
  else if (mins < opens(day)) status.textContent = `Opens at ${label(day)}`;
  else status.textContent = `Opens tomorrow, ${label((day + 1) % 7)}`;
  $$('[data-days]').forEach(r => {
    if (r.dataset.days.split(',').includes(String(day))) r.lastElementChild.classList.add('font-extrabold');
  });

  /* Poke the momo */
  const poke = $('#poke');
  poke.addEventListener('click', () => {
    poke.classList.remove('poke');
    void poke.offsetWidth;
    poke.classList.add('poke');
    navigator.vibrate?.(12);
  });

  /* The momo in the window watches the pointer */
  const eyes = $('#eyes');
  if (!calm) addEventListener('pointermove', e => {
    const b = eyes.getBoundingClientRect();
    if (b.bottom < 0) return;
    const a = Math.atan2(e.clientY - b.top, e.clientX - b.left - b.width / 2);
    eyes.setAttribute('transform', `translate(${Math.cos(a) * 5} ${Math.sin(a) * 3})`);
  }, { passive: true });

  /* Lift the steamer lid once it is in view */
  const steamer = $('#steamer');
  new IntersectionObserver(([e], o) => {
    if (e.isIntersecting) { steamer.classList.add('open'); o.disconnect(); }
  }, { rootMargin: '0px 0px -35% 0px' }).observe(steamer);

  /* Every dish squishes when tapped */
  $('#main').addEventListener('click', e => {
    const t = e.target.closest('.tap');
    if (!t) return;
    t.classList.remove('boing');
    void t.getBoundingClientRect();
    t.classList.add('boing');
  });

  /* Highlight the menu category on screen (side-by-side ones light up together) */
  const nav = $('#menu-nav'), cats = $$('.cat'), chips = $$('a', nav);
  let lit = '';
  const spy = () => {
    const tops = cats.map(c => Math.round(c.getBoundingClientRect().top));
    const at = tops.filter(t => t <= 120).pop();
    const on = cats.filter((c, i) => tops[i] === at).map(c => c.id);
    if (on.join() === lit) return;
    lit = on.join();
    chips.forEach(a => {
      if (on.includes(a.hash.slice(1))) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    const first = chips.find(a => a.hasAttribute('aria-current'));
    if (first) nav.scrollTo({ left: first.offsetLeft - nav.clientWidth / 2 + first.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' });
  };

  /* Scroll-driven bowl and train */
  const track = $('#bowl-track'), spin = $('#bowl-spin');
  const ings = $$('.ing'), steps = $$('.step');
  const rail = $('#rail'), train = $('#train'), wheels = $$('.wheel', train);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  let last = -1, queued = false;

  const frame = () => {
    queued = false;
    const vh = innerHeight;
    spy();
    const t = track.getBoundingClientRect();
    if (t.top < vh) {
      const p = clamp(-t.top / (t.height - vh));
      const n = Math.min(ings.length - 1, Math.floor(p * (ings.length + .6)));
      if (n !== last) {
        ings.forEach((g, i) => g.classList.toggle('in', i <= n));
        steps.forEach((s, i) => { s.classList.toggle('on', i === n); s.classList.toggle('past', i < n); });
        last = n;
      }
      if (!calm) spin.setAttribute('transform', `rotate(${(p * 50 - 25).toFixed(2)} 300 300)`);
    }
    const r = rail.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) {
      const p = calm ? .5 : clamp((vh - r.top) / (vh + r.height));
      const w = train.getBoundingClientRect().width;
      const x = -w + p * (rail.clientWidth + w);
      train.style.transform = `translateX(${x.toFixed(1)}px)`;
      wheels.forEach(el => { el.style.transform = `rotate(${(x * 1.6).toFixed(0)}deg)`; });
    }
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  frame();
})();
