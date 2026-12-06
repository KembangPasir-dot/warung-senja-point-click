// Warung Senja — main: wiring, puzzle chain, dialogue flow, hints, ending, debug hooks.
import { freshState, ITEMS, nextGoal, elapsedSeconds, formatTime } from './state.js';
import { renderHotspots, hotspotById } from './scenes.js';
import { renderInventory, addItem, removeItem, hasItem } from './inventory.js';
import { DIALOGUE, EXAMINE } from './dialogue.js';
import * as Snd from './audio.js';

const state = freshState();
const $ = (id) => document.getElementById(id);
const els = {
  scenes: { stall: $('scene-stall'), storage: $('scene-storage'), garden: $('scene-garden') },
  svgs: {},
  line: $('line'), speaker: $('speaker'), choices: $('choices'), nextBtn: $('nextBtn'),
  invSlots: $('invSlots'), selectedInfo: $('selectedInfo'),
  hintBtn: $('hintBtn'), soundBtn: $('soundBtn'),
  intro: $('intro'), startBtn: $('startBtn'),
  ending: $('ending'), replayBtn: $('replayBtn'),
  statTime: $('statTime'), statClicks: $('statClicks'), statHints: $('statHints'), statLanterns: $('statLanterns'),
};
for (const key of Object.keys(els.scenes)) els.svgs[key] = els.scenes[key].querySelector('svg');

// ---------------------------------------------------------------- dialogue
let queue = [];
let onQueueEnd = null;

function showLine(speaker, text) {
  els.speaker.textContent = speaker;
  els.line.textContent = text;
  els.choices.innerHTML = '';
  // Keep "Lanjut" while more lines remain OR a callback waits on the final advance.
  els.nextBtn.style.display = (queue.length || onQueueEnd) ? '' : 'none';
}

function playDialogue(lines, done) {
  queue = lines.slice();
  onQueueEnd = done || null;
  advanceDialogue();
}

function advanceDialogue() {
  const next = queue.shift();
  if (!next) {
    els.nextBtn.style.display = 'none';
    if (onQueueEnd) { const cb = onQueueEnd; onQueueEnd = null; cb(); }
    return;
  }
  Snd.pluck(392);
  showLine(next.speaker, next.text);
}

function showChoices(prompt, choices) {
  els.speaker.textContent = 'Penjaga Warung';
  els.line.textContent = prompt;
  els.nextBtn.style.display = 'none';
  els.choices.innerHTML = '';
  for (const c of choices) {
    const b = document.createElement('button');
    b.className = 'pill';
    b.type = 'button';
    b.textContent = c.label;
    b.addEventListener('click', () => {
      els.choices.innerHTML = '';
      playDialogue(c.lines, c.after);
    });
    els.choices.appendChild(b);
  }
}

function say(speaker, text) {
  queue = [];
  onQueueEnd = null;
  showLine(speaker, text);
}

// ---------------------------------------------------------------- scenes
function goScene(name) {
  state.scene = name;
  for (const [key, el] of Object.entries(els.scenes)) el.classList.toggle('active', key === name);
  document.querySelectorAll('.pill.nav').forEach((b) => b.classList.toggle('active', b.dataset.scene === name));
  Snd.clickBlip();
}

function markDone(hotspotId) {
  document.querySelectorAll('.hotspot[data-hotspot="' + hotspotId + '"]').forEach((el) => el.classList.add('done'));
}

