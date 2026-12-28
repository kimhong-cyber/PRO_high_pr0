import { ASSETS, esc, icon, fmtMoney, format12hTime } from '../icons.js';
import { renderBpmnDiagramModal } from './bpmn-diagram.js';
import { VENDORS } from '../data/seed.js';
import { state, goModule, switchTab, closeTab, openTab, openDetail, getRecord } from '../store.js';

export function renderTopHeader() {
  const navItems = [
    { key: 'task', label: 'Task List', icon: ASSETS.nav.taskList },
    { key: 'eforms', label: 'E-Forms', icon: ASSETS.nav.eForms },
    { key: 'pm', label: 'PM', icon: ASSETS.nav.pm },
    { key: 'fin', label: 'FIN', icon: ASSETS.nav.fin },
    { key: 'crm', label: 'CRM', icon: ASSETS.nav.crm },
    { key: 'pro', label: 'PRO', icon: ASSETS.nav.pro, active: true },
    { key: 'hrm', label: 'HRM', icon: ASSETS.nav.hrm },
    { key: 'sales', label: 'Sales', icon: ASSETS.nav.sales },
    { key: 'retailer', label: 'Retailer', icon: ASSETS.nav.retailer },
    { key: 'delivery', label: 'Delivery', icon: ASSETS.nav.delivery },
    { key: 'ict', label: 'ICT', icon: ASSETS.nav.ict },
    { key: 'fleet', label: 'Fleet', icon: ASSETS.nav.fleet },
  ];

  return `
    <header class="app-header">
      <div class="app-brand" data-action="go-home" title="Go to Procurement Home">
        <img src="${ASSETS.iesLogo}" alt="IES" />
        <span class="app-brand-name">IES</span>
      </div>
      <nav class="app-nav">
        ${navItems
          .map(
            (n) => `
          <button class="app-nav-item ${n.active ? 'is-active' : ''}" data-action="${n.key === 'pro' ? 'go-home' : 'nav-placeholder'}" data-label="${esc(n.label)}">
            <img src="${n.icon}" alt="" />
            <span>${esc(n.label)}</span>
          </button>`
          )
          .join('')}
        <button class="app-nav-item" data-action="nav-placeholder" data-label="More Modules" title="More Modules">
          <img src="${ASSETS.nav.ellipsis}" alt="" />
        </button>
      </nav>
      <div class="app-header-right">
        <div class="app-user" data-action="open-user-menu" title="Switch Prototype Role">
          <img src="${ASSETS.avatarAdmin}" alt="${esc(state.currentUser?.label || state.currentUser?.name || 'Admin Admin')}" />
          <span class="app-user-name">${esc(state.currentUser?.label || state.currentUser?.name || 'Admin Admin')}</span>
        </div>
        <button
          type="button"
          class="app-reset-btn"
          data-action="open-reset-confirm"
          title="Reset all data to default (PR, PQ, PA, PO)"
          aria-label="Reset all data to default"
        >
          ${icon.reload(14)}
        </button>
      </div>
    </header>
  `;
}

export function renderPageTabs(mod) {
  const tabs = state.tabs[mod] || [];
  const activeId = state.activeTab[mod];

  return `
    <div class="page-tabs-bar">
      <div class="page-tabs-track">
        ${tabs
          .map(
            (t) => `
          <div class="page-tab ${t.id === activeId ? 'is-active' : ''}" data-action="switch-tab" data-mod="${mod}" data-tab-id="${esc(t.id)}">
            <span>${esc(t.label)}</span>
            ${
              t.closable
                ? `<button class="page-tab-close" data-action="close-tab" data-mod="${mod}" data-tab-id="${esc(t.id)}" title="Close tab">${icon.close(10)}</button>`
                : ''
            }
          </div>`
          )
          .join('')}
        <button class="page-tab-add" data-action="new-tab-create" data-mod="${mod}" title="Create New">
          ${icon.plus(13)}
        </button>
      </div>
      <button class="page-tabs-more" data-action="open-reset-confirm" title="Reset Demo Data (60 records)">
        ${icon.ellipsis(14)}
      </button>
    </div>
  `;
}

export function renderCodeActionsCell(mod, id, label, { allowCopy = true, allowQuickView = allowCopy } = {}) {
  if (!allowCopy && !allowQuickView) return '';
  return `
    <span class="code-cell-actions" data-stop-row="true">
      ${
        allowCopy
          ? `<button type="button" class="code-cell-btn" data-action="copy-text" data-text="${esc(label)}" title="Copy ${esc(label)}" aria-label="Copy ${esc(label)}">${icon.copy(16)}</button>`
          : `<span class="code-cell-btn-empty" aria-hidden="true"></span>`
      }
      ${
        allowQuickView
          ? `<button type="button" class="code-cell-btn" data-action="quick-view-row" data-mod="${mod}" data-id="${esc(id)}" title="Quick View" aria-label="Quick View">${icon.eye(16)}</button>`
          : ''
      }
    </span>
  `;
}

export function renderRowRightActionsCell(mod, id, { isMenuOpen = false, compareCheckboxHtml = '' } = {}) {
  if (compareCheckboxHtml) return compareCheckboxHtml;
  return `
    <div class="row-right-actions" data-stop-row="true">
      <button type="button" class="code-cell-btn is-gray" data-action="row-menu-action" data-menu-act="view-flow" data-mod="${mod}" data-id="${esc(id)}" title="View Flow" aria-label="View Flow">${icon.partition(16)}</button>
      <button type="button" class="code-cell-btn is-gray" data-action="row-menu-action" data-menu-act="export-pdf" data-mod="${mod}" data-id="${esc(id)}" title="Export as PDF" aria-label="Export as PDF">${icon.pdf(16)}</button>
      <button type="button" class="row-opt-btn ${isMenuOpen ? 'is-open' : ''}" data-action="open-row-menu" data-mod="${mod}" data-id="${esc(id)}" title="Row options" aria-label="Row options">${icon.ellipsis(16)}</button>
    </div>
  `;
}

export function renderCodeCell(mod, id, label, { allowCopy = true } = {}) {
  return `
    <div class="code-cell">
      <span class="cell-link" data-action="open-detail-link" data-mod="${mod}" data-id="${esc(id)}">${esc(label)}</span>
      ${renderCodeActionsCell(mod, id, label, { allowCopy })}
    </div>
  `;
}

export function renderVendorCell(vendorName) {
  const v = VENDORS.find((x) => x.name === vendorName);
  const sapCode = v && v.type !== 'Pre Vendor' && v.sapCode ? v.sapCode : '';
  return `
    <div class="cell-stack">
      <div class="cell-stack-main cell-ellipsis" title="${esc(vendorName)}">${esc(vendorName)}</div>
      ${sapCode ? `<div class="cell-stack-sub">${esc(sapCode)}</div>` : ''}
    </div>
  `;
}

export function renderStatusDot(status, customColor = null, { blackText = false } = {}) {
  let cls = 'dot-blue';
  let txtCls = 'text-status-blue';
  const s = String(status || '').toLowerCase();
  if (customColor === 'pink' || s.includes('2nd') || s.includes('3rd') || s.includes('4th')) {
    cls = 'dot-pink';
    txtCls = '';
  } else if (customColor === 'green' || s === 'approved' || s === 'selected' || s === 'posted' || s === 'completed' || s === 'po issued') {
    cls = 'dot-green';
    txtCls = 'text-status-green';
  } else if (s === 'closed') {
    cls = 'dot-orange';
    txtCls = 'text-status-orange';
  } else if (s === 'rejected' || s === 'failed') {
    cls = 'dot-red';
    txtCls = 'text-status-red';
  } else if (customColor === 'gray' || s === 'drafted' || s === 'draft' || s === 'voided' || s === 'not started' || s === 'waiting for pr approval') {
    cls = 'dot-gray';
    txtCls = 'text-status-gray';
  }
  if (blackText) txtCls = '';
  return `<span class="status-dot-wrap"><span class="status-dot ${cls}"></span><span class="${txtCls}">${esc(status)}</span></span>`;
}

export function renderSortHeader(mod, field, label, { align = 'left' } = {}) {
  const flt = state.listFilter[mod];
  const isAsc = flt.sortField === field && flt.sortDir === 'asc';
  const isDesc = flt.sortField === field && flt.sortDir === 'desc';
  return `
    <div class="th-inner is-sortable" data-action="sort-col" data-mod="${mod}" data-field="${field}" style="justify-content:${align === 'right' ? 'flex-end' : 'space-between'}">
      <span class="th-label">${esc(label)}</span>
      <span class="th-icons">
        <span class="sorter-stack">
          <span class="sorter-up ${isAsc ? 'is-on' : ''}">${icon.caretUp(9)}</span>
          <span class="sorter-down ${isDesc ? 'is-on' : ''}">${icon.caretDown(9)}</span>
        </span>
      </span>
    </div>
  `;
}

export function renderFilterHeader(mod, field, label, { iconType = 'filter' } = {}) {
  const flt = state.listFilter[mod];
  const activeVal = flt.colFilters?.[field];
  return `
    <div class="th-inner is-sortable" data-action="open-col-filter" data-mod="${mod}" data-field="${field}" data-label="${esc(label)}">
      <span class="th-label">${esc(label)}</span>
      <span class="th-icons" style="color:${activeVal ? 'var(--color-primary)' : 'rgba(0,0,0,0.30)'}">
        ${iconType === 'search' ? icon.search(11) : icon.filter(11)}
      </span>
    </div>
  `;
}

