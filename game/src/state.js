// Warung Senja — game state: flags, inventory, stats. One clear job: the truth of the game.
export const ITEMS = {
  kettle:   { id: 'kettle',   name: 'Kendi Kuningan', icon: '🫖', desc: 'Kendi kuningan kesayangan. Airnya masih dingin.' },
  sugar:    { id: 'sugar',    name: 'Gula Aren',      icon: '🍯', desc: 'Gula aren asli, manisnya dalam.' },
  letter:   { id: 'letter',   name: 'Surat Lama',     icon: '✉️', desc: 'Surat dari seseorang yang pernah duduk di bangku itu.' },
  key:      { id: 'key',      name: 'Kunci Tua',      icon: '🗝️', desc: 'Kunci laci gudang. Berkarat tapi masih bisa dipakai.' },
  blend:    { id: 'blend',    name: 'Kopi Senja',     icon: '☕', desc: 'Campuran rahasia: arabika, robusta, dan sedikit kayu manis.' },
  ground:   { id: 'ground',   name: 'Kopi Giling',    icon: '🫘', desc: 'Bubuk Kopi Senja, harumnya memenuhi warung.' },
  hotwater: { id: 'hotwater', name: 'Air Panas',      icon: '♨️', desc: 'Air mendidih, mengepul panas.' },
  matches:  { id: 'matches',  name: 'Korek Api',      icon: '🔥', desc: 'Korek kayu dari laci tua. Cukup untuk tiga lampion.' },
  cup:      { id: 'cup',      name: 'Kopi Senja ☕',  icon: '☕', desc: 'Segelas Kopi Senja — hangat, manis, dan harum.' },
};

export function freshState() {
  return {
    scene: 'stall',
    started: false,
    clicks: 0,
    hintsUsed: 0,
    startedAt: 0,
    endedAt: 0,
    inventory: ['kettle', 'sugar', 'letter'],
    selected: null,
    flags: {
      keyFound: false,
      drawerOpen: false,
      blendGot: false,
      groundDone: false,
      waterBoiled: false,
      brewed: false,
      served: false,
      lanternsLit: 0,
      storyDone: false,
      catMoved: false,
      radioOn: false,
      travelerMet: false,
    },
    dialogueQueue: [],
    dialogueActive: false,
    ended: false,
  };
}

// Next thing the player must do, in puzzle order. Used by the hint button.
export function nextGoal(state) {
  const f = state.flags;
  if (!f.travelerMet) return { scene: 'stall', hotspot: 'traveler', text: 'Dengarkan dulu apa kata pengembara itu.' };
  if (!f.keyFound) return { scene: 'stall', hotspot: 'cat', text: 'Kunci laci ada di dekat kucing yang tidur di atas karung.' };
  if (!f.drawerOpen) return { scene: 'storage', hotspot: 'drawer', text: 'Buka laci tua di gudang dengan kunci itu.' };
  if (!f.blendGot) return { scene: 'storage', hotspot: 'blend', text: 'Ambil toples Kopi Senja dari rak gudang.' };
  if (!f.groundDone) return { scene: 'stall', hotspot: 'grinder', text: 'Giling biji Kopi Senja di penggiling.' };
  if (!f.waterBoiled) return { scene: 'stall', hotspot: 'kettle', text: 'Rebus air di atas kompor sampai kendi bersiul.' };
  if (!f.brewed) return { scene: 'stall', hotspot: 'brewpot', text: 'Seduh: kopi giling + air panas + gula aren ke dalam cangkir.' };
  if (!f.served) return { scene: 'stall', hotspot: 'traveler', text: 'Sajikan Kopi Senja kepada pengembara.' };
  if (f.lanternsLit < 3) return { scene: 'garden', hotspot: 'lantern' + (f.lanternsLit + 1), text: 'Nyalakan lampion di taman dengan korek api.' };
  if (!f.storyDone) return { scene: 'stall', hotspot: 'traveler', text: 'Kembali ke pengembara. Dengarkan ceritanya.' };
  return { scene: 'stall', hotspot: 'traveler', text: 'Fajar sudah dekat. Dengarkan akhir ceritanya.' };
}

export function elapsedSeconds(state) {
  if (!state.startedAt) return 0;
  const end = state.endedAt || Date.now();
  return Math.max(0, Math.round((end - state.startedAt) / 1000));
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = String(seconds % 60).padStart(2, '0');
  return m + ':' + s;
}
