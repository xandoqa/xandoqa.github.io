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
  updateJournal();
  renderGallery();
}
$('#langBtn').addEventListener('click', () => { lang = lang === 'en' ? 'pt' : 'en'; store.set('lang', lang); applyLang(); });

/* ========== Menu e link ativo ========== */
const menu = $('#menu'), menuBtn = $('#menuBtn');
menuBtn.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});
menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); } });
const navLinks = $$('#menu a');
const secObserver = new IntersectionObserver(entries => {
  for (const en of entries) if (en.isIntersecting) {
    navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
  }
}, { rootMargin: '-45% 0px -50% 0px' });
$$('main > header, main > section').forEach(s => secObserver.observe(s));

/* ========== Tela de título (uma vez por sessão) ========== */
function intro(){
  if (reduced || store.sget('introSeen')) return;
  store.sset('introSeen', '1');
  const msgs = [t('Carregando ilhas…','Loading islands…'), t('Acordando a baleia…','Waking up the whale…'), t('Apontando os lápis…','Sharpening pencils…')];
  const el = document.createElement('div');
  el.id = 'intro';
  el.innerHTML = `<div><div class="studio"><small>${t('Tirelli &amp; Xande Comics apresenta','Tirelli &amp; Xande Comics presents')}</small>Alexandre Rodrigues</div>
    <div class="bar"><i></i></div><div class="msg" aria-live="polite"></div></div>
    <button class="skipintro" type="button">${t('Pular abertura','Skip intro')}</button>`;
  document.body.appendChild(el);
  const msg = $('.msg', el);
  let i = 0;
  msg.textContent = msgs[0];
  const tick = setInterval(() => {
    i++;
    if (i < msgs.length) msg.textContent = msgs[i];
    else {
      clearInterval(tick);
      msg.innerHTML = `<span class="press">${matchMedia('(hover:none)').matches ? t('Toque para começar','Tap to start') : t('Pressione qualquer tecla','Press any key')}</span>`;
    }
  }, 650);
  const close = () => {
    clearInterval(tick);
    el.classList.add('out');
    removeEventListener('keydown', onKey);
    setTimeout(() => el.remove(), 500);
  };
  const onKey = e => { e.preventDefault(); close(); };
  addEventListener('keydown', onKey);
  el.addEventListener('click', close);
  setTimeout(() => { if (document.body.contains(el)) close(); }, 7000);
}

/* ========== Mini protótipo jogável ========== */
const stage = $('#stage'), josh = $('#joshua'), toast = $('#toast'), whale = $('#stageWhale');
const ROWS = { down: 0, side: 1, up: 2 };
const orbsPos = [[110,175],[175,122],[252,142],[272,222],[160,226]]; // em unidades do mapa (400×300)
const state = { x: 190, y: 200, dir: 'down', flip: false, frame: 0, ft: 0, moving: false, found: 0, played: false };
const keys = new Set();
let orbs = [], scale = 1, jw = 66, jh = 84;