export function renderColFilterMenu() {
  const cm = state.colFilterMenu;
  if (!cm) return '';
  const list = cm.module === 'pr' ? state.prs : cm.module === 'pq' ? state.pqs : cm.module === 'pa' ? state.pas : state.pos;
  const allValues = [...new Set(list.map((r) => String(r[cm.field] || '')).filter(Boolean))].sort();
  const q = (cm.search || '').trim().toLowerCase();
  const labelFor = (v) => (v === 'Direct' ? 'No-PR' : v);
  const values = q ? allValues.filter((v) => labelFor(v).toLowerCase().includes(q)) : allValues;
  const curVal = state.listFilter[cm.module].colFilters?.[cm.field] || '';
  const top = Math.min(window.innerHeight - 300, cm.y);
  const left = Math.min(window.innerWidth - 240, cm.x);

  return `
    <div class="floating-menu" id="col-filter-menu" style="top:${Math.max(40, top)}px;left:${Math.max(12, left)}px;width:230px;padding:10px">
      <div style="font-size:12px;font-weight:700;color:var(--color-text-secondary);margin-bottom:6px">Filter by ${esc(cm.label)}</div>
      <div class="search-box" style="width:100%;height:28px;margin-bottom:8px;background:#fff;border-color:var(--color-border)">
        <input type="text" placeholder="Search..." value="${esc(cm.search || '')}" data-action="col-filter-search" />
      </div>
      <div style="max-height:200px;overflow-y:auto">
        <button class="menu-item" style="font-weight:${!curVal ? '600' : '400'};color:${!curVal ? 'var(--color-primary)' : 'inherit'}" data-action="apply-col-filter" data-mod="${cm.module}" data-field="${cm.field}" data-val="">
          <span style="width:14px;display:inline-flex">${!curVal ? icon.check(11) : ''}</span>
          <span>All</span>
        </button>
        ${values
          .map(
            (v) => `
          <button class="menu-item" style="font-weight:${curVal === v ? '600' : '400'};color:${curVal === v ? 'var(--color-primary)' : 'inherit'}" data-action="apply-col-filter" data-mod="${cm.module}" data-field="${cm.field}" data-val="${esc(v)}">
            <span style="width:14px;display:inline-flex">${curVal === v ? icon.check(11) : ''}</span>
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(labelFor(v))}</span>
          </button>`
          )
          .join('')}
      </div>
    </div>
  `;
}

// Store active Ant Select option registries per render pass
const selectRegistry = new Map();

export function renderAntSelect({
  id,
  value = '',
  placeholder = 'Select',
  options = [],
  variant = 'filled', // 'filled' | 'outlined' | 'borderless'
  height = 32,
  disabled = false,
  mutedPlaceholder = false,
  multiple = false,
  onSelectType,
  payload = {},
  style = '',
}) {
  const normOpts = options.map((o) => (typeof o === 'object' ? o : { value: String(o), label: String(o) }));
  if (multiple) {
    const arr = Array.isArray(value) ? value.map(String).filter(Boolean) : value ? [String(value)] : [];
    selectRegistry.set(id, { value: arr, multiple: true, options: normOpts, onSelectType, payload });
    const firstOpt = arr.length > 0 ? normOpts.find((o) => String(o.value) === arr[0]) : null;
    const displayLabel =
      arr.length === 0
        ? placeholder
        : arr.length === 1
        ? firstOpt?.label || arr[0]
        : `${firstOpt?.label || arr[0]} (+${arr.length - 1})`;
    const isPlaceholder = arr.length === 0;
    const isOpen = state.selectMenu?.id === id;
    const varCls = variant === 'outlined' ? 'is-outlined' : variant === 'borderless' ? 'is-borderless' : '';
    return `
      <button type="button"
        class="ant-select ${varCls} ${isOpen ? 'is-open' : ''} ${disabled ? 'is-disabled' : ''}"
        style="height:${height}px;${style}"
        ${disabled ? 'disabled' : ''}
        data-action="open-ant-select"
        data-select-id="${esc(id)}">
        <span class="ant-select-value ${isPlaceholder ? (mutedPlaceholder ? 'is-muted-placeholder' : 'is-placeholder') : ''}">${esc(displayLabel)}</span>
        <span class="ant-select-arrow">${icon.down(11)}</span>
      </button>
    `;
  }
  selectRegistry.set(id, { value: String(value ?? ''), multiple: false, options: normOpts, onSelectType, payload });

  const matched = normOpts.find((o) => String(o.value) === String(value ?? ''));
  const displayLabel = matched ? matched.label : placeholder;
  const isPlaceholder = !matched || String(matched.value) === '';
  const isOpen = state.selectMenu?.id === id;

  const varCls = variant === 'outlined' ? 'is-outlined' : variant === 'borderless' ? 'is-borderless' : '';
  return `
    <button type="button"
      class="ant-select ${varCls} ${isOpen ? 'is-open' : ''} ${disabled ? 'is-disabled' : ''}"
      style="height:${height}px;${style}"
      ${disabled ? 'disabled' : ''}
      data-action="open-ant-select"
      data-select-id="${esc(id)}">
      <span class="ant-select-value ${isPlaceholder ? (mutedPlaceholder ? 'is-muted-placeholder' : 'is-placeholder') : ''}">${esc(displayLabel)}</span>
      <span class="ant-select-arrow">${icon.down(11)}</span>
    </button>
  `;
}

export function getAntSelectConfig(id) {
  return selectRegistry.get(id);
}

export function renderAntSelectDropdown() {
  const sm = state.selectMenu;
  if (!sm) return '';
  const isPgSize = String(sm.id || '').startsWith('pg-size-');
  const dropMinW = isPgSize ? sm.width : Math.max(140, sm.width);
  const top = Math.min(window.innerHeight - 270, sm.y);
  const clampW = sm.mode === 'pr-search' ? 230 : dropMinW;
  const left = Math.max(12, Math.min(window.innerWidth - clampW - 12, sm.x));
  if (sm.mode === 'pr-search') {
    const pqSources = state.pqs.map((r) => r.source).filter((s) => s && s !== 'Direct');
    const prIds = (state.prs || []).map((p) => p.id).filter(Boolean);
    const allPrCodes = [...new Set([...pqSources, ...prIds])].sort((a, b) => b.localeCompare(a));
    const q = (sm.prSearch || '').trim().toLowerCase();
    const prByCode = new Map((state.prs || []).map((p) => [p.code || p.id, p]));
    const filtered = q
      ? allPrCodes.filter((c) => {
          if (c.toLowerCase().includes(q)) return true;
          const prObj = prByCode.get(c);
          return (prObj?.items || []).some((it) => `${it.name || ''} ${it.code || ''}`.toLowerCase().includes(q));
        })
      : allPrCodes;
    const curPr = state.listFilter.pq.sourcePrSearch || '';
    return `
      <div class="floating-menu" id="ant-select-dropdown" style="top:${Math.max(40, top)}px;left:${left}px;width:230px;padding:10px">
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">
          <button type="button" class="btn btn-text btn-icon" style="width:22px;height:22px;flex-shrink:0" data-action="pq-source-pr-back" title="Back to Sources">${icon.left(11)}</button>
          <span style="font-size:12px;font-weight:700;color:var(--color-text-secondary)">Filter by PR</span>
        </div>
        <div class="search-box" style="width:100%;height:28px;margin-bottom:8px;background:#fff;border-color:var(--color-border)">
          <input type="text" placeholder="Search PR code or item name..." value="${esc(sm.prSearch || '')}" data-action="pq-source-pr-popover-search" />
          <span style="color:var(--color-text-description);display:inline-flex">${icon.search(13)}</span>
        </div>
        <div style="max-height:200px;overflow-y:auto">
          <button type="button" class="menu-item" style="font-weight:${curPr === '' ? '600' : '400'};color:${curPr === '' ? 'var(--color-primary)' : 'inherit'}" data-action="pick-pq-source-pr" data-pr="">
            <span style="width:14px;display:inline-flex">${curPr === '' ? icon.check(11) : ''}</span>
            <span>All PRs</span>
          </button>
          ${
            filtered.length === 0
              ? `<div style="padding:10px 8px;text-align:center;color:var(--color-text-description);font-size:12px">No matching PR</div>`
              : filtered
                  .map((prCode) => {
                    const isSel = curPr === prCode;
                    return `
                      <button type="button" class="menu-item" style="font-weight:${isSel ? '600' : '400'};color:${isSel ? 'var(--color-primary)' : 'inherit'}" data-action="pick-pq-source-pr" data-pr="${esc(prCode)}">
                        <span style="width:14px;display:inline-flex">${isSel ? icon.check(11) : ''}</span>
                        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(prCode)}</span>
                      </button>`;
                  })
                  .join('')
          }
        </div>
      </div>
    `;
  }
  return `
    <div class="ant-select-dropdown" id="ant-select-dropdown" style="top:${Math.max(40, top)}px;left:${left}px;min-width:${dropMinW}px">
      ${sm.options
        .map((opt) => {
          const valStr = String(opt.value);
          const isSel = sm.multiple
            ? valStr === ''
              ? (Array.isArray(sm.value) ? sm.value.length === 0 : !sm.value)
              : Array.isArray(sm.value) && sm.value.includes(valStr)
            : valStr === String(sm.value ?? '');
          return `
            <button type="button"
              class="ant-select-option ${isSel ? 'is-selected' : ''}"
              data-action="pick-ant-select"
              data-opt-value="${esc(opt.value)}"
              ${sm.multiple ? 'style="justify-content:flex-start;gap:8px"' : ''}>
              ${sm.multiple ? `<input type="checkbox" ${isSel ? 'checked' : ''} tabindex="-1" style="pointer-events:none;accent-color:var(--color-primary);margin:0;width:14px;height:14px;flex-shrink:0" />` : ''}
              <span>${esc(opt.label)}</span>
              ${!sm.multiple && isSel ? `<span style="color:var(--color-primary)">${icon.check(11)}</span>` : ''}
            </button>`;
        })
        .join('')}
    </div>
  `;
}

