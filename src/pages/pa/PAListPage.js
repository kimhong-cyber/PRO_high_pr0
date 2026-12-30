import { esc, icon, fmtMoney } from '../../icons.js';
import { COMPANIES } from '../../data/seed.js';
import { state, hasRecordUnreadUpdate } from '../../store.js';
import {
  renderCodeCell,
  renderRowRightActionsCell,
  renderVendorCell,
  renderStatusDot,
  renderSortHeader,
  renderFilterHeader,
  renderAntSelect,
  renderEmptyState,
} from '../../components/shell.js';
import { renderPageHeader } from '../../components/ui/PageHeader.js';
import {
  renderStickyListControls,
  renderStatusTabs,
  renderTableTopBar,
  renderDataTable,
  renderSearchBox,
  compareByCodeSequence,
  renderScopeRadioGroup,
  renderResetFiltersBtn,
} from '../../components/ui/DataTable.js';

export function getFilteredPAs() {
  const flt = state.listFilter.pa;
  let rows = [...state.pas];

  if (state.currentUser?.role === 'officer') {
    rows = rows.filter((r) => r.createdBy === state.currentUser.name);
  }
  if (flt.statusTab === 'Draft') rows = rows.filter((r) => r.status === 'Drafted');
  else if (flt.statusTab !== 'All') rows = rows.filter((r) => r.status === flt.statusTab);
  if (flt.myTask) rows = rows.filter((r) => r.createdBy === 'Admin Admin');

  const q = (flt.search || '').trim().toLowerCase();
  if (q) {
    rows = rows.filter((r) =>
      [r.formNo, r.code, r.chosenVendor, r.justification, r.prSource, r.createdBy, r.company, r.status]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }
  if (flt.company) rows = rows.filter((r) => r.company === flt.company);
  if (flt.source) rows = rows.filter((r) => r.prSource === flt.source);
  if (flt.dateFrom) rows = rows.filter((r) => r.createDate >= flt.dateFrom);
  if (flt.dateTo) rows = rows.filter((r) => r.createDate <= flt.dateTo);

  const a = flt.adv || {};
  if (a.vendor) rows = rows.filter((r) => r.chosenVendor === a.vendor);
  if (a.mode) rows = rows.filter((r) => r.mode === a.mode);
  if (a.prSource) rows = rows.filter((r) => r.prSource === a.prSource);
  if (a.createdBy) rows = rows.filter((r) => r.createdBy === a.createdBy);
  if (a.status) rows = rows.filter((r) => r.status === a.status);
  if (a.dateFrom) rows = rows.filter((r) => r.createDate >= a.dateFrom);
  if (a.dateTo) rows = rows.filter((r) => r.createDate <= a.dateTo);

  const cf = flt.colFilters || {};
  for (const [k, v] of Object.entries(cf)) {
    if (v) rows = rows.filter((r) => String(r[k] || '') === v);
  }

  if (flt.sortField && flt.sortDir) {
    const dir = flt.sortDir === 'asc' ? 1 : -1;
    rows.sort((x, y) => {
      const vx = x[flt.sortField];
      const vy = y[flt.sortField];
      if (flt.sortField === 'code') return compareByCodeSequence(x, y, 'code') * dir;
      if (flt.sortField === 'totalPrice') return (Number(vx || 0) - Number(vy || 0)) * dir;
      if (flt.sortField === 'srv') return ((vx ? 1 : 0) - (vy ? 1 : 0)) * dir;
      return String(vx ?? '').localeCompare(String(vy ?? '')) * dir;
    });
  }

  return rows;
}

export function renderPAListPage() {
  const flt = state.listFilter.pa;
  const rows = getFilteredPAs();
  const pageSize = flt.pageSize || 20;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const curPage = Math.min(Math.max(1, flt.page), totalPages);
  const pageRows = rows.slice((curPage - 1) * pageSize, curPage * pageSize);
  const advActive = Object.values(flt.adv || {}).some(Boolean);
  const colFilterActive = Object.values(flt.colFilters || {}).some(Boolean);
  const activeDrawerId = state.drawer?.kind === 'quickview' && state.drawer.module === 'pa' ? state.drawer.id : null;
  const prSources = [...new Set(state.pas.map((a) => a.prSource))].sort();
  const pendingCount = state.pas.filter(
    (r) =>
      r.status === 'Pending' &&
      (state.currentUser?.role !== 'officer' || r.createdBy === state.currentUser.name) &&
      (!flt.myTask || r.createdBy === 'Admin Admin')
  ).length;

  const headerHtml = renderPageHeader({
    breadcrumb: [
      { label: 'Procurement', iconHtml: icon.home(14), action: 'go-home' },
      { label: 'Purchase Approval', isLast: true },
    ],
    titleHtml: `<h1 class="page-title">Purchase Approval</h1>`,
    actionsHtml: `
      <button class="btn btn-primary" data-action="pa-open-create">
        ${icon.plusCircle(16)}
        <span>Create New PA</span>
      </button>
      <button class="btn btn-text btn-icon" data-action="list-reload" data-mod="pa" title="Refresh list">${icon.reload(15)}</button>
      <button class="btn btn-text btn-icon ${flt.expanded ? 'is-active' : ''}" data-action="list-toggle-expand" data-mod="pa" title="${flt.expanded ? 'Exit full view' : 'Expand to full view'}">${flt.expanded ? icon.compress(15) : icon.expand(15)}</button>
    `,
  });

  const stickyHtml = renderStickyListControls({
    searchHtml: renderSearchBox({ placeholder: 'Search anything related to PA', value: flt.search, mod: 'pa' }),
    controlsHtml: `
      ${renderAntSelect({
        id: 'pa-filter-company',
        value: flt.company,
        placeholder: 'BU',
        options: [{ value: '', label: 'All BU' }, ...COMPANIES.map((c) => ({ value: c, label: c }))],
        variant: 'outlined',
        onSelectType: 'filter-select',
        payload: { mod: 'pa', key: 'company' },
      })}
      ${renderAntSelect({
        id: 'pa-filter-source',
        value: flt.source,
        placeholder: 'Source',
        options: [{ value: '', label: 'All Sources' }, ...prSources.slice(0, 15).map((s) => ({ value: s, label: s }))],
        variant: 'outlined',
        onSelectType: 'filter-select',
        payload: { mod: 'pa', key: 'source' },
      })}
      <button class="date-range-trigger ${flt.dateFrom || flt.dateTo ? 'is-active' : ''}" data-action="open-date-range" data-mod="pa">
        <span>${flt.dateFrom || flt.dateTo ? `${flt.dateFrom || '...'} → ${flt.dateTo || '...'}` : 'Issued Date Range'}</span>
        <span style="color:var(--color-text-description);display:inline-flex">${icon.calendar(14)}</span>
      </button>
      <button class="btn adv-filter-btn" data-action="open-adv-filter" data-mod="pa">
        ${icon.filterOutlined(14)}
        <span>Advanced Filter</span>
        ${advActive ? `<span class="adv-filter-dot"></span>` : ''}
      </button>`,
    clearHtml:
      flt.search || flt.company || flt.source || flt.dateFrom || flt.dateTo || advActive || colFilterActive
        ? renderResetFiltersBtn('pa')
        : '',
    taskControlsHtml: renderScopeRadioGroup({
      mod: 'pa',
      value: flt.myTask ? 'myTask' : '',
      options: [
        { value: '', label: 'All' },
        { value: 'myTask', label: 'My Task', iconHtml: icon.form(14) },
      ],
    }),
    tableTopBarHtml: renderTableTopBar({
      mod: 'pa',
      totalItems: rows.length,
      flt,
      leftHtml: renderStatusTabs({
        mod: 'pa',
        tabs: ['All', 'Draft', 'Pending', 'In Progress', 'Approved', 'Rejected'],
        activeTab: flt.statusTab,
        counts: { Pending: pendingCount },
      }),
    }),
  });

  const vendorColW = Math.min(
    260,
    Math.max(168, Math.round(Math.max(12, ...pageRows.map((r) => String(r.chosenVendor || '').length)) * 7.8 + 28))
  );

  const tableHtml = renderDataTable({
    mod: 'pa',
    tableClass: 'data-table pa-data-table',
    colgroupHtml: `
      <colgroup>
        <col style="width:152px" />
        <col style="width:${vendorColW}px" />
        <col style="width:115px" />
        <col style="width:82px" />
        <col style="width:120px" />
        <col style="width:118px" />
        <col style="width:150px" />
        <col style="width:62px" />
        <col style="width:295px" />
        <col style="width:116px" />
        <col style="width:96px" />
      </colgroup>`,
    headHtml: `
      <tr>
        <th class="col-frozen-2">${renderSortHeader('pa', 'code', 'PA #')}</th>
        <th>${renderFilterHeader('pa', 'chosenVendor', 'Chosen Vendor')}</th>
        <th>${renderFilterHeader('pa', 'prSource', 'Source', { iconType: 'search' })}</th>
        <th>BU</th>
        <th>${renderSortHeader('pa', 'totalPrice', 'Total Price', { align: 'right' })}</th>
        <th>${renderFilterHeader('pa', 'status', 'Status')}</th>
        <th>${renderFilterHeader('pa', 'createdBy', 'Created By')}</th>
        <th>${renderSortHeader('pa', 'srv', 'Srv')}</th>
        <th>Comment / Justification</th>
        <th>${renderSortHeader('pa', 'createDate', 'Created Date')}</th>
        <th class="col-frozen-right-opt"></th>
      </tr>`,
    bodyHtml:
      pageRows.length === 0
        ? `<tr><td colspan="11" style="padding:0">${renderEmptyState(
            flt.myTask ? 'No Purchase Approval create in your task yet.' : 'No Purchase Approval records match your filter.',
            {
              compact: true,
              actionHtml: flt.myTask
                ? `<button type="button" class="btn" data-action="pa-open-create">${icon.plus(14)}<span>Create New PA</span></button>`
                : '',
            }
          )}</td></tr>`
        : pageRows
            .map((r) => {
              const isSel = activeDrawerId === r.id;
              const isMenuOpen = state.rowMenu?.module === 'pa' && state.rowMenu?.id === r.id;
              return `
                <tr class="${isSel ? 'is-row-selected' : ''}" data-action="table-row-click" data-mod="pa" data-id="${esc(r.id)}">
                  <td class="col-frozen-2">${renderCodeCell('pa', r.id, r.formNo, { allowCopy: r.status !== 'Drafted', unread: hasRecordUnreadUpdate('pa', r) })}</td>
                  <td>${renderVendorCell(r.chosenVendor)}</td>
                  <td data-stop-row="true">${r.prSource && r.prSource !== 'Direct' ? `<span class="source-pr-tag" data-action="quick-view-row" data-mod="pr" data-id="${esc(r.prSource)}">${esc(r.prSource)}</span>` : `<span class="source-pr-tag is-no-pr">No-PR</span>`}</td>
                  <td>${esc(r.company)}</td>
                  <td class="cell-amount">${fmtMoney(r.totalPrice, false)}</td>
                  <td>${renderStatusDot(r.status)}</td>
                  <td>${esc(r.createdBy)}</td>
                  <td class="cell-center">${r.srv ? `<span style="color:var(--color-text);font-weight:700;display:inline-flex;align-items:center;justify-content:center">${icon.check(13)}</span>` : ''}</td>
                  <td class="cell-muted" title="${esc(r.justification)}">${esc(r.justification)}</td>
                  <td class="cell-muted">${esc(r.createDate)}</td>
                  <td class="col-frozen-right-opt" data-stop-row="true">
                    ${renderRowRightActionsCell('pa', r.id, { isMenuOpen })}
                  </td>
                </tr>`;
            })
            .join(''),
  });

  return `
    <div class="screen-content ${flt.expanded ? 'is-expanded' : ''}" id="screen-content-pa">
      ${headerHtml}
      ${stickyHtml}
      ${tableHtml}
    </div>
  `;
}

export const renderPAList = renderPAListPage;