function insideIsland(x, y){ // elipse da grama
  return ((x - 186) / 128) ** 2 + ((y - 172) / 78) ** 2 <= 1;
}
function layout(){
  const w = stage.clientWidth;
  scale = w / 400;
  jw = Math.max(48, w * .14); jh = jw * 264 / 207;
  josh.style.width = jw + 'px'; josh.style.height = jh + 'px';
  orbs.forEach(o => { o.el.style.left = o.x * scale + 'px'; o.el.style.top = o.y * scale + 'px'; });
  draw();
}
function spawnOrbs(){
  orbs.forEach(o => o.el.remove());
  orbs = orbsPos.map(([x, y]) => {
    const el = document.createElement('div');
    el.className = 'orb';
    stage.appendChild(el);
    return { x, y, el, got: false };
  });
  state.found = 0;
  updateJournal();
  layout();
}
function updateJournal(){
  const j = $('#journal');
  if (j) j.textContent = t(`Diário ${state.found}/5`, `Journal ${state.found}/5`);
}
function showToast(msg){
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(showToast.t);
  showToast.t = setTimeout(() => toast.classList.remove('show'), 2600);
}
function draw(){
  const row = ROWS[state.dir];
  josh.style.backgroundPosition = `${state.frame * 25}% ${row * 50}%`;
  josh.style.transform = `translate(${state.x * scale - jw / 2}px, ${state.y * scale - jh}px)` + (state.flip ? ' scaleX(-1)' : '');
}
function step(dt){
  let dx = 0, dy = 0;
  if (keys.has('left')) dx--;
  if (keys.has('right')) dx++;
  if (keys.has('up')) dy--;
  if (keys.has('down')) dy++;
  state.moving = !!(dx || dy);
  if (state.moving) {
    if (!state.played) { state.played = true; $('#playHint').style.visibility = 'hidden'; }
    if (dx) { state.dir = 'side'; state.flip = dx < 0; }
    else { state.dir = dy < 0 ? 'up' : 'down'; state.flip = false; }
    const len = Math.hypot(dx, dy), sp = 95 * dt;
    const nx = state.x + dx / len * sp, ny = state.y + dy / len * sp;
    if (insideIsland(nx, ny)) { state.x = nx; state.y = ny; }
    else if (insideIsland(nx, state.y)) state.x = nx;
    else if (insideIsland(state.x, ny)) state.y = ny;
    state.ft += dt;
    if (state.ft > .11) { state.ft = 0; state.frame = (state.frame + 1) % 5; }
    for (const o of orbs) {
      if (!o.got && Math.hypot(o.x - state.x, o.y - (state.y - 14)) < 20) {
        o.got = true; o.el.classList.add('got'); state.found++;
        updateJournal();
        if (state.found === 5) {
          showToast(t('Diário completo! A baleia te espera.', 'Journal complete! The whale is waiting.'));
          whale.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-30px) rotate(-8deg)' }, { transform: 'translateY(0)' }], { duration: 900, iterations: 2 });
          setTimeout(spawnOrbs, 5000);
        } else showToast(t(`Nova descoberta! ${state.found}/5`, `New discovery! ${state.found}/5`));
      }
    }
  } else { state.frame = 0; state.ft = 0; }
  draw();
}
let last = performance.now(), stageVisible = true;
function loop(now){
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (stageVisible) step(dt);
  requestAnimationFrame(loop);
}
new IntersectionObserver(([e]) => { stageVisible = e.isIntersecting; if (!stageVisible) keys.clear(); }).observe(stage);

