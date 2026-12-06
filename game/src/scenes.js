// Warung Senja — scenes: hotspot layout (SVG coordinates, 1280x560) and what each does.
// `act` names the handler main.js runs; `examine` is the fallback line.
export const HOTSPOTS = {
  stall: [
    { id: 'traveler', label: 'Pengembara', x: 105, y: 430, act: 'traveler' },
    { id: 'kettle', label: 'Kendi Kuningan', x: 335, y: 360, act: 'kettle' },
    { id: 'grinder', label: 'Penggiling Kopi', x: 465, y: 385, act: 'grinder' },
    { id: 'brewpot', label: 'Panci Seduh', x: 590, y: 400, act: 'brewpot' },
    { id: 'jars', label: 'Toples Bumbu', x: 480, y: 300, act: 'examine', key: 'jars' },
    { id: 'radio', label: 'Radio Tua', x: 800, y: 360, act: 'radio' },
    { id: 'cat', label: 'Kucing Oren', x: 1150, y: 400, act: 'cat' },
    { id: 'counterDrawer', label: 'Laci Meja', x: 1165, y: 476, act: 'examine', key: 'counterDrawer' },
  ],
  storage: [
    { id: 'sacks', label: 'Karung Biji Kopi', x: 195, y: 470, act: 'examine', key: 'sacks' },
    { id: 'shelf', label: 'Rak Toples', x: 270, y: 155, act: 'examine', key: 'shelf' },
    { id: 'blend', label: 'Toples Kopi Senja', x: 540, y: 290, act: 'blend' },
    { id: 'drawer', label: 'Laci Tua', x: 880, y: 380, act: 'drawer' },
    { id: 'keyhook', label: 'Gantungan Kunci', x: 1060, y: 210, act: 'examine', key: 'keyhook' },
    { id: 'lanternStore', label: 'Lampion Gudang', x: 1220, y: 130, act: 'examine', key: 'lantern' },
  ],
  garden: [
    { id: 'lantern1', label: 'Lampion 1', x: 300, y: 222, act: 'lantern', lantern: 1 },
    { id: 'lantern2', label: 'Lampion 2', x: 640, y: 202, act: 'lantern', lantern: 2 },
    { id: 'lantern3', label: 'Lampion 3', x: 980, y: 222, act: 'lantern', lantern: 3 },
    { id: 'well', label: 'Sumur Batu', x: 1050, y: 430, act: 'examine', key: 'well' },
    { id: 'fireflies', label: 'Kunang-kunang', x: 420, y: 310, act: 'examine', key: 'fireflies' },
  ],
};

export const SCENE_NAMES = { stall: 'Warung', storage: 'Gudang', garden: 'Taman' };

// Build the clickable hotspot markers inside a scene's <svg>.
export function renderHotspots(sceneId, svgEl, onClick) {
  const NS = 'http://www.w3.org/2000/svg';
  const art = svgEl.querySelector('.scene-art') || svgEl;
  const layer = document.createElementNS(NS, 'g');
  layer.setAttribute('class', 'svg-hotspots');
  for (const hs of HOTSPOTS[sceneId]) {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'hotspot');
    g.setAttribute('data-hotspot', hs.id);
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', hs.label);
    const ring = document.createElementNS(NS, 'circle');
    ring.setAttribute('class', 'hs-ring');
    ring.setAttribute('cx', hs.x);
    ring.setAttribute('cy', hs.y);
    ring.setAttribute('r', '26');
    const dot = document.createElementNS(NS, 'circle');
    dot.setAttribute('class', 'hs-dot');
    dot.setAttribute('cx', hs.x);
    dot.setAttribute('cy', hs.y);
    dot.setAttribute('r', '5');
    const label = document.createElementNS(NS, 'text');
    label.setAttribute('class', 'hs-label');
    label.setAttribute('x', hs.x);
    label.setAttribute('y', hs.y - 34);
    label.setAttribute('text-anchor', 'middle');
    label.textContent = hs.label;
    g.append(ring, dot, label);
    g.addEventListener('click', (e) => { e.stopPropagation(); onClick(hs); });
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(hs); }
    });
    layer.appendChild(g);
  }
  art.appendChild(layer);
  return layer;
}

export function hotspotById(sceneId, id) {
  return HOTSPOTS[sceneId].find((h) => h.id === id);
}
