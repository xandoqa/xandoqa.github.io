{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k){ try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v){ try { localStorage.setItem(k, v); } catch {} },
  sget(k){ try { return sessionStorage.getItem(k); } catch { return null; } },
  sset(k, v){ try { sessionStorage.setItem(k, v); } catch {} }
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ========== Idioma (PT / EN) ========== */
let lang = store.get('lang') === 'en' ? 'en' : 'pt';
const t = (pt, en) => lang === 'en' ? en : pt;

function applyLang(){
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
  for (const el of $$('[data-en]')) {
    if (el.dataset.pt === undefined) el.dataset.pt = el.innerHTML;
    el.innerHTML = lang === 'en' ? el.dataset.en : el.dataset.pt;
  }
  for (const el of $$('[data-en-alt]')) {
    if (el.dataset.ptAlt === undefined) el.dataset.ptAlt = el.alt;
    el.alt = lang === 'en' ? el.dataset.enAlt : el.dataset.ptAlt;
  }
  for (const el of $$('[data-en-aria]')) {
    if (el.dataset.ptAria === undefined) el.dataset.ptAria = el.getAttribute('aria-label');
    el.setAttribute('aria-label', lang === 'en' ? el.dataset.enAria : el.dataset.ptAria);
  }
  const b = $('#langBtn');
  b.textContent = lang === 'en' ? 'PT' : 'EN';
  b.setAttribute('aria-label', lang === 'en' ? 'Mudar para português' : 'Switch to English');
  renderGallery();
  markNewTab();
}
// avisa leitores de tela quando o link abre em outra aba
function markNewTab(){
  for (const a of $$('a[target=_blank]')) {
    a.querySelector('.sr-only')?.remove();
    a.insertAdjacentHTML('beforeend', `<span class="sr-only"> ${t('(abre em nova aba)', '(opens in a new tab)')}</span>`);
  }
}
$('#langBtn').addEventListener('click', () => { lang = lang === 'en' ? 'pt' : 'en'; store.set('lang', lang); applyLang(); });

/* ========== Menu e link ativo ========== */
const menu = $('#menu'), menuBtn = $('#menuBtn');
menuBtn.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
  document.body.classList.toggle('menu-open', open);
});
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { menu.classList.remove('open'); document.body.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', false); menuBtn.focus(); } });
menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('open'); document.body.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', false); } });
// Sublinhado do menu acompanha a seção visível (calculado pela rolagem)
const navLinks = $$('#menu a');
const secs = $$('main > header, main > section');
const nav = $('.nav');
let locked = null, lockTimer;
function mark(id){
  navLinks.forEach(a => {
    const on = a.getAttribute('href') === '#' + id;
    a.classList.toggle('on', on);
    on ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current');
  });
}
function currentSection(){
  const doc = document.documentElement;
  if (scrollY + innerHeight >= doc.scrollHeight - 4) return secs[secs.length - 1].id; // fim da página
  const line = scrollY + nav.offsetHeight + innerHeight * .3;
  let id = secs[0].id;
  for (const s of secs) if (s.getBoundingClientRect().top + scrollY <= line) id = s.id;
  return id;
}
let ticking = false;
function onScroll(){
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { ticking = false; if (!locked) mark(currentSection()); });
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
addEventListener('hashchange', () => { const id = location.hash.slice(1); if (document.getElementById(id)) mark(id); });
// ao clicar no menu, marca na hora e segura a marca até a rolagem suave terminar
menu.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  locked = a.getAttribute('href').slice(1);
  mark(locked);
  clearTimeout(lockTimer);
  lockTimer = setTimeout(() => { locked = null; }, 900);
});
mark(location.hash && document.getElementById(location.hash.slice(1)) ? location.hash.slice(1) : currentSection());

/* ========== Abertura curta (uma vez por sessão) ========== */
function intro(){
  if (reduced || store.sget('introSeen')) return;
  store.sset('introSeen', '1');
  const el = document.createElement('div');
  el.id = 'intro';
  el.innerHTML = `<div><svg viewBox="0 0 200 130" aria-hidden="true"><use href="#whale"/></svg>
    <div class="studio"><small>${t('Tirelli &amp; Xande Comics apresenta', 'Tirelli &amp; Xande Comics presents')}</small>Alexandre Rodrigues</div>
    <div class="bar"><i></i></div></div>
    <button class="skipintro" type="button">${t('Pular', 'Skip')}</button>`;
  document.body.appendChild(el);
  const close = () => {
    if (!document.body.contains(el)) return;
    el.classList.add('out');
    removeEventListener('keydown', close);
    setTimeout(() => el.remove(), 450);
  };
  addEventListener('keydown', close);
  el.addEventListener('click', close);
  setTimeout(close, 2200);
}