export function renderDateRangePopover() {
  const dr = state.dateRangeMenu;
  if (!dr) return '';
  const year = dr.calYear;
  const month = dr.calMonth; // 0-indexed
  const monthName = new Date(year, month, 1).toLocaleString('en-US', { month: 'short', year: 'numeric' });
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const pad2 = (n) => String(n).padStart(2, '0');
  const fmt = (y, m, d) => `${y}-${pad2(m + 1)}-${pad2(d)}`;
  const left = Math.max(12, Math.min(window.innerWidth - 332, dr.x));
  const top = Math.max(40, Math.min(window.innerHeight - 390, dr.y));

  const cells = [];
  for (let i = 0; i < firstDow; i++) cells.push('');
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return `
    <div class="ant-picker-dropdown" id="date-range-popover" style="top:${top}px;left:${left}px">
      <div class="ant-picker-cal-header">
        <button type="button" class="btn-icon-sm btn-text" data-action="dr-cal-nav" data-delta="-1">${icon.left(11)}</button>
        <span>${esc(monthName)}</span>
        <button type="button" class="btn-icon-sm btn-text" data-action="dr-cal-nav" data-delta="1">${icon.right(11)}</button>
      </div>
      <div class="ant-picker-cal-grid">
        ${['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => `<div class="ant-picker-cal-dow">${d}</div>`).join('')}
        ${cells
          .map((d) => {
            if (!d) return `<div></div>`;
            const iso = fmt(year, month, d);
            const isEdge = iso === dr.from || iso === dr.to;
            const inRange = dr.from && dr.to && iso > dr.from && iso < dr.to;
            return `<button type="button" class="ant-picker-cal-day ${isEdge ? 'is-edge' : inRange ? 'is-in-range' : ''}" data-action="dr-cal-pick" data-date="${iso}">${d}</button>`;
          })
          .join('')}
      </div>
      ${
        dr.single
          ? `<div style="padding:8px 12px;border-top:1px solid var(--color-border-secondary);display:flex;justify-content:space-between;align-items:center">
              <button type="button" class="btn btn-text" style="height:26px;font-size:13px" data-action="date-range-clear" data-mod="${dr.mod || 'pr'}">Clear</button>
              <button type="button" class="btn btn-text-primary" style="height:26px;font-size:13px" data-action="dr-cal-pick" data-date="${new Date().toISOString().slice(0, 10)}">Today</button>
            </div>`
          : `<div style="padding:10px 12px;border-top:1px solid var(--color-border-secondary);display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#fafafa">
              <div>
                <div style="font-size:11px;color:var(--color-text-description);margin-bottom:2px">Start Date</div>
                <input class="input" type="date" style="height:28px;font-size:12.5px;padding:2px 6px" value="${esc(dr.from || '')}" data-action="dr-input-change" data-key="from" />
              </div>
              <div>
                <div style="font-size:11px;color:var(--color-text-description);margin-bottom:2px">End Date</div>
                <input class="input" type="date" style="height:28px;font-size:12.5px;padding:2px 6px" value="${esc(dr.to || '')}" data-action="dr-input-change" data-key="to" />
              </div>
            </div>
            <div style="padding:8px 12px;border-top:1px solid var(--color-border-secondary);display:flex;justify-content:space-between;align-items:center">
              <button type="button" class="btn btn-text" style="height:26px;font-size:13px" data-action="date-range-clear" data-mod="${dr.mod}">Clear</button>
              <button type="button" class="btn btn-primary" style="height:26px;font-size:13px;padding:0 12px" data-action="date-range-apply" data-mod="${dr.mod}">Apply</button>
            </div>`
      }
    </div>
  `;
}

export function renderAdvDateRangeTrigger({ mod, from = '', to = '', fromKey = 'dateFrom', toKey = 'dateTo', placeholder = 'Start date → End date' }) {
  const active = Boolean(from || to);
  const label = active ? `${from || '...'} → ${to || '...'}` : placeholder;
  return `
    <button type="button"
      class="date-range-trigger is-outlined ${active ? 'is-active' : ''}"
      style="height:30px;min-width:190px;justify-content:space-between"
      data-action="open-adv-date-range"
      data-mod="${mod}"
      data-from-key="${esc(fromKey)}"
      data-to-key="${esc(toKey)}">
      <span>${esc(label)}</span>
      <span style="color:var(--color-text-description);display:inline-flex">${icon.calendar(13)}</span>
    </button>
  `;
}

