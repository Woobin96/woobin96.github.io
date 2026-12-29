'use strict';

// Follow the document, never a nested case dialog, on browsers without scroll timelines.
if (!window.CSS?.supports('animation-timeline: scroll(root block)')) {
  const bar = document.querySelector('.reading-progress');
  const root = document.documentElement;
  function updateProgress() {
    const range = root.scrollHeight - root.clientHeight;
    const value = range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0;
    bar.style.transform = 'scaleX(' + value + ')';
  }
  window.addEventListener('scroll', updateProgress, {passive: true});
  window.addEventListener('resize', updateProgress);
  window.addEventListener('pageshow', updateProgress);
  if (window.ResizeObserver) new ResizeObserver(updateProgress).observe(document.body);
  updateProgress();
}

// Count employed calendar months inclusively in Korea. Leadership overlaps QA.
function experienceAt(year, month) {
  const since = (y,m) => Math.max(0,(year-y)*12+month-m+1);
  const qa = since(2024,4);
  return {total:24+qa,qa,lead:since(2025,5)};
}
const todayKorea = new Date(Date.now() + 9*3600000);
const year = todayKorea.getUTCFullYear();
const month = todayKorea.getUTCMonth()+1;
const durations = experienceAt(year, month);
document.getElementById('as-of').textContent = year + '.' + String(month).padStart(2,'0');

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const format = new Intl.NumberFormat('ko-KR');
const decimal = new Intl.NumberFormat('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const running = new Map();
const groups = new Map();
const duration = 1500;
let frame = 0;

// Leave the accessible value fixed while the visible digits change.
function digits(el, target, width) {
  const text = document.createElement('i');
  text.className = 'digits';
  text.setAttribute('aria-hidden', 'true');
  const label = document.createElement('span');
  label.className = 'sr-only';
  label.textContent = target;
  text.textContent = target;
  text.style.minWidth = width || (target.replace(/[,.]/g,'').length + (/[,.]/.test(target) ? .5 : 0)) + 'ch';
  el.replaceChildren(label, text);
  return value => {
    if (text.textContent !== value) text.textContent = value;
  };
}
function register(el, paint) {
  const key = el.closest('[data-group]') || el;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(paint);
}
for (const item of document.querySelectorAll('[data-duration]')) {
  const months = durations[item.dataset.duration];
  const yy = document.createElement('i'), mm = document.createElement('i');
  const units = Array.from(item.children);
  item.replaceChildren(yy, units[0], ' ', mm, units[1]);
  const setYears = digits(yy, String(Math.floor(months/12)));
  const setMonths = digits(mm, String(months%12), '2ch');
  register(item, fraction => {
    const value = Math.floor(months * fraction);
    setYears(String(Math.floor(value / 12)));
    setMonths(String(value % 12));
  });
}
for (const el of document.querySelectorAll('[data-count]')) {
  const target = el.textContent.trim();
  const value = Number(target.replaceAll(',', ''));
  const tenths = target.includes('.');
  const set = digits(el, target);
  let previous;
  register(el, fraction => {
    const next = Math.floor(value * (tenths ? 10 : 1) * fraction);
    if (previous === next) return;
    previous = next;
    set(fraction === 1 ? target : tenths ? decimal.format(next / 10) : format.format(next));
  });
}
for (const bar of document.querySelectorAll('.issue-bar')) {
  register(bar, fraction => { bar.style.transform = 'scaleX(' + fraction + ')'; });
}
function render(key, fraction) {
  for (const paint of groups.get(key)) paint(fraction);
}
function animate(now) {
  for (const [key, start] of running) {
    const t = Math.min(1, Math.max(0, (now - start) / duration));
    render(key, 1 - (1 - t) ** 3);
    if (t === 1) running.delete(key);
  }
  frame = running.size ? requestAnimationFrame(animate) : 0;
}
function finish(scope) {
  for (const key of groups.keys()) {
    if (!scope.contains(key)) continue;
    observer?.unobserve(key);
    running.delete(key);
    render(key, 1);
  }
  if (!running.size) {
    cancelAnimationFrame(frame);
    frame = 0;
  }
}

// One observer handles one-shot reveals and counters, including scrollable dialogs.
const observer = window.IntersectionObserver && new IntersectionObserver(entries => {
  const now = performance.now();
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting || target.closest('dialog:not([open])')) continue;
    observer.unobserve(target);
    target.classList.remove('prepare-enter');
    if (motion.matches) continue;
    if (groups.has(target)) {
      running.set(target, now);
      if (!frame) frame = requestAnimationFrame(animate);
    } else {
      target.classList.add('entered');
    }
  }
});
function prepare(scope) {
  if (!observer || motion.matches) return;
  for (const key of groups.keys()) {
    if (!scope.contains(key)) continue;
    render(key, 0);
    observer.observe(key);
  }
}
const main = document.querySelector('main');
if (observer && !motion.matches) {
  for (const group of main.querySelectorAll('.stagger')) {
    Array.from(group.children).forEach((child, index) => {
      child.style.setProperty('--delay', Math.min(index, 3) * 75 + 'ms');
    });
  }
  const candidates = main.querySelectorAll('section:not(.hero), .stagger > *');
  const belowFold = Array.from(candidates).filter(el => el.getBoundingClientRect().top >= innerHeight);
  for (const el of belowFold) {
    el.classList.add('prepare-enter');
    observer.observe(el);
  }
  prepare(main);
}
function settle() {
  observer?.disconnect();
  document.querySelectorAll('.prepare-enter').forEach(el => el.classList.remove('prepare-enter'));
  finish(document);
}
motion.addEventListener('change', () => { if (motion.matches) settle(); });
window.addEventListener('beforeprint', settle);
window.addEventListener('pagehide', settle);

