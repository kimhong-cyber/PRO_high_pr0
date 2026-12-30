import { esc, icon } from '../icons.js';
import { state, getRecord } from '../store.js';
import { registerPaginationSizeRenderer } from './Modals.js';
import { getPRSourcingInfo } from '../utils/prSourcing.js';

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
  const allValues = [
    ...new Set(
      list
        .map((r) => (cm.module === 'pr' && cm.field === 'sourcingStatus' ? getPRSourcingInfo(r).label : String(r[cm.field] || '')))
        .filter(Boolean)
    ),
  ].sort();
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

const selectRegistry = new Map();

export function renderAntSelect({
  id,
  value = '',
  placeholder = 'Select',
  options = [],
  variant = 'filled',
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

registerPaginationSizeRenderer((mod, pageSize) =>
  renderAntSelect({
    id: `pg-size-${mod}`,
    value: String(pageSize),
    options: [10, 20, 50, 100].map((sz) => ({ value: String(sz), label: `${sz} / page` })),
    variant: 'outlined',
    height: 28,
    onSelectType: 'pg-size',
    payload: { mod },
    style: 'font-size:13.5px;min-width:104px;background:#fff',
  })
);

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
  const month = dr.calMonth;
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

export function renderFloatingMenu() {
  const m = state.rowMenu;
  if (!m) return '';
  const rec = getRecord(m.module, m.id);
  const curRole = state.currentUser?.role || 'admin';
  const curName = state.currentUser?.name || '';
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
    'pr-item': [
      { act: 'add-spec', label: 'Reply to Requester', ic: icon.form(14), disabled: curRole === 'officer' && rec?.assignedOfficer !== curName },
      { act: 'close-item-pr', label: 'Closed PR', ic: icon.closeCircle(14), danger: true },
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
        <button class="menu-item ${it.danger ? 'is-danger' : ''} ${it.disabled ? 'is-disabled' : ''}" ${it.disabled ? 'disabled' : ''} data-action="row-menu-action" data-menu-act="${it.act}" data-mod="${m.module}" data-id="${esc(m.id)}" ${m.idx !== undefined && m.idx !== null ? `data-idx="${esc(m.idx)}"` : ''}>
          <span style="display:inline-flex;color:${it.disabled ? 'rgba(0,0,0,0.25)' : it.danger ? '#ff4d4f' : 'rgba(0,0,0,0.65)'}">${it.ic}</span>
          <span>${esc(it.label)}</span>
        </button>`
        )
        .join('')}
    </div>
  `;
}
