const motion = matchMedia('(prefers-reduced-motion: reduce)');
const boot = document.querySelector('.boot');
const terminal = document.querySelector('.terminal');
const replay = terminal.querySelector('.replay');
const answer = terminal.querySelector('.answer');
let typing;
function typeAnswer() {
  typing?.cancel();
  if (!answer.animate || motion.matches) return;
  const lines = Math.max(1, Math.round(answer.offsetHeight / parseFloat(getComputedStyle(answer).lineHeight)));
  const frames = [];
  const clip = (y, end, x) => 'polygon(0 0,100% 0,100% '+y+'%,'+x+'% '+y+'%,'+x+'% '+end+'%,0 '+end+'%)';
  for (let i=0; i<lines; i++) {
    const start = 100*i/lines, end = 100*(i+1)/lines;
    frames.push({offset:i/lines,clipPath:clip(start,end,0),easing:'steps('+Math.ceil(90 / lines)+',end)'});
    frames.push({offset:(i+1)/lines,clipPath:clip(start,end,100)});
  }
  typing = answer.animate(frames, {duration:1250, delay:760, fill:'backwards'});
}
if (!motion.matches && 'IntersectionObserver' in window) terminal.classList.add('waiting');
function runWhoami() {
  if (motion.matches) return;
  terminal.classList.remove('running','waiting');
  void terminal.offsetWidth;
  terminal.classList.add('running');
  typeAnswer();
}
function watchTerminal() {
  replay.hidden = motion.matches;
  if (motion.matches || !('IntersectionObserver' in window)) return;
  const watcher = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= .34)) return;
    watcher.disconnect();
    runWhoami();
  }, {threshold:.34});
  watcher.observe(terminal);
}
replay.addEventListener('click', runWhoami);
document.querySelector('nav a[href="#hakkimda"]').addEventListener('click', () => {
  if (terminal.classList.contains('running') && typing?.playState !== 'running') runWhoami();
});
motion.addEventListener('change', () => {
  typing?.cancel();
  terminal.classList.remove('running','waiting');
  replay.hidden = motion.matches;
});
const revealHero = () => {
  if (document.documentElement.classList.contains('ready')) return;
  document.documentElement.classList.add('ready');
  watchTerminal();
};
const skipEvents = ['pointerdown','keydown','wheel','touchstart'];
function finishBoot() {
  boot.remove();
  revealHero();
  skipEvents.forEach(name => window.removeEventListener(name,finishBoot));
}
if (location.hash || motion.matches || scrollY > 0 || typeof playIntro !== 'function') finishBoot();
else {
  for (const name of skipEvents) {
    window.addEventListener(name, finishBoot, {once:true,passive:true});
  }
  setTimeout(finishBoot, 3400);
  playIntro(boot.querySelector('canvas'),revealHero,finishBoot);
}
const observer = 'IntersectionObserver' in window && !motion.matches ?
  new IntersectionObserver(entries => {
    entries.forEach(({isIntersecting,target}) => {
      if (!isIntersecting) return;
      target.classList.remove('entering');
      target.classList.add('visible');
      observer.unobserve(target);
    });
  }, {rootMargin:'0px 0px 6px 0px'}) : null;
function reveal(items) {
  if (!observer) return;
  items.forEach((item, i) => {
    item.classList.add('entering');
    item.style.setProperty('--delay', (i % (item.closest('.projects') ? 2 : 3)) * 75 + 'ms');
    observer.observe(item);
  });
}
for (const selector of ['.fields li','.projects a','.contact > *','.block h2']) reveal(document.querySelectorAll(selector));

