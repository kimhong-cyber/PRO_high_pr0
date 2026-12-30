import { esc, icon, fmtMoney } from '../../icons.js';
import { COMPANIES, PROCUREMENT_CATEGORIES } from '../../data/seed.js';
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
import { renderStickyListControls, renderStatusTabs, renderTableTopBar, renderDataTable, renderSearchBox, compareByCodeSequence, renderScopeRadioGroup, renderResetFiltersBtn } from '../../components/ui/DataTable.js';

function getPQGroupKey(r) {
  if (r.source && r.source !== 'Direct') return r.source;
  return r.quoteGroupId || r.id;
}

function getQuoteOrderRank(order) {
  const m = String(order || '').match(/(\d+)/);
  return m ? Number(m[1]) : 99;
}

export function getFilteredPQs() {
  const flt = state.listFilter.pq;
  let rows = [...state.pqs];

  if (flt.statusTab !== 'All') {
    rows = rows.filter((r) => r.status === flt.statusTab);
  }
  if (flt.myTask) {
    rows = rows.filter((r) => r.createdBy === 'Admin Admin');
  }

  const q = (flt.search || '').trim().toLowerCase();
  if (q) {
    rows = rows.filter((r) =>
      [r.quoteNo, r.quoteOrder, r.vendorName, r.vendorRef, r.createdBy, r.source, r.company, r.status]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }
  if (flt.company) rows = rows.filter((r) => r.company === flt.company);
  if (flt.createdBy) rows = rows.filter((r) => r.createdBy === flt.createdBy);
  const pqCatList = Array.isArray(flt.category) ? flt.category : flt.category ? [flt.category] : [];
  if (pqCatList.length > 0) rows = rows.filter((r) => pqCatList.includes(r.category));
  if (flt.source) {
    rows = rows.filter((r) => (flt.source === 'Direct' ? r.source === 'Direct' : r.source !== 'Direct'));
    if (flt.source === 'PR' && (flt.sourcePrSearch || '').trim()) {
      const prQ = flt.sourcePrSearch.trim().toLowerCase();
      rows = rows.filter((r) => String(r.source || '').toLowerCase().includes(prQ));
    }
  }
  if (flt.dateFrom) rows = rows.filter((r) => r.issuedDate >= flt.dateFrom);
  if (flt.dateTo) rows = rows.filter((r) => r.issuedDate <= flt.dateTo);

  const a = flt.adv || {};
  if (a.vendor) rows = rows.filter((r) => r.vendorName === a.vendor);
  if (a.vendorType) rows = rows.filter((r) => r.vendorType === a.vendorType);
  if (a.source) rows = rows.filter((r) => r.source === a.source);
  if (a.company) rows = rows.filter((r) => r.company === a.company);
  if (a.createdBy) rows = rows.filter((r) => r.createdBy === a.createdBy);
  if (a.status) rows = rows.filter((r) => r.status === a.status);
  if (a.dateFrom) rows = rows.filter((r) => r.issuedDate >= a.dateFrom);
  if (a.dateTo) rows = rows.filter((r) => r.issuedDate <= a.dateTo);

  const cf = flt.colFilters || {};
  for (const [k, v] of Object.entries(cf)) {
    if (v) rows = rows.filter((r) => String(r[k] || '') === v);
  }

  if (flt.sortField && flt.sortDir) {
    const dir = flt.sortDir === 'asc' ? 1 : -1;
    rows.sort((x, y) => {
      const vx = x[flt.sortField];
      const vy = y[flt.sortField];
      if (flt.sortField === 'quoteNo') return compareByCodeSequence(x, y, 'quoteNo') * dir;
      if (flt.sortField === 'amountDue') return (Number(vx || 0) - Number(vy || 0)) * dir;
      if (flt.sortField === 'preVendor' || flt.sortField === 'srv') return ((vx ? 1 : 0) - (vy ? 1 : 0)) * dir;
      return String(vx ?? '').localeCompare(String(vy ?? '')) * dir;
    });
  } else {
    const indexMap = new Map(rows.map((r, i) => [r.id, i]));
    const grouped = new Map();
    for (const r of rows) {
      const key = getPQGroupKey(r);
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(r);
    }
    rows = [];
    for (const groupRows of grouped.values()) {
      const vendorSub = new Map();
      for (const r of groupRows) {
        const vKey = r.vendorId || r.vendorName || '';
        if (!vendorSub.has(vKey)) vendorSub.set(vKey, []);
        vendorSub.get(vKey).push(r);
      }
      const subGroups = [...vendorSub.values()];
      subGroups.sort((a, b) => (indexMap.get(a[0].id) ?? 0) - (indexMap.get(b[0].id) ?? 0));
      for (const sub of subGroups) {
        sub.sort((a, b) => {
          const diff = getQuoteOrderRank(a.quoteOrder) - getQuoteOrderRank(b.quoteOrder);
          if (diff !== 0) return diff;
          return String(a.quoteNo || '').localeCompare(String(b.quoteNo || ''));
        });
        rows.push(...sub);
      }
    }
  }

  return rows;
}

export function renderPQListPage() {
  const flt = state.listFilter.pq;
  const rows = getFilteredPQs();
  const pageSize = flt.pageSize || 20;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const curPage = Math.min(Math.max(1, flt.page), totalPages);
  const pageRows = rows.slice((curPage - 1) * pageSize, curPage * pageSize);
  const advActive = Object.values(flt.adv || {}).some(Boolean);
  const colFilterActive = Object.values(flt.colFilters || {}).some(Boolean);
  const activeDrawerId = state.drawer?.kind === 'quickview' && state.drawer.module === 'pq' ? state.drawer.id : null;
  const cmp = state.pqCompareMode?.active ? state.pqCompareMode : null;
  const cmpVendors = cmp?.vendors || [];
  const selectedPqIds = new Set();
  cmpVendors.forEach((v) => {
    if (v.firstPqId) selectedPqIds.add(v.firstPqId);
    if (v.lastPqId) selectedPqIds.add(v.lastPqId);
  });
  const canCreatePA = cmpVendors.length >= 2 && cmpVendors.length <= 3 && cmpVendors.every((v) => Boolean(v.firstPqId && v.lastPqId));
  const pendingCount = state.pqs.filter((r) => r.status === 'Pending' && (!flt.myTask || r.createdBy === 'Admin Admin')).length;

  const headerHtml = renderPageHeader({
    breadcrumb: [
      { label: 'Procurement', iconHtml: icon.home(14), action: 'go-home' },
      { label: 'Quotation', isLast: true },
    ],
    titleHtml: `<h1 class="page-title">Quotation</h1>`,
    actionsHtml: `
      ${
        !cmp
          ? `<button class="btn btn-primary" data-action="pq-open-create">
              ${icon.plusCircle(16)}
              <span>Create New Quotation</span>
            </button>`
          : `<button type="button" class="btn" data-action="pq-compare-cancel">Cancel</button>
             <button type="button" class="btn btn-primary" ${!canCreatePA ? 'disabled' : ''} data-action="pq-compare-create-pa">
               ${icon.plusCircle(16)}
               <span>Create New PA${selectedPqIds.size > 0 ? ` (${selectedPqIds.size})` : ''}</span>
             </button>`
      }
      <button class="btn btn-text btn-icon" data-action="list-reload" data-mod="pq" title="Refresh list">${icon.reload(15)}</button>
      <button class="btn btn-text btn-icon ${flt.expanded ? 'is-active' : ''}" data-action="list-toggle-expand" data-mod="pq" title="${flt.expanded ? 'Exit full view' : 'Expand to full view'}">${flt.expanded ? icon.compress(15) : icon.expand(15)}</button>
    `,
  });

  const stickyControlsHtml = renderStickyListControls({
    searchHtml: renderSearchBox({ placeholder: 'Search anything related to quotation', value: flt.search, mod: 'pq' }),
    controlsHtml: `
      ${renderAntSelect({
        id: 'pq-flt-company',
        value: flt.company,
        placeholder: 'BU',
        options: [{ value: '', label: 'All BU' }, ...COMPANIES.map((c) => ({ value: c, label: c }))],
        variant: 'outlined',
        onSelectType: 'filter-select',
        payload: { mod: 'pq', key: 'company' },
        style: 'min-width:105px',
      })}
      ${renderAntSelect({
        id: 'pq-flt-created',
        value: flt.createdBy || '',
        placeholder: 'All Officer',
        options: [{ value: '', label: 'All Officer' }, ...[...new Set(state.pqs.map((q) => q.createdBy).filter(Boolean))].sort().map((u) => ({ value: u, label: u }))],
        variant: 'outlined',
        onSelectType: 'filter-select',
        payload: { mod: 'pq', key: 'createdBy' },
        style: 'min-width:124px',
      })}
      ${renderAntSelect({
        id: 'pq-flt-category',
        value: flt.category || [],
        placeholder: 'All Categories',
        options: [{ value: '', label: 'All Categories' }, ...PROCUREMENT_CATEGORIES.map((c) => ({ value: c.id, label: c.label }))],
        variant: 'outlined',
        multiple: true,
        onSelectType: 'filter-select',
        payload: { mod: 'pq', key: 'category' },
        style: 'min-width:145px',
      })}
      <button class="date-range-trigger ${flt.dateFrom || flt.dateTo ? 'is-active' : ''}" data-action="open-date-range" data-mod="pq">
        <span>${flt.dateFrom || flt.dateTo ? `${flt.dateFrom || '...'} → ${flt.dateTo || '...'}` : 'Issued Date Range'}</span>
        <span style="color:var(--color-text-description);display:inline-flex">${icon.calendar(14)}</span>
      </button>
      <button class="btn adv-filter-btn" data-action="open-adv-filter" data-mod="pq">
        ${icon.filterOutlined(14)}
        <span>Advanced Filter</span>
        ${advActive ? `<span class="adv-filter-dot"></span>` : ''}
      </button>`,
    clearHtml:
      flt.search || flt.company || flt.createdBy || (Array.isArray(flt.category) ? flt.category.length > 0 : flt.category) || flt.dateFrom || flt.dateTo || advActive || colFilterActive
        ? renderResetFiltersBtn('pq')
        : '',
    taskControlsHtml: renderScopeRadioGroup({
      mod: 'pq',
      value: flt.myTask ? 'myTask' : '',
      options: [
        { value: '', label: 'All' },
        { value: 'myTask', label: 'My Task', iconHtml: icon.form(14) },
      ],
    }),
    tableTopBarHtml: renderTableTopBar({
      mod: 'pq',
      totalItems: rows.length,
      flt,
      leftHtml: renderStatusTabs({
        mod: 'pq',
        tabs: ['All', 'Pending', 'In Progress', 'Selected', 'Rejected', 'Voided'],
        activeTab: flt.statusTab,
        counts: { Pending: pendingCount },
      }),
    }),
  });

  const colgroupHtml = `
    <colgroup>
      <col style="width:108px" />
      <col style="width:152px" />
      <col style="width:110px" />
      <col style="width:${Math.min(260, Math.max(168, Math.round(Math.max(12, ...pageRows.map((r) => String(r.vendorName || '').length)) * 7.8 + 28)))}px" />
      <col style="width:120px" />
      <col style="width:118px" />
      <col style="width:145px" />
      <col style="width:84px" />
      <col style="width:${Math.min(245, Math.max(105, Math.round(Math.max(8, ...pageRows.map((r) => String(r.category || '-').length)) * 7.8 + 34)))}px" />
      <col style="width:140px" />
      <col style="width:60px" />
      <col style="width:112px" />
      <col style="width:96px" />
    </colgroup>`;

  const headHtml = `
    <tr>
      <th class="pq-col-source">${renderFilterHeader('pq', 'source', 'Source', { iconType: 'search' })}</th>
      <th class="col-frozen-2">${renderSortHeader('pq', 'quoteNo', 'Quote #')}</th>
      <th>${renderSortHeader('pq', 'quoteOrder', 'Quote Offer')}</th>
      <th>${renderSortHeader('pq', 'vendorName', 'Vendor')}</th>
      <th>${renderSortHeader('pq', 'amountDue', 'Amount Due', { align: 'right' })}</th>
      <th>${renderFilterHeader('pq', 'status', 'Status')}</th>
      <th>${renderFilterHeader('pq', 'createdBy', 'Created By')}</th>
      <th>BU</th>
      <th>${renderFilterHeader('pq', 'category', 'Category')}</th>
      <th>Vendor Ref</th>
      <th>${renderSortHeader('pq', 'srv', 'Srv')}</th>
      <th>${renderSortHeader('pq', 'issuedDate', 'Issued Date')}</th>
      <th class="col-frozen-right-opt"></th>
    </tr>`;

  const bodyHtml =
    pageRows.length === 0
      ? `<tr><td colspan="13" style="padding:0">${renderEmptyState(
          flt.myTask ? 'No Quotation create in your task yet.' : 'No Quotation records match your filter.',
          {
            compact: true,
            actionHtml: flt.myTask
              ? `<button type="button" class="btn" data-action="pq-open-create">${icon.plus(14)}<span>Create New Quotation</span></button>`
              : '',
          }
        )}</td></tr>`
      : pageRows
          .map((r, idx) => {
            const isChecked = cmp ? selectedPqIds.has(r.id) : false;
            const isSel = cmp ? isChecked : activeDrawerId === r.id;
            const isPending = r.status === 'Pending';
            const isMenuOpen = state.rowMenu?.module === 'pq' && state.rowMenu?.id === r.id;
            const orderColor = r.quoteOrder === '1st Offer' ? 'blue' : 'pink';
            const shortOrder = (r.quoteOrder || '').replace(/\s*Offer$/i, '');
            const isGrouped = !(flt.sortField && flt.sortDir);
            const isGroupEnd = isGrouped && idx < pageRows.length - 1 && getPQGroupKey(r) !== getPQGroupKey(pageRows[idx + 1]);
            const showSourceTag = !isGrouped || idx === 0 || getPQGroupKey(r) !== getPQGroupKey(pageRows[idx - 1]);
            return `
              <tr class="${isSel ? 'is-row-selected' : ''} ${isGroupEnd ? 'is-pq-group-end' : ''}" data-action="table-row-click" data-mod="pq" data-id="${esc(r.id)}">
                <td class="pq-col-source" data-stop-row="true">
                  ${
                    !showSourceTag
                      ? ''
                      : r.source && r.source !== 'Direct'
                      ? `<span class="source-pr-tag" data-action="quick-view-row" data-mod="pr" data-id="${esc(r.source)}">${esc(r.source)}</span>`
                      : `<span class="source-pr-tag is-no-pr">No-PR</span>`
                  }
                </td>
                <td class="col-frozen-2">${renderCodeCell('pq', r.id, r.quoteNo, { allowCopy: r.status !== 'Drafted', unread: hasRecordUnreadUpdate('pq', r) })}</td>
                <td>${renderStatusDot(shortOrder, orderColor, { blackText: true })}</td>
                <td>${renderVendorCell(r.vendorName)}</td>
                <td class="cell-amount">${fmtMoney(r.amountDue, false)}</td>
                <td>${renderStatusDot(r.status)}</td>
                <td>${esc(r.createdBy)}</td>
                <td>${esc(r.company)}</td>
                <td title="${esc(r.category || '-')}"><strong style="font-weight:600">${esc(r.category || '-')}</strong></td>
                <td class="cell-muted">${esc(r.vendorRef)}</td>
                <td class="cell-center">${r.srv ? `<span style="color:var(--color-text);font-weight:700;display:inline-flex;align-items:center;justify-content:center">${icon.check(13)}</span>` : ''}</td>
                <td class="cell-muted">${esc(r.issuedDate)}</td>
                <td class="col-frozen-right-opt" data-stop-row="true">
                  ${renderRowRightActionsCell('pq', r.id, {
                    isMenuOpen,
                    compareCheckboxHtml: cmp
                      ? `<input type="checkbox" ${isChecked ? 'checked' : ''} ${!isPending ? 'disabled' : ''} data-action="pq-compare-toggle-row" data-id="${esc(r.id)}" title="${isPending ? 'Select for Quote Compare' : 'Only Pending quotations can be selected'}" style="cursor:${isPending ? 'pointer' : 'not-allowed'}" />`
                      : '',
                  })}
                </td>
              </tr>`;
          })
          .join('');

  return `
    <div class="screen-content ${flt.expanded ? 'is-expanded' : ''}" id="screen-content-pq">
      ${headerHtml}
      ${stickyControlsHtml}
      ${renderDataTable({
        mod: 'pq',
        tableClass: `data-table pq-data-table ${!(flt.sortField && flt.sortDir) ? 'is-grouped' : ''}`,
        colgroupHtml,
        headHtml,
        bodyHtml,
      })}
    </div>
  `;
}

export const renderPQList = renderPQListPage;