export function renderPagination(mod, totalItems, flt) {
  const pageSize = flt.pageSize || 20;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const cur = Math.min(Math.max(1, flt.page), totalPages);

  // Build page list with ellipsis
  const pages = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (cur > 3) pages.push('...');
    for (let i = Math.max(2, cur - 1); i <= Math.min(totalPages - 1, cur + 1); i++) pages.push(i);
    if (cur < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  const start = totalItems === 0 ? 0 : (cur - 1) * pageSize + 1;
  const end = Math.min(totalItems, cur * pageSize);

  return `
    <div class="pagination-bar">
      <span class="pagination-total">${start}-${end} of ${totalItems} items</span>
      <button class="pg-btn" ${cur <= 1 ? 'disabled' : ''} data-action="pg-set" data-mod="${mod}" data-page="${cur - 1}" aria-label="Previous page">${icon.left(12)}</button>
      ${pages
        .map((p) =>
          p === '...'
            ? `<span class="pg-btn" style="cursor:default">•••</span>`
            : `<button class="pg-btn ${p === cur ? 'is-active' : ''}" data-action="pg-set" data-mod="${mod}" data-page="${p}">${p}</button>`
        )
        .join('')}
      <button class="pg-btn" ${cur >= totalPages ? 'disabled' : ''} data-action="pg-set" data-mod="${mod}" data-page="${cur + 1}" aria-label="Next page">${icon.right(12)}</button>
      ${renderAntSelect({
        id: `pg-size-${mod}`,
        value: String(pageSize),
        options: [10, 20, 50, 100].map((sz) => ({ value: String(sz), label: `${sz} / page` })),
        variant: 'outlined',
        height: 28,
        onSelectType: 'pg-size',
        payload: { mod },
        style: 'font-size:13.5px;min-width:104px;background:#fff',
      })}
    </div>
  `;
}

export function renderToasts() {
  if (!state.toasts.length) return '';
  return `
    <div class="toast-stack">
      ${state.toasts
        .map(
          (t) => `
        <div class="toast-card ${t.type === 'error' ? 'is-error' : t.type === 'info' ? 'is-info' : ''}">
          <span style="color:${t.type === 'error' ? '#ff4d4f' : t.type === 'info' ? '#1677ff' : '#52c41a'};margin-top:2px;flex-shrink:0">
            ${icon.checkCircle(20)}
          </span>
          <div style="flex:1;min-width:0">
            <div style="font-weight:700;font-size:15px;line-height:22px;color:var(--color-text)">${esc(t.title)}</div>
            <div style="font-size:13.5px;line-height:20px;color:var(--color-text-secondary);margin-top:2px">
              ${
                t.linkModule && t.linkId
                  ? `<a href="#" data-action="toast-open-detail" data-mod="${t.linkModule}" data-id="${esc(t.linkId)}">${esc(t.linkId)}</a> ${esc(t.message.replace(t.linkId, '').trim())}`
                  : esc(t.message)
              }
            </div>
          </div>
          <button class="btn-icon-sm btn-text" data-action="dismiss-toast" data-id="${esc(t.id)}">${icon.close(12)}</button>
        </div>`
        )
        .join('')}
    </div>
  `;
}

export function renderFloatingMenu() {
  const m = state.rowMenu;
  if (!m) return '';
  const rec = getRecord(m.module, m.id);
  const curRole = state.currentUser?.role || 'admin';
  const itemsByMod = {
    pr: [
      { act: 'create-pq-from', label: 'Create New Quotation', ic: icon.plus(14), disabled: rec?.status !== 'Approved', hidden: curRole === 'requester' },
      { act: 'create-po-from', label: 'Create New PO', ic: icon.plus(14), disabled: rec?.status !== 'Approved', hidden: curRole === 'requester' },
      { act: 'edit', label: 'Edit', ic: icon.form(14), disabled: rec?.status !== 'Pending' },
      { act: 'assign-officer', label: 'Assign Officer', ic: icon.user(14), disabled: rec?.status !== 'Approved' || (curRole !== 'admin' && curRole !== 'manager'), hidden: curRole === 'requester' },
      { act: 'close-pr', label: 'Close PR', ic: icon.closeCircle(14), danger: true, disabled: rec?.status !== 'Approved', hidden: curRole === 'requester' },
      { act: 'duplicate', label: 'Duplicate', ic: icon.copy(14) },
      { act: 'view-diagram', label: 'View Diagram', ic: icon.partition(14) },
      { act: 'open-new-tab', label: 'Open in new tab', ic: icon.exportTab(14) },
    ].filter((it) => !it.hidden),
    pq: [
      { act: 'create-po-from', label: 'Create New PO', ic: icon.plus(14), disabled: rec?.status !== 'Pending' },
      { act: 'create-pa-from', label: 'Create New PA', ic: icon.plus(14), disabled: rec?.status !== 'Pending' },
      { act: 'edit', label: 'Edit', ic: icon.form(14), disabled: rec?.status !== 'Pending' },
      { act: 'duplicate', label: 'Duplicate', ic: icon.copy(14) },
      { act: 'view-diagram', label: 'View Diagram', ic: icon.partition(14) },
      { act: 'open-new-tab', label: 'Open in new tab', ic: icon.exportTab(14) },
      { act: 'void', label: 'Void', ic: icon.trash(14), danger: true, disabled: rec?.status !== 'Pending' },
    ],
    pa: [
      { act: 'create-po-from', label: 'Create New PO', ic: icon.plus(14), disabled: rec?.status !== 'Approved' },
      { act: 'view-diagram', label: 'View Diagram', ic: icon.partition(14) },
    ],
    po: [
      { act: 'view-diagram', label: 'View Diagram', ic: icon.partition(14) },
    ],
  };
  const items = itemsByMod[m.module] || [];
  if (items.length === 0) return '';
  const top = Math.min(window.innerHeight - items.length * 36 - 24, m.y);
  const left = Math.min(window.innerWidth - 240, m.x);

  return `
    <div class="floating-menu" style="top:${Math.max(40, top)}px;left:${Math.max(12, left)}px" id="row-floating-menu">
      ${items
        .map(
          (it) => `
        <button class="menu-item ${it.danger ? 'is-danger' : ''} ${it.disabled ? 'is-disabled' : ''}" ${it.disabled ? 'disabled' : ''} data-action="row-menu-action" data-menu-act="${it.act}" data-mod="${m.module}" data-id="${esc(m.id)}">
          <span style="display:inline-flex;color:${it.disabled ? 'rgba(0,0,0,0.25)' : it.danger ? '#ff4d4f' : 'rgba(0,0,0,0.65)'}">${it.ic}</span>
          <span>${esc(it.label)}</span>
        </button>`
        )
        .join('')}
    </div>
  `;
}

export function renderDetailSummaryFooter({ subTotal = 0, discountPct = 0, discountAmt = 0, vatPct = 0, vatAmt = null, totalDue = 0 }) {
  const discVal = discountAmt || Number(((Number(subTotal || 0) * Number(discountPct || 0)) / 100).toFixed(2));
  const taxVal = vatAmt !== null && vatAmt !== undefined ? vatAmt : Number((((Number(subTotal || 0) - discVal) * Number(vatPct || 0)) / 100).toFixed(2));
  const fmtApprox = (v) =>
    Number(v || 0) === 0
      ? '$ 0.00'
      : `$ ${Number(v).toLocaleString('en-US', { minimumFractionDigits: Number(v) % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;

  return `
    <div class="line-table-footer" style="justify-content:flex-end;padding:16px 20px">
      <div style="width:280px;display:flex;flex-direction:column;gap:8px;font-size:13px">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span style="color:var(--color-text-secondary)">Sub Total Due</span>
          <strong style="font-size:15px">${fmtMoney(subTotal, false)}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;color:var(--color-text-description)">
          <span>Discount</span>
          <span>${Number(discountPct || 0)}% &nbsp; ≈ &nbsp; ${esc(fmtApprox(discVal))}</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;color:var(--color-text-description)">
          <span>Tax</span>
          <span>${Number(vatPct || 0)}% &nbsp; ≈ &nbsp; ${esc(fmtApprox(taxVal))}</span>
        </div>
        <div style="border-top:1px dashed var(--color-border-secondary);margin:2px 0"></div>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span style="font-size:14px;color:var(--color-text-secondary)">Total Payment Due</span>
          <strong style="font-size:16px">${fmtMoney(totalDue, false)}</strong>
        </div>
      </div>
    </div>
  `;
}

export function renderEmptyState(text = 'No attachments', secondArg = {}) {
  const opts = typeof secondArg === 'string' ? { subtitle: secondArg } : secondArg || {};
  const { subtitle = '', actionHtml = '', compact = false } = opts;
  const inner = `
    <div class="ant-empty" style="${compact ? 'padding:32px 16px' : ''}">
      <div class="ant-empty-image">
        <svg width="64" height="41" viewBox="0 0 64 41" xmlns="http://www.w3.org/2000/svg">
          <g transform="translate(0 1)" fill="none" fill-rule="evenodd">
            <ellipse fill="#F5F5F5" cx="32" cy="33" rx="32" ry="7"/>
            <g fill-rule="nonzero" stroke="#D9D9D9">
              <path d="M55 12.76L44.854 1.258C44.367.474 43.656 0 42.907 0H21.093c-.749 0-1.46.474-1.947 1.257L9 12.761V22h46v-9.24z"/>
              <path d="M41.613 15.931c0-1.605.994-2.93 2.227-2.931H55v18.137C55 33.26 53.68 35 52.05 35h-40.1C10.32 35 9 33.259 9 31.137V13h11.16c1.233 0 2.227 1.323 2.227 2.928v.022c0 1.605 1.005 2.901 2.237 2.901h14.752c1.232 0 2.237-1.308 2.237-2.913v-.007z" fill="#FAFAFA"/>
            </g>
          </g>
        </svg>
      </div>
      <div class="ant-empty-description">${esc(text)}</div>
      ${subtitle ? `<div style="font-size:12.5px;color:var(--color-text-description);margin-top:4px">${esc(subtitle)}</div>` : ''}
      ${actionHtml ? `<div style="margin-top:14px">${actionHtml}</div>` : ''}
    </div>
  `;
  return compact ? inner : `<div class="detail-empty-card">${inner}</div>`;
}

export function renderAttachmentDrawer(file) {
  return `
    <div class="drawer-backdrop">
      <div class="drawer-panel">
        <div class="drawer-header">
          <strong style="font-size:14px">${esc(file.name)}</strong>
          <button class="btn-icon-sm btn-text" data-action="close-drawer">${icon.close(14)}</button>
        </div>
        <div class="drawer-body" style="background:#f5f5f5;display:flex;flex-direction:column;align-items:center;justify-content:center">
          <div style="background:#fff;width:100%;max-width:620px;min-height:560px;border-radius:8px;padding:36px;box-shadow:0 2px 10px rgba(0,0,0,0.06)">
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #b49900;padding-bottom:14px;margin-bottom:20px">
              <div>
                <div style="font-size:18px;font-weight:700;color:#b49900">IES Procurement Document</div>
                <div style="font-size:12px;color:var(--color-text-description)">${esc(file.name)} • ${esc(file.size || '1.1 MB')}</div>
              </div>
              <span style="font-size:12px;color:var(--color-text-description)">Uploaded ${esc(format12hTime(file.uploadedAt || '2026-11-10 12:34:29'))}</span>
            </div>
            <p style="color:var(--color-text-secondary);line-height:24px">
              This attachment preview represents the uploaded supporting document (<strong>${esc(file.name)}</strong>) attached to the procurement requisition / vendor quotation package.
            </p>
            <div style="margin-top:24px;padding:16px;background:#fafafa;border:1px solid #f0f0f0;border-radius:6px;font-size:13px;color:var(--color-text-secondary)">
              <div><strong>Verification Status:</strong> Scanned & Attached</div>
              <div><strong>Format:</strong> ${esc(file.name.split('.').pop()?.toUpperCase() || 'PDF')}</div>
              <div><strong>Storage:</strong> IES Document Vault</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderRequesterPRStepsModal(pr, linkedPQs, linkedPA, linkedPO, titlePrefix = 'View Flow') {
  const prStatus = pr?.status || 'Pending';
  const hasOfficer = Boolean(pr?.assignedOfficer);
  const isPrApproved = prStatus === 'Approved' || prStatus === 'Closed';

  const withTime = (d, actTime) => {
    const raw = d || actTime || '';
    if (!raw || raw === '-') return '';
    if (/\d{1,2}:\d{2}/.test(raw)) return format12hTime(raw);
    const tMatch = String(actTime || '').match(/\b\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?\b/i);
    return format12hTime(`${raw} ${tMatch ? tMatch[0] : '10:55 AM'}`);
  };

  const prDate = prStatus === 'Drafted' ? '' : withTime(pr?.requestedDateTime || pr?.requestedDate, pr?.activities?.[0]?.time);
  const officerDate = hasOfficer ? withTime(pr?.assignedOfficerDate, '09:35 AM') : '';
  const pqRec = linkedPQs.length > 0 ? linkedPQs[linkedPQs.length - 1] || linkedPQs[0] : null;
  const pqDate = pqRec ? withTime(pqRec.issuedDate, pqRec.activities?.[0]?.time) : '';
  const paDate = linkedPA ? withTime(linkedPA.createDate, linkedPA.activities?.[0]?.time) : '';
  const poDate = linkedPO ? withTime(linkedPO.createdDate, linkedPO.activities?.[0]?.time) : '';

  const step1 =
    prStatus === 'Rejected'
      ? { status: 'error', title: 'Purchase Requisition', desc: 'Rejected', date: prDate }
      : prStatus === 'Drafted'
      ? { status: 'process', title: 'Purchase Requisition', desc: 'Draft', date: '' }
      : prStatus === 'Pending'
      ? { status: 'process', title: 'Purchase Requisition', desc: 'Waiting for Approval', date: prDate }
      : { status: 'finish', title: 'Purchase Requisition', desc: 'Approved', date: prDate };

  const step2 =
    !isPrApproved
      ? { status: 'wait', title: 'Officer Assignment', desc: 'Waiting for PR approval', date: '' }
      : !hasOfficer
      ? { status: 'process', title: 'Officer Assignment', desc: 'Pending Assignment', date: '' }
      : { status: 'finish', title: 'Officer Assignment', desc: pr.assignedOfficer, date: officerDate };

  const step3 =
    linkedPA || linkedPO
      ? { status: 'finish', title: 'Quotation', desc: 'Completed', date: pqDate || paDate || poDate }
      : isPrApproved && hasOfficer
      ? { status: 'process', title: 'Quotation', desc: linkedPQs.length > 0 ? 'Quoting' : 'Preparing Quotation', date: pqDate }
      : { status: 'wait', title: 'Quotation', desc: 'Not started', date: '' };

  const step4 = linkedPA
    ? linkedPA.status === 'Rejected'
      ? { status: 'error', title: 'Purchase Approval', desc: 'Rejected', date: paDate }
      : linkedPA.status === 'Approved'
      ? { status: 'finish', title: 'Purchase Approval', desc: 'Approved', date: paDate }
      : { status: 'process', title: 'Purchase Approval', desc: 'In Approval', date: paDate }
    : linkedPO
    ? { status: 'finish', title: 'Purchase Approval', desc: 'Approved', date: poDate }
    : { status: 'wait', title: 'Purchase Approval', desc: 'Not started', date: '' };

  const step5 = linkedPO
    ? linkedPO.status === 'Rejected'
      ? { status: 'error', title: 'Purchase Order', desc: 'Rejected', date: poDate }
      : linkedPO.status === 'Approved'
      ? { status: 'finish', title: 'Purchase Order', desc: 'PO Issued', date: poDate }
      : { status: 'process', title: 'Purchase Order', desc: 'Processing PO', date: poDate }
    : { status: 'wait', title: 'Purchase Order', desc: 'Not started', date: '' };

  const steps = [step1, step2, step3, step4, step5];

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:1180px;max-width:95vw">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">${esc(titlePrefix)} — ${esc(pr.code || pr.formNo)}</h3>
            <p class="modal-subtitle">Current procurement progress for your purchase requisition</p>
          </div>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body" style="padding:28px 24px">
          <div class="ant-steps">
            ${steps
              .map((st, idx) => {
                const iconInner =
                  st.status === 'finish'
                    ? icon.check(13)
                    : st.status === 'error'
                    ? icon.close(12)
                    : idx + 1;
                return `
                  <div class="ant-steps-item ant-steps-item-${st.status}">
                    <div class="ant-steps-item-container">
                      <div class="ant-steps-item-icon">${iconInner}</div>
                      <div class="ant-steps-item-content">
                        <div class="ant-steps-item-title-row">
                          <span class="ant-steps-item-title">${esc(st.title)}</span>
                        </div>
                        <div class="ant-steps-item-description">
                          ${
                            st.status === 'wait' || (st.status === 'finish' && idx === 1)
                              ? esc(st.desc)
                              : renderStatusDot(st.desc)
                          }
                        </div>
                        ${st.date ? `<div class="ant-steps-item-subtitle" style="margin-top:2px">${esc(format12hTime(st.date))}</div>` : ''}
                      </div>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" data-action="close-modal">Close</button>
        </div>
      </div>
    </div>
  `;
}

function renderUnifiedFlowModal(mod, rec, titlePrefix = 'Flow Progress') {
  const canNavigateFlow = (state.currentUser?.role || 'admin') !== 'requester';
  let prCode = null;
  if (mod === 'pr') prCode = rec.code;
  else if (mod === 'pq') prCode = rec.source && rec.source !== 'Direct' ? rec.source : null;
  else prCode = rec.prSource && rec.prSource !== 'Direct' ? rec.prSource : null;

  const linkedPR = prCode ? state.prs.find((p) => p.code === prCode) : null;
  const prUnstarted = mod === 'pr' && Boolean(linkedPR && (!linkedPR.assignedOfficer || linkedPR.status !== 'Approved'));
  const rawLinkedPQs = prUnstarted
    ? []
    : prCode
    ? state.pqs.filter((q) => q.source === prCode && q.status !== 'Voided')
    : mod === 'pq'
    ? state.pqs.filter((q) => (q.quoteGroupId || q.id) === (rec.quoteGroupId || rec.id))
    : [];
  const linkedPA = prUnstarted
    ? null
    : prCode
    ? state.pas.find((a) => a.prSource === prCode)
    : mod === 'pa'
    ? rec
    : mod === 'po' && rec.paSource
    ? state.pas.find((a) => a.code === rec.paSource)
    : null;
  const linkedPO = prUnstarted
    ? null
    : mod === 'po'
    ? rec
    : mod === 'pq' && !linkedPA
    ? state.pos.find((o) => o.chosenPq === rec.quoteNo || o.chosenPq === rec.id) || null
    : prCode
    ? state.pos.find((o) => o.prSource === prCode)
    : linkedPA
    ? state.pos.find((o) => o.paSource === linkedPA.code)
    : null;
  const linkedPQs =
    !linkedPA && mod === 'po' && linkedPO?.chosenPq
      ? rawLinkedPQs.filter((q) => q.quoteNo === linkedPO.chosenPq || q.id === linkedPO.chosenPq)
      : !linkedPA && mod === 'pq'
      ? rawLinkedPQs.filter((q) => q.id === rec.id || q.quoteNo === rec.quoteNo)
      : rawLinkedPQs;

  if ((state.currentUser?.role || 'admin') === 'requester' && mod === 'pr') {
    return renderRequesterPRStepsModal(linkedPR || rec, linkedPQs, linkedPA, linkedPO, titlePrefix);
  }

  const selectedPq = linkedPQs.find((q) => q.status === 'Selected') || null;
  const paPq = linkedPA?.chosenPq ? linkedPQs.find((q) => q.id === linkedPA.chosenPq || q.quoteNo === linkedPA.chosenPq) : null;
  const poPq = linkedPO?.chosenPq ? linkedPQs.find((q) => q.id === linkedPO.chosenPq || q.quoteNo === linkedPO.chosenPq) : null;
  const hasDecision = Boolean(
    selectedPq ||
      paPq ||
      poPq ||
      (linkedPA && linkedPA.status !== 'Drafted' && linkedPA.status !== 'Rejected') ||
      linkedPO
  );
  const winningPq =
    poPq ||
    paPq ||
    selectedPq ||
    (hasDecision && linkedPQs.length
      ? linkedPQs.find((q) => q.quoteOrder && q.quoteOrder !== '1st Offer') || linkedPQs[0]
      : null);
  const winningPqId = winningPq ? winningPq.quoteNo || winningPq.id : '';
  const winningVendor =
    winningPq?.vendorName ||
    (linkedPO?.chosenVendor && linkedPQs.some((q) => q.vendorName === linkedPO.chosenVendor) ? linkedPO.chosenVendor : '') ||
    (linkedPA?.chosenVendor && linkedPQs.some((q) => q.vendorName === linkedPA.chosenVendor) ? linkedPA.chosenVendor : '');

  const vendorMap = new Map();
  linkedPQs.forEach((q) => {
    const k = q.vendorName || 'Vendor';
    if (!vendorMap.has(k)) {
      const vInfo = VENDORS.find((v) => v.name === k);
      vendorMap.set(k, {
        vendorName: k,
        vendorCode: vInfo?.sapCode || (q.preVendor ? 'Pre Vendor' : q.vendorId || ''),
        pqs: [],
      });
    }
    vendorMap.get(k).pqs.push(q);
  });
  const orderRank = (o) => {
    const m = String(o || '').match(/(\d+)/);
    return m ? Number(m[1]) : 99;
  };
  const vendorGroups = [...vendorMap.values()].map((vg) => ({
    ...vg,
    pqs: vg.pqs.slice().sort((a, b) => orderRank(a.quoteOrder) - orderRank(b.quoteOrder)),
  }));
  const totalPqRows = Math.max(1, linkedPQs.length);
  const pqRowH = 76;
  const H = Math.max(240, totalPqRows * pqRowH + 40);

  const prX = 32;
  const prW = 152;
  const prH = 44;
  const prY = H / 2 - prH / 2;

  const vX = prX + prW + 64;
  const vW = 196;
  const vH = 58;

  const pqX = vX + vW + 64;
  const pqW = 172;
  const pqH = 58;

  const hasVendorPqs = vendorGroups.length > 0;
  const paX = hasVendorPqs ? pqX + pqW + 64 : prX + prW + 80;
  const paW = 156;
  const paH = 44;
  const paY = H / 2 - paH / 2;

  const poX = linkedPA ? paX + paW + 64 : hasVendorPqs ? pqX + pqW + 64 : prX + prW + 80;
  const poW = 196;
  const poLines = linkedPO ? 1 + (linkedPO.chosenVendor ? 1 : 0) + (linkedPO.chosenPq ? 1 : 0) : 1;
  const poH = poLines >= 3 ? 78 : poLines === 2 ? 60 : 44;
  const poY = H / 2 - poH / 2;

  const totalW = linkedPO
    ? poX + poW + 32
    : linkedPA
    ? paX + paW + 32
    : linkedPQs.length > 0
    ? pqX + pqW + 32
    : prX + prW + 32;

  const edges = [];
  const ports = [];
  const edgeDefs = [];
  const vendorNodes = [];
  const pqNodes = [];

  const bezier = (fromId, toId, x1, y1, x2, y2, active) => {
    const dx = (x2 - x1) * 0.5;
    edgeDefs.push({ from: fromId, to: toId, active: Boolean(active) });
    edges.push(
      `<path d="M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}" fill="none" stroke="${active ? '#1677ff' : 'rgba(0,0,0,0.25)'}" stroke-width="${active ? '2' : '1.2'}" ${active ? 'class="flow-dash-anim" stroke-dasharray="5 4"' : ''} />`
    );
    ports.push(`<circle cx="${x1}" cy="${y1}" r="2.5" fill="#262626" />`);
    ports.push(`<circle cx="${x2}" cy="${y2}" r="2.5" fill="#262626" />`);
  };

  let curPqIdx = 0;
  vendorGroups.forEach((vg, vIdx) => {
    const vId = `v-${vIdx}`;
    const startIdx = curPqIdx;
    const endIdx = curPqIdx + vg.pqs.length - 1;
    const firstCenterY = 20 + startIdx * pqRowH + pqH / 2;
    const lastCenterY = 20 + endIdx * pqRowH + pqH / 2;
    const vCenterY = (firstCenterY + lastCenterY) / 2;
    const vY = vCenterY - vH / 2;
    const isWinVendor = winningVendor && vg.vendorName === winningVendor;

    vendorNodes.push({ ...vg, flowId: vId, x: vX, y: vY, w: vW, h: vH });
    bezier('pr', vId, prX + prW, H / 2, vX, vCenterY, isWinVendor);

    vg.pqs.forEach((q) => {
      const pqId = `pq-${q.id}`;
      const qCenterY = 20 + curPqIdx * pqRowH + pqH / 2;
      const qY = qCenterY - pqH / 2;
      const isWinPq = winningPqId && (q.id === winningPqId || q.quoteNo === winningPqId);
      const orderSub = String(q.quoteOrder || '1st Offer').replace(/Offer/i, 'quotation');
      pqNodes.push({ q, flowId: pqId, orderSub, x: pqX, y: qY, w: pqW, h: pqH });
      bezier(vId, pqId, vX + vW, vCenterY, pqX, qCenterY, isWinPq);
      if (linkedPA) {
        bezier(pqId, 'pa', pqX + pqW, qCenterY, paX, H / 2, isWinPq);
      } else if (linkedPO && (isWinPq || (!winningPqId && linkedPQs.length === 1))) {
        bezier(pqId, 'po', pqX + pqW, qCenterY, poX, H / 2, true);
      }
      curPqIdx++;
    });
  });

  if (linkedPA && linkedPO) {
    bezier('pa', 'po', paX + paW, H / 2, poX, H / 2, true);
  } else if (!hasVendorPqs && !linkedPA && linkedPO) {
    bezier('pr', 'po', prX + prW, H / 2, poX, H / 2, true);
  }

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:1160px;max-width:95vw">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">${esc(titlePrefix)} — ${esc(rec.code || rec.quoteNo || rec.formNo)}</h3>
            <p class="modal-subtitle">End-to-end linkage across Purchase Requisition → Quotation → Purchase Approval → Purchase Order</p>
          </div>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body">
          <div class="flow-graph-scroll">
            <div class="flow-graph-stage" data-flow-w="${totalW}" data-flow-h="${H}" style="width:${totalW}px;height:${H}px">
              <div class="flow-graph-canvas" style="width:${totalW}px;height:${H}px">
                <script type="application/json" class="flow-edges-json">${JSON.stringify(edgeDefs)}</script>
                <svg class="flow-svg" width="${totalW}" height="${H}" style="position:absolute;inset:0;pointer-events:none">
                  ${edges.join('')}
                  ${ports.join('')}
                </svg>
                <div class="flow-node flow-node-pr is-draggable ${canNavigateFlow && linkedPR ? 'is-clickable' : ''}" data-flow-id="pr" ${canNavigateFlow && linkedPR ? `data-action="flow-open-detail" data-mod="pr" data-id="${esc(linkedPR.id)}" title="Open ${esc(linkedPR.code)}"` : ''} style="left:${prX}px;top:${prY}px;width:${prW}px;height:${prH}px">
                  <div class="flow-node-title">${esc(linkedPR ? linkedPR.code : 'No-PR')}</div>
                </div>
                ${vendorNodes
                  .map(
                    (v) => `
                  <div class="flow-node flow-node-vendor is-draggable" data-flow-id="${esc(v.flowId)}" style="left:${v.x}px;top:${v.y}px;width:${v.w}px;height:${v.h}px" title="${esc(v.vendorName)}">
                    <div class="flow-node-title" style="display:flex;align-items:center;gap:5px;font-weight:500;max-width:100%">
                      <svg width="13" height="13" viewBox="0 0 1024 1024" fill="currentColor" style="flex-shrink:0"><path d="M882 272.1V144c0-17.7-14.3-32-32-32H174c-17.7 0-32 14.3-32 32v128.1c-16.7 1-30 14.9-30 31.9v131.7a177 177 0 0 0 14.4 70.4c4.3 10.2 9.6 19.8 15.6 28.9v345c0 17.7 14.3 32 32 32h676c17.7 0 32-14.3 32-32V535a175 175 0 0 0 15.6-28.9c9.5-22.3 14.4-46 14.4-70.4V304c0-17-13.3-30.9-30-31.9zM212 184h600v88H212v-88zm596 656H216V596.2c26.2 14 55.8 21.8 86.8 21.8 48.2 0 92.2-19.3 124.2-50.6 32 31.3 76 50.6 124.2 50.6 48.2 0 92.2-19.3 124.2-50.6 32 31.3 76 50.6 124.2 50.6 3.1 0 6.2-.1 9.2-.3V840z"/></svg>
                      <span class="flow-node-ellipsis">${esc(v.vendorName)}</span>
                    </div>
                    <div class="flow-node-sub">${esc(v.vendorCode)}</div>
                  </div>`
                  )
                  .join('')}
                ${pqNodes
                  .map(
                    (p) => `
                  <div class="flow-node flow-node-box is-draggable ${canNavigateFlow ? 'is-clickable' : ''}" data-flow-id="${esc(p.flowId)}" ${canNavigateFlow ? `data-action="flow-open-detail" data-mod="pq" data-id="${esc(p.q.id)}" title="Open ${esc(p.q.quoteNo)}"` : ''} style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px">
                    <div class="flow-node-title" style="font-weight:500">${esc(p.q.quoteNo)}</div>
                    <div class="flow-node-sub">${esc(p.orderSub)}</div>
                  </div>`
                  )
                  .join('')}
                ${
                  linkedPA
                    ? `<div class="flow-node flow-node-box is-draggable ${canNavigateFlow ? 'is-clickable' : ''}" data-flow-id="pa" ${canNavigateFlow ? `data-action="flow-open-detail" data-mod="pa" data-id="${esc(linkedPA.id)}" title="Open ${esc(linkedPA.code)}"` : ''} style="left:${paX}px;top:${paY}px;width:${paW}px;height:${paH}px">
                        <div class="flow-node-title" style="font-weight:500">${esc(linkedPA.code)}</div>
                      </div>`
                    : ''
                }
                ${
                  linkedPO
                    ? `<div class="flow-node flow-node-box is-draggable ${canNavigateFlow ? 'is-clickable' : ''}" data-flow-id="po" ${canNavigateFlow ? `data-action="flow-open-detail" data-mod="po" data-id="${esc(linkedPO.id)}" title="Open ${esc(linkedPO.code)}"` : ''} style="left:${poX}px;top:${poY}px;width:${poW}px;height:${poH}px">
                        <div class="flow-node-title" style="font-weight:500">${esc(linkedPO.code)}</div>
                        ${linkedPO.chosenVendor ? `<div class="flow-node-sub flow-node-ellipsis" title="${esc(linkedPO.chosenVendor)}">${esc(linkedPO.chosenVendor)}</div>` : ''}
                        ${linkedPO.chosenPq ? `<div class="flow-node-sub">from ${esc(linkedPO.chosenPq)}</div>` : ''}
                      </div>`
                    : ''
                }
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" data-action="close-modal">Close</button>
        </div>
      </div>
    </div>
  `;
}

export function renderFlowModal(mod, rec) {
  return renderUnifiedFlowModal(mod, rec, 'View Flow');
}

export function renderDiagramModal(mod, rec) {
  return renderBpmnDiagramModal(mod, rec);
}

export function renderPdfPreviewModal(mod, rec) {
  const title =
    mod === 'pr'
      ? `Purchase Requisition ${rec.code}`
      : mod === 'pq'
      ? `Quotation ${rec.quoteNo}`
      : mod === 'pa'
      ? `Purchase Approval ${rec.code}`
      : `Purchase Order ${rec.code}`;
  const items = mod === 'pa' ? rec.summaryItems : rec.items;
  const total = mod === 'pr' ? rec.totalAmount : mod === 'pq' ? rec.amountDue : rec.totalPrice;

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:780px">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">Export as PDF — ${esc(title)}</h3>
            <p class="modal-subtitle">Formatted printable summary</p>
          </div>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body" style="background:#f5f5f5">
          <div style="background:#fff;padding:28px;border-radius:8px;border:1px solid #f0f0f0">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #b49900;padding-bottom:12px;margin-bottom:16px">
              <div>
                <div style="font-size:20px;font-weight:700">${esc(title)}</div>
                <div style="font-size:13px;color:var(--color-text-secondary)">Status: ${esc(rec.status)} • Company: ${esc(rec.bu || rec.company)}</div>
              </div>
              <div style="text-align:right;font-size:13px">
                <div><strong>IES Procurement</strong></div>
                <div>Date: ${esc(rec.requestedDate || rec.issuedDate || rec.createDate)}</div>
              </div>
            </div>
            <table class="line-table" style="margin-bottom:16px">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Code</th>
                  <th>Description</th>
                  <th>Qty</th>
                  <th>UoM</th>
                  <th style="text-align:right">Unit Price</th>
                  <th style="text-align:right">Total</th>
                </tr>
              </thead>
              <tbody>
                ${(items || [])
                  .map(
                    (it, idx) => `
                  <tr>
                    <td>${idx + 1}</td>
                    <td>${esc(it.code)}<br/><small>${esc(it.name)}</small></td>
                    <td>${esc(it.description)}</td>
                    <td>${it.qty}</td>
                    <td>${esc(it.uom)}</td>
                    <td style="text-align:right">${fmtMoney(it.unitPrice)}</td>
                    <td style="text-align:right">${fmtMoney(it.totalPrice)}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
            <div style="text-align:right;font-size:16px;font-weight:700">
              Total Amount: ${fmtMoney(total)}
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn" data-action="close-modal">Close</button>
          <button class="btn btn-primary" data-action="trigger-print">${icon.pdf(14)} Print / Save PDF</button>
        </div>
      </div>
    </div>
  `;
}

export function renderConfirmModal(modal) {
  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:416px">
        <div style="padding:24px 24px 16px 24px;display:flex;gap:14px;align-items:flex-start">
          <span style="color:#faad14;flex-shrink:0;margin-top:2px">${icon.exclamationCircle(22)}</span>
          <div style="flex:1">
            <div style="font-size:16px;font-weight:700;line-height:24px;margin-bottom:6px">${esc(modal.title)}</div>
            <div style="font-size:14px;line-height:22px;color:var(--color-text-secondary)">${esc(modal.body)}</div>
          </div>
        </div>
        <div style="padding:0 24px 20px 24px;display:flex;justify-content:flex-end;gap:8px">
          <button class="btn" data-action="close-modal">Cancel</button>
          <button class="btn ${modal.danger ? 'btn-danger' : 'btn-primary'}" data-action="confirm-modal-ok">${esc(modal.okText || 'Confirm')}</button>
        </div>
      </div>
    </div>
  `;
}


function getActivityTimelineColor(status) {
  switch (status) {
    case 'Approved':
    case 'Selected':
    case 'Confirmed':
      return '#52c41a';
    case 'Rejected':
    case 'Voided':
    case 'Cancelled':
      return '#ff4d4f';
    case 'Pending':
    case 'In Progress':
    case 'Drafted':
      return '#1677ff';
    default:
      return 'rgba(0, 0, 0, 0.25)';
  }
}

export function renderActivityTimeline(activities) {
  if (!activities || activities.length === 0) return '';
  return `<ul class="ant-timeline">
    ${activities
      .map((act, idx) => {
        const isLast = idx === activities.length - 1;
        const dotColor = getActivityTimelineColor(act.status);
        return `
          <li class="ant-timeline-item${isLast ? ' ant-timeline-item-last' : ''}">
            ${!isLast ? '<div class="ant-timeline-item-tail"></div>' : ''}
            <div class="ant-timeline-item-head" style="border-color:${dotColor};color:${dotColor}"></div>
            <div class="ant-timeline-item-content">
              <span class="activity-row-title">${esc(act.title)}</span>
              <span class="activity-row-meta">${icon.calendar(13)} <span>${esc(format12hTime(act.time || ''))}</span></span>
              <span class="activity-row-meta">${icon.user(13)} <span>By: <strong style="color:var(--color-text)">${esc(act.actor || '')}</strong></span></span>
              <span class="activity-row-comment">${icon.form(13)} <span>${esc(act.comment || '-')}</span></span>
            </div>
          </li>`;
      })
      .join('')}
  </ul>`;
}


export function renderRoleSwitcherModal() {
  const cur = state.currentUser || { role: 'admin', name: 'Admin Admin', label: 'Admin Admin' };
  const roles = [
    {
      role: 'admin',
      name: 'Admin Admin',
      label: 'Admin Admin',
      desc: 'Can see everything and perform all actions across PR, Quotation, PA, and PO.',
    },
    {
      role: 'requester',
      name: 'Heng Dara',
      label: 'Requester',
      desc: 'Can only see Purchase Requisition. PR table shows only PRs requested by this requester.',
    },
    {
      role: 'officer',
      name: 'Kong Seyha',
      label: 'Procurement Officer',
      desc: 'Works on Approved PRs assigned by the Procurement Manager.',
    },
    {
      role: 'manager',
      name: 'Chann Vicheka',
      label: 'Procurement Manager',
      desc: 'Sees everything (PR, Quotation, PA, PO) and can assign Procurement Officers to PRs.',
    },
  ];
  return `
    <div class="modal-backdrop">
      <div class="modal-card" style="width:500px">
        <div class="modal-header">
          <span>Switch Prototype Role</span>
          <button class="modal-close" data-action="close-modal">${icon.close(16)}</button>
        </div>
        <div class="modal-body" style="padding:16px 20px;display:flex;flex-direction:column;gap:10px">
          ${roles
            .map((r) => {
              const isActive = cur.role === r.role;
              return `
                <div style="border:1px solid ${isActive ? 'var(--color-primary)' : 'var(--color-border-secondary)'};background:${isActive ? 'var(--color-primary-bg)' : '#ffffff'};border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:6px">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
                    <strong style="font-size:14px">${esc(r.label)}</strong>
                    <button type="button" class="btn ${isActive ? 'btn-primary' : 'btn-default'}" style="height:28px;padding:0 12px;font-size:13px" data-action="switch-user-role" data-role="${r.role}" data-name="${esc(r.name)}" data-label="${esc(r.label)}">
                      ${isActive ? 'Active' : 'Select'}
                    </button>
                  </div>
                  <div style="font-size:12.5px;color:var(--color-text-secondary)">${esc(r.desc)}</div>
                </div>`;
            })
            .join('')}
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-default" data-action="close-modal">Close</button>
        </div>
      </div>
    </div>
  `;
}

export function renderPRAssignOfficerModal(m) {
  const pr = getRecord('pr', m.id);
  if (!pr) return '';
  const officers = ['Kong Seyha', 'Dav Lina', 'Um Phanith'];
  const q = (m.search || '').trim().toLowerCase();
  const filtered = q ? officers.filter((off) => off.toLowerCase().includes(q)) : officers;
  const selected = m.selectedOfficer ?? pr.assignedOfficer ?? '';
  return `
    <div class="modal-backdrop">
      <div class="modal-card" style="width:440px">
        <div class="modal-header">
          <span>Assign Procurement Officer — ${esc(pr.code)}</span>
          <button class="modal-close" data-action="close-modal">${icon.close(16)}</button>
        </div>
        <div class="modal-body" style="padding:16px 20px">
          <div style="font-size:13px;color:var(--color-text-secondary);margin-bottom:12px">
            Requester: <strong>${esc(pr.requester)}</strong> · BU: <strong>${esc(pr.bu)}</strong>
          </div>
          <div class="form-field" style="margin-bottom:0">
            <label class="form-label"><span class="req">*</span> Procurement Officer</label>
            <div class="search-box" style="width:100%;margin-bottom:10px">
              <input type="text" placeholder="Search procurement officer..." value="${esc(m.search || '')}" data-action="pr-assign-officer-search" />
              <span style="color:var(--color-text-description);display:inline-flex">${icon.search(14)}</span>
            </div>
            <div style="border:1px solid var(--color-border-secondary);border-radius:8px;max-height:220px;overflow-y:auto;background:#ffffff">
              ${
                filtered.length === 0
                  ? `<div style="padding:20px 12px;text-align:center;color:var(--color-text-description);font-size:13px">No matching procurement officer</div>`
                  : filtered
                      .map((off, idx) => {
                        const isSel = selected === off;
                        return `
                        <button type="button"
                          class="ant-select-option ${isSel ? 'is-selected' : ''}"
                          style="width:100%;padding:10px 12px;border-radius:0;border-bottom:${idx < filtered.length - 1 ? '1px solid var(--color-border-secondary)' : 'none'};justify-content:space-between;background:${isSel ? 'var(--color-primary-bg)' : '#ffffff'}"
                          data-action="pr-pick-assign-officer"
                          data-officer="${esc(off)}">
                          <span style="display:inline-flex;align-items:center;gap:10px">
                            <span style="width:26px;height:26px;border-radius:50%;background:${isSel ? 'var(--color-primary)' : 'var(--color-fill-tertiary)'};color:${isSel ? '#ffffff' : 'var(--color-text-secondary)'};display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">${icon.user(13)}</span>
                            <span style="text-align:left">
                              <span style="display:block;font-size:14px;font-weight:${isSel ? '600' : '500'};color:var(--color-text)">${esc(off)}</span>
                              <span style="display:block;font-size:12px;color:var(--color-text-description)">Procurement Officer</span>
                            </span>
                          </span>
                          ${isSel ? `<span style="color:var(--color-primary);display:inline-flex">${icon.check(13)}</span>` : ''}
                        </button>`;
                      })
                      .join('')
              }
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-default" data-action="close-modal">Cancel</button>
          <button type="button" class="btn btn-primary" ${!selected ? 'disabled' : ''} data-action="pr-submit-assign-officer" data-id="${esc(pr.id)}">Assign</button>
        </div>
      </div>
    </div>
  `;
}

export function renderItemFlowToggle(flowKey) {
  const isOpen = Boolean(state.expandedItemRows?.[flowKey]);
  return `<button type="button" data-action="toggle-item-row-flow" data-flow-key="${esc(flowKey)}" title="${isOpen ? 'Collapse document flow' : 'Expand document flow'}" style="width:18px;height:18px;border:1px solid ${isOpen ? '#91caff' : '#d9d9d9'};border-radius:4px;display:inline-flex;align-items:center;justify-content:center;background:#fff;color:${isOpen ? '#1677ff' : '#8c8c8c'};cursor:pointer;font-size:13px;line-height:1;padding:0">${isOpen ? '−' : '+'}</button>`;
}

export function renderItemDocumentFlowRow({ mod, rec, item, idx, colSpan }) {
  const flowKey = `${mod}:${rec.id}:${idx}`;
  if (!state.expandedItemRows?.[flowKey]) return '';

  const prCode =
    mod === 'pr'
      ? rec.code
      : item.source && item.source !== 'Direct'
      ? item.source
      : rec.prSource && rec.prSource !== 'Direct'
      ? rec.prSource
      : rec.source && rec.source !== 'Direct'
      ? rec.source
      : null;
  const pr = mod === 'pr' ? rec : prCode ? state.prs.find((p) => p.code === prCode) : null;

  const matchesItem = (x) => {
    if (!x) return false;
    if (item.code && x.code && item.code === x.code) return true;
    return String(x.name || '').trim().toLowerCase() === String(item.name || '').trim().toLowerCase();
  };

  const prItem = pr ? (pr.items || []).find(matchesItem) || (pr.items || [])[idx] || (pr.items || [])[0] : null;
  const requestedQty = Number(prItem?.qty || item.prQty || item.qty || 0);
  const estUnitPrice = Number(prItem?.unitPrice ?? item.unitPrice ?? 0);
  const itemUom = prItem?.uom || item.uom || 'Unit';

  // Calculate PO breakdown for this PR item across state.pos
  let purchasedQty = 0;
  let awaitingQty = 0;
  const linkedPosForItem = [];
  if (pr) {
    state.pos.forEach((po) => {
      if (po.status === 'Drafted' || po.status === 'Rejected') return;
      const poHasPr = po.prSource === pr.code || (po.items || []).some((oi) => oi.source === pr.code);
      if (!poHasPr) return;
      const matchedPoItems = (po.items || []).filter((oi) => (!oi.source || oi.source === pr.code) && matchesItem(oi));
      if (!matchedPoItems.length) return;
      const qtySum = matchedPoItems.reduce((s, oi) => s + Number(oi.qty || 0), 0);
      const amtSum = matchedPoItems.reduce((s, oi) => s + Number(oi.totalPrice ?? (Number(oi.qty || 0) * Number(oi.unitPrice || 0))), 0);
      if (po.status === 'Approved' || po.status === 'Closed') purchasedQty += qtySum;
      else awaitingQty += qtySum;
      linkedPosForItem.push({ po, qtySum, amtSum });
    });
  }
  const stillOpenQty = Math.max(0, requestedQty - purchasedQty - awaitingQty);
  const purchasedPct = requestedQty > 0 ? Math.min(100, Math.round((purchasedQty / requestedQty) * 100)) : 0;
  const awaitingPct = requestedQty > 0 ? Math.min(100 - purchasedPct, Math.round((awaitingQty / requestedQty) * 100)) : 0;

  const curUnitPrice = Number(item.unitPrice || 0);
  const curAmount = Number(item.totalPrice ?? (Number(item.qty || 0) * curUnitPrice));

  // Variance badge for PQ / PO vs PR estimate
  let varianceBadge = '';
  let arrowLabel = '';
  if (pr && estUnitPrice > 0 && (mod === 'pq' || mod === 'po') && curUnitPrice !== estUnitPrice) {
    const isBelow = curUnitPrice < estUnitPrice;
    const pct = Math.round(Math.abs(((estUnitPrice - curUnitPrice) / estUnitPrice) * 100));
    if (pct > 0) {
      varianceBadge = isBelow
        ? `<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:#f6ffed;border:1px solid #b7eb8f;color:#389e0d;font-size:11.5px;font-weight:500">● ${pct}% below the PR estimate of ${fmtMoney(estUnitPrice, true)}</span>`
        : `<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:#fff2f0;border:1px solid #ffccc7;color:#cf1322;font-size:11.5px;font-weight:500">● ${pct}% above the PR estimate of ${fmtMoney(estUnitPrice, true)}</span>`;
      arrowLabel = isBelow
        ? `<div style="font-size:11px;font-weight:600;color:#52c41a;margin-bottom:2px">↓ ${pct}%</div>`
        : `<div style="font-size:11px;font-weight:600;color:#ff4d4f;margin-bottom:2px">↑ ${pct}%</div>`;
    }
  }

  const prCardHtml = pr
    ? `<div style="min-width:255px;max-width:280px;background:#fff;border:1px solid ${mod === 'pr' ? '#d4b106' : '#e8e8e8'};border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:8px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
          <span style="font-size:11px;font-weight:600;letter-spacing:0.04em;color:${mod === 'pr' ? '#b49900' : '#8c8c8c'}">${mod === 'pr' ? 'THIS REQUISITION' : 'REQUISITION'}</span>
          ${pr.docNum ? `<span style="font-size:11px;color:#8c8c8c;display:inline-flex;align-items:center;gap:4px">SAP ${esc(pr.docNum)} <button type="button" class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(pr.docNum)}" title="Copy SAP Doc">${icon.copy(11)}</button></span>` : ''}
        </div>
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <span class="cell-link" style="font-weight:700;font-size:13.5px;display:inline-flex;align-items:center;gap:4px" data-action="open-detail-link" data-mod="pr" data-id="${esc(pr.id)}">${esc(pr.code)} ${icon.exportTab(11)}</span>
            <button type="button" class="btn-text" style="font-size:12px;color:#1677ff;display:inline-flex;align-items:center;gap:4px;padding:0;border:none;background:none;cursor:pointer" data-action="row-menu-action" data-menu-act="view-flow" data-mod="pr" data-id="${esc(pr.id)}">${icon.partition(12)} Flow</button>
          </div>
          <div style="font-size:11.5px;color:#8c8c8c;margin-top:2px">Requested by ${esc(pr.requester)} · ${esc(pr.requestedDate)}</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr auto;row-gap:4px;font-size:12.5px;margin-top:2px">
          <span style="color:#8c8c8c">Estimated</span>
          <strong style="color:#262626">${fmtMoney(estUnitPrice, true)}</strong>
          <span style="color:#8c8c8c">Requested</span>
          <strong style="color:#262626">${requestedQty} ${esc(itemUom)}</strong>
        </div>
        <div style="margin-top:2px">
          <div style="height:6px;border-radius:999px;background:#f0f0f0;overflow:hidden;display:flex">
            ${purchasedPct > 0 ? `<div style="width:${purchasedPct}%;background:#52c41a"></div>` : ''}
            ${awaitingPct > 0 ? `<div style="width:${awaitingPct}%;background:#1677ff"></div>` : ''}
          </div>
          <div style="display:flex;flex-direction:column;gap:3px;margin-top:6px;font-size:11.5px;color:#595959">
            ${
              requestedQty > 0 && purchasedQty >= requestedQty
                ? `<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:7px;height:7px;border-radius:2px;background:#52c41a;display:inline-block"></span>All ${purchasedQty} purchased</span>`
                : `
                  ${purchasedQty > 0 ? `<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:7px;height:7px;border-radius:2px;background:#52c41a;display:inline-block"></span>${purchasedQty} purchased</span>` : ''}
                  ${awaitingQty > 0 ? `<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:7px;height:7px;border-radius:2px;background:#1677ff;display:inline-block"></span>${awaitingQty} on a PO awaiting approval</span>` : ''}
                  ${stillOpenQty > 0 ? `<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:7px;height:7px;border-radius:2px;background:#bfbfbf;display:inline-block"></span>${stillOpenQty} still open</span>` : ''}
                `
            }
          </div>
        </div>
      </div>`
    : '';

  let targetCardHtml = '';
  if (mod === 'pq') {
    targetCardHtml = `
      <div style="min-width:195px;background:#fff;border:1px solid #d4b106;border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:8px">
        <span style="font-size:11px;font-weight:600;letter-spacing:0.04em;color:#b49900">THIS QUOTATION</span>
        <div style="display:grid;grid-template-columns:1fr auto;row-gap:6px;font-size:12.5px">
          <span style="color:#8c8c8c">Quoted</span>
          <strong style="color:#262626">${fmtMoney(curUnitPrice, true)}</strong>
          <span style="color:#8c8c8c">Qty</span>
          <strong style="color:#262626">${Number(item.qty || 0)} ${esc(item.uom || itemUom)}</strong>
          <span style="color:#8c8c8c">Amount</span>
          <strong style="color:#262626">${fmtMoney(curAmount, true)}</strong>
        </div>
      </div>`;
  } else if (mod === 'po') {
    targetCardHtml = `
      <div style="min-width:195px;background:#fff;border:1px solid #d4b106;border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:8px">
        <span style="font-size:11px;font-weight:600;letter-spacing:0.04em;color:#b49900">THIS PO</span>
        <div style="display:grid;grid-template-columns:1fr auto;row-gap:6px;font-size:12.5px">
          <span style="color:#8c8c8c">On this PO</span>
          <strong style="color:#262626">${fmtMoney(curAmount, true)}</strong>
          <span style="color:#8c8c8c">Qty</span>
          <strong style="color:#262626">${Number(item.qty || 0)} ${esc(item.uom || itemUom)}</strong>
        </div>
      </div>`;
  } else if (mod === 'pr') {
    if (linkedPosForItem.length > 0) {
      targetCardHtml = linkedPosForItem
        .map(
          ({ po, qtySum, amtSum }) => `
        <div style="min-width:205px;background:#fff;border:1px solid #e8e8e8;border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <span style="font-size:11px;font-weight:600;letter-spacing:0.04em;color:#8c8c8c">PURCHASE ORDER</span>
            ${renderStatusDot(po.status)}
          </div>
          <span class="cell-link" style="font-weight:700;font-size:13px;display:inline-flex;align-items:center;gap:4px" data-action="open-detail-link" data-mod="po" data-id="${esc(po.id)}">${esc(po.code)} ${icon.exportTab(11)}</span>
          <div style="display:grid;grid-template-columns:1fr auto;row-gap:4px;font-size:12.5px">
            <span style="color:#8c8c8c">Amount</span>
            <strong style="color:#262626">${fmtMoney(amtSum, true)}</strong>
            <span style="color:#8c8c8c">Qty</span>
            <strong style="color:#262626">${qtySum} ${esc(itemUom)}</strong>
          </div>
        </div>`
        )
        .join('');
    } else {
      targetCardHtml = `
        <div style="min-width:205px;background:#fff;border:1px dashed #d9d9d9;border-radius:8px;padding:12px 14px;display:flex;align-items:center;justify-content:center;color:#8c8c8c;font-size:12.5px">
          No PO issued for this item yet
        </div>`;
    }
  }

  return `
    <tr>
      <td colspan="${colSpan}" style="background:#fafafa;padding:14px 20px;border-bottom:1px solid #f0f0f0">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap">
          <strong style="font-size:13px;color:#262626">Document flow</strong>
          ${varianceBadge}
        </div>
        <div style="display:flex;align-items:stretch;gap:14px;flex-wrap:wrap">
          ${prCardHtml}
          ${
            prCardHtml && targetCardHtml
              ? `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;color:#8c8c8c;padding:0 2px">${arrowLabel}<span style="font-size:16px">→</span></div>`
              : ''
          }
          ${targetCardHtml}
        </div>
      </td>
    </tr>
  `;
}