// Yeni bir derece eklerken sırasıyla derece, başlık, kapsam, yıl ve iki dilde açıklama girin.
const results = [
  [1, 'SKüp CTF', 'national', 2026, 'Türkiye geneli', 'Nationwide in Türkiye'],
  [2, 'BeingWise CTF', 'national', 2025, 'BeingWise · Türkiye geneli', 'BeingWise · Nationwide in Türkiye'],
  [2, 'ISUCTF', 'university', 2026, 'Üniversite CTF yarışması', 'University CTF competition', 'https://github.com/selmancuzdan42/isuctfwriteup'],
  [3, 'Adli Bilişim Yarışması', 'university', 2026, 'İstanbul Ticaret Üniversitesi', 'Istanbul Commerce University · Digital forensics'],
  [3, 'SKYDAYS CTF', 'national', 2026, 'SKYDAYS · Capture the Flag', 'SKYDAYS · Capture the Flag'],
  [4, 'Liseler Arası Online Siber Güvenlik CTF', 'national', 2025, 'Türkiye Siber Güvenlik Kümelenmesi & GençTek', 'Turkish Cyber Security Cluster & GençTek · High school CTF'],
  [95, 'Hack The Box CTF', 'global', 2026, 'Hack The Box · Dünya geneli', 'Hack The Box · Worldwide']
];
const filters = [...document.querySelectorAll('.filters button')];
const resultList = document.querySelector('.results');
let scope = 'all';
let english = false;

function renderResults() {
  for (const row of resultList.children) observer?.unobserve(row);
  const categories = Object.fromEntries(filters.map(button => [button.dataset.scope, button.textContent]));
  resultList.innerHTML = results.filter(row => scope === 'all' || row[2] === scope)
    .map(([rank, title, group, year, tr, en, link]) => {
      const order = rank === 95 ? '#95' : rank + (english ? ['','st','nd','rd','th'][rank] : '.');
      const more = link ? `<a href="${link}" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true"><use href="#file"/></svg>${english ? 'Write-ups' : 'Çözüm yazıları'}</a>` : '';
      return `<li>
        <strong class="rank rank-${rank}"><svg aria-hidden="true"><use href="#${rank <= 3 ? 'cup' : 'flag'}"/></svg>${order}</strong>
        <div class="competition"><h3>${title}</h3><div class="details"><span>${english ? en : tr}</span>${more}</div></div>
        <span class="tag ${group}">${categories[group]}</span>
        <span class="year"><svg aria-hidden="true"><use href="#calendar"/></svg>${year}</span>
      </li>`;
    }).join('');
  reveal([...resultList.children]);
}
filters.forEach(button => button.addEventListener('click', () => {
  scope = button.dataset.scope;
  filters.forEach(option => option.setAttribute('aria-pressed', option === button));
  renderResults();
}));

const translations = [...document.querySelectorAll('[data-en]')];
translations.forEach(element => element.dataset.tr = element.textContent);
const languages = [...document.querySelectorAll('.languages button')];
const menu = document.querySelector('#menu');
const toggle = document.querySelector('.hamburger');
const titleTR = document.title;
const discord = document.querySelector('#discord');
const handle = document.querySelector('#handle');
const copyLabel = discord.querySelector('.copy');
let resetCopy;
function resetLabel() {
  copyLabel.textContent = english ? 'Copy' : 'Kopyala';
}
discord.addEventListener('click', async () => {
  clearTimeout(resetCopy);
  try {
    await navigator.clipboard.writeText(handle.textContent);
    copyLabel.textContent = english ? 'Copied!' : 'Kopyalandı!';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(handle);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    const ok = document.execCommand('copy');
    if (ok) selection.removeAllRanges();
    copyLabel.textContent = ok ? (english ? 'Copied!' : 'Kopyalandı!') : (english ? 'Selected' : 'Seçildi');
  }
  resetCopy = setTimeout(resetLabel, 2200);
});
function highlightAbout() {
  const terms = /(Offensive Security(?: Researcher)?|Web Application Security|PİTO EduBounty)/gi;
  const parts = answer.textContent.split(terms);
  answer.replaceChildren(...parts.map((part, index) => {
    if (index % 2 === 0) return part;
    const term = document.createElement('strong');
    term.textContent = part;
    if (/^web/i.test(part)) term.className = 'web';
    if (part === 'PİTO EduBounty') term.className = 'program';
    return term;
  }));
}
function changeLanguage(lang) {
  if (document.documentElement.lang !== lang) typing?.cancel();
  english = lang === 'en';
  resetLabel();
  replay.title = english ? 'Replay animation' : 'Animasyonu tekrar oynat';
  replay.setAttribute('aria-label', replay.title);
  document.documentElement.lang = lang;
  document.title = english ? 'Selman CÜZDAN | s3lm4n · Cybersecurity' : titleTR;
  languages.forEach(button => button.setAttribute('aria-pressed', button.lang === lang));
  translations.forEach(element => element.textContent = element.dataset[lang]);
  highlightAbout();
  document.querySelector('.filters').setAttribute('aria-label', english ? 'Competition scope' : 'Yarışma kapsamı');
  [menu, toggle].forEach(el => el.setAttribute('aria-label', english ? 'Menu' : 'Menü'));
  renderResults();
}
languages.forEach(button => button.addEventListener('click', () => {
  changeLanguage(button.lang);
  try {localStorage.setItem('s3lm4n.lang',button.lang)} catch {}
}));
let lang = 'tr';
try { if(localStorage.getItem('s3lm4n.lang') === 'en') lang='en' } catch {}
changeLanguage(lang);