// ---------------------------------------------------------------- puzzle actions
function actTraveler(hs) {
  const f = state.flags;
  if (state.selected === 'cup' && f.brewed && !f.served) {
    serveCoffee();
    return;
  }
  if (state.selected) { say('Penjaga Warung', 'Itu bukan untuk pengembara.'); return; }
  if (!f.travelerMet) {
    f.travelerMet = true;
    playDialogue(DIALOGUE.intro);
    return;
  }
  if (f.served && f.lanternsLit >= 3 && !f.storyDone) {
    playDialogue(DIALOGUE.storyStart, () => {
      showChoices(DIALOGUE.storyChoice.prompt, DIALOGUE.storyChoice.choices.map((c) => ({
        label: c.label,
        lines: c.lines,
        after: () => playDialogue(DIALOGUE.storyEnd, () => { f.storyDone = true; showEnding(); }),
      })));
    });
    return;
  }
  if (f.served && f.lanternsLit < 3) {
    say('Pengembara', 'Kopinya hangat… sekarang nyalakan tiga lampion di taman. Cerita lebih enak didengar dalam cahaya.');
    return;
  }
  if (!f.keyFound) {
    say('Penjaga Warung', 'Kopi Senja kehabisan. Kuncinya entah di mana… mungkin di dekat kucing itu.');
    return;
  }
  say('Pengembara', 'Aku bisa menunggu. Kopi yang baik memang butuh waktu.');
}

function actCat() {
  const f = state.flags;
  if (state.selected) { say('Penjaga Warung', 'Kucing itu tidak butuh itu.'); return; }
  if (!f.catMoved) {
    f.catMoved = true;
    Snd.catMeow();
    const cat = document.getElementById('catShape');
    if (cat) cat.style.transform = 'translateX(26px)';
    say('Penjaga Warung', 'Kucing itu menguap dan bergeser… ada kunci tua di bawah karung!');
    return;
  }
  if (!f.keyFound) {
    f.keyFound = true;
    addItem(state, 'key');
    renderInventory(state, els.invSlots, selectItem);
    Snd.chime();
    markDone('cat');
    say('Penjaga Warung', 'Kunci tua! Ini pasti kunci laci gudang.');
    return;
  }
  say('Penjaga Warung', 'Kucing itu kembali tidur. Ia sudah berjasa hari ini.');
}

function actKettle() {
  const f = state.flags;
  if (state.selected === 'kettle') { say('Penjaga Warung', 'Kendi itu sudah di tanganmu. Letakkan di atas kompor.'); return; }
  if (f.waterBoiled) { say('Penjaga Warung', 'Air sudah mendidih dan siap diseduh.'); return; }
  f.waterBoiled = true;
  addItem(state, 'hotwater');
  removeItem(state, 'kettle');
  renderInventory(state, els.invSlots, selectItem);
  Snd.kettleWhistle();
  markDone('kettle');
  say('Penjaga Warung', 'Fssss…! Air mendidih! Kendi bersiul seperti lagu kecil.');
}

function actGrinder() {
  const f = state.flags;
  if (state.selected === 'blend' || hasItem(state, 'blend')) {
    if (f.groundDone) { say('Penjaga Warung', 'Biji sudah digiling semua.'); return; }
    f.groundDone = true;
    removeItem(state, 'blend');
    addItem(state, 'ground');
    renderInventory(state, els.invSlots, selectItem);
    Snd.grindSound();
    markDone('grinder');
    say('Penjaga Warung', 'Krek… krek… harum Kopi Senja memenuhi warung.');
    return;
  }
  say('Penjaga Warung', 'Penggiling ini butuh biji kopi dulu. Kopi Senja ada di gudang.');
}

function actBrewpot() {
  const f = state.flags;
  if (f.brewed) { say('Penjaga Warung', 'Kopi Senja sudah terseduh. Sajikan selagi hangat!'); return; }
  if (state.selected === 'ground' || state.selected === 'hotwater' || state.selected === 'sugar') {
    tryBrew();
    return;
  }
  if (!f.groundDone) { say('Penjaga Warung', 'Panci seduh kosong. Butuh kopi giling dulu.'); return; }
  if (!f.waterBoiled) { say('Penjaga Warung', 'Butuh air mendidih untuk menyeduh.'); return; }
  tryBrew();
}

