'use strict';
document.body.classList.add('js');
const one = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));

const root = document.documentElement;
const theme = one('.theme');
const preferred = window.matchMedia('(prefers-color-scheme: dark)');
function applyTheme(value) {
  root.dataset.theme = value;
  theme.title = 'Switch to ' + (value === 'dark' ? 'light' : 'dark') + ' mode';
  theme.setAttribute('aria-label', theme.title);
}
const deviceTheme = () => preferred.matches ? 'dark' : 'light';
let chosen = root.dataset.theme;
applyTheme(chosen || deviceTheme());
theme.hidden = false;
theme.addEventListener('click', () => {
  chosen = root.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(chosen);
  try {localStorage.setItem('ns-theme', chosen)} catch {}
});
preferred.addEventListener?.('change', () => {if (!chosen) applyTheme(deviceTheme())});

const nav = one('#navigation');
const menuToggle = one('.menu-toggle');
menuToggle.hidden = false;
function menu(open) {
  nav.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}
menuToggle.addEventListener('click', () => menu(!nav.classList.contains('open')));
document.addEventListener('click', e => {if (!menuToggle.contains(e.target)) menu(false)});
document.addEventListener('focusin', e => {if (!e.target.closest('.site-head')) menu(false)});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    menu(false);
    menuToggle.focus();
  }
});
const sections = all('nav a[href^="#"]').map(a => [a,one(a.hash)]);
function currentSection() {
  const visible = sections.filter(([, el]) => el && el.getBoundingClientRect().top <= 150);
  const current = innerHeight + scrollY >= root.scrollHeight - 3 ? sections.at(-1) : visible.at(-1);
  for (const pair of sections) {
    if (pair === current) pair[0].setAttribute('aria-current', 'location');
    else pair[0].removeAttribute('aria-current');
  }
}
if (one('#home')) {
  window.addEventListener('scroll', currentSection, {passive:true});
  window.addEventListener('resize', currentSection);
  currentSection();
}
async function copyText(value, status, fallback) {
  try {
    await navigator.clipboard.writeText(value);
    status.textContent = 'Copied.';
    setTimeout(() => status.textContent = '', 2300);
  } catch {status.textContent = fallback}
}
for (const button of all('.copy-email')) {
  button.hidden = false;
  button.addEventListener('click', () => copyText(button.previousElementSibling.textContent, one('.email-status'), 'Select and copy the email address above.'));
}
const more = one('.more-news');
if (more) {
  const extra = all('.news-list li').slice(3);
  function showNews(expanded) {
    for (const item of extra) item.hidden = !expanded;
    one('.news-list').classList.toggle('compact', !expanded);
    more.setAttribute('aria-expanded', String(expanded));
    more.querySelector('span').textContent = expanded ? 'Show less' : 'All updates';
  }
  showNews(false);
  more.hidden = !extra.length;
  more.addEventListener('click', () => showNews(more.getAttribute('aria-expanded') === 'false'));
}

const nodes = all('.node');
const spokes = all('.rays line');
function selectTopic(index) {
  nodes.forEach((button,i) => {
    button.setAttribute('aria-pressed', String(index === i));
    spokes[i].classList.toggle('selected', index === i);
  });
  one('#map-detail h4').textContent = nodes[index].textContent;
  one('#map-detail p').textContent = nodes[index].dataset.note;
}
if (nodes.length) {
  selectTopic(0);
  nodes.forEach((button, i) => {
    button.addEventListener('click', () => selectTopic(i));
    button.addEventListener('keydown', event => {
      const direction = {ArrowDown:1,ArrowRight:1,ArrowLeft:-1,ArrowUp:-1}[event.key];
      if (!direction) return;
      event.preventDefault();
      const next = (i + direction + nodes.length) % nodes.length;
      nodes[next].focus();
      selectTopic(next);
    });
  });
}
const filters = all('.filter');
const publications = all('.publication');
if (filters.length) one('.filters').hidden = false;
for (const button of filters) {
  button.addEventListener('click', () => {
    for (const filter of filters) filter.setAttribute('aria-pressed', String(button === filter));
    for (const pub of publications) {
      pub.hidden = button.dataset.filter !== 'all' && pub.dataset.kind !== button.dataset.filter;
    }
    const count = publications.filter(p => !p.hidden).length;
    one('#pub-status').textContent = count + ' publication' + (count === 1 ? '' : 's') + ' shown';
  });
}
for (const button of all('.bib-btn')) {
  button.hidden = false;
  button.addEventListener('click', () => {
    const details = button.closest('details');
    copyText(details.querySelector('pre').textContent, details.querySelector('.copy-status'), 'Select and copy the citation above.');
  });
}
