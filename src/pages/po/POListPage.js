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

export function getFilteredPOs() {
  const flt = state.listFilter.po;
  let rows = [...state.pos];

  if (state.currentUser?.role === 'officer') {
    rows = rows.filter((r) => r.createdBy === state.currentUser.name);
  }
  if (flt.statusTab === 'Draft') rows = rows.filter((r) => r.status === 'Drafted');
  else if (flt.statusTab === 'Pending') rows = rows.filter((r) => r.status === 'Pending');
  else if (flt.statusTab === 'In Progress') rows = rows.filter((r) => r.status === 'In Progress');
  else if (flt.statusTab === 'Approved') rows = rows.filter((r) => r.status === 'Approved');
  else if (flt.statusTab === 'Rejected') rows = rows.filter((r) => r.status === 'Rejected');
  if (flt.myTask) rows = rows.filter((r) => r.createdBy === 'Admin Admin');

  if (flt.search.trim()) {
    const q = flt.search.trim().toLowerCase();
    rows = rows.filter(
      (r) =>
        String(r.code).toLowerCase().includes(q) ||
        String(r.formNo).toLowerCase().includes(q) ||
        String(r.chosenVendor).toLowerCase().includes(q) ||
        String(r.prSource).toLowerCase().includes(q) ||
        String(r.requester).toLowerCase().includes(q) ||
        String(r.createdBy).toLowerCase().includes(q) ||
        String(r.paymentTerm).toLowerCase().includes(q)
    );
  }

  if (flt.company) rows = rows.filter((r) => r.company === flt.company);
  if (flt.createdBy) rows = rows.filter((r) => r.createdBy === flt.createdBy);
  if (flt.dateFrom) rows = rows.filter((r) => r.createdDate >= flt.dateFrom);
  if (flt.dateTo) rows = rows.filter((r) => r.createdDate <= flt.dateTo);

  const adv = flt.adv;
  if (adv.vendor) rows = rows.filter((r) => r.chosenVendor === adv.vendor);
  if (adv.mode) rows = rows.filter((r) => r.mode === adv.mode);
  if (adv.prSource) rows = rows.filter((r) => r.prSource === adv.prSource);
  if (adv.createdBy) rows = rows.filter((r) => r.createdBy === adv.createdBy);
  if (adv.status) rows = rows.filter((r) => r.status === adv.status);
  if (adv.dateFrom) rows = rows.filter((r) => r.createdDate >= adv.dateFrom);
  if (adv.dateTo) rows = rows.filter((r) => r.createdDate <= adv.dateTo);

  for (const [field, val] of Object.entries(flt.colFilters || {})) {
    if (val) rows = rows.filter((r) => String(r[field] || '') === String(val));
  }

  if (flt.sortField && flt.sortDir) {
    const dir = flt.sortDir === 'asc' ? 1 : -1;
    rows.sort((a, b) => {
      const av = a[flt.sortField];
      const bv = b[flt.sortField];
      if (flt.sortField === 'formNo') return compareByCodeSequence(a, b, 'formNo') * dir;
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      if (typeof av === 'boolean' && typeof bv === 'boolean') return (Number(av) - Number(bv)) * dir;
      return String(av || '').localeCompare(String(bv || '')) * dir;
    });
  }

  return rows;
}

