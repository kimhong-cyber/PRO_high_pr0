import { esc } from '../../icons.js';
import { renderPagination } from '../Modals.js';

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
 * Reusable sticky controls container above list tables (Filter toolbar + Status tabs + Table top bar).
 */
export function renderStickyListControls({
  stickyId = 'sticky-controls',
  searchHtml = '',
  controlsHtml = '',
  clearHtml = '',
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
          ${t.ic}<span>${esc(t.label)}</span>
        </button>`
        )
        .join('')}
    </div>
  `;
}
