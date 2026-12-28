import {
  ASSETS,
  esc,
  icon,
  fmtMoney,
  todayDate,
  format12hTime,
} from '../icons.js';
import {
  COMPANIES,
  VENDORS,
  CATALOG_ITEMS,
  ITEM_CATEGORIES,
  PROCUREMENT_CATEGORIES,
} from '../data/seed.js';
import { state, getRecord } from '../store.js';
import { renderCodeCell, renderCodeActionsCell, renderRowRightActionsCell, renderVendorCell, renderStatusDot, renderActivityTimeline, renderSortHeader, renderFilterHeader, renderPagination, renderAntSelect, renderAdvDateRangeTrigger, renderEmptyState, renderDetailSummaryFooter, renderItemFlowToggle, renderItemDocumentFlowRow } from '../components/shell.js';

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
      if (flt.sortField === 'amountDue') return (Number(vx || 0) - Number(vy || 0)) * dir;
      if (flt.sortField === 'preVendor' || flt.sortField === 'srv') {
        return ((vx ? 1 : 0) - (vy ? 1 : 0)) * dir;
      }
      return String(vx ?? '').localeCompare(String(vy ?? '')) * dir;
    });
  } else {
    // Group rows by source (PR code) or quoteGroupId (Direct: never grouped by vendor unless explicitly duplicated).
    // Preserve state.pqs order so newly created quotes (unshifted to index 0) bring their group to the top
    // and appear at the top of their group, while sub-grouping PR quotes by vendor.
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

export function renderPQList() {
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
  const canCreatePA =
    cmpVendors.length >= 2 &&
    cmpVendors.length <= 3 &&
    cmpVendors.every((v) => Boolean(v.firstPqId && v.lastPqId));

  return `
    <div class="screen-content ${flt.expanded ? 'is-expanded' : ''}" id="screen-content-pq">
      <div class="page-header">
        <div>
          <div class="breadcrumb">
            <span class="breadcrumb-item" data-action="go-home">${icon.home(14)} Procurement</span>
            <span>/</span>
            <span class="breadcrumb-item is-last">Quotation</span>
          </div>
          <h1 class="page-title">Quotation</h1>
        </div>
        <div class="page-actions">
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
        </div>
      </div>

      <div class="list-sticky-controls" id="sticky-controls">
        <div class="filter-toolbar">
          <div class="search-box">
            <input type="text" placeholder="Search anything related to quotation" value="${esc(flt.search)}" data-action="filter-search" data-mod="pq" />
            <span style="color:var(--color-text-description);display:inline-flex">${icon.search(15)}</span>
          </div>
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
          </button>
          ${
            flt.search || flt.company || flt.createdBy || (Array.isArray(flt.category) ? flt.category.length > 0 : flt.category) || flt.dateFrom || flt.dateTo || advActive || colFilterActive
              ? `<button class="btn btn-text" style="color:var(--color-primary)" data-action="clear-filters" data-mod="pq">Clear filters</button>`
              : ''
          }
        </div>

        <div class="status-tabs">
          ${(() => {
            const pendingCount = state.pqs.filter((r) => r.status === 'Pending').length;
            return ['All', 'Pending', 'In Progress', 'Selected', 'Rejected', 'Voided']
              .map(
                (tab) => `
            <button class="status-tab ${flt.statusTab === tab ? 'is-active' : ''}" data-action="status-tab" data-mod="pq" data-tab="${tab}">
              <span>${tab}</span>
              ${tab === 'Pending' && pendingCount > 0 ? `<span class="tab-badge">${pendingCount}</span>` : ''}
            </button>`
              )
              .join('');
          })()}
        </div>

        <div class="table-top-bar">
          <button class="btn adv-filter-btn my-task-btn ${flt.myTask ? 'is-active' : ''}" data-action="toggle-my-task" data-mod="pq">
            ${icon.form(14)}
            <span>My Task</span>
          </button>
          ${renderPagination('pq', rows.length, flt)}
        </div>
      </div>

      <div class="table-outer">
        <div class="table-scroll" id="table-scroll-pq">
          <table class="data-table pq-data-table ${!(flt.sortField && flt.sortDir) ? 'is-grouped' : ''}">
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
            </colgroup>
            <thead>
              <tr>
                <th class="pq-col-source">${renderFilterHeader('pq', 'source', 'Source', { iconType: 'search' })}</th>
                <th class="col-frozen-2">Quote #</th>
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
              </tr>
            </thead>
            <tbody>
              ${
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
                        const isGroupEnd =
                          isGrouped &&
                          idx < pageRows.length - 1 &&
                          getPQGroupKey(r) !== getPQGroupKey(pageRows[idx + 1]);
                        const showSourceTag =
                          !isGrouped || idx === 0 || getPQGroupKey(r) !== getPQGroupKey(pageRows[idx - 1]);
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
                            <td class="col-frozen-2">${renderCodeCell('pq', r.id, r.quoteNo, { allowCopy: r.status !== 'Drafted' })}</td>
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
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

/* ==================== PQ CREATE / EDIT FORM ==================== */
export function ensurePQFormState(tabId, initialData = null) {
  if (!state.forms[tabId]) {
    state.forms[tabId] = initialData
      ? JSON.parse(JSON.stringify(initialData))
      : {
          vendorType: 'SAP Vendor',
          vendorId: '',
          vendorName: '',
          contactPerson: '',
          phone1: '',
          phone2: '',
          email: '',
          hasVat: 'No',
          address: '',
          issuedDate: '',
          requiredDate: '',
          validUntil: '',
          vendorRef: '',
          paymentTerms: '',
          tradeTerms: '',
          warranty: '',
          leadTime: '',
          specifications: '',
          quoteRemark: '',
          discountPct: '',
          discountAmt: '',
          discountMode: 'pct',
          vatPct: '',
          items: [],
          attachments: [],
          editId: null,
        };
  }
  return state.forms[tabId];
}

export function renderPQCreate(tab) {
  const form = ensurePQFormState(tab.id, tab.initialForm || null);
  const isEdit = Boolean(form.editId);
  const vendorPool = VENDORS.filter((v) => v.type === form.vendorType);

  const subTotal = (form.items || []).reduce((s, it) => s + Number(it.qty || 0) * Number(it.unitPrice || 0), 0);
  const discAmt =
    form.discountMode === 'amount'
      ? Number(form.discountAmt || 0)
      : Number(((subTotal * Number(form.discountPct || 0)) / 100).toFixed(2));
  const vatAmt = Number((((subTotal - discAmt) * Number(form.vatPct || 0)) / 100).toFixed(2));
  const totalDue = Math.max(0, subTotal - discAmt + vatAmt);
  const hasDiscPct = form.discountPct !== '' && form.discountPct !== null && form.discountPct !== undefined;
  const hasDiscAmt = form.discountAmt !== '' && form.discountAmt !== null && form.discountAmt !== undefined;
  const displayDiscPct =
    form.discountMode === 'amount'
      ? (hasDiscAmt ? (subTotal > 0 ? String(Number(((discAmt / subTotal) * 100).toFixed(2))) : '0') : '')
      : form.discountPct;
  const displayDiscAmt =
    form.discountMode === 'pct'
      ? (hasDiscPct ? String(discAmt) : '')
      : form.discountAmt;
  const hasVatPct = form.vatPct !== '' && form.vatPct !== null && form.vatPct !== undefined;
  const displayVatAmt = hasVatPct
    ? `$ ${vatAmt.toLocaleString('en-US', { minimumFractionDigits: vatAmt % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`
    : '';

  const hasAny = Boolean(form.vendorName || form.vendorRef || form.items.length);
  const canSave = Boolean(
    form.vendorName && form.contactPerson && form.phone1 && form.issuedDate && form.requiredDate && form.validUntil && form.vendorRef && form.items.length > 0
  );

  return `
    <div class="screen-content">
      <div class="page-header create-sticky-header" id="create-sticky-header" style="margin-bottom:16px">
        <div>
          <div class="breadcrumb">
            <span class="breadcrumb-item" data-action="go-home">${icon.home(14)} Procurement</span>
            <span>/</span>
            <span class="breadcrumb-item" data-action="switch-tab" data-mod="pq" data-tab-id="pq-list">Quotation</span>
            <span>/</span>
            <span class="breadcrumb-item is-last">${isEdit ? `Edit ${esc(form.editId)}` : 'Create New Quotation'}</span>
          </div>
          <h1 class="page-title">${isEdit ? `Edit ${esc(form.editId)}` : 'Create New Quotation'}</h1>
        </div>
        <div class="page-actions">
          <span class="create-sticky-meta">${form.items.length} item${form.items.length === 1 ? '' : 's'} · ${fmtMoney(totalDue)}</span>
          <button class="btn btn-text-primary" data-action="pq-cancel-form" data-tab-id="${esc(tab.id)}">Cancel</button>
          <button class="btn btn-text" ${!hasAny ? 'disabled' : ''} data-action="pq-reset-form" data-tab-id="${esc(tab.id)}">${icon.reload(13)} Reset</button>
          <button class="btn btn-primary" ${!canSave ? 'disabled' : ''} data-action="pq-submit-form" data-tab-id="${esc(tab.id)}">
            ${icon.check(13)} Save
          </button>
        </div>
      </div>

      <div class="detail-top-grid" style="align-items:stretch">
        <div class="info-card" style="display:flex;flex-direction:column">
          <div style="font-weight:700;font-size:15px;margin-bottom:14px">Vendor Information</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div class="form-field">
              <label class="form-label"><span class="req">*</span> Vendor Type</label>
              <div class="segmented" style="width:100%">
                <button type="button" class="segmented-btn ${form.vendorType === 'SAP Vendor' ? 'is-active' : ''}" style="flex:1;justify-content:center" data-action="pq-set-vendor-type" data-tab-id="${esc(tab.id)}" data-type="SAP Vendor">SAP Vendor</button>
                <button type="button" class="segmented-btn ${form.vendorType === 'Pre Vendor' ? 'is-active' : ''}" style="flex:1;justify-content:center" data-action="pq-set-vendor-type" data-tab-id="${esc(tab.id)}" data-type="Pre Vendor">Pre Vendor</button>
              </div>
            </div>
            ${
              form.vendorType === 'Pre Vendor'
                ? `<div class="form-field">
                    <label class="form-label"><span class="req">*</span> Supplier Name</label>
                    <input class="input" placeholder="Enter supplier name" value="${esc(form.vendorName)}" data-action="pq-form-field" data-tab-id="${esc(tab.id)}" data-field="vendorName" />
                  </div>`
                : `<div class="form-field">
                    <label class="form-label"><span class="req">*</span> Vendor</label>
                    ${renderAntSelect({
                      id: `pq-vendor-${tab.id}`,
                      value: form.vendorId || '',
                      placeholder: 'Choose Vendor',
                      mutedPlaceholder: true,
                      options: [{ value: '', label: 'Choose Vendor' }, ...vendorPool.map((v) => ({ value: v.id, label: v.name }))],
                      variant: 'outlined',
                      onSelectType: 'pq-pick-vendor',
                      payload: { tabId: tab.id },
                      style: 'width:100%',
                    })}
                  </div>`
            }
          </div>

          <div class="form-field">
            <label class="form-label"><span class="req">*</span> Contact Person Name</label>
            <input class="input" placeholder="Select or enter contact person" value="${esc(form.contactPerson)}" data-action="pq-form-field" data-tab-id="${esc(tab.id)}" data-field="contactPerson" />
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div class="form-field">
              <label class="form-label"><span class="req">*</span> Phone Number 1</label>
              <input class="input" placeholder="Enter vendor primary phone number" value="${esc(form.phone1)}" data-action="pq-form-field" data-tab-id="${esc(tab.id)}" data-field="phone1" />
            </div>
            <div class="form-field">
              <label class="form-label">Phone Number 2 <span class="opt">(optional)</span></label>
              <input class="input" placeholder="Enter vendor secondary phone number" value="${esc(form.phone2)}" data-action="pq-form-field" data-tab-id="${esc(tab.id)}" data-field="phone2" />
            </div>
          </div>

          <div class="form-field">
            <label class="form-label">Email <span class="opt">(optional)</span></label>
            <input class="input" placeholder="Enter vendor's email" value="${esc(form.email)}" data-action="pq-form-field" data-tab-id="${esc(tab.id)}" data-field="email" />
          </div>

          ${
            form.vendorType === 'Pre Vendor'
              ? `<div class="form-field">
                  <label class="form-label">VAT</label>
                  <div style="display:flex;align-items:center;gap:24px;height:32px">
                    <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-size:14px">
                      <input type="radio" name="pq-vat-${esc(tab.id)}" value="Yes" ${form.hasVat === 'Yes' ? 'checked' : ''} data-action="pq-set-vat-radio" data-tab-id="${esc(tab.id)}" />
                      <span>Yes</span>
                    </label>
                    <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-size:14px">
                      <input type="radio" name="pq-vat-${esc(tab.id)}" value="No" ${form.hasVat !== 'Yes' ? 'checked' : ''} data-action="pq-set-vat-radio" data-tab-id="${esc(tab.id)}" />
                      <span>No</span>
                    </label>
                  </div>
                </div>`
              : ''
          }

          <div class="form-field" style="margin-bottom:0;flex:1;display:flex;flex-direction:column">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
              <label class="form-label" style="margin-bottom:0">Address <span class="opt">(optional)</span></label>
              ${
                form.vendorType === 'Pre Vendor'
                  ? `<button type="button" class="btn btn-text" style="height:20px;padding:0 4px;font-size:12px;color:var(--color-primary)" data-action="pq-open-add-address" data-mod="pq" data-tab-id="${esc(tab.id)}">+ Add address</button>`
                  : ''
              }
            </div>
            <textarea class="textarea" style="min-height:74px;flex:1" placeholder="Enter vendor's address. Ex : Sangkat Depo I, Khan Toul Kok, Phnom Penh, Cambodia" data-action="pq-form-field" data-tab-id="${esc(tab.id)}" data-field="address">${esc(form.address)}</textarea>
          </div>
        </div>

        <div class="info-card" style="display:flex;flex-direction:column">
          <div style="font-weight:700;font-size:15px;margin-bottom:14px">Quotation Detail</div>
          <div class="form-field">
            <label class="form-label"><span class="req">*</span> Vendor Ref. No</label>
            <input class="input" placeholder="Enter vendor quotation reference" value="${esc(form.vendorRef)}" data-action="pq-form-field" data-tab-id="${esc(tab.id)}" data-field="vendorRef" />
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px">
            ${[
              { key: 'issuedDate', label: 'Issued Date' },
              { key: 'requiredDate', label: 'Required Date' },
              { key: 'validUntil', label: 'Valid Until' },
            ]
              .map(
                (f) => `
              <div class="form-field">
                <label class="form-label"><span class="req">*</span> ${f.label}</label>
                <button type="button"
                  class="date-range-trigger is-outlined"
                  style="width:100%;height:32px;justify-content:space-between;background:#ffffff;border-color:var(--color-border);color:${form[f.key] ? 'var(--color-text)' : 'var(--color-text-placeholder)'}"
                  data-action="open-form-date-picker"
                  data-mod="pq"
                  data-tab-id="${esc(tab.id)}"
                  data-field="${f.key}">
                  <span>${form[f.key] ? esc(form[f.key]) : 'Select date'}</span>
                  <span style="color:var(--color-text-description);display:inline-flex">${icon.calendar(14)}</span>
                </button>
              </div>`
              )
              .join('')}
          </div>

          <div style="font-weight:700;font-size:15px;margin:14px 0 10px 0">Vendor Terms</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div class="form-field">
              <label class="form-label">Payment Terms <span class="opt">(optional)</span></label>
              ${(() => {
                const baseTerms = ['COD', 'CR30', '14 days', '30 days', 'Net 15', 'Net 30', '50% upfront, 50% on delivery'];
                const termOpts = form.paymentTerms && !baseTerms.includes(form.paymentTerms) ? [form.paymentTerms, ...baseTerms] : baseTerms;
                return renderAntSelect({
                  id: `pq-payment-terms-${tab.id}`,
                  value: form.paymentTerms || '',
                  placeholder: 'Select payment terms',
                  mutedPlaceholder: true,
                  disabled: form.vendorType === 'SAP Vendor',
                  options: [{ value: '', label: 'Select payment terms' }, ...termOpts.map((t) => ({ value: t, label: t }))],
                  variant: 'outlined',
                  onSelectType: 'pq-payment-terms',
                  payload: { tabId: tab.id },
                  style: 'width:100%',
                });
              })()}
            </div>
            <div class="form-field">
              <label class="form-label">Trade Terms <span class="opt">(optional)</span></label>
              <input class="input" placeholder="e.g. CIF Phnom Penh" value="${esc(form.tradeTerms)}" data-action="pq-form-field" data-tab-id="${esc(tab.id)}" data-field="tradeTerms" />
            </div>
            <div class="form-field">
              <label class="form-label">Warranty <span class="opt">(optional)</span></label>
              <input class="input" placeholder="e.g. 1-year product warranty" value="${esc(form.warranty)}" data-action="pq-form-field" data-tab-id="${esc(tab.id)}" data-field="warranty" />
            </div>
            <div class="form-field">
              <label class="form-label">Delivery Lead Time <span class="opt">(optional)</span></label>
              <input class="input" placeholder="e.g. 5 working days after confirmation" value="${esc(form.leadTime)}" data-action="pq-form-field" data-tab-id="${esc(tab.id)}" data-field="leadTime" />
            </div>
          </div>
          <div class="form-field" style="margin-bottom:0;flex:1;display:flex;flex-direction:column">
            <label class="form-label">Specifications <span class="opt">(optional)</span></label>
            <textarea class="textarea" style="min-height:58px;flex:1" placeholder="Enter vendor product or service specifications" data-action="pq-form-field" data-tab-id="${esc(tab.id)}" data-field="specifications">${esc(form.specifications)}</textarea>
          </div>
        </div>
      </div>

      <div class="section-card">
        <div class="section-card-toolbar">
          <strong>Quotation List</strong>
          <div style="display:flex;align-items:center;gap:8px">
            ${
              form.items.length > 0
                ? `<button type="button" class="btn btn-primary-outline" data-action="pq-open-pr-picker" data-tab-id="${esc(tab.id)}">${icon.plus(13)} Add More</button>`
                : ''
            }
            <button type="button" class="btn btn-text btn-icon" style="color:${form.items.length ? '#ff4d4f' : 'rgba(0,0,0,0.25)'}" ${form.items.length ? '' : 'disabled'} data-action="pq-clear-items" data-tab-id="${esc(tab.id)}">${icon.trash(15)}</button>
          </div>
        </div>

        <table class="line-table">
          <thead>
            <tr>
              <th style="width:42px"></th>
              <th style="width:80px">Company</th>
              <th style="width:145px">Item Code</th>
              <th>Description</th>
              <th style="width:86px">Qty</th>
              <th style="width:80px">UoM</th>
              <th style="width:118px">Unit Price</th>
              <th style="width:110px">Budget Code</th>
              <th style="width:110px">Source</th>
              <th style="width:110px;text-align:right">Total Price</th>
              <th style="width:38px"></th>
            </tr>
          </thead>
          <tbody>
            ${
              form.items.length === 0
                ? `<tr>
                    <td colspan="11" style="padding:0">
                      <div class="empty-items-drop" data-action="pq-open-pr-picker" data-tab-id="${esc(tab.id)}">
                        <img src="${ASSETS.ui.addItem}" alt="" />
                        <div style="font-weight:700">Click to Add PR / Items</div>
                        <div style="color:var(--color-text-secondary)">Select and add what you want to requsition</div>
                      </div>
                    </td>
                  </tr>`
                : form.items
                    .map(
                      (it, idx) => `
                  <tr>
                    <td style="text-align:center">${idx + 1}</td>
                    <td>${esc(it.company || 'OFL')}</td>
                    <td>
                      <div style="font-size:12px;color:var(--color-text-description)">${esc(it.code)}</div>
                      <div style="font-weight:700">${esc(it.name)}</div>
                    </td>
                    <td><input class="input" value="${esc(it.description)}" data-action="pq-item-field" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-field="description" /></td>
                    <td><input class="input" type="number" min="1" value="${it.qty}" data-action="pq-item-field" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-field="qty" /></td>
                    <td>${esc(it.uom)}</td>
                    <td><input class="input" type="number" min="0" step="0.01" value="${it.unitPrice}" style="text-align:right" data-action="pq-item-field" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-field="unitPrice" /></td>
                    <td>${esc(it.budgetCode || '-')}</td>
                    <td><span class="${it.source && it.source !== 'Direct' ? 'cell-link' : ''}">${esc(it.source && it.source !== 'Direct' ? it.source : 'No-PR')}</span></td>
                    <td style="text-align:right;font-weight:500">${fmtMoney(Number(it.qty || 0) * Number(it.unitPrice || 0), false)}</td>
                    <td style="text-align:center"><button type="button" class="btn-icon-sm btn-text" data-action="pq-remove-item" data-tab-id="${esc(tab.id)}" data-idx="${idx}">${icon.close(12)}</button></td>
                  </tr>`
                    )
                    .join('')
            }
          </tbody>
        </table>

        ${
          form.items.length > 0
            ? `<div class="pq-summary-block">
                <div class="pq-summary-inner">
                  <div class="pq-summary-row">
                    <span class="pq-summary-label">Sub Total Due</span>
                    <span class="pq-summary-value">${fmtMoney(subTotal, false)}</span>
                  </div>
                  <div class="pq-summary-row">
                    <span class="pq-summary-label">Discount</span>
                    <div class="pq-compact-group">
                      <div class="pq-compact-cell">
                        <span class="pq-compact-prefix">%</span>
                        <input class="pq-compact-input" type="number" min="0" max="100" step="any" placeholder="Discount" value="${esc(displayDiscPct)}" data-action="pq-form-field" data-tab-id="${esc(tab.id)}" data-field="discountPct" />
                      </div>
                      <div class="pq-compact-cell">
                        <span class="pq-compact-prefix">
                          <svg width="14" height="14" viewBox="0 0 1024 1024" fill="currentColor"><path d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372zm32-588v48c53 7.5 92 43.3 96 92h-64c-4-23.5-25.5-40-56-40-35.3 0-60 18.2-60 44 0 23.6 19.3 36.2 68.7 46.8 66.8 14.3 115.3 35.6 115.3 99.2 0 52.8-38.4 91.5-100 100.2V728h-64v-45.8c-58.6-7.7-102.2-46.8-106.5-102.2h64.5c4.6 28.8 30.8 49.5 68 49.5 38.4 0 64-18.8 64-46.5 0-25.2-17.8-38.4-71.4-49.9-63.7-13.7-112.6-35.3-112.6-96.1 0-49.7 37.8-86.7 94-95.2V296h64z"/></svg>
                        </span>
                        <input class="pq-compact-input" type="number" min="0" step="any" placeholder="Discount" value="${esc(displayDiscAmt)}" data-action="pq-form-field" data-tab-id="${esc(tab.id)}" data-field="discountAmt" />
                      </div>
                    </div>
                  </div>
                  ${
                    form.vendorType === 'Pre Vendor'
                      ? `<div class="pq-summary-row">
                          <span class="pq-summary-label">VAT</span>
                          <div class="pq-compact-group">
                            <div class="pq-compact-cell">
                              <span class="pq-compact-prefix">%</span>
                              <input class="pq-compact-input" type="number" min="0" max="100" step="any" placeholder="VAT" value="${esc(form.vatPct)}" data-action="pq-form-field" data-tab-id="${esc(tab.id)}" data-field="vatPct" />
                            </div>
                            <div class="pq-compact-cell">
                              <span class="pq-compact-prefix">≈</span>
                              <input class="pq-compact-input" type="text" readonly value="${esc(displayVatAmt)}" tabindex="-1" />
                            </div>
                          </div>
                        </div>`
                      : ''
                  }
                  <div class="pq-summary-divider"></div>
                  <div class="pq-summary-row">
                    <span class="pq-summary-label">Total Payment Due</span>
                    <span class="pq-summary-value">${fmtMoney(totalDue, false)}</span>
                  </div>
                  <div style="margin-top:4px">
                    <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:8px">Quote Remark</div>
                    <textarea class="textarea" style="min-height:76px;background:#fff" placeholder="Any specific things about this quote to add on?" data-action="pq-form-field" data-tab-id="${esc(tab.id)}" data-field="quoteRemark">${esc(form.quoteRemark)}</textarea>
                  </div>
                </div>
              </div>`
            : ''
        }
      </div>

      <div class="upload-zone" data-action="trigger-file-input" data-input-id="pq-file-input-${esc(tab.id)}">
        <input type="file" id="pq-file-input-${esc(tab.id)}" multiple accept=".pdf,.png,.jpg,.jpeg" style="display:none" data-action="pq-upload-files" data-tab-id="${esc(tab.id)}" />
        <img src="${ASSETS.ui.uploadFile}" alt="" />
        <div style="font-weight:700">Upload Attachment</div>
        <div style="font-size:14px;color:var(--color-text-secondary)">Drag and drop here or <span style="color:var(--color-link);text-decoration:underline">Click to choose file</span> (4 MB Max) Support PDF, PNG, JPG.</div>
      </div>

      ${
        form.attachments.length > 0
          ? `<div style="margin-top:12px;display:flex;flex-direction:column;gap:8px">
              ${form.attachments
                .map(
                  (f, idx) => `
                <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border:1px solid var(--color-border-secondary);border-radius:6px;background:#fff">
                  <span style="color:var(--color-link);cursor:pointer" data-action="preview-attachment" data-name="${esc(f.name)}" data-size="${esc(f.size)}" data-time="${esc(format12hTime(f.uploadedAt))}">${icon.paperclip(14)} ${esc(f.name)}</span>
                  <button type="button" class="btn-icon-sm btn-text" style="color:#ff4d4f" data-action="pq-remove-att" data-tab-id="${esc(tab.id)}" data-idx="${idx}">${icon.trash(13)}</button>
                </div>`
                )
                .join('')}
            </div>`
          : ''
      }
    </div>
  `;
}

/* ==================== PQ DETAIL & QUICK VIEW ==================== */
export function renderPQDetailBody(pq, { isDrawer = false } = {}) {
  const subKey = isDrawer ? `drawer:pq:${pq.id}` : `pq:${pq.id}`;
  const activeSub = state.detailSubTab[subKey] || 'detail';
  const orderColor = pq.quoteOrder === '1st Offer' ? 'blue' : 'pink';
  const canSelect = pq.status === 'Pending' || pq.status === 'In Progress';

  return `
    ${
      !isDrawer
        ? `<div class="page-header" style="margin-bottom:16px">
            <div>
              <div class="breadcrumb">
                <span class="breadcrumb-item" data-action="go-home">${icon.home(14)} Procurement</span>
                <span>/</span>
                <span class="breadcrumb-item" data-action="switch-tab" data-mod="pq" data-tab-id="pq-list">Quotation</span>
                <span>/</span>
                <span class="breadcrumb-item is-last">${esc(pq.quoteNo)}</span>
              </div>
              <div class="page-title-row">
                <h1 class="page-title">${esc(pq.quoteNo)}</h1>
                ${pq.status !== 'Drafted' ? `<button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(pq.quoteNo)}">${icon.copy(14)}</button>` : ''}
                ${renderStatusDot(pq.status)}
              </div>
              <div style="display:flex;align-items:center;gap:14px;font-size:13px;color:var(--color-text-secondary);margin-top:4px;flex-wrap:wrap">
                ${renderStatusDot(pq.quoteOrder, orderColor, { blackText: true })}
                <span>${icon.calendar(13)} Issued <strong>${esc(pq.issuedDate)}</strong></span>
                <span>Created by <strong>${esc(pq.createdBy)}</strong></span>
              </div>
            </div>
            <div class="page-actions">
              <button class="btn btn-text" data-action="pq-duplicate" data-id="${esc(pq.id)}">${icon.copy(14)} Duplicate</button>
              ${
                canSelect
                  ? `<button class="btn" data-action="pq-open-select-modal" data-id="${esc(pq.id)}">${icon.check(13)} Select</button>
                     <button class="btn btn-icon" data-action="pq-confirm-edit" data-id="${esc(pq.id)}" title="Edit Quotation">${icon.form(14)}</button>`
                  : ''
              }
              <button class="btn" data-action="row-menu-action" data-menu-act="view-flow" data-mod="pq" data-id="${esc(pq.id)}" title="View Flow" aria-label="View Flow">${icon.partition(14)}<span>View Flow</span></button>
              <button class="btn btn-icon" data-action="open-row-menu" data-mod="pq" data-id="${esc(pq.id)}">${icon.ellipsis(14)}</button>
            </div>
          </div>`
        : `<div style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--color-border-secondary)">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
              <div class="page-title-row">
                <h2 style="margin:0;font-size:20px;font-weight:700">
                  <span class="cell-link" data-action="drawer-open-full" data-mod="pq" data-id="${esc(pq.id)}" title="Open Detail Page">${esc(pq.quoteNo)}</span>
                </h2>
                <button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(pq.quoteNo)}" title="Copy">${icon.copy(13)}</button>
                ${renderStatusDot(pq.status)}
              </div>
            </div>
            <div style="display:flex;gap:12px;font-size:13px;color:var(--color-text-secondary);margin-top:6px">
              ${renderStatusDot(pq.quoteOrder, orderColor, { blackText: true })}
              <span>Issued ${esc(pq.issuedDate)}</span>
              <span>Created by ${esc(pq.createdBy)}</span>
            </div>
          </div>`
    }

    <div class="detail-top-grid">
      <div class="info-card">
        <div class="info-kv-grid" style="grid-template-columns:minmax(122px, max-content) 1fr">
          <div class="info-k info-k-bar"><strong>Vendor</strong></div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;min-width:0">
            <span style="font-weight:500">${esc(pq.vendorName)}</span>
            ${pq.preVendor ? `<span class="pre-vendor-tag" style="flex-shrink:0">Pre Vendor</span>` : ''}
          </div>
          <div class="info-k">Vendor Contact :</div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">
            <span style="color:var(--color-link)">${esc(pq.vendorContact)}</span>
            <a href="tel:${esc(pq.phone1)}">${icon.phone(12)} ${esc(pq.phone1)}</a>
            ${pq.email ? `<a href="mailto:${esc(pq.email)}">${icon.mail(12)} ${esc(pq.email)}</a>` : ''}
          </div>
          <div class="info-k">Address :</div>
          <div class="info-v-muted">${esc(pq.address || 'N/A')}</div>
          <div class="info-k">Vendor Ref. No :</div>
          <div class="info-v-muted">${esc(pq.vendorRef)}</div>
          <div class="info-k">Payment Terms :</div>
          <div class="info-v-muted">${esc(pq.paymentTerms || 'N/A')}</div>
        </div>
      </div>

      <div class="info-card">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start">
          <div class="info-kv-grid" style="grid-template-columns:minmax(100px, max-content) 1fr">
            <div class="info-k">Required Date</div>
            <div class="info-v-muted">${esc(pq.requiredDate)}</div>
            <div class="info-k">Valid Until</div>
            <div class="info-v-muted">${esc(pq.validUntil)}</div>
            <div class="info-k">Service</div>
            <div>${pq.srv ? `<span class="srv-check-box">${icon.check(10)}</span>` : `<span class="srv-check-box" style="background:#f5f5f5;border:1px solid #d9d9d9"></span>`}</div>
          </div>
          <div class="info-kv-grid" style="grid-template-columns:minmax(128px, max-content) 1fr">
            <div class="info-k">Delivery Lead Time</div>
            <div class="info-v-muted">${esc(pq.leadTime || 'N/A')}</div>
            <div class="info-k">Warranty</div>
            <div class="info-v-muted">${esc(pq.warranty || 'N/A')}</div>
            <div class="info-k">Trade Term</div>
            <div class="info-v-muted">${esc(pq.tradeTerms || 'N/A')}</div>
            <div class="info-k">Specification</div>
            <div class="info-v-muted">${esc(pq.specifications || 'N/A')}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="detail-tabs">
      ${[
        { key: 'detail', label: 'Quotation Detail', ic: icon.form(14) },
        { key: 'activities', label: 'Activities', ic: icon.unorderedList(14) },
        { key: 'attachment', label: 'Attachment', ic: icon.paperclip(14) },
      ]
        .map(
          (t) => `
        <button class="detail-tab ${activeSub === t.key ? 'is-active' : ''}" data-action="set-detail-subtab" data-sub-key="${esc(subKey)}" data-val="${t.key}">
          ${t.ic}<span>${t.label}</span>
        </button>`
        )
        .join('')}
    </div>

    ${
      activeSub === 'detail'
        ? `
      <div class="info-card grid-3-resp" style="margin-bottom:16px">
        <div>
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:6px">Quote Remark</div>
          <div>${esc(pq.quoteRemark || 'No remark wrote')}</div>
        </div>
        <div style="border-left:1px solid var(--color-border-secondary);padding-left:16px">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:6px">Buyer</div>
          <div style="color:var(--color-text-secondary)">${esc(pq.buyerRemark || 'No remark wrote')}</div>
        </div>
        <div style="border-left:1px solid var(--color-border-secondary);padding-left:16px">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:6px">Owner</div>
          <div style="color:var(--color-text-secondary)">${esc(pq.ownerRemark || 'No remark wrote')}</div>
        </div>
      </div>

      <div class="section-card">
        <table class="line-table">
          <thead>
            <tr>
              <th style="width:36px"></th>
              <th style="width:40px"></th>
              <th style="width:75px">Company</th>
              <th style="width:135px">Item Code</th>
              <th>Description</th>
              <th style="width:60px">Qty</th>
              <th style="width:70px">UoM</th>
              <th style="width:105px;text-align:right">Unit Price</th>
              <th style="width:105px">Budget Code</th>
              <th style="width:105px">Source</th>
              <th style="width:105px;text-align:right">Total Price</th>
            </tr>
          </thead>
          <tbody>
            ${pq.items
              .map(
                (it, idx) => `
              <tr>
                <td style="text-align:center">${renderItemFlowToggle(`pq:${pq.id}:${idx}`)}</td>
                <td style="text-align:center">${idx + 1}</td>
                <td>${esc(it.company || pq.company)}</td>
                <td>
                  <div style="font-size:12px;color:var(--color-text-description)">${esc(it.code)}</div>
                  <div style="font-weight:700">${esc(it.name)}</div>
                </td>
                <td>${esc(it.description)}</td>
                <td>${it.qty}</td>
                <td>${esc(it.uom)}</td>
                <td style="text-align:right">${fmtMoney(it.unitPrice, false)}</td>
                <td>${esc(it.budgetCode || '-')}</td>
                <td>${it.source && it.source !== 'Direct' ? `<span class="cell-link" data-action="open-detail-link" data-mod="pr" data-id="${esc(it.source)}">${esc(it.source)}</span>` : 'No-PR'}</td>
                <td style="text-align:right;font-weight:500">${fmtMoney(it.totalPrice, false)}</td>
              </tr>
              ${renderItemDocumentFlowRow({ mod: 'pq', rec: pq, item: it, idx, colSpan: 11 })}`
              )
              .join('')}
          </tbody>
        </table>
        ${renderDetailSummaryFooter({
          subTotal: pq.subTotal,
          discountPct: pq.discountPct,
          discountAmt: pq.discountAmt,
          vatPct: pq.vatPct,
          vatAmt: pq.vatAmt,
          totalDue: pq.amountDue,
        })}
      </div>
    `
        : activeSub === 'activities'
        ? renderActivityTimeline(pq.activities)
        : `
      <div class="detail-attachment-pane">
        ${
          !pq.attachments || pq.attachments.length === 0
            ? renderEmptyState('No attachments')
            : pq.attachments
                .map(
                  (f) => `
          <div>
            <a href="#" data-action="preview-attachment" data-name="${esc(f.name)}" data-size="${esc(f.size)}" data-time="${esc(format12hTime(f.uploadedAt))}" style="display:inline-flex;align-items:center;gap:6px;font-weight:500">
              ${icon.paperclip(14)} ${esc(f.name)}
            </a>
            <div style="font-size:12px;color:var(--color-text-description);margin-top:3px">${icon.calendar(12)} Uploaded ${esc(format12hTime(f.uploadedAt))}</div>
          </div>`
                )
                .join('')
        }
      </div>
    `
    }
  `;
}

export function renderPQDetail(tab) {
  const pq = getRecord('pq', tab.recordId);
  if (!pq) return `<div class="screen-content"><p>Quotation not found.</p></div>`;
  return `<div class="screen-content">${renderPQDetailBody(pq, { isDrawer: false })}</div>`;
}

/* ==================== PQ MODALS ==================== */
export function renderPQPRPickerModal(modal) {
  const picker = modal.picker;
  const approvedPRs = state.prs.filter((p) => p.status === 'Approved' && p.items.length > 0);
  const q = (picker.search || '').trim().toLowerCase();
  const prCatSelected = Array.isArray(picker.prCategory) ? picker.prCategory.filter(Boolean) : [];
  const filteredPRs = approvedPRs.filter((p) => {
    if (picker.company && p.bu !== picker.company) return false;
    if (picker.func && p.func !== picker.func) return false;
    if (prCatSelected.length > 0 && !prCatSelected.includes(p.category)) return false;
    if (picker.dateFrom && (!p.requestedDate || p.requestedDate < picker.dateFrom)) return false;
    if (picker.dateTo && (!p.requestedDate || p.requestedDate > picker.dateTo)) return false;
    if (q) {
      const itemText = (p.items || []).map((it) => `${it.name || ''} ${it.code || ''} ${it.description || ''}`).join(' ');
      if (!`${p.code} ${p.requester} ${p.bu} ${itemText}`.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  if (!picker.activePrId && filteredPRs.length) picker.activePrId = filteredPRs[0].id;
  const activePR = filteredPRs.find((p) => p.id === picker.activePrId) || filteredPRs[0];

  // Group selected items by PR
  const selectedByPr = {};
  for (const s of picker.selected) {
    if (!selectedByPr[s.source]) selectedByPr[s.source] = [];
    selectedByPr[s.source].push(s);
  }

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:1000px">
        <div class="modal-header">
          <h3 class="modal-title">Add PR or Items</h3>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body">
          <div class="picker-modal-body">
            <div class="picker-left">
              <div class="picker-left-top">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                  <div class="segmented">
                    <button type="button" class="segmented-btn ${picker.kind === 'PR' ? 'is-active' : ''}" data-action="pq-picker-kind" data-kind="PR">PR</button>
                    <button type="button" class="segmented-btn ${picker.kind === 'Items' ? 'is-active' : ''}" data-action="pq-picker-kind" data-kind="Items">Items</button>
                  </div>
                </div>
                ${(() => {
                  const activeCat = picker.category || 'Items';
                  const activeCatObj = ITEM_CATEGORIES.find((c) => c.id === activeCat);
                  const itemSubCats =
                    activeCat === 'Items'
                      ? [...new Set(ITEM_CATEGORIES.flatMap((c) => c.subCategories || []))]
                      : activeCatObj?.subCategories || [];
                  return `
                <div style="display:flex;align-items:center;gap:8px;width:100%">
                  <div class="search-box" style="flex:1;background:#fff;border-color:var(--color-border)">
                    <span style="color:var(--color-text-description);margin-right:6px;display:inline-flex">${icon.search(14)}</span>
                    <input type="text" placeholder="${picker.kind === 'PR' ? 'Search PR code, requester, or item name' : 'Search item name or code'}" value="${esc(picker.search)}" data-action="pq-picker-search" />
                  </div>
                  ${
                    picker.kind !== 'PR' && itemSubCats.length > 0
                      ? renderAntSelect({
                          id: 'pq-picker-subcat',
                          value: picker.subCategory || '',
                          placeholder: 'All Sub-Categories',
                          options: [{ value: '', label: 'All Sub-Categories' }, ...itemSubCats.map((s) => ({ value: s, label: s }))],
                          variant: 'outlined',
                          onSelectType: 'picker-set-subcat',
                          payload: {},
                          style: 'min-width:170px',
                        })
                      : ''
                  }
                </div>`;
                })()}
                ${
                  picker.kind === 'PR'
                    ? `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
                        ${renderAntSelect({
                          id: 'pq-picker-company',
                          value: picker.company,
                          placeholder: 'All BU',
                          options: [{ value: '', label: 'All BU' }, ...COMPANIES.map((c) => ({ value: c, label: c }))],
                          variant: 'outlined',
                          onSelectType: 'pq-picker-filter',
                          payload: { key: 'company' },
                          style: 'min-width:105px',
                        })}
                        ${renderAntSelect({
                          id: 'pq-picker-category',
                          value: picker.prCategory || [],
                          placeholder: 'All Categories',
                          options: [{ value: '', label: 'All Categories' }, ...PROCUREMENT_CATEGORIES.map((c) => ({ value: c.id, label: c.label }))],
                          variant: 'outlined',
                          multiple: true,
                          onSelectType: 'pq-picker-filter',
                          payload: { key: 'prCategory' },
                          style: 'min-width:140px',
                        })}
                        <button type="button" class="date-range-trigger is-outlined ${picker.dateFrom || picker.dateTo ? 'is-active' : ''}" data-action="pq-picker-open-date-range">
                          <span>${picker.dateFrom || picker.dateTo ? `${picker.dateFrom || '...'} → ${picker.dateTo || '...'}` : 'Requested Date Range'}</span>
                          <span style="color:var(--color-text-description);display:inline-flex">${icon.calendar(14)}</span>
                        </button>
                      </div>`
                    : ''
                }
              </div>

              ${
                picker.kind === 'PR'
                  ? `<div class="picker-left-split" style="grid-template-columns:210px 1fr">
                      <div class="picker-cats" data-scroll-key="pq-picker-cats">
                        ${filteredPRs
                          .map((p) => {
                            const hasSel = picker.selected.some((s) => s.source === p.code);
                            return `
                            <button type="button" class="picker-cat-item ${activePR?.id === p.id ? 'is-active' : ''}" style="flex-direction:column;align-items:flex-start;gap:2px" data-action="pq-picker-select-pr" data-id="${esc(p.id)}">
                              <div style="display:flex;justify-content:space-between;width:100%;font-weight:600">
                                <span>${esc(p.code)}</span>
                                ${hasSel ? `<span style="color:var(--color-primary)">${icon.check(11)}</span>` : ''}
                              </div>
                              <div style="font-size:12px;color:var(--color-text-description)">${esc(p.requester)} • ${esc(p.bu)}</div>
                            </button>`;
                          })
                          .join('')}
                      </div>
                      <div class="picker-list" data-scroll-key="pq-picker-list">
                        ${
                          !activePR
                            ? `<div style="padding:32px;text-align:center;color:var(--color-text-description)">No Approved PRs found.</div>`
                            : (() => {
                                const allSel =
                                  activePR.items.length > 0 &&
                                  activePR.items.every((it) => picker.selected.some((s) => s._key === `${activePR.code}::${it.id}`));
                                return `
                            <div class="picker-group-hdr" style="display:flex;justify-content:space-between;align-items:center">
                              <span style="display:inline-flex;align-items:center;gap:6px">
                                <strong>${esc(activePR.code)}</strong>
                                <button type="button" class="btn-icon-sm btn-text" style="color:#8c8c8c" data-action="pq-picker-quickview" data-mod="pr" data-id="${esc(activePR.id)}" title="Quick View ${esc(activePR.code)}">${icon.eye(14)}</button>
                              </span>
                              <button type="button" class="btn-text-primary" style="border:none;background:transparent;cursor:pointer;font-size:13px" data-action="pq-picker-select-all-pr" data-pr-id="${esc(activePR.id)}">${allSel ? 'Deselect all' : 'Select all'} ${icon.check(11)}</button>
                            </div>
                            ${activePR.items
                              .map((it) => {
                                const key = `${activePR.code}::${it.id}`;
                                const checked = picker.selected.some((s) => s._key === key);
                                return `
                                  <div class="picker-item-row ${checked ? 'is-selected' : ''}" data-action="pq-picker-toggle-pr-item" data-pr-id="${esc(activePR.id)}" data-item-id="${esc(it.id)}">
                                    <div style="flex:1;min-width:0">
                                      <div><strong>${esc(it.name)}</strong> <span style="color:var(--color-text-secondary)">× ${it.qty} ${esc(it.uom)}</span></div>
                                      <div style="font-size:12px;color:var(--color-text-description)">${esc(it.code)} &nbsp; Est. Unit Price <strong>${fmtMoney(it.unitPrice, false)}</strong></div>
                                    </div>
                                    <input type="checkbox" ${checked ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--color-primary);cursor:pointer;flex-shrink:0" />
                                  </div>`;
                              })
                              .join('')}`;
                              })()
                        }
                      </div>
                    </div>`
                  : (() => {
                      const activeCat = picker.category || 'Items';
                      const catFiltered = CATALOG_ITEMS.filter((it) => {
                        if (activeCat && activeCat !== 'Items' && it.category !== activeCat) return false;
                        if (picker.subCategory && it.subCategory !== picker.subCategory) return false;
                        if (q && !`${it.name} ${it.code} ${it.category} ${it.subCategory || ''}`.toLowerCase().includes(q)) return false;
                        return true;
                      });
                      const groups = {};
                      for (const it of catFiltered) {
                        if (!groups[it.category]) groups[it.category] = [];
                        groups[it.category].push(it);
                      }
                      return `
                    <div class="picker-left-split">
                      <div class="picker-cats" data-scroll-key="pq-picker-cats">
                        ${ITEM_CATEGORIES.map(
                          (cat) => `
                          <button type="button" class="picker-cat-item ${activeCat === cat.id ? 'is-active' : ''}" data-action="pq-picker-set-cat" data-cat="${esc(cat.id)}">
                            ${activeCat === cat.id ? `<span>${icon.check(11)}</span>` : ''}
                            <span>${esc(cat.label)}</span>
                          </button>`
                        ).join('')}
                      </div>
                      <div class="picker-list" data-scroll-key="pq-picker-list">
                        ${
                          Object.keys(groups).length === 0
                            ? `<div style="padding:32px;text-align:center;color:var(--color-text-description)">No matching items found.</div>`
                            : Object.entries(groups)
                                .map(
                                  ([cat, list]) => `
                              <div class="picker-group-hdr">${esc(cat)}</div>
                              ${list
                                .map(
                                  (it) => `
                                <div class="picker-item-row" data-action="pq-picker-add-direct" data-code="${esc(it.code)}">
                                  <div style="flex:1;min-width:0">
                                    <div style="font-weight:700">${esc(it.name)}</div>
                                    <div style="display:flex;gap:18px;font-size:12px;color:var(--color-text-description);margin-top:2px">
                                      <span>${esc(it.code)}</span>
                                      <span>Last Purchase Price <strong style="color:var(--color-text)">${fmtMoney(it.price, false)}</strong></span>
                                      <span>UoM <strong style="color:var(--color-text)">${esc(it.uom)}</strong></span>
                                    </div>
                                    ${
                                      it.desc || it.description
                                        ? `<div style="font-size:11px;color:var(--color-text-description);text-transform:uppercase;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(it.desc || it.description)}</div>`
                                        : ''
                                    }
                                  </div>
                                  <button type="button" class="btn-icon-sm btn-text" style="color:var(--color-primary)" data-action="pq-picker-add-direct" data-code="${esc(it.code)}" title="Add item">${icon.plusCircle(18)}</button>
                                </div>`
                                )
                                .join('')}`
                                )
                                .join('')
                        }
                      </div>
                    </div>`;
                    })()
              }
            </div>

            <div class="picker-right">
              <div style="font-weight:700;font-size:15px;margin-bottom:10px">Selected for Quotation (${picker.selected.length})</div>
              <div style="flex:1;overflow-y:auto" data-scroll-key="pq-picker-right">
                ${
                  picker.selected.length === 0
                    ? `<div style="padding:40px 12px;text-align:center;color:var(--color-text-description);font-size:13px">Select items from an Approved PR or No-PR Catalog.</div>`
                    : Object.entries(selectedByPr)
                        .map(
                          ([src, list]) => `
                      <div style="border:1px solid var(--color-border-secondary);border-radius:8px;padding:10px;margin-bottom:10px">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-weight:700;font-size:13px">
                          <span>${esc(src)}</span>
                          <button type="button" class="btn-icon-sm btn-text" style="color:#ff4d4f" data-action="pq-picker-remove-src" data-src="${esc(src)}">${icon.minusCircle(14)}</button>
                        </div>
                        ${list
                          .map(
                            (it) => `
                          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12.5px;padding:6px 0;border-top:1px solid var(--color-border-secondary)">
                            <div style="flex:1;min-width:0"><strong>${esc(it.name)}</strong> × ${it.qty} ${esc(it.uom)}<br/><small style="color:var(--color-text-description)">${esc(it.code)}</small></div>
                            <div style="color:var(--color-text-secondary);white-space:nowrap">Est. ${fmtMoney(it.unitPrice, false)}</div>
                            <button type="button" class="btn-icon-sm btn-text" style="color:var(--color-text-description);flex-shrink:0" data-action="pq-picker-remove-item" data-key="${esc(it._key)}" title="Remove item">${icon.close(11)}</button>
                          </div>`
                          )
                          .join('')}
                      </div>`
                        )
                        .join('')
                }
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-primary" data-action="pq-picker-commit">Added to Quotation</button>
        </div>
      </div>
    </div>
  `;
}

export function renderPQSelectModal(modal) {
  const pq = getRecord('pq', modal.id);
  if (!pq) return '';
  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:576px">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">Select ${esc(pq.quoteNo)}?</h3>
            <p class="modal-subtitle">Selected will makes it available for PO and skips the PA.</p>
          </div>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body">
          <div class="form-field" style="margin-bottom:0">
            <label class="form-label"><span class="req">*</span> Comment</label>
            <textarea class="textarea" style="min-height:110px" maxlength="500" placeholder="Provide a reason for the select decision." data-action="pq-select-comment">${esc(modal.comment || '')}</textarea>
            <div class="field-meta"><span>${(modal.comment || '').length}/500</span></div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" data-action="close-modal">Cancel</button>
          <button type="button" class="btn btn-primary" data-action="pq-submit-select">Select</button>
        </div>
      </div>
    </div>
  `;
}

export function renderPQAdvFilterModal(advMenu) {
  const draft = advMenu.draft;
  const vendors = [...new Set(state.pqs.map((q) => q.vendorName))].sort();
  const sources = [...new Set(state.pqs.map((q) => q.source))].sort();
  const creators = [...new Set(state.pqs.map((q) => q.createdBy))].sort();
  const width = 460;
  const left = Math.max(12, Math.min(window.innerWidth - width - 16, advMenu.x));
  const top = Math.max(40, Math.min(window.innerHeight - 440, advMenu.y));

  return `
    <div class="adv-filter-popover" id="adv-filter-popover" style="top:${top}px;left:${left}px;width:${width}px">
      <div class="modal-header">
        <div>
          <h3 class="modal-title">Advanced Filter</h3>
          <p class="modal-subtitle">Select and find the exact quote</p>
        </div>
        <button class="btn-icon-sm btn-text" data-action="close-adv-filter">${icon.close(14)}</button>
      </div>
      <div class="modal-body">
        <div class="adv-box">
          <span style="color:var(--color-text-description)">Find that quotation where</span>
          ${renderAntSelect({
            id: 'adv-pq-vendor',
            value: draft.vendor,
            placeholder: 'Vendor',
            options: [{ value: '', label: 'All Vendors' }, ...vendors.map((v) => ({ value: v, label: v }))],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'vendor' },
            style: 'min-width:130px',
          })}
          <span style="color:var(--color-text-description)">is a</span>
          ${renderAntSelect({
            id: 'adv-pq-vtype',
            value: draft.vendorType,
            placeholder: 'Vendor Type',
            options: [
              { value: '', label: 'All Types' },
              { value: 'SAP Vendor', label: 'SAP Vendor' },
              { value: 'Pre Vendor', label: 'Pre Vendor' },
            ],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'vendorType' },
            style: 'min-width:120px',
          })}
          <span style="color:var(--color-text-description)">was quoting on</span>
          ${renderAntSelect({
            id: 'adv-pq-source',
            value: draft.source,
            placeholder: 'Source',
            options: [{ value: '', label: 'All Sources' }, ...sources.map((s) => ({ value: s, label: s }))],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'source' },
            style: 'min-width:110px',
          })}
          <span style="color:var(--color-text-description)">for</span>
          ${renderAntSelect({
            id: 'adv-pq-company',
            value: draft.company,
            placeholder: 'Company',
            options: [{ value: '', label: 'All BU' }, ...COMPANIES.map((c) => ({ value: c, label: c }))],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'company' },
            style: 'min-width:100px',
          })}
        </div>

        <div style="font-size:12px;color:var(--color-text-description);margin-bottom:10px">Only add any of the following if you can</div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
          <span style="color:var(--color-text-description)">The quotation was</span>
          ${renderAntSelect({
            id: 'adv-pq-creator',
            value: draft.createdBy,
            placeholder: 'Created by',
            options: [{ value: '', label: 'Anyone' }, ...creators.map((c) => ({ value: c, label: c }))],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'createdBy' },
            style: 'min-width:125px',
          })}
          <span style="color:var(--color-text-description)">, its status is</span>
          ${renderAntSelect({
            id: 'adv-pq-status',
            value: draft.status,
            placeholder: 'Quote status',
            options: [{ value: '', label: 'All Statuses' }, ...['Pending', 'In Progress', 'Selected', 'Rejected', 'Voided'].map((s) => ({ value: s, label: s }))],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'status' },
            style: 'min-width:120px',
          })}
          <span style="color:var(--color-text-description)">issued date</span>
          ${renderAdvDateRangeTrigger({
            mod: 'pq',
            from: draft.dateFrom || '',
            to: draft.dateTo || '',
            fromKey: 'dateFrom',
            toKey: 'dateTo',
          })}
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-text" data-action="adv-filter-reset" data-mod="pq">Reset</button>
        <button type="button" class="btn btn-primary" data-action="adv-filter-apply" data-mod="pq">Find</button>
      </div>
    </div>
  `;
}


export function renderPQAddAddressModal(m) {
  const d = m.draft || {};
  const provinces = ['Phnom Penh', 'Kandal', 'Siem Reap', 'Battambang', 'Preah Sihanouk', 'Kampong Cham'];
  const districts = d.province ? ['Chamkar Mon', 'Daun Penh', 'Toul Kok', 'Meanchey', 'Sen Sok', 'Chroy Changvar'] : [];
  const communes = d.district ? ['Tumnob Tuek', 'Boeung Keng Kang I', 'Depo I', 'Tuek Thla', 'Phsar Thmei'] : [];
  const villages = d.commune ? ['Village 1', 'Village 2', 'Village 3', 'Village 4'] : [];
  return `
    <div class="modal-backdrop">
      <div class="modal-card" style="width:740px">
        <div class="modal-header">
          <span>Add address</span>
          <button class="modal-close" data-action="close-modal">${icon.close(16)}</button>
        </div>
        <div class="modal-body" style="padding-top:14px">
          <div class="form-field" style="max-width:240px">
            <label class="form-label"><span class="req">*</span> Country</label>
            ${renderAntSelect({
              id: 'pq-addr-country',
              value: d.country || 'Cambodia',
              options: ['Cambodia', 'Thailand', 'Vietnam', 'Singapore'].map((c) => ({ value: c, label: c })),
              variant: 'outlined',
              onSelectType: 'pq-addr-select',
              payload: { field: 'country' },
              style: 'width:100%',
            })}
          </div>

          <div style="font-weight:600;font-size:14px;margin:4px 0 12px 0">Address (Latin)</div>

          <div style="display:grid;grid-template-columns:1fr 1fr 2fr;gap:12px">
            <div class="form-field">
              <label class="form-label">House #</label>
              <input class="input" placeholder="Please enter" value="${esc(d.houseNo || '')}" data-action="pq-add-address-field" data-field="houseNo" />
            </div>
            <div class="form-field">
              <label class="form-label">Street #</label>
              <input class="input" placeholder="Please enter" value="${esc(d.streetNo || '')}" data-action="pq-add-address-field" data-field="streetNo" />
            </div>
            <div class="form-field">
              <label class="form-label">Street name</label>
              <input class="input" placeholder="Please enter" value="${esc(d.streetName || '')}" data-action="pq-add-address-field" data-field="streetName" />
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px">
            <div class="form-field">
              <label class="form-label"><span class="req">*</span> Province</label>
              ${renderAntSelect({
                id: 'pq-addr-province',
                value: d.province || '',
                placeholder: 'Choose province',
                mutedPlaceholder: true,
                options: [{ value: '', label: 'Choose province' }, ...provinces.map((p) => ({ value: p, label: p }))],
                variant: 'outlined',
                onSelectType: 'pq-addr-select',
                payload: { field: 'province' },
                style: 'width:100%',
              })}
            </div>
            <div class="form-field">
              <label class="form-label"><span class="req">*</span> District</label>
              ${renderAntSelect({
                id: 'pq-addr-district',
                value: d.district || '',
                placeholder: '—',
                mutedPlaceholder: true,
                disabled: !d.province,
                options: [{ value: '', label: '—' }, ...districts.map((x) => ({ value: x, label: x }))],
                variant: 'outlined',
                onSelectType: 'pq-addr-select',
                payload: { field: 'district' },
                style: 'width:100%',
              })}
            </div>
            <div class="form-field">
              <label class="form-label"><span class="req">*</span> Commune</label>
              ${renderAntSelect({
                id: 'pq-addr-commune',
                value: d.commune || '',
                placeholder: '—',
                mutedPlaceholder: true,
                disabled: !d.district,
                options: [{ value: '', label: '—' }, ...communes.map((x) => ({ value: x, label: x }))],
                variant: 'outlined',
                onSelectType: 'pq-addr-select',
                payload: { field: 'commune' },
                style: 'width:100%',
              })}
            </div>
            <div class="form-field">
              <label class="form-label">Village</label>
              ${renderAntSelect({
                id: 'pq-addr-village',
                value: d.village || '',
                placeholder: '—',
                mutedPlaceholder: true,
                disabled: !d.commune,
                options: [{ value: '', label: '—' }, ...villages.map((x) => ({ value: x, label: x }))],
                variant: 'outlined',
                onSelectType: 'pq-addr-select',
                payload: { field: 'village' },
                style: 'width:100%',
              })}
            </div>
          </div>

          <div style="margin:4px 0 12px 0">
            <button type="button" class="btn btn-text" style="padding:0;height:auto;font-size:13px;color:var(--color-text);gap:6px" data-action="pq-add-address-toggle-dir">
              ${icon.down(11)}
              <span>Directions and map location (optional)</span>
            </button>
          </div>

          ${
            d.showDirections !== false
              ? `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
              <div class="form-field">
                <label class="form-label">Landmark</label>
                <input class="input" placeholder="e.g. Opposite the Central Market" value="${esc(d.landmark || '')}" data-action="pq-add-address-field" data-field="landmark" />
              </div>
              <div class="form-field">
                <label class="form-label">Directions</label>
                <input class="input" placeholder="Please enter" value="${esc(d.directions || '')}" data-action="pq-add-address-field" data-field="directions" />
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr 2fr;gap:12px">
              <div class="form-field" style="margin-bottom:0">
                <label class="form-label">Latitude</label>
                <input class="input" placeholder="Please enter" value="${esc(d.latitude || '')}" data-action="pq-add-address-field" data-field="latitude" />
              </div>
              <div class="form-field" style="margin-bottom:0">
                <label class="form-label">Longitude</label>
                <input class="input" placeholder="Please enter" value="${esc(d.longitude || '')}" data-action="pq-add-address-field" data-field="longitude" />
              </div>
            </div>`
              : ''
          }
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-default" data-action="close-modal">Cancel</button>
          <button type="button" class="btn btn-primary" data-action="pq-submit-add-address">Add</button>
        </div>
      </div>
    </div>
  `;
}