// Cache section offsets. During scrolling, only change the current link if needed.
const menu = Array.from(document.querySelectorAll('.links a[href^="#"]'));
let positions = [], current, pending = 0;
function highlight() {
  pending = 0;
  const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const y = scrollY + Math.max(100, innerHeight * .23);
  const selected = bottom ? menu.at(-1) : positions.filter(p => p.y <= y).at(-1)?.link;
  if (current === selected) return;
  current?.removeAttribute('aria-current');
  selected?.setAttribute('aria-current', 'location');
  current = selected;
}
function measure() {
  positions = menu.map(link => ({link, y: document.getElementById(link.hash.slice(1)).offsetTop}));
  highlight();
}
window.addEventListener('scroll', () => {
  if (!pending) pending = requestAnimationFrame(highlight);
}, {passive:true});
window.addEventListener('resize', measure);
window.addEventListener('pageshow', measure);
if (window.ResizeObserver) new ResizeObserver(measure).observe(main);
measure();

// Native dialogs provide focus containment, Escape and inert page content.
const launchers = new WeakMap();
function present(panel, trigger) {
  launchers.set(panel, trigger);
  panel.showModal();
  panel.querySelector('.dialog-body').scrollTop = 0;
  prepare(panel);
}
for (const panel of document.querySelectorAll('dialog')) {
  if (!('closedBy' in panel)) {
    let outside = false;
    const beyond = event => {
      const r = panel.getBoundingClientRect();
      return event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom;
    };
    panel.addEventListener('pointerdown', e => { outside = beyond(e); });
    panel.addEventListener('click', e => { if (outside && beyond(e)) panel.close(); });
  }
  panel.addEventListener('close', () => {
    if (panel.open) return;
    finish(panel);
    launchers.get(panel)?.focus({ preventScroll: true });
  });
}
const zoom = document.getElementById('case-zoom');
for (const link of document.querySelectorAll('.visual-link')) {
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const source = link.querySelector('img');
    const image = zoom.querySelector('img');
    image.alt = source.alt;
    image.src = link.href;
    zoom.querySelector('a').href = link.href;
    present(zoom, link);
  });
}
// Keep normal clicks in place. Only old shared case URLs supply a detail parameter.
const triggers = document.querySelectorAll('.open-case');
function showDetail(trigger) {
  const panel = document.getElementById(trigger.getAttribute('aria-controls'));
  present(panel, trigger);
}
for (const trigger of triggers) {
  trigger.addEventListener('click', () => showDetail(trigger));
}
const url = new URL(location.href);
const legacy = Array.from(triggers).find(t => t.getAttribute('aria-controls') === 'case-' + url.searchParams.get('detail'));
if (legacy) {
  url.searchParams.delete('detail');
  history.replaceState(null, '', url);
  legacy.scrollIntoView({block: 'center'});
  legacy.focus({preventScroll:true});
  showDetail(legacy);
}
