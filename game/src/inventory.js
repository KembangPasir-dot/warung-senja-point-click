// Warung Senja — inventory strip: render, select, and use items.
import { ITEMS } from './state.js';

const SLOTS = 6;

// Render the strip from state.inventory. Empty slots stay as faint outlines.
export function renderInventory(state, slotsEl, onSelect) {
  slotsEl.innerHTML = '';
  for (let i = 0; i < SLOTS; i++) {
    const id = state.inventory[i];
    const slot = document.createElement('button');
    slot.className = 'inv-slot' + (id ? '' : ' empty');
    slot.type = 'button';
    if (id) {
      const item = ITEMS[id];
      slot.dataset.item = id;
      slot.setAttribute('aria-label', item.name);
      slot.title = item.name + ' — ' + item.desc;
      slot.innerHTML = '<span class="icon">' + item.icon + '</span><span>' + item.name + '</span>';
      if (state.selected === id) slot.classList.add('selected');
      slot.addEventListener('click', () => onSelect(id));
    } else {
      slot.setAttribute('aria-label', 'Slot kosong');
      slot.innerHTML = '<span class="icon">·</span><span>—</span>';
    }
    slotsEl.appendChild(slot);
  }
}

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selected === id) state.selected = null;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}
