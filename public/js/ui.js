// Composants d'interface partagés : choix des notions, solution, bilan.
import { NOTIONS, byId } from './content/notions.js';
import { QCM } from './content/qcm.js';
import { renderVizList } from './viz.js';
import * as store from './store.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function pickerHtml(selected, kind = 'proc') {
  return `<div class="picker" role="group" aria-label="Notions">${NOTIONS.map((n) => {
    if (!available(n.id, kind)) return `<button type="button" class="ncard soon" disabled aria-disabled="true">
      <span class="nnum" aria-hidden="true">${n.n}</span>
      <span class="ntitle"><span class="sr-only">Notion ${n.n} : </span>${n.short}</span>
      <span class="soon-tag">Bientôt</span></button>`;
    const st = store.status(n.id, kind);
    return `<button type="button" class="ncard" data-id="${n.id}" aria-pressed="${selected.has(n.id)}">
      <span class="nnum" aria-hidden="true">${n.n}</span>
      <span class="ntitle"><span class="sr-only">Notion ${n.n} : </span>${n.short}</span>
      <span class="nstate ${st.cls}">${st.label}</span></button>`;
  }).join('')}</div>`;
}

/** Une notion est proposée si son générateur existe (ou, pour les QCM, si elle a des questions). */
export const available = (id, kind = 'proc') => (kind === 'concept' ? !!QCM[id]?.length : !!byId[id]?.ready);

/** Branche les clics ; onChange(selected) est appelé à chaque modification. */
export function wirePicker(root, selected, onChange) {
  const sync = () => {
    $$('.ncard[data-id]', root).forEach((b) => b.setAttribute('aria-pressed', String(selected.has(b.dataset.id))));
    onChange(selected);
  };
  $$('.ncard[data-id]', root).forEach((b) => b.addEventListener('click', () => {
    selected.has(b.dataset.id) ? selected.delete(b.dataset.id) : selected.add(b.dataset.id);
    sync();
  }));
  const all = $('[data-act="all"]', root), none = $('[data-act="none"]', root);
  all?.addEventListener('click', () => { $$('.ncard[data-id]', root).forEach((b) => selected.add(b.dataset.id)); sync(); });
  none?.addEventListener('click', () => { selected.clear(); sync(); });
}

export const pickerTools = () => `<div class="picker-tools">
  <button type="button" class="btn ghost small" data-act="all">Tout sélectionner</button>
  <button type="button" class="btn ghost small" data-act="none">Tout effacer</button>
  <span class="count" aria-live="polite"></span></div>`;

export const orderedIds = (set) => NOTIONS.map((n) => n.id).filter((id) => set.has(id) && byId[id].ready);

export function solutionHtml(ex, { title = ex.solTitle || 'La méthode, pas à pas', upTo = Infinity } = {}) {
  const steps = ex.solution.slice(0, upTo).map((s) => `<li>${s}</li>`).join('');
  return `<div class="sol-wrap"><h3>${title}</h3><ol class="sol">${steps}</ol>${ex.viz?.length ? `<div class="viz-row two">${renderVizList(ex.viz)}</div>` : ''}</div>`;
}

export const stripHtml = (s) => String(s).replace(/<span class="blank"[^>]*><\/span>/g, '…').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

export const stars = (ratio) => {
  const n = ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : ratio >= 0.4 ? 1 : 0;
  return `<span class="stars" role="img" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 3">${'★'.repeat(n)}<span class="off">${'★'.repeat(3 - n)}</span></span>`;
};

export const notionLabel = (id) => `${byId[id].n} · ${byId[id].short}`;

/** Lettres A, B, C… pour les QCM affichés au tableau. */
export const letter = (i) => String.fromCharCode(65 + i);