function tryBrew() {
  const f = state.flags;
  const missing = [];
  if (!f.groundDone) missing.push('kopi giling');
  if (!f.waterBoiled) missing.push('air panas');
  if (!hasItem(state, 'sugar')) missing.push('gula aren');
  if (missing.length) {
    say('Penjaga Warung', 'Belum bisa diseduh. Masih kurang: ' + missing.join(', ') + '.');
    return;
  }
  f.brewed = true;
  removeItem(state, 'ground');
  removeItem(state, 'hotwater');
  removeItem(state, 'sugar');
  addItem(state, 'cup');
  renderInventory(state, els.invSlots, selectItem);
  Snd.pourSound();
  markDone('brewpot');
  say('Penjaga Warung', 'Sluuurp… Kopi Senja terseduh! Harum kayu manis dan gula aren. Sajikan pada pengembara.');
}

function serveCoffee() {
  const f = state.flags;
  f.served = true;
  removeItem(state, 'cup');
  renderInventory(state, els.invSlots, selectItem);
  Snd.chime();
  markDone('traveler');
  playDialogue(DIALOGUE.afterServe);
}

function actDrawer() {
  const f = state.flags;
  if (!f.drawerOpen) {
    if (state.selected === 'key' || hasItem(state, 'key')) {
      f.drawerOpen = true;
      removeItem(state, 'key');
      addItem(state, 'matches');
      renderInventory(state, els.invSlots, selectItem);
      Snd.chime();
      markDone('drawer');
      const lock = document.getElementById('drawerLock');
      if (lock) lock.style.display = 'none';
      playDialogue([DIALOGUE.drawerOpened]);
      return;
    }
    say('Penjaga Warung', DIALOGUE.drawerLocked.text);
    return;
  }
  say('Penjaga Warung', 'Laci itu sudah terbuka. Korek api sudah kau ambil.');
}

function actBlend() {
  const f = state.flags;
  if (!f.drawerOpen) {
    say('Penjaga Warung', 'Toples Kopi Senja itu ada di rak — tapi raknya terkunci bersama laci. Buka laci tua itu dulu.');
    return;
  }
  if (f.blendGot) { say('Penjaga Warung', 'Toples Kopi Senja sudah di tanganmu.'); return; }
  f.blendGot = true;
  addItem(state, 'blend');
  renderInventory(state, els.invSlots, selectItem);
  Snd.chime();
  markDone('blend');
  const jar = document.getElementById('blendJar');
  if (jar) jar.style.opacity = '0.25';
  say('Penjaga Warung', 'Toples Kopi Senja! Campuran rahasia warung — arabika, robusta, dan kayu manis.');
}

function actLantern(hs) {
  const f = state.flags;
  const n = hs.lantern;
  if (f.lanternsLit >= n) { say('Penjaga Warung', 'Lampion ini sudah menyala hangat.'); return; }
  if (f.lanternsLit + 1 !== n) {
    say('Penjaga Warung', 'Nyalakan lampion secara berurutan, dari yang paling dekat dengan pintu.');
    return;
  }
  if (!hasItem(state, 'matches')) {
    say('Penjaga Warung', 'Butuh korek api. Korek itu ada di laci tua gudang.');
    return;
  }
  f.lanternsLit = n;
  const el = document.querySelector('.garden-lantern[data-lantern="' + n + '"]');
  if (el) el.classList.add('lit');
  Snd.lanternSound();
  markDone('lantern' + n);
  if (f.lanternsLit >= 3) {
    say('Penjaga Warung', 'Ketiga lampion menyala! Taman bermandikan cahaya amber. Kembali ke pengembara — ia punya cerita.');
  } else {
    say('Penjaga Warung', 'Lampion ' + n + ' menyala. ' + (3 - n) + ' lagi.');
  }
}

function actRadio() {
  const f = state.flags;
  f.radioOn = !f.radioOn;
  if (f.radioOn) {
    Snd.pluck(330); Snd.pluck(392); Snd.pluck(494);
    say('Penjaga Warung', 'Radio berderak… lalu lagu keroncong mengalun pelan dari entah stasiun mana.');
  } else {
    say('Penjaga Warung', 'Radio dimatikan. Yang tersisa hanya suara jangkrik dan kendi yang mendesis.');
  }
}