/* ========== Linha do tempo: navegação com ↑ ↓ ========== */
const tItems = $$('#timeline .t-item');
function focusItem(i){
  i = Math.max(0, Math.min(tItems.length - 1, i));
  tItems.forEach((el, k) => { el.tabIndex = k === i ? 0 : -1; el.classList.toggle('sel', k === i); });
  tItems[i].focus();
  tItems[i].scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
}
$('#timeline').addEventListener('keydown', e => {
  const i = tItems.indexOf(e.target);
  if (i < 0) return;
  const k = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: tItems.length - 1 }[e.key];
  if (k !== undefined) { e.preventDefault(); focusItem(k); }
});
$('#timeline').addEventListener('click', e => { const it = e.target.closest('.t-item'); if (it && !e.target.closest('a')) focusItem(tItems.indexOf(it)); });
$('#timeline').addEventListener('focusout', e => { if (!$('#timeline').contains(e.relatedTarget)) tItems.forEach(el => el.classList.remove('sel')); });

/* ========== Sprites do Joshua ========== */
const walkers = [{ el: $('#spriteView'), row: 0 }];
let frame = 0;
const paint = () => walkers.forEach(w => { w.el.style.backgroundPosition = `${frame * 25}% ${w.row * 50}%`; });
for (const b of $$('#spriteSeg button')) b.addEventListener('click', () => {
  walkers[0].row = +b.dataset.row;
  $$('#spriteSeg button').forEach(x => x.setAttribute('aria-pressed', x === b));
  paint();
});
paint();
if (!reduced) setInterval(() => { frame = (frame + 1) % 5; paint(); }, 140);

/* ========== Galeria ========== */
const art = [
  { f: 'assets/bluebell/capa.webp', th: 'assets/bluebell/capa.webp', pt: ['BlueBell nº 1', 'Capa · quadrinho autoral'], en: ['BlueBell #1', 'Cover · original comic'] },
  { f: 'assets/art/desenho5.webp', th: 'assets/art/desenho5-thumb.webp', pt: ['Ilustração', 'Arte digital'], en: ['Illustration', 'Digital art'] },
  { f: 'assets/art/desenho1.webp', th: 'assets/art/desenho1-thumb.webp', pt: ['Kamen Rider', 'Fan art'], en: ['Kamen Rider', 'Fan art'] },
  { f: 'assets/art/desenho2.webp', th: 'assets/art/desenho2-thumb.webp', pt: ['Cavaleiros do Zodíaco', 'Fan art'], en: ['Saint Seiya', 'Fan art'] },
  { f: 'assets/art/desenho3.webp', th: 'assets/art/desenho3-thumb.webp', pt: ['Kamen Rider Kuuga', 'Fan art'], en: ['Kamen Rider Kuuga', 'Fan art'] },
  { f: 'assets/art/desenho4.webp', th: 'assets/art/desenho4-thumb.webp', pt: ['Ultraseven', 'Fan art'], en: ['Ultraseven', 'Fan art'] },
  { f: 'assets/art/desenho6.webp', th: 'assets/art/desenho6-thumb.webp', pt: ['Batman & Robin', 'Fan art'], en: ['Batman & Robin', 'Fan art'] }
];
const esc = s => s.replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
function renderGallery(){
  $('#gallery').innerHTML = art.map((a, i) => {
    const [title, sub] = a[lang];
    return `<button class="art" type="button" data-i="${i}"><div class="pic"><img src="${a.th}" alt="${esc(title)}" loading="lazy"></div><b>${esc(title)}</b><small>${esc(sub)}</small></button>`;
  }).join('');
}
const lb = $('#lightbox');
let cur = 0, lastFocus = null;
function openLb(i){
  cur = (i + art.length) % art.length;
  const [title, sub] = art[cur][lang];
  $('#lbImg').src = art[cur].f;
  $('#lbImg').alt = title;
  $('#lbCap').textContent = `${title} · ${sub}`;
  if (!lb.classList.contains('open')) { lastFocus = document.activeElement; lb.classList.add('open'); $('.x', lb).focus(); }
}
function closeLb(){ lb.classList.remove('open'); lastFocus && lastFocus.focus(); }
$('#gallery').addEventListener('click', e => { const b = e.target.closest('.art'); if (b) openLb(+b.dataset.i); });
$('.prev', lb).addEventListener('click', () => openLb(cur - 1));
$('.next', lb).addEventListener('click', () => openLb(cur + 1));
$('.x', lb).addEventListener('click', closeLb);
lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
addEventListener('keydown', e => {
  if (!lb.classList.contains('open')) return;
  if (e.key === 'Escape') closeLb();
  if (e.key === 'Tab') {
    const f = $$('button', lb), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  if (e.key === 'ArrowLeft') openLb(cur - 1);
  if (e.key === 'ArrowRight') openLb(cur + 1);
});

/* ========== Copiar email ========== */
const MAIL = 'xande.rodriguez.professional2003@gmail.com';
$('#copyMail').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(MAIL); b.textContent = t('Copiado!', 'Copied!'); }
  catch { b.textContent = t('Selecione o texto', 'Select the text'); }
  setTimeout(() => { b.textContent = t('Copiar', 'Copy'); }, 2000);
});