export function renderPOListPage() {
  const flt = state.listFilter.po;
  const filtered = getFilteredPOs();
  const total = filtered.length;
  const start = (flt.page - 1) * flt.pageSize;
  const pageRows = filtered.slice(start, start + flt.pageSize);
  const pendingCount = state.pos.filter(
    (r) =>
      r.status === 'Pending' &&
      (state.currentUser?.role !== 'officer' || r.createdBy === state.currentUser.name) &&
      (!flt.myTask || r.createdBy === 'Admin Admin')
  ).length;
  const advCount = Object.values(flt.adv || {}).filter(Boolean).length;
  const activeDrawerId = state.drawer?.kind === 'quickview' && state.drawer.module === 'po' ? state.drawer.id : null;

  const headerHtml = renderPageHeader({
    breadcrumb: [
      { label: 'Procurement', iconHtml: icon.home(14), action: 'go-home' },
      { label: 'Purchase Order', isLast: true },
    ],
    titleHtml: `<h1 class="page-title">Purchase Order</h1>`,
    actionsHtml: `
      <button class="btn btn-primary" data-action="po-open-create">
        ${icon.plusCircle(16)}
        <span>Create New PO</span>
      </button>
      <button class="btn btn-icon btn-text" data-action="list-reload" data-mod="po" title="Reload">
        ${icon.reload(15)}
      </button>
      <button class="btn btn-icon btn-text ${flt.expanded ? 'is-active' : ''}" data-action="list-toggle-expand" data-mod="po" title="${flt.expanded ? 'Exit full view' : 'Expand to full view'}">
        ${flt.expanded ? icon.compress(15) : icon.expand(15)}
      </button>
    `,
  });

  const stickyHtml = renderStickyListControls({
    searchHtml: renderSearchBox({ placeholder: 'Search anything related to PO', value: flt.search, mod: 'po' }),
    controlsHtml: `
      ${renderAntSelect({
        id: 'po-flt-company',
        value: flt.company || '',
        placeholder: 'BU',
        options: [{ value: '', label: 'All BU' }, ...COMPANIES.map((c) => ({ value: c, label: c }))],
        variant: 'outlined',
        onSelectType: 'filter-select',
        payload: { mod: 'po', key: 'company' },
        style: 'min-width:105px',
      })}
      ${renderAntSelect({
        id: 'po-flt-created',
        value: flt.createdBy || '',
        placeholder: 'All Officer',
        options: [{ value: '', label: 'All Officer' }, ...[...new Set(state.pos.map((o) => o.createdBy).filter(Boolean))].sort().map((u) => ({ value: u, label: u }))],
        variant: 'outlined',
        onSelectType: 'filter-select',
        payload: { mod: 'po', key: 'createdBy' },
        style: 'min-width:124px',
      })}
      <button class="date-range-trigger ${flt.dateFrom || flt.dateTo ? 'is-active' : ''}" data-action="open-date-range" data-mod="po" title="PO Created Date Range">
        <span>${flt.dateFrom || flt.dateTo ? `${esc(flt.dateFrom || '...')} → ${esc(flt.dateTo || '...')}` : 'PO Created Date Range'}</span>
        <span style="color:var(--color-text-description);display:inline-flex">${icon.calendar(14)}</span>
      </button>
      <button class="btn adv-filter-btn" data-action="open-adv-filter" data-mod="po">
        ${icon.filterOutlined(14)}
        <span>Advanced Filter</span>
        ${advCount > 0 ? `<span class="adv-filter-dot"></span>` : ''}
      </button>`,
    clearHtml:
      flt.search || flt.company || flt.createdBy || flt.dateFrom || flt.dateTo || advCount > 0 || Object.keys(flt.colFilters || {}).length > 0
        ? renderResetFiltersBtn('po')
        : '',
    taskControlsHtml: renderScopeRadioGroup({
      mod: 'po',
      value: flt.myTask ? 'myTask' : '',
      options: [
        { value: '', label: 'All' },
        { value: 'myTask', label: 'My Task', iconHtml: icon.form(14) },
      ],
    }),
    tableTopBarHtml: renderTableTopBar({
      mod: 'po',
      totalItems: total,
      flt,
      leftHtml: renderStatusTabs({
        mod: 'po',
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
    mod: 'po',
    tableClass: 'data-table po-data-table',
    colgroupHtml: `
      <colgroup>
        <col style="width:152px" />
        <col style="width:${vendorColW}px" />
        <col style="width:116px" />
        <col style="width:82px" />
        <col style="width:132px" />
        <col style="width:118px" />
        <col style="width:142px" />
        <col style="width:118px" />
        <col style="width:62px" />
        <col style="width:136px" />
        <col style="width:126px" />
        <col style="width:96px" />
      </colgroup>`,
    headHtml: `
      <tr>
        <th class="col-frozen-2">${renderSortHeader('po', 'formNo', 'PO #')}</th>
        <th>${renderSortHeader('po', 'chosenVendor', 'Vendor')}</th>
        <th>${renderFilterHeader('po', 'prSource', 'Source', { iconType: 'search' })}</th>
        <th>BU</th>
        <th>${renderSortHeader('po', 'paymentDue', 'Payment Due', { align: 'right' })}</th>
        <th>${renderFilterHeader('po', 'status', 'PO Status')}</th>
        <th>${renderFilterHeader('po', 'createdBy', 'Created By')}</th>
        <th>Payment Term</th>
        <th>${renderSortHeader('po', 'srv', 'Srv')}</th>
        <th>${renderSortHeader('po', 'createdDate', 'Created Date')}</th>
        <th>${renderSortHeader('po', 'sapStatus', 'SAP Status')}</th>
        <th class="col-frozen-right-opt"></th>
      </tr>`,
    bodyHtml:
      pageRows.length === 0
        ? `<tr><td colspan="12" style="padding:0">${renderEmptyState(
            flt.myTask ? 'No Purchase Order create in your task yet.' : 'No Purchase Order records match the current filters.',
            {
              compact: true,
              actionHtml: flt.myTask
                ? `<button type="button" class="btn" data-action="po-open-create">${icon.plus(14)}<span>Create New PO</span></button>`
                : '',
            }
          )}</td></tr>`
        : pageRows
            .map((r) => {
              const isSel = activeDrawerId === r.id;
              const isMenuOpen = state.rowMenu?.module === 'po' && state.rowMenu?.id === r.id;

              return `
          <tr class="${isSel ? 'is-row-selected' : ''}" data-action="table-row-click" data-mod="po" data-id="${esc(r.id)}">
            <td class="col-frozen-2">
              ${renderCodeCell('po', r.id, r.formNo, { allowCopy: r.status !== 'Drafted', unread: hasRecordUnreadUpdate('po', r) })}
            </td>
            <td>${renderVendorCell(r.chosenVendor)}</td>
            <td data-stop-row="true">
              ${
                r.prSource && r.prSource !== 'Direct'
                  ? `<span class="source-pr-tag" data-action="quick-view-row" data-mod="pr" data-id="${esc(r.prSource)}">${esc(r.prSource)}</span>`
                  : `<span class="source-pr-tag is-no-pr">No-PR</span>`
              }
            </td>
            <td>${esc(r.company || '-')}</td>
            <td class="cell-amount">${r.status === 'Drafted' ? '$ -' : fmtMoney(r.paymentDue, false)}</td>
            <td>${renderStatusDot(r.status)}</td>
            <td>${esc(r.createdBy)}</td>
            <td class="cell-muted">${esc(r.paymentTerm || 'COD')}</td>
            <td class="cell-center">
              ${r.srv ? `<span style="color:var(--color-text);font-weight:700;display:inline-flex;align-items:center;justify-content:center">${icon.check(13)}</span>` : ''}
            </td>
            <td class="cell-muted">${esc(r.createdDate)}</td>
            <td data-stop-row="true">
              <div class="sap-cell">
                ${
                  r.sapStatus === 'Posted'
                    ? renderStatusDot('Posted', null, { blackText: true })
                    : r.sapStatus === 'Failed'
                    ? renderStatusDot('Failed', null, { blackText: true })
                    : `<span></span><button class="sap-upload-btn" data-action="po-post-sap" data-id="${esc(r.id)}" title="Post to SAP">${icon.upload(16)}</button>`
                }
              </div>
            </td>
            <td class="col-frozen-right-opt" data-stop-row="true">
              ${renderRowRightActionsCell('po', r.id, { isMenuOpen })}
            </td>
          </tr>`;
            })
            .join(''),
  });

  return `
    <div class="screen-content ${flt.expanded ? 'is-expanded' : ''}" id="screen-content-po">
      ${headerHtml}
      ${stickyHtml}
      ${tableHtml}
    </div>
  `;
}

export const renderPOList = renderPOListPage;