function actExamine(hs) {
  if (state.selected) {
    say('Penjaga Warung', 'Itu tidak cocok di sini. Coba tempat lain.');
    return;
  }
  say('Penjaga Warung', EXAMINE[hs.key] || 'Tidak ada yang istimewa di sini.');
}

const ACTIONS = {
  traveler: actTraveler, cat: actCat, kettle: actKettle, grinder: actGrinder,
  brewpot: actBrewpot, drawer: actDrawer, blend: actBlend, lantern: actLantern,
  radio: actRadio, examine: actExamine,
};

function onHotspot(hs) {
  if (!state.started || state.ended) return;
  state.clicks++;
  Snd.clickBlip();
  const fn = ACTIONS[hs.act];
  if (fn) fn(hs);
  renderInventory(state, els.invSlots, selectItem);
}

// ---------------------------------------------------------------- inventory selection
function selectItem(id) {
  if (!hasItem(state, id)) return;
  state.selected = state.selected === id ? null : id;
  Snd.clickBlip();
  const item = ITEMS[id];
  els.selectedInfo.textContent = state.selected
    ? item.name + ' dipilih — klik tempat tujuannya.'
    : 'Klik barang, lalu klik tempat tujuannya.';
  renderInventory(state, els.invSlots, selectItem);
}

// ---------------------------------------------------------------- hint
function showHint() {
  if (!state.started || state.ended) return;
  state.hintsUsed++;
  const goal = nextGoal(state);
  goScene(goal.scene);
  say('💡 Petunjuk', goal.text);
  setTimeout(() => {
    const el = document.querySelector('#scene-' + goal.scene + ' .hotspot[data-hotspot="' + goal.hotspot + '"]');
    if (el) {
      el.classList.add('hint-flash');
      el.scrollIntoView({ block: 'nearest' });
      setTimeout(() => el.classList.remove('hint-flash'), 2600);
    }
  }, 60);
}

// ---------------------------------------------------------------- ending
function showEnding() {
  state.ended = true;
  state.endedAt = Date.now();
  Snd.stopCrickets();
  Snd.chime();
  queue = [];
  onQueueEnd = null;
  showLine('Warung Senja', 'Fajar merekah — terima kasih sudah bermain.');
  els.statTime.textContent = formatTime(elapsedSeconds(state));
  els.statClicks.textContent = String(state.clicks);
  els.statHints.textContent = String(state.hintsUsed);
  els.statLanterns.textContent = state.flags.lanternsLit + '/3';
  els.ending.classList.remove('hidden');
}

// ---------------------------------------------------------------- start / replay
function startGame() {
  state.started = true;
  state.startedAt = Date.now();
  els.intro.classList.add('hidden');
  Snd.startCrickets();
  Snd.pluck(440);
  goScene('stall');
  playDialogue(DIALOGUE.intro, () => { state.flags.travelerMet = true; });
}

function resetGame() {
  const fresh = freshState();
  Object.assign(state, fresh);
  state.inventory = fresh.inventory;
  state.flags = fresh.flags;
  document.querySelectorAll('.garden-lantern').forEach((el) => el.classList.remove('lit'));
  document.querySelectorAll('.hotspot').forEach((el) => el.classList.remove('done'));
  const lock = document.getElementById('drawerLock');
  if (lock) lock.style.display = '';
  const jar = document.getElementById('blendJar');
  if (jar) jar.style.opacity = '';
  const cat = document.getElementById('catShape');
  if (cat) cat.style.transform = '';
  els.ending.classList.add('hidden');
  els.intro.classList.remove('hidden');
  els.selectedInfo.textContent = 'Klik barang, lalu klik tempat tujuannya.';
  renderInventory(state, els.invSlots, selectItem);
  showLine('Pengembara', 'Malam ini dingin. Aku cari kopi yang bisa menghangatkan malam.');
}