/* ========== Console ========== */
const con = $('#console'), log = $('#log'), cmd = $('#cmd'), conBtn = $('#consoleBtn');
const typing = () => { const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA'); };
function print(text, cls){ const d = document.createElement('div'); if (cls) d.className = cls; d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; }
function openCon(){
  con.classList.add('open'); conBtn.style.display = 'none'; conBtn.setAttribute('aria-expanded', true);
  if (!log.children.length) print(t('Bem-vindo! Digite "help" para ver os comandos.', 'Welcome! Type "help" to see the commands.'), 'ok');
  cmd.focus();
}
function closeCon(){ con.classList.remove('open'); conBtn.style.display = ''; conBtn.setAttribute('aria-expanded', false); conBtn.focus(); }
conBtn.addEventListener('click', openCon);
$('#consoleX').addEventListener('click', closeCon);
const sections = { inicio:'inicio', home:'inicio', habilidades:'habilidades', skills:'habilidades', trajetoria:'trajetoria', journey:'trajetoria', jogos:'jogos', games:'jogos', bluebell:'jogos', projetos:'projetos', projects:'projetos', galeria:'galeria', gallery:'galeria', contato:'contato', contact:'contato' };
const go = id => document.getElementById(id).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
const commands = {
  help(){ print(t(
`help          lista de comandos
sobre         quem sou eu
ir <seção>    inicio, habilidades, trajetoria,
              jogos, projetos, galeria, contato
bluebell      o jogo em desenvolvimento
skills        principais ferramentas
contato       meus contatos
lang pt|en    muda o idioma
baleia [dir]  chama a baleia (esquerda, direita,
              cima, baixo ou aleatória)
clear         limpa o console
exit          fecha o console`,
`help          list commands
about         who I am
goto <sect.>  home, skills, journey, games,
              projects, gallery, contact
bluebell      the game in development
skills        main tools
contact       my contacts
lang pt|en    switch language
whale [dir]   call the whale (left, right,
              up, down or random)
clear         clear the console
exit          close the console`)); },
  sobre(){ print(t('Alexandre Rodrigues Costa · Brasília\nEngenheiro de software full-stack (TypeScript, Python, Java)\nDesenvolvedor de jogos em Godot/C#\nDesigner gráfico e concept artist\nDados: Pandas, SQL, Power BI', 'Alexandre Rodrigues Costa · Brasília\nFull-stack software engineer (TypeScript, Python, Java)\nGame developer in Godot/C#\nGraphic designer & concept artist\nData: Pandas, SQL, Power BI')); },
  bluebell(){ print(t('BlueBell – Between the Two Worlds: Godot + C#,\nem pré-produção. Abrindo a seção…', 'BlueBell – Between the Two Worlds: Godot + C#,\nin pre-production. Opening the section…')); go('jogos'); },
  skills(){ print('Godot · C# · GDScript · C++ · Blender · Krita\nPhotoshop · TypeScript · Python · Java · React'); },
  contato(){ print(`email    ${MAIL}\ngithub   github.com/xandoqa\nlinkedin in/alexandre-rodrigues-665a07273\nartstat. artstation.com/xande_rodrigui`); },
  ir(arg){ const id = sections[(arg || '').toLowerCase()]; if (id) { print(t('Indo para ', 'Going to ') + id + '…', 'ok'); go(id); } else print(t('Seção desconhecida. Tente: ir jogos', 'Unknown section. Try: goto games')); },
  lang(arg){ if (arg === 'pt' || arg === 'en') { lang = arg; store.set('lang', lang); applyLang(); print(t('Idioma: português', 'Language: English'), 'ok'); } else print('lang pt | lang en'); },
  baleia(arg){
    const d = whaleFly((arg || '').toLowerCase());
    print(t(`Lá vai ela para ${d === 'cima' ? 'cima' : d === 'baixo' ? 'baixo' : 'a ' + d}!`, `There she goes, ${FLY[d].en}!`), 'ok');
  },
  clear(){ log.innerHTML = ''; },
  exit(){ closeCon(); },
  sudo(arg){ if (/contrat|hire/i.test(arg || '')) { print(t('Permissão concedida. Abrindo contato…', 'Permission granted. Opening contact…'), 'ok'); go('contato'); } else print(t('sudo: permissão negada', 'sudo: permission denied')); }
};
Object.assign(commands, { about: commands.sobre, contact: commands.contato, goto: commands.ir, whale: commands.baleia, cls: commands.clear });
$('#cmdForm').addEventListener('submit', e => {
  e.preventDefault();
  const raw = cmd.value.trim(); cmd.value = '';
  if (!raw) return;
  print('> ' + raw, 'me');
  const [name, ...rest] = raw.split(/\s+/);
  const fn = commands[name.toLowerCase()];
  fn ? fn(rest.join(' ')) : print(t(`Comando não encontrado: ${name}. Digite help.`, `Command not found: ${name}. Type help.`));
});
addEventListener('keydown', e => {
  if ((e.key === '~' || e.key === '`') && !typing() && !$('#intro')) { e.preventDefault(); con.classList.contains('open') ? closeCon() : openCon(); }
  else if (e.key === 'Escape' && con.classList.contains('open')) closeCon();
});

/* ========== Baleia voadora (console ou código Konami) ========== */
// O desenho da baleia olha para a ESQUERDA (cabeça em x menor).
// Para cada direção, a orientação gira/espelha o desenho para a cabeça apontar para onde ela vai.
const FLY = {
  direita:  { orient: 'scaleX(-1)',    en: 'right' },
  esquerda: { orient: 'none',          en: 'left'  },
  cima:     { orient: 'rotate(90deg)', en: 'up'    },
  baixo:    { orient: 'rotate(-90deg)',en: 'down'  }
};
const flyAlias = { right:'direita', left:'esquerda', up:'cima', down:'baixo', d:'direita', e:'esquerda', c:'cima', b:'baixo' };
let lastDir = null;
function whaleFly(dir){
  dir = flyAlias[dir] || dir;
  if (!FLY[dir]) { const opts = Object.keys(FLY).filter(d => d !== lastDir); dir = opts[Math.floor(Math.random() * opts.length)]; }
  lastDir = dir;
  if (reduced) return dir;
  const W = innerWidth, H = innerHeight, size = Math.min(220, W * .45), m = size + 40;
  const wrap = document.createElement('div');
  wrap.className = 'flyby';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.style.width = size + 'px';
  wrap.innerHTML = `<div class="orient" style="transform:${FLY[dir].orient}"><svg viewBox="0 0 200 130"><use href="#whale"/></svg></div>`;
  document.body.appendChild(wrap);
  const rnd = (a, b) => a + Math.random() * (b - a);
  // ponto inicial e final + leve ondulação perpendicular ao trajeto
  let from, to, wave;
  if (dir === 'direita')  { const y = rnd(.15, .7) * H; from = [-m, y]; to = [W + m, y]; wave = [0, 1]; }
  if (dir === 'esquerda') { const y = rnd(.15, .7) * H; from = [W + m, y]; to = [-m, y]; wave = [0, 1]; }
  if (dir === 'cima')     { const x = rnd(.15, .75) * W; from = [x, H + m]; to = [x, -m]; wave = [1, 0]; }
  if (dir === 'baixo')    { const x = rnd(.15, .75) * W; from = [x, -m]; to = [x, H + m]; wave = [1, 0]; }
  const frames = [];
  for (let i = 0; i <= 8; i++) {
    const k = i / 8, off = Math.sin(k * Math.PI * 2) * 26;
    const x = from[0] + (to[0] - from[0]) * k + wave[0] * off - size / 2;
    const y = from[1] + (to[1] - from[1]) * k + wave[1] * off - size * .325;
    frames.push({ transform: `translate(${x}px, ${y}px)` });
  }
  const dur = (dir === 'cima' || dir === 'baixo') ? 3200 : 4200;
  wrap.animate(frames, { duration: dur, easing: 'linear', fill: 'forwards' }).onfinish = () => wrap.remove();
  return dir;
}
const konami = ['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a'];
let kpos = 0;
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  kpos = k === konami[kpos] ? kpos + 1 : (k === konami[0] ? 1 : 0);
  if (kpos === konami.length) { kpos = 0; whaleFly(); }
});

/* ========== Início ========== */
applyLang();
intro();
// links diretos (ex.: .../#contato): rola de novo depois que a galeria e as fontes carregam
function toHash(){
  const id = decodeURIComponent(location.hash.slice(1));
  const el = id && document.getElementById(id);
  if (el) { el.scrollIntoView({ behavior: 'auto' }); mark(id); }
}
toHash();
addEventListener('load', toHash, { once: true });
if (document.fonts) document.fonts.ready.then(toHash);
}
