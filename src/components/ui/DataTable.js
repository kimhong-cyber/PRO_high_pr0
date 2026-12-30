import { esc, icon } from '../../icons.js';
import { renderPagination } from '../Modals.js';

/**
 * Compares two records by their document code sequence (oldest ↔ newest).
 */
export function compareByCodeSequence(a, b, field = 'code') {
  const getSeq = (rec) => {
    const raw = String(rec?.code || rec?.[field] || rec?.id || '');
    const m = raw.match(/(\d+)$/);
    return m ? Number(m[1]) : 0;
  };
  const na = getSeq(a);
  const nb = getSeq(b);
  if (na !== nb) return na - nb;
  return String(a?.[field] || a?.code || '').localeCompare(String(b?.[field] || b?.code || ''));
}

/**
 * Reusable search input box with an end clear (×) button when text is entered.
 */
export function renderSearchBox({ placeholder = 'Search...', value = '', mod = '', action = 'filter-search', style = '', iconSize = 15 }) {
  const hasValue = Boolean(value);
  return `
    <div class="search-box"${style ? ` style="${esc(style)}"` : ''}>
      <input type="text" placeholder="${esc(placeholder)}" value="${esc(value)}" data-action="${esc(action)}"${mod ? ` data-mod="${esc(mod)}"` : ''} />
      ${
        hasValue
          ? `<button type="button" class="search-clear-btn" data-action="clear-search-box" title="Clear" aria-label="Clear search">${icon.close(12)}</button>`
          : `<span class="search-icon" style="color:var(--color-text-description);display:inline-flex">${icon.search(iconSize)}</span>`
      }
    </div>`;
}

/**
 * Reusable standalone on/off toggle chip for toolbar quick filters (My Task, Unassigned, Assigned to Me).
 */
export function renderToggleChip({ action, mod, active = false, iconHtml = '', label, badge = 0 }) {
  return `
    <button type="button" class="btn adv-filter-btn my-task-btn ${active ? 'is-active' : ''}" aria-pressed="${active ? 'true' : 'false'}" data-action="${esc(action)}" data-mod="${esc(mod)}">
      ${iconHtml}
      <span>${esc(label)}</span>
      ${badge > 0 ? `<span class="tab-badge">${badge}</span>` : ''}
    </button>`;
}

/**
 * Reusable segmented radio group for table scope (All | My Task | Unassigned / Assigned to Me).
 */
export function renderScopeRadioGroup({ mod, value = '', options = [], label = '' }) {
  if (!options.length) return '';
  return `
    <div class="scope-group-wrap">
      ${label ? `<span class="scope-group-label">${esc(label)}</span>` : ''}
      <div class="task-btn-group" role="radiogroup" aria-label="View scope">
        ${options
          .map((opt) => {
            const isActive = (value || '') === (opt.value || '');
            return `
              <button type="button" role="radio" aria-checked="${isActive ? 'true' : 'false'}" class="btn adv-filter-btn my-task-btn ${isActive ? 'is-active' : ''}" data-action="set-scope" data-mod="${esc(mod)}" data-scope="${esc(opt.value || '')}">
                ${opt.iconHtml || ''}
                <span>${esc(opt.label)}</span>
                ${opt.badge > 0 ? `<span class="tab-badge">${opt.badge}</span>` : ''}
              </button>`;
          })
          .join('')}
      </div>
    </div>`;
}

/**
 * Reusable status tabs strip matching `.status-tabs` / `data-action="status-tab"`.
 */
export function renderStatusTabs({ mod, tabs = [], activeTab = 'All', counts = {} }) {
  return `
    <div class="status-tabs">
      ${tabs
        .map((tabName) => {
          const cnt = counts[tabName] || 0;
          return `
            <button class="status-tab ${activeTab === tabName ? 'is-active' : ''}" data-action="status-tab" data-mod="${mod}" data-tab="${esc(tabName)}">
              <span>${esc(tabName)}</span>
              ${cnt > 0 ? `<span class="tab-badge">${cnt}</span>` : ''}
            </button>`;
        })
        .join('')}
    </div>
  `;
}

/**
 * Reusable compact Reset button for clearing active table filters.
 */
export function renderResetFiltersBtn(mod) {
  return `
    <button type="button" class="btn btn-text reset-filters-btn" data-action="clear-filters" data-mod="${esc(mod)}" title="Reset active filters">
      ${icon.reload(13)}
      <span>Reset</span>
    </button>`;
}

/**
 * Reusable sticky controls container above list tables (Filter toolbar + Status tabs + Table top bar).
 */
export function renderStickyListControls({
  stickyId = 'sticky-controls',
  searchHtml = '',
  controlsHtml = '',
  clearHtml = '',
  taskControlsHtml = '',
  statusTabsHtml = '',
  tableTopBarHtml = '',
}) {
  return `
    <div class="list-sticky-controls" id="${esc(stickyId)}">
      <div class="filter-toolbar">
        ${searchHtml}
        ${controlsHtml}
        ${clearHtml}
      </div>
      ${taskControlsHtml ? `<div class="sticky-task-row">${taskControlsHtml}</div>` : ''}
      ${statusTabsHtml}
      ${tableTopBarHtml}
    </div>
  `;
}

/**
 * Reusable top bar above data tables (left custom controls/My Task + right pagination).
 */
export function renderTableTopBar({ mod, totalItems, flt, leftHtml = '<span></span>' }) {
  return `
    <div class="table-top-bar">
      ${leftHtml}
      ${renderPagination(mod, totalItems, flt)}
    </div>
  `;
}

/**
 * Reusable scrollable `.data-table` inside `.table-outer`.
 */
export function renderDataTable({
  mod,
  tableClass = 'data-table',
  colgroupHtml = '',
  headHtml = '',
  bodyHtml = '',
}) {
  return `
    <div class="table-outer">
      <div class="table-scroll" id="table-scroll-${esc(mod)}">
        <table class="${esc(tableClass)}">
          ${colgroupHtml}
          <thead>${headHtml}</thead>
          <tbody>${bodyHtml}</tbody>
        </table>
      </div>
    </div>
  `;
}

/**
 * Reusable key-value info card for Detail pages and Quick View drawers.
 */
export function renderInfoKVCard({ rows = [], gridStyle = '' }) {
  return `
    <div class="info-card">
      <div class="info-kv-grid"${gridStyle ? ` style="${gridStyle}"` : ''}>
        ${rows
          .map(
            (r) => `
          <div class="info-k${r.keyClass ? ` ${r.keyClass}` : ''}">${r.keyHtml}</div>
          <div class="${r.valClass || ''}"${r.valStyle ? ` style="${r.valStyle}"` : ''}>${r.valHtml}</div>`
          )
          .join('')}
      </div>
    </div>
  `;
}

/**
 * Reusable detail sub-tabs strip (e.g. Form | Activities | Attachment).
 */
export function renderDetailTabsBar({ subKey, activeSub, tabs = [] }) {
  return `
    <div class="detail-tabs">
      ${tabs
        .map(
          (t) => `
        <button class="detail-tab ${activeSub === t.key ? 'is-active' : ''}" data-action="set-detail-subtab" data-sub-key="${esc(subKey)}" data-val="${esc(t.key)}">
          ${t.ic}<span>${esc(t.label)}</span>${t.dot ? `<span class="row-unread-dot" style="margin-right:0;margin-left:4px" title="New update"></span>` : ''}
        </button>`
        )
        .join('')}
    </div>
  `;
}