// ---------------------------------------------------------------- debug / shot hooks (for scripted playtests)
function applyShot(shot) {
  const f = state.flags;
  state.started = true;
  state.startedAt = Date.now() - 1000;
  els.intro.classList.add('hidden');
  if (shot === 'cover') {
    goScene('stall');
    showLine('Pengembara', 'Malam ini dingin. Aku cari kopi yang bisa menghangatkan malam.');
  } else if (shot === 'storage') {
    f.keyFound = true; f.catMoved = true;
    if (!hasItem(state, 'key')) addItem(state, 'key');
    goScene('storage');
    const lock = document.getElementById('drawerLock');
    if (lock) lock.style.display = 'none';
    f.drawerOpen = true;
    showLine('Penjaga Warung', 'Krek… terbuka! Ada korek api di dalam. Dan toples Kopi Senja di rak.');
  } else if (shot === 'garden') {
    f.served = true; f.brewed = true;
    if (!hasItem(state, 'matches')) addItem(state, 'matches');
    f.lanternsLit = 3;
    document.querySelectorAll('.garden-lantern').forEach((el) => el.classList.add('lit'));
    goScene('garden');
    showLine('Penjaga Warung', 'Ketiga lampion menyala! Taman bermandikan cahaya amber.');
  } else if (shot === 'ending') {
    f.served = true; f.storyDone = true; f.lanternsLit = 3;
    state.clicks = 24; state.hintsUsed = 1;
    goScene('stall');
    showEnding();
  }
  renderInventory(state, els.invSlots, selectItem);
}

// ---------------------------------------------------------------- boot
function boot() {
  for (const sceneId of Object.keys(els.svgs)) {
    renderHotspots(sceneId, els.svgs[sceneId], onHotspot);
  }
  // The painted portraits are clickable too: the traveler is a hotspot,
  // the keeper answers with a line of his own.
  const travelerImg = $('travelerImg');
  if (travelerImg) travelerImg.addEventListener('click', () => onHotspot(hotspotById('stall', 'traveler')));
  const keeperImg = $('keeperImg');
  if (keeperImg) keeperImg.addEventListener('click', () => {
    if (!state.started || state.ended) return;
    state.clicks++;
    say('Penjaga Warung', 'Penjaga warung itu tersenyum sambil mengelap kendi. “Kopi Senja, ya? Sebentar.”');
  });
  renderInventory(state, els.invSlots, selectItem);
  els.startBtn.addEventListener('click', startGame);
  els.replayBtn.addEventListener('click', resetGame);
  els.nextBtn.addEventListener('click', advanceDialogue);
  els.hintBtn.addEventListener('click', showHint);
  els.soundBtn.addEventListener('click', () => {
    Snd.setSoundEnabled(!Snd.soundEnabled());
    els.soundBtn.textContent = Snd.soundEnabled() ? '🔊 Suara' : '🔇 Senyap';
  });
  document.querySelectorAll('.pill.nav').forEach((b) => {
    b.addEventListener('click', () => { if (state.started) goScene(b.dataset.scene); });
  });
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'h' || e.key === 'H') && state.started) showHint();
    if ((e.key === 'm' || e.key === 'M')) els.soundBtn.click();
    if (e.key === 'Enter' && els.intro.classList.contains('hidden') === false) startGame();
  });

  // Debug API for the scripted playtest: window.Warung
  window.Warung = {
    state,
    goScene,
    clickHotspot(sceneId, hotspotId) {
      const el = document.querySelector('#scene-' + sceneId + ' .hotspot[data-hotspot="' + hotspotId + '"]');
      if (!el) return false;
      el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      return true;
    },
    selectItem,
    advanceDialogue,
    startGame,
    showEnding,
    nextGoal: () => nextGoal(state),
  };

  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (shot) applyShot(shot);
}

boot();
