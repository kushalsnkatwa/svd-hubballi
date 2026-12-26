const menu = document.querySelector('nav');
const toggle = document.querySelector('.menuToggle');
const links = [...menu.querySelectorAll('a')];
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
toggle.addEventListener('click', () => {
  const open = !menu.classList.contains('open');
  setMenu(open);
  if (open) links[0].focus({preventScroll:true});
});
document.addEventListener('focusin', e => {
  if (!menu.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
});
matchMedia('(max-width:860px)').addEventListener('change', () => setMenu(false));
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
function trackSection() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const active = atEnd ? (links.find(a=>a.hash===location.hash && document.querySelector(a.hash).getBoundingClientRect().top>=0) || links.at(-1)) : links.filter(a =>
    document.querySelector(a.hash).getBoundingClientRect().top <= document.querySelector('header').offsetHeight + 12
  ).at(-1);
  for (const link of links) {
    if (link === active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', trackSection, {passive:true});
window.addEventListener('resize', trackSection);
window.addEventListener('hashchange', trackSection);
trackSection();

// Each element enters once. The default state stays visible without JS.
if ('IntersectionObserver' in window) {
  const enter = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('entered');
      enter.unobserve(entry.target);
    }
  }, {rootMargin:'0px 0px -5% 0px'});
  document.querySelectorAll('[data-reveal]').forEach(el => enter.observe(el));
}

const products = [
  ['Shell Lubricants','Check the bottle or carton for the product name and oil grade. For a wholesale quote, share the following.',
    'Shell range and grade, such as 10W-40','Pack size and number of bottles or cases','Delivery town or PIN code'],
  ['Hero Spare Parts','A Hero part number helps us identify the right component. If you don’t have it, tell us which part you need and share these details.',
    'Motorcycle or scooter model and variant','Year of manufacture and quantity needed','Delivery town or PIN code'],
  ['CEAT Tyres','Look for the size on the tyre sidewall. A marking such as 195/65 R15 tells us the width, profile and rim diameter.',
    'Full size marking and tread pattern, if known','Tube or tubeless, and number of tyres','Delivery town or PIN code']
];
const dialog = document.querySelector('dialog');
const cards = [...document.querySelectorAll('.product')];
function openProduct(index) {
  const [title, text, ...details] = products[index];
  dialog.querySelector('h2').textContent = title;
  dialog.querySelector('p').textContent = text;
  dialog.querySelector('ul').replaceChildren(...details.map(line=>{
    const item = document.createElement('li');
    item.textContent = line;
    return item;
  }));
  dialog.className = cards[index].classList[1];
  dialog.showModal();
  dialog.scrollTop = 0;
}
cards.forEach(button => button.addEventListener('click', () => openProduct(button.dataset.index)));
document.querySelector('.detail').addEventListener('click', () => {
  openProduct(document.querySelector('.stage').dataset.chapter);
});
dialog.addEventListener('click', e => {
  if (e.target === dialog || e.target.closest('button, a')) dialog.close();
});