const keyMap = { w:'up', arrowup:'up', s:'down', arrowdown:'down', a:'left', arrowleft:'left', d:'right', arrowright:'right' };
function typing(){ const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA'); }
addEventListener('keydown', e => {
  if (typing() || $('#intro') || $('#lightbox').classList.contains('open')) return;
  const k = keyMap[e.key.toLowerCase()];
  if (!k || !stageVisible) return;
  const isArrow = e.key.startsWith('Arrow');
  if (isArrow && document.activeElement !== stage) return; // setas só com o jogo em foco, para não travar a rolagem
  e.preventDefault();
  keys.add(k);
});
addEventListener('keyup', e => { const k = keyMap[e.key.toLowerCase()]; if (k) keys.delete(k); });
addEventListener('blur', () => keys.clear());
stage.addEventListener('click', () => stage.focus());
for (const b of $$('.dpad button')) {
  const d = b.dataset.dir;
  b.addEventListener('pointerdown', e => { e.preventDefault(); keys.add(d); b.setPointerCapture(e.pointerId); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, () => keys.delete(d)));
}
const stageRO = new ResizeObserver(layout);
stageRO.observe(stage);

/* ========== Prévia do sprite ========== */
const sv = $('#spriteView');
let sRow = 0, sFrame = 0;
for (const b of $$('#spriteSeg button')) b.addEventListener('click', () => {
  sRow = +b.dataset.row;
  $$('#spriteSeg button').forEach(x => x.setAttribute('aria-pressed', x === b));
  sv.style.backgroundPosition = `0% ${sRow * 50}%`;
});
if (!reduced) setInterval(() => { sFrame = (sFrame + 1) % 5; sv.style.backgroundPosition = `${sFrame * 25}% ${sRow * 50}%`; }, 140);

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
function print(text, cls){ const d = document.createElement('div'); if (cls) d.className = cls; d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; }
function openCon(){
  con.classList.add('open'); conBtn.style.display = 'none'; conBtn.setAttribute('aria-expanded', true);
  if (!log.children.length) print(t('Bem-vindo! Digite "help" para ver os comandos.', 'Welcome! Type "help" to see the commands.'), 'ok');
  cmd.focus();
}
function closeCon(){ con.classList.remove('open'); conBtn.style.display = ''; conBtn.setAttribute('aria-expanded', false); conBtn.focus(); }
conBtn.addEventListener('click', openCon);
$('#consoleX').addEventListener('click', closeCon);
const sections = { inicio:'inicio', home:'inicio', personagem:'personagem', character:'personagem', skills:'personagem', missoes:'missoes', quests:'missoes', jogos:'jogos', games:'jogos', bluebell:'jogos', projetos:'projetos', projects:'projetos', galeria:'galeria', gallery:'galeria', contato:'contato', contact:'contato' };
const go = id => document.getElementById(id).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
const commands = {
  help(){ print(t(
`help            lista de comandos
sobre           quem sou eu
ir <seção>      inicio, personagem, missoes, jogos,
                projetos, galeria, contato
bluebell        sobre o jogo em desenvolvimento
skills          principais ferramentas
contato         meus contatos
lang pt|en      muda o idioma
baleia          chama a baleia
clear           limpa o console
exit            fecha o console`,
`help            list commands
about           who I am
goto <section>  home, character, quests, games,
                projects, gallery, contact
bluebell        about the game in development
skills          main tools
contact         my contacts
lang pt|en      switch language
whale           call the whale
clear           clear the console
exit            close the console`)); },
  sobre(){ print(t('Alexandre Rodrigues Costa: game dev, concept artist e engenheiro de software em Brasília. Formado em Eng. de Software (UCB) e Design Gráfico.', 'Alexandre Rodrigues Costa: game dev, concept artist and software engineer in Brasília. Graduated in Software Engineering (UCB) and Graphic Design.')); },
  bluebell(){ print(t('BlueBell – Between the Two Worlds: exploração em mundo aberto, Godot + C#, em pré-produção. Abrindo a seção…', 'BlueBell – Between the Two Worlds: open-world exploration, Godot + C#, in pre-production. Opening the section…')); go('jogos'); },
  skills(){ print('Godot · C# · GDScript · C++ · Blender · Krita · Photoshop · TypeScript · Python · Java · React · PostgreSQL · Docker'); },
  contato(){ print(`email    ${MAIL}\ngithub   github.com/xandoqa\nlinkedin linkedin.com/in/alexandre-rodrigues-665a07273\nartstat. artstation.com/xande_rodrigui`); },
  ir(arg){ const id = sections[(arg || '').toLowerCase()]; if (id) { print(t('Indo para ', 'Going to ') + id + '…', 'ok'); go(id); } else print(t('Seção desconhecida. Tente: ir jogos', 'Unknown section. Try: goto games')); },
  lang(arg){ if (arg === 'pt' || arg === 'en') { lang = arg; store.set('lang', lang); applyLang(); print(t('Idioma: português', 'Language: English'), 'ok'); } else print('lang pt | lang en'); },
  baleia(){ whaleFly(); print(t('🐋 lá vai ela!', '🐋 there she goes!'), 'ok'); },
  clear(){ log.innerHTML = ''; },
  exit(){ closeCon(); },
  sudo(arg){ if (/contrat|hire/i.test(arg || '')) { print(t('Permissão concedida. Abrindo contato…', 'Permission granted. Opening contact…'), 'ok'); go('contato'); } else print(t('sudo: permissão negada 😄', 'sudo: permission denied 😄')); }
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
  if ((e.key === '~' || e.key === '`' || e.key === "'" && e.ctrlKey) && !typing() && !$('#intro')) { e.preventDefault(); con.classList.contains('open') ? closeCon() : openCon(); }
  else if (e.key === 'Escape' && con.classList.contains('open')) closeCon();
});

/* ========== Baleia voadora (console ou código Konami) ========== */
function whaleFly(){
  if (reduced) return;
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('class', 'flyby'); s.setAttribute('viewBox', '0 0 200 130'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = '<use href="#whale"/>';
  document.body.appendChild(s);
  setTimeout(() => s.remove(), 4700);
}
const konami = ['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a'];
let kpos = 0;
addEventListener('keydown', e => {
  kpos = e.key.toLowerCase() === konami[kpos] ? kpos + 1 : (e.key.toLowerCase() === konami[0] ? 1 : 0);
  if (kpos === konami.length) { kpos = 0; whaleFly(); }
});

/* ========== Início ========== */
applyLang();
spawnOrbs();
requestAnimationFrame(loop);
intro();
}