function setMenu(open) {
  menu.classList.toggle('open',open);
  toggle.setAttribute('aria-expanded', open);
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', e => { if(!toggle.contains(e.target)) setMenu(false) });
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && menu.classList.contains('open')) {setMenu(false); toggle.focus()}
});
document.addEventListener('focusin', e => {
  if(!menu.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
});
const links = [...menu.querySelectorAll('a[href^="#"]')];
const sections = links.map(a => document.querySelector(a.hash));
function updateNav() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  const selected = links.findIndex(a => a.hash === location.hash);
  const active = atEnd ? (selected >= 0 && sections[selected].getBoundingClientRect().top >= 0 ? selected : links.length - 1)
    : Math.max(0, sections.findLastIndex(s => s.getBoundingClientRect().top <= 140));
  links.forEach((a,i) => {
    if(i === active) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
const progress = document.querySelector('.progress');
const intro = document.querySelector('.intro');
const sky = document.querySelector('.sky');
let pending = false;
function paintScroll() {
  pending = false;
  updateNav();
  const max = Math.max(1,document.documentElement.scrollHeight-innerHeight);
  progress.style.width = Math.min(100,Math.max(0,scrollY/max*100)) + '%';
  if (!motion.matches && scrollY <= intro.offsetHeight + 100) {
    sky.style.setProperty('--drift',Math.round(scrollY*.12)+'px');
    sky.style.setProperty('--dim', Math.max(.3,1-scrollY/intro.offsetHeight*.7));
  }
}
function schedulePaint() {
  if(!pending) requestAnimationFrame(paintScroll);
  pending = true;
}
window.addEventListener('scroll',schedulePaint,{passive:true});
if ('ResizeObserver' in window) new ResizeObserver(schedulePaint).observe(document.body);
motion.addEventListener('change', () => {finishBoot();schedulePaint()});
// Önceki sürümün bölüm bağlantılarını güncel bölümlere yönlendir.
function resolveSection() {
  const legacy = {
    '#top':'anasayfa', '#main':'anasayfa', '#about':'hakkimda', '#field':'hakkimda',
    '#results':'basarilar', '#work':'projeler', '#arsenal':'alanlar', '#contact':'iletisim'
  };
  const id = legacy[location.hash];
  if (id) {
    history.replaceState(history.state, '', '#' + id);
    document.getElementById(id).scrollIntoView({behavior:'instant'});
  }
  updateNav();
}
window.addEventListener('hashchange',resolveSection);
resolveSection();
window.addEventListener('resize',() => { setMenu(false); updateNav() });
paintScroll();
