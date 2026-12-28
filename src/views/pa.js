import {
  ASSETS,
  esc,
  icon,
  fmtMoney,
  fmtMoneyTight,
  format12hTime,
} from '../icons.js';
import {
  COMPANIES,
  VENDORS,
  PRO_MANAGERS,
} from '../data/seed.js';
import { state, getRecord } from '../store.js';
import { renderCodeCell, renderCodeActionsCell, renderRowRightActionsCell, renderVendorCell, renderStatusDot, renderActivityTimeline, renderSortHeader, renderFilterHeader, renderPagination, renderAntSelect, renderAdvDateRangeTrigger, renderEmptyState, renderDetailSummaryFooter } from '../components/shell.js';
import { renderPQDetailBody } from './pq.js';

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
      if (flt.sortField === 'totalPrice') return (Number(vx || 0) - Number(vy || 0)) * dir;
      if (flt.sortField === 'srv') return ((vx ? 1 : 0) - (vy ? 1 : 0)) * dir;
      return String(vx ?? '').localeCompare(String(vy ?? '')) * dir;
    });
  }

  return rows;
}

export function renderPAList() {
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

  return `
    <div class="screen-content ${flt.expanded ? 'is-expanded' : ''}" id="screen-content-pa">
      <div class="page-header">
        <div>
          <div class="breadcrumb">
            <span class="breadcrumb-item" data-action="go-home">${icon.home(14)} Procurement</span>
            <span>/</span>
            <span class="breadcrumb-item is-last">Purchase Approval</span>
          </div>
          <h1 class="page-title">Purchase Approval</h1>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary" data-action="pa-open-create">
            ${icon.plusCircle(16)}
            <span>Create New PA</span>
          </button>
          <button class="btn btn-text btn-icon" data-action="list-reload" data-mod="pa" title="Refresh list">${icon.reload(15)}</button>
          <button class="btn btn-text btn-icon ${flt.expanded ? 'is-active' : ''}" data-action="list-toggle-expand" data-mod="pa" title="${flt.expanded ? 'Exit full view' : 'Expand to full view'}">${flt.expanded ? icon.compress(15) : icon.expand(15)}</button>
        </div>
      </div>

      <div class="list-sticky-controls" id="sticky-controls">
        <div class="filter-toolbar">
          <div class="search-box">
            <input type="text" placeholder="Search anything related to PA" value="${esc(flt.search)}" data-action="filter-search" data-mod="pa" />
            <span style="color:var(--color-text-description);display:inline-flex">${icon.search(15)}</span>
          </div>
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
          </button>
          ${
            flt.search || flt.company || flt.source || flt.dateFrom || flt.dateTo || advActive || colFilterActive
              ? `<button class="btn btn-text" style="color:var(--color-primary)" data-action="clear-filters" data-mod="pa">Clear filters</button>`
              : ''
          }
        </div>

        <div class="status-tabs">
          ${(() => {
            const pendingCount = state.pas.filter((r) => r.status === 'Pending').length;
            return ['All', 'Draft', 'Pending', 'In Progress', 'Approved', 'Rejected']
              .map(
                (tab) => `
            <button class="status-tab ${flt.statusTab === tab ? 'is-active' : ''}" data-action="status-tab" data-mod="pa" data-tab="${tab}">
              <span>${tab}</span>
              ${tab === 'Pending' && pendingCount > 0 ? `<span class="tab-badge">${pendingCount}</span>` : ''}
            </button>`
              )
              .join('');
          })()}
        </div>

        <div class="table-top-bar">
          <button class="btn adv-filter-btn my-task-btn ${flt.myTask ? 'is-active' : ''}" data-action="toggle-my-task" data-mod="pa">
            ${icon.form(14)}
            <span>My Task</span>
          </button>
          ${renderPagination('pa', rows.length, flt)}
        </div>
      </div>

      <div class="table-outer">
        <div class="table-scroll" id="table-scroll-pa">
          <table class="data-table pa-data-table">
            <colgroup>
              <col style="width:152px" />
              <col style="width:${Math.min(260, Math.max(168, Math.round(Math.max(12, ...pageRows.map((r) => String(r.chosenVendor || '').length)) * 7.8 + 28)))}px" />
              <col style="width:115px" />
              <col style="width:82px" />
              <col style="width:120px" />
              <col style="width:118px" />
              <col style="width:150px" />
              <col style="width:62px" />
              <col style="width:295px" />
              <col style="width:116px" />
              <col style="width:96px" />
            </colgroup>
            <thead>
              <tr>
                <th class="col-frozen-2">PA #</th>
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
              </tr>
            </thead>
            <tbody>
              ${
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
                      .map((r, idx) => {
                        const isSel = activeDrawerId === r.id;
                        const isMenuOpen = state.rowMenu?.module === 'pa' && state.rowMenu?.id === r.id;
                        return `
                          <tr class="${isSel ? 'is-row-selected' : ''}" data-action="table-row-click" data-mod="pa" data-id="${esc(r.id)}">
                            <td class="col-frozen-2">${renderCodeCell('pa', r.id, r.formNo, { allowCopy: r.status !== 'Drafted' })}</td>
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
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

/* ==================== PA CREATE (SELECT VENDORS + COMPARISON TABLE) ==================== */
export function buildVendorQuotePools() {
  // Group active PQs by vendor so 1st Offer & Last Offer share matching items & PR source
  const pqsByVendor = {};
  for (const q of state.pqs) {
    if (q.status === 'Voided') continue;
    if (!pqsByVendor[q.vendorName]) pqsByVendor[q.vendorName] = [];
    pqsByVendor[q.vendorName].push(q);
  }

  const byVendor = {};
  const ensureDefaultItems = (company = 'OFL', amount = 1200) => [
    {
      company,
      code: 'FI04000001',
      name: 'Laptop',
      description: 'Standard Workstation',
      qty: 1,
      uom: 'Unit',
      unitPrice: amount,
      totalPrice: amount,
      source: 'Direct',
    },
  ];

  const allVendorNames = [...new Set([...VENDORS.map((v) => v.name), ...Object.keys(pqsByVendor)])];

  for (const vendorName of allVendorNames) {
    const vMeta = VENDORS.find((v) => v.name === vendorName);
    const qs = pqsByVendor[vendorName] || [];
    const orderRank = (o) => {
      const m = String(o || '').match(/(\d+)/);
      return m ? Number(m[1]) : 99;
    };
    const firstQ = qs.find((q) => q.quoteOrder === '1st Offer') || qs[0] || null;
    const sameSourceOthers = firstQ
      ? qs
          .filter((q) => q.id !== firstQ.id && q.source === firstQ.source)
          .sort((a, b) => orderRank(a.quoteOrder) - orderRank(b.quoteOrder))
      : [];
    const fallbackOthers = firstQ
      ? qs
          .filter((q) => q.id !== firstQ.id)
          .sort((a, b) => orderRank(a.quoteOrder) - orderRank(b.quoteOrder))
      : [];
    const candidates = sameSourceOthers.length > 0 ? sameSourceOthers : fallbackOthers;
    const firstAmt = Number(firstQ?.amountDue || 0);
    const lowerCandidates = candidates.filter((q) => Number(q.amountDue || 0) < firstAmt);
    const chosenLast =
      lowerCandidates.length > 0
        ? lowerCandidates[lowerCandidates.length - 1]
        : candidates.length > 0
        ? candidates[candidates.length - 1]
        : firstQ;
    const sameSourceLast = sameSourceOthers.length > 0 ? chosenLast : null;
    const lastQ = chosenLast;

    const company = firstQ?.company || 'OFL';
    const rawFirstItems =
      firstQ?.items && firstQ.items.length
        ? firstQ.items.map((it) => ({ ...it, source: it.source || firstQ.source || 'Direct' }))
        : ensureDefaultItems(company, 620);

    let lastItems;
    let lastAmount;
    if (sameSourceLast && sameSourceLast.items?.length === rawFirstItems.length) {
      lastItems = rawFirstItems.map((it, idx) => {
        const match = sameSourceLast.items[idx];
        const up = Number(match?.unitPrice ?? it.unitPrice ?? 0);
        const qty = Number(it.qty || 1);
        return {
          ...it,
          unitPrice: up,
          totalPrice: Number((up * qty).toFixed(2)),
        };
      });
      lastAmount = sameSourceLast.amountDue;
    } else {
      lastItems = rawFirstItems.map((it) => {
        const up = Math.max(1, Number((Number(it.unitPrice || 0) * 0.92).toFixed(2)));
        const qty = Number(it.qty || 1);
        return {
          ...it,
          unitPrice: up,
          totalPrice: Number((up * qty).toFixed(2)),
        };
      });
      const sub = lastItems.reduce((s, x) => s + Number(x.totalPrice || 0), 0);
      const disc = lastQ?.discountPct ? (sub * Number(lastQ.discountPct)) / 100 : 0;
      const vat = lastQ?.vatPct ? ((sub - disc) * Number(lastQ.vatPct)) / 100 : 0;
      lastAmount = Number(Math.max(0, sub - disc + vat).toFixed(2));
    }

    const firstAmount = firstQ?.amountDue ?? rawFirstItems.reduce((s, x) => s + Number(x.totalPrice || 0), 0);
    const refQ = lastQ || firstQ;

    byVendor[vendorName] = {
      vendorId: vMeta?.id || firstQ?.vendorId || `V-${vendorName}`,
      vendorName,
      preVendor: vMeta ? vMeta.type === 'Pre Vendor' : Boolean(firstQ?.preVendor),
      company,
      srv: Boolean(firstQ?.srv),
      firstPq: firstQ?.quoteNo || 'PQ-000227',
      firstOrder: firstQ?.quoteOrder || '1st Offer',
      firstAmount,
      lastPq: (sameSourceLast || lastQ)?.quoteNo || firstQ?.quoteNo || 'PQ-000228',
      lastOrder: (sameSourceLast || lastQ)?.quoteOrder || lastQ?.quoteOrder || '2nd Offer',
      lastAmount,
      leadTime: refQ?.leadTime || vMeta?.leadTime || '2-3 days',
      paymentTerm: refQ?.paymentTerms || vMeta?.paymentTerms || '14 days',
      warranty: refQ?.warranty || vMeta?.warranty || '1 Year',
      tradeTerm: refQ?.tradeTerms || 'DDP',
      specification: refQ?.specifications || 'Meets specification',
      attachments: firstQ?.attachments?.length ? firstQ.attachments : refQ?.attachments || [],
      firstPrices: rawFirstItems.map((x) => x.unitPrice),
      lastPrices: lastItems.map((x) => x.unitPrice),
      firstItems: rawFirstItems,
      lastItems,
      discountType: refQ?.discountPct ? 'pct' : 'none',
      discountVal: refQ?.discountPct || 0,
      vatPct: refQ?.vatPct || 10,
    };
  }

  return Object.values(byVendor);
}

export function ensurePAFormState(tabId, initialData = null) {
  if (!state.forms[tabId]) {
    state.forms[tabId] = initialData
      ? JSON.parse(JSON.stringify(initialData))
      : {
          step: 'select-vendors', // 'select-vendors' | 'compare'
          search: '',
          filterVendor: '',
          filterCompany: '',
          filterPreVendor: false,
          selectedVendorIds: [],
          expandedSelectedIds: {},
          selectedOfferTab: {},
          compTab: 'table', // 'table' | 'attachments'
          mode: 'Item',
          compVendors: [],
          items: [],
          freightFee: 0,
          clearanceFee: 0,
          showFreightInput: false,
          showClearanceInput: false,
          justification: '',
          proManagerName: '',
          attachments: [],
        };
  }
  return state.forms[tabId];
}

export function renderPACreate(tab) {
  const form = ensurePAFormState(tab.id, tab.initialForm || null);
  const pools = buildVendorQuotePools();

  if (form.step === 'select-vendors') {
    const q = (form.search || '').trim().toLowerCase();
    const filtered = pools.filter((v) => {
      if (form.filterVendor && v.vendorName !== form.filterVendor) return false;
      if (form.filterCompany && v.company !== form.filterCompany) return false;
      if (form.filterPreVendor && !v.preVendor) return false;
      if (q && !`${v.vendorName} ${v.firstPq} ${v.lastPq} ${v.company}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const selectedVendors = form.selectedVendorIds
      .map((vid) => pools.find((v) => v.vendorId === vid))
      .filter(Boolean);

    return `
      <div class="screen-content">
        <div class="page-header create-sticky-header" id="create-sticky-header" style="margin-bottom:16px">
          <div>
            <div class="breadcrumb">
              <span class="breadcrumb-item" data-action="go-home">${icon.home(14)} Procurement</span>
              <span>/</span>
              <span class="breadcrumb-item" data-action="switch-tab" data-mod="pa" data-tab-id="pa-list">Purchase Approval</span>
              <span>/</span>
              <span class="breadcrumb-item is-last">Create New Purchase Approval</span>
            </div>
            <h1 class="page-title">Create New Purchase Approval</h1>
          </div>
          <div class="page-actions">
            <span class="create-sticky-meta">${selectedVendors.length} / 3 vendors selected</span>
            <button class="btn btn-text-primary" data-action="pa-cancel-form" data-tab-id="${esc(tab.id)}">Cancel</button>
            <button class="btn btn-primary" ${selectedVendors.length === 0 ? 'disabled' : ''} data-action="pa-start-comparing" data-tab-id="${esc(tab.id)}">Start Comparing</button>
          </div>
        </div>

        <div class="pa-vendor-shell">
          <div class="pa-vendor-main">
            <div style="padding:0 24px;margin-bottom:24px">
              <h3 style="margin:0 0 4px 0;font-size:16px;font-weight:700;line-height:24px">Select Your Vendors To Start Quote Comparison</h3>
              <p style="margin:0;font-size:14px;line-height:22px;color:var(--color-text-description)">Select up to 3 vendors to start the comparison</p>
            </div>

            <div style="padding:0 24px;margin-bottom:12px">
              <div class="search-box" style="width:100%;height:40px;border-radius:8px;background:#fff;border-color:var(--color-border)">
                <span style="color:var(--color-text-description);margin-right:8px;display:inline-flex">${icon.search(15)}</span>
                <input type="text" placeholder="Search PQ code, PR form no, PR doc no, item name, item description, item code." value="${esc(form.search)}" data-action="pa-vendor-search" data-tab-id="${esc(tab.id)}" />
              </div>
            </div>

            <div style="padding:0 24px;display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px">
              <span style="font-size:14px;color:var(--color-text-label, rgba(0,0,0,0.65))">Recent Quotation</span>
              <div style="display:flex;align-items:center;gap:8px">
                ${renderAntSelect({
                  id: `pa-vendor-name-${tab.id}`,
                  value: form.filterVendor || '',
                  placeholder: 'Vendor',
                  variant: 'borderless',
                  height: 32,
                  options: [{ value: '', label: 'All Vendors' }, ...pools.map((v) => ({ value: v.vendorName, label: v.vendorName }))],
                  onSelectType: 'pa-vendor-filter-vendor',
                  payload: { tabId: tab.id },
                })}
                ${renderAntSelect({
                  id: `pa-vendor-company-${tab.id}`,
                  value: form.filterCompany || '',
                  placeholder: 'All Company',
                  variant: 'borderless',
                  height: 32,
                  options: [{ value: '', label: 'All Company' }, ...COMPANIES.map((c) => ({ value: c, label: c }))],
                  onSelectType: 'pa-vendor-filter-company',
                  payload: { tabId: tab.id },
                })}
                <label style="display:inline-flex;align-items:center;gap:8px;font-size:14px;cursor:pointer;padding-left:4px">
                  <input type="checkbox" ${form.filterPreVendor ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--color-primary)" data-action="pa-vendor-filter-prevendor" data-tab-id="${esc(tab.id)}" />
                  <span>Pre Vendor</span>
                </label>
              </div>
            </div>

            <div style="border-top:1px solid var(--color-border-secondary);padding:16px 24px;flex:1">
              ${
                filtered.length === 0
                  ? `<div style="padding:48px 16px;text-align:center;color:var(--color-text-description);font-size:14px">No matching vendors found.</div>`
                  : `<div class="vendor-select-grid">
                      ${filtered
                        .map((v) => {
                          const isSel = form.selectedVendorIds.includes(v.vendorId);
                          return `
                            <div class="vendor-pick-card ${isSel ? 'is-selected' : ''}" data-action="pa-toggle-vendor" data-tab-id="${esc(tab.id)}" data-vid="${esc(v.vendorId)}">
                              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                                <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1">
                                  <span class="srv-check-box" style="flex-shrink:0;${isSel ? '' : 'background:#fff;border:1px solid #d9d9d9'}">${isSel ? icon.check(10) : ''}</span>
                                  <div style="font-weight:700;font-size:14px;line-height:22px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(v.vendorName)}</div>
                                </div>
                                ${v.preVendor ? `<span class="pre-vendor-tag">Pre Vendor</span>` : ''}
                              </div>
                              <div style="display:flex;align-items:center;gap:16px;padding-left:28px;margin-top:4px;font-size:12px;line-height:20px;color:var(--color-text-label, rgba(0,0,0,0.65))">
                                <span style="display:inline-flex;align-items:center;gap:4px">${icon.product(14)} ${esc(v.company)}</span>
                                ${v.srv ? `<span>Pre-Service</span>` : ''}
                              </div>
                              <div class="offer-split-box">
                                <div>
                                  <div style="font-size:12px;line-height:20px;color:var(--color-text)">${esc(v.firstPq)}</div>
                                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:2px">
                                    ${renderStatusDot(v.firstOrder || '1st Offer', 'blue', { blackText: true })}
                                    <span style="font-size:14px;font-weight:400;color:var(--color-text)">${fmtMoneyTight(v.firstAmount)}</span>
                                  </div>
                                </div>
                                <div style="border-left:1px dashed var(--color-border-secondary);padding-left:8px">
                                  <div style="font-size:12px;line-height:20px;color:var(--color-text)">${esc(v.lastPq)}</div>
                                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:2px">
                                    ${renderStatusDot(v.lastOrder || '2nd Offer', 'pink', { blackText: true })}
                                    <span style="font-size:14px;font-weight:400;color:var(--color-text)">${fmtMoneyTight(v.lastAmount)}</span>
                                  </div>
                                </div>
                              </div>
                            </div>`;
                        })
                        .join('')}
                    </div>`
              }
            </div>
          </div>

          <div class="pa-vendor-side">
            <h3 style="margin:0 0 12px 0;font-size:14px;font-weight:700;line-height:22px">Selected for Quote Compare</h3>
            ${
              selectedVendors.length === 0
                ? `<div style="padding:36px 12px;text-align:center;color:var(--color-text-description);font-size:13px;border:1px dashed var(--color-border-secondary);border-radius:8px">Select up to 3 vendors on the left to compare quotations.</div>`
                : selectedVendors
                    .map((v) => {
                      const isExpanded = form.expandedSelectedIds?.[v.vendorId] !== false;
                      const offerTab = form.selectedOfferTab?.[v.vendorId] || 'first';
                      const offerPq = offerTab === 'last' ? v.lastPq : v.firstPq;
                      const rawItems = offerTab === 'last' ? v.lastItems : v.firstItems;
                      const offerItems =
                        rawItems && rawItems.length
                          ? rawItems
                          : [
                              {
                                code: 'FI04000001',
                                name: 'Laptop',
                                qty: 1,
                                uom: 'Unit',
                                unitPrice: offerTab === 'last' ? v.lastAmount : v.firstAmount,
                                totalPrice: offerTab === 'last' ? v.lastAmount : v.firstAmount,
                                source: 'Direct',
                              },
                            ];
                      return `
                  <div class="pa-selected-card">
                    <div class="pa-selected-pill" data-action="pa-toggle-sel-detail" data-tab-id="${esc(tab.id)}" data-vid="${esc(v.vendorId)}">
                      <div style="display:flex;align-items:center;gap:12px;min-width:0">
                        <span style="color:var(--color-text-description);display:inline-flex">${icon.grip(12)}</span>
                        <div style="display:flex;align-items:center;gap:8px;min-width:0">
                          <button type="button" class="btn-icon-sm btn-text" style="color:#ff4d4f;width:16px;height:16px" data-action="pa-toggle-vendor" data-tab-id="${esc(tab.id)}" data-vid="${esc(v.vendorId)}" title="Remove vendor">${icon.minusCircle(12)}</button>
                          <span style="font-size:14px;color:var(--color-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(v.vendorName)}</span>
                        </div>
                      </div>
                      <span style="color:var(--color-text-description);display:inline-flex">${isExpanded ? icon.up(11) : icon.down(11)}</span>
                    </div>
                    ${
                      isExpanded
                        ? `<div class="pa-selected-body">
                            <div class="segmented" style="display:grid;grid-template-columns:1fr 1fr;width:100%;margin-bottom:10px">
                              <button type="button" class="segmented-btn ${offerTab === 'first' ? 'is-active' : ''}" data-action="pa-set-sel-offer" data-tab-id="${esc(tab.id)}" data-vid="${esc(v.vendorId)}" data-val="first">1st Offer</button>
                              <button type="button" class="segmented-btn ${offerTab === 'last' ? 'is-active' : ''}" data-action="pa-set-sel-offer" data-tab-id="${esc(tab.id)}" data-vid="${esc(v.vendorId)}" data-val="last">Last Offer</button>
                            </div>
                            <div>
                              ${offerItems
                                .map(
                                  (it) => `
                                <div class="pa-selected-item-row">
                                  <div style="min-width:0;flex:1">
                                    <div style="font-size:13px;line-height:20px">
                                      <strong>${esc(it.name)}</strong>
                                      <span style="color:var(--color-text-secondary);margin-left:6px">× ${it.qty} ${esc(it.uom)}</span>
                                    </div>
                                    <div style="font-size:12px;line-height:18px;display:flex;align-items:center;gap:8px">
                                      <span style="color:var(--color-text-description)">${esc(it.code)}</span>
                                      ${
                                        it.source && it.source !== 'Direct'
                                          ? `<span class="cell-link" data-action="open-detail-link" data-mod="pr" data-id="${esc(it.source)}">${esc(it.source)}</span>`
                                          : `<span style="color:var(--color-text-description)">No-PR</span>`
                                      }
                                    </div>
                                  </div>
                                  <span style="font-size:13px;font-weight:400;color:var(--color-text);white-space:nowrap">${fmtMoney(it.totalPrice ?? Number(it.qty || 1) * Number(it.unitPrice || 0), false)}</span>
                                </div>`
                                )
                                .join('')}
                            </div>
                            <div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--color-border-secondary);display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--color-text-description)">
                              <span>Quote: <span class="cell-link" data-action="open-detail-link" data-mod="pq" data-id="${esc(offerPq)}">${esc(offerPq)}</span></span>
                              <span>Total ${fmtMoneyTight(offerTab === 'last' ? v.lastAmount : v.firstAmount)}</span>
                            </div>
                          </div>`
                        : ''
                    }
                  </div>`;
                    })
                    .join('')
            }
          </div>
        </div>
      </div>
    `;
  }

  // Step 2: Comparison Table
  const vendors = form.compVendors;
  const canSubmit = Boolean((form.justification || '').trim() && form.proManagerName && form.items.length > 0);

  // Compute totals per vendor & offer
  const calcTotals = (v, offer) => {
    const prices = offer === 'first' ? v.firstPrices : v.lastPrices;
    const sub = form.items.reduce((s, it, idx) => s + Number(prices[idx] || 0) * Number(it.qty || 1), 0);
    const disc = v.discountType === 'amount' ? Number(v.discountVal || 0) : v.discountType === 'pct' ? (sub * Number(v.discountVal || 0)) / 100 : 0;
    const vat = ((sub - disc) * Number(v.vatPct || 0)) / 100;
    const total = Math.max(0, sub - disc + vat);
    return { sub, disc, vat, total };
  };

  // Awarded totals
  const awardedSub = form.items.reduce((s, it, idx) => {
    const v = it.awardedVendorIdx >= 0 ? vendors[it.awardedVendorIdx] : null;
    if (!v) return s;
    const p = it.awardedOffer === 'first' ? v.firstPrices[idx] : v.lastPrices[idx];
    return s + Number(p || 0) * Number(it.qty || 1);
  }, 0);
  const totalSavings = form.items.reduce((s, it, idx) => {
    const v = it.awardedVendorIdx >= 0 ? vendors[it.awardedVendorIdx] : null;
    if (!v) return s;
    const p = it.awardedOffer === 'first' ? v.firstPrices[idx] : v.lastPrices[idx];
    return s + (Number(it.previousPrice || 0) - Number(p || 0)) * Number(it.qty || 1);
  }, 0);
  const awardedOfferKeys = new Set(
    form.items.filter((it) => it.awardedVendorIdx >= 0).map((it) => `${it.awardedVendorIdx}:${it.awardedOffer}`)
  );
  const estLogistics = [...awardedOfferKeys].reduce((sum, key) => {
    const [viStr, offer] = key.split(':');
    const v = vendors[Number(viStr)];
    if (!v) return sum;
    const f = offer === 'first' ? Number(v.firstFreight || 0) : Number(v.lastFreight || 0);
    const c = offer === 'first' ? Number(v.firstClearance || 0) : Number(v.lastClearance || 0);
    return sum + f + c;
  }, 0);
  const grandTotal = awardedSub + estLogistics;

  return `
    <div class="screen-content pa-create-step2">
      <div class="page-header create-sticky-header" id="create-sticky-header" style="margin-bottom:16px">
        <div>
          <div class="breadcrumb">
            <span class="breadcrumb-item" data-action="go-home">${icon.home(14)} Procurement</span>
            <span>/</span>
            <span class="breadcrumb-item" data-action="switch-tab" data-mod="pa" data-tab-id="pa-list">Purchase Approval</span>
            <span>/</span>
            <span class="breadcrumb-item is-last">Create New Purchase Approval</span>
          </div>
          <h1 class="page-title">Create New Purchase Approval</h1>
        </div>
        <div class="page-actions">
          <button class="btn btn-text-primary" data-action="pa-cancel-form" data-tab-id="${esc(tab.id)}">Cancel</button>
          <button class="btn btn-primary-outline" data-action="pa-save-draft" data-tab-id="${esc(tab.id)}">${icon.check(13)} Save as Draft</button>
          <button class="btn btn-primary" ${!canSubmit ? 'disabled' : ''} data-action="pa-submit-form" data-tab-id="${esc(tab.id)}">${icon.check(13)} Submit</button>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;flex-wrap:wrap">
        <div class="segmented" style="${vendors.length > 0 ? 'opacity:0.55;cursor:not-allowed' : ''}">
          <button type="button" class="segmented-btn ${form.mode === 'Item' ? 'is-active' : ''}" ${vendors.length > 0 ? 'disabled style="cursor:not-allowed"' : ''} data-action="pa-set-mode" data-tab-id="${esc(tab.id)}" data-mode="Item">Item</button>
          <button type="button" class="segmented-btn ${form.mode === 'Pre-Service' ? 'is-active' : ''}" ${vendors.length > 0 ? 'disabled style="cursor:not-allowed"' : ''} data-action="pa-set-mode" data-tab-id="${esc(tab.id)}" data-mode="Pre-Service">Pre Service</button>
        </div>
        <div style="display:flex;align-items:center;gap:10px">
          ${
            vendors.length < 3
              ? `<button type="button" class="btn btn-text" data-action="pa-open-add-vendor" data-tab-id="${esc(tab.id)}">${icon.plus(13)} Add Third Vendor</button>`
              : `<button type="button" class="btn btn-text" disabled>${icon.plus(13)} Add Third Vendor</button>`
          }
          <button type="button" class="btn btn-text" data-action="pa-unselect-all" data-tab-id="${esc(tab.id)}">${icon.reload(13)} Unselect All</button>
        </div>
      </div>

      <div class="compare-table-wrap" data-scroll-key="pa-compare-create">
          <table class="compare-table">
            <thead>
              <tr>
                <th rowspan="2" style="width:36px"></th>
                <th rowspan="2" style="width:72px">Company</th>
                <th rowspan="2" style="width:120px">Item Code</th>
                <th rowspan="2" style="min-width:190px">Description</th>
                <th rowspan="2" style="width:48px">Qty</th>
                <th rowspan="2" style="width:55px">UoM</th>
                <th rowspan="2" style="min-width:88px">Previous Price</th>
                <th rowspan="2" style="min-width:110px">Target Price</th>
                <th colspan="${vendors.length}" class="hdr-first-offer">First Offer Unit Price</th>
                <th colspan="${vendors.length}" class="hdr-last-offer">Last Offer Unit Price</th>
                <th rowspan="2" style="min-width:136px">Cost Saving / Unit</th>
                <th rowspan="2" style="min-width:140px">Remark</th>
              </tr>
              <tr>
                ${vendors
                  .map(
                    (v, vi) => `
                  <th style="min-width:136px;text-align:left" class="${form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first') ? 'col-awarded' : ''}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                      <div style="min-width:0;text-align:left">
                        <div style="font-size:11px;color:var(--color-text-description);font-weight:400;line-height:15px">${esc(v.firstPq)}</div>
                        <span class="cell-link" style="font-size:12.5px;display:inline-block;text-align:left;line-height:17px" data-action="pa-open-vendor-menu" data-tab-id="${esc(tab.id)}" data-vidx="${vi}" data-offer="first">${esc(v.vendorName)}</span>
                      </div>
                      <input type="checkbox" ${form.items.length > 0 && form.items.every((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first') ? 'checked' : ''} style="accent-color:var(--color-primary);flex-shrink:0" data-action="pa-award-col" data-tab-id="${esc(tab.id)}" data-vidx="${vi}" data-offer="first" />
                    </div>
                    ${v.preVendor ? `<div style="margin-top:4px"><span class="pre-vendor-tag" style="font-size:10px;padding:1px 6px">Pre Vendor</span></div>` : ''}
                  </th>`
                  )
                  .join('')}
                ${vendors
                  .map(
                    (v, vi) => `
                  <th style="min-width:136px;text-align:left" class="${form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last') ? 'col-awarded' : ''}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                      <div style="min-width:0;text-align:left">
                        <div style="font-size:11px;color:var(--color-text-description);font-weight:400;line-height:15px">${esc(v.lastPq)}</div>
                        <span class="cell-link" style="font-size:12.5px;display:inline-block;text-align:left;line-height:17px" data-action="pa-open-vendor-menu" data-tab-id="${esc(tab.id)}" data-vidx="${vi}" data-offer="last">${esc(v.vendorName)}</span>
                      </div>
                      <input type="checkbox" ${form.items.length > 0 && form.items.every((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last') ? 'checked' : ''} style="accent-color:var(--color-primary);flex-shrink:0" data-action="pa-award-col" data-tab-id="${esc(tab.id)}" data-vidx="${vi}" data-offer="last" />
                    </div>
                    ${v.preVendor ? `<div style="margin-top:4px"><span class="pre-vendor-tag" style="font-size:10px;padding:1px 6px">Pre Vendor</span></div>` : ''}
                  </th>`
                  )
                  .join('')}
              </tr>
            </thead>
            <tbody>
              ${form.items
                .map((it, idx) => {
                  const awV = it.awardedVendorIdx >= 0 ? vendors[it.awardedVendorIdx] : null;
                  const awPrice = awV ? (it.awardedOffer === 'first' ? awV.firstPrices[idx] : awV.lastPrices[idx]) : 0;
                  const saving = awV ? Number(it.previousPrice || 0) - Number(awPrice || 0) : 0;
                  const pct = awV && it.previousPrice ? ((saving / it.previousPrice) * 100).toFixed(2) : '0.00';

                  return `
                    <tr>
                      <td style="text-align:center">${idx + 1}</td>
                      <td>${esc(it.company)}</td>
                      <td><div style="font-size:11px;color:var(--color-text-description)">${esc(it.code)}</div><strong>${esc(it.name)}</strong></td>
                      <td>${esc(it.description)}</td>
                      <td>${it.qty}</td>
                      <td>${esc(it.uom)}</td>
                      <td>${fmtMoneyTight(it.previousPrice)}</td>
                      <td><input class="input" type="number" style="min-width:86px;height:26px;font-size:12.5px;padding:2px 6px" value="${it.targetPrice}" data-action="pa-item-field" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-field="targetPrice" /></td>
                      ${vendors
                        .map((v, vi) => {
                          const isAwarded = it.awardedVendorIdx === vi && it.awardedOffer === 'first';
                          return `
                          <td class="${isAwarded ? 'col-awarded' : ''}">
                            <div style="display:flex;justify-content:space-between;align-items:center">
                              <span>${fmtMoneyTight(v.firstPrices[idx] ?? 0)}</span>
                              <input type="checkbox" ${isAwarded ? 'checked' : ''} style="accent-color:var(--color-primary)" data-action="pa-award-cell" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-vidx="${vi}" data-offer="first" />
                            </div>
                          </td>`;
                        })
                        .join('')}
                      ${vendors
                        .map((v, vi) => {
                          const isAwarded = it.awardedVendorIdx === vi && it.awardedOffer === 'last';
                          return `
                          <td class="${isAwarded ? 'col-awarded' : ''}">
                            <div style="display:flex;justify-content:space-between;align-items:center">
                              <span>${fmtMoneyTight(v.lastPrices[idx] ?? 0)}</span>
                              <input type="checkbox" ${isAwarded ? 'checked' : ''} style="accent-color:var(--color-primary)" data-action="pa-award-cell" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-vidx="${vi}" data-offer="last" />
                            </div>
                          </td>`;
                        })
                        .join('')}
                      <td>
                        <div style="font-size:12px;color:var(--color-text-secondary)">Cost of Saving</div>
                        <div><strong>${fmtMoneyTight(Math.abs(saving))}</strong> <span style="color:${saving >= 0 ? '#52c41a' : '#ff4d4f'};font-size:12px">${saving >= 0 ? '↓' : '↑'} ${Math.abs(Number(pct))}%</span></div>
                      </td>
                      <td><input class="input" style="min-width:115px;height:26px;font-size:12.5px;padding:2px 8px" placeholder="Remark" value="${esc(it.remark || '')}" data-action="pa-item-field" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-field="remark" /></td>
                    </tr>`;
                })
                .join('')}

              <tr>
                <td colspan="8" style="text-align:right;font-weight:500">Sub Total</td>
                ${vendors.map((v, vi) => `<td class="${form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first') ? 'col-awarded' : ''}">${fmtMoneyTight(calcTotals(v, 'first').sub)}</td>`).join('')}
                ${vendors.map((v, vi) => `<td class="${form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last') ? 'col-awarded' : ''}">${fmtMoneyTight(calcTotals(v, 'last').sub)}</td>`).join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td colspan="8" style="text-align:right;font-weight:500">Discount</td>
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first');
                    const d = calcTotals(v, 'first').disc;
                    return `<td class="${aw ? 'col-awarded' : ''}"><span style="color:var(--color-text-description)">${d > 0 ? `- ${fmtMoneyTight(d)}` : 'No Discount'}</span></td>`;
                  })
                  .join('')}
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last');
                    const d = calcTotals(v, 'last').disc;
                    return `<td class="${aw ? 'col-awarded' : ''}"><span style="color:var(--color-text-description)">${d > 0 ? `- ${fmtMoneyTight(d)}` : 'No Discount'}</span></td>`;
                  })
                  .join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td colspan="8" style="text-align:right;font-weight:500">VAT</td>
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first');
                    const vatVal = calcTotals(v, 'first').vat;
                    return `<td class="${aw ? 'col-awarded' : ''}">${v.vatPct ? `<div>${v.vatPct}%</div><div style="font-size:11px;color:var(--color-text-description)">≈ $ ${vatVal.toLocaleString('en-US', { maximumFractionDigits: 2 })}</div>` : `<span style="color:var(--color-text-description)">No VAT</span>`}</td>`;
                  })
                  .join('')}
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last');
                    const vatVal = calcTotals(v, 'last').vat;
                    return `<td class="${aw ? 'col-awarded' : ''}">${v.vatPct ? `<div>${v.vatPct}%</div><div style="font-size:11px;color:var(--color-text-description)">≈ $ ${vatVal.toLocaleString('en-US', { maximumFractionDigits: 2 })}</div>` : `<span style="color:var(--color-text-description)">No VAT</span>`}</td>`;
                  })
                  .join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td colspan="8" style="text-align:right;font-weight:700">Total</td>
                ${vendors.map((v, vi) => `<td class="${form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first') ? 'col-awarded' : ''}"><strong>${fmtMoneyTight(calcTotals(v, 'first').total)}</strong></td>`).join('')}
                ${vendors.map((v, vi) => `<td class="${form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last') ? 'col-awarded' : ''}"><strong>${fmtMoneyTight(calcTotals(v, 'last').total)}</strong></td>`).join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td colspan="8" style="text-align:right;font-weight:700">Total Awarded Amount</td>
                <td colspan="${vendors.length * 2}" style="font-weight:700">${fmtMoneyTight(awardedSub)}</td>
                <td colspan="2"></td>
              </tr>
              <tr>
                <td colspan="7" rowspan="3" style="text-align:center;font-weight:700">Estimated Logistics Fee</td>
                <td style="text-align:right">
                  <span style="display:inline-flex;align-items:center;gap:6px">
                    <span>Freight</span>
                    <button type="button" class="btn-icon-sm btn-text" style="color:var(--color-text-description);width:18px;height:18px" data-action="pa-toggle-logistics" data-tab-id="${esc(tab.id)}" data-field="showFreightInput" title="${form.showFreightInput ? 'Hide Freight input' : 'Add Freight fee'}">
                      ${form.showFreightInput ? icon.minusCircle(13) : icon.plusSquare(13)}
                    </button>
                  </span>
                </td>
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first');
                    return `<td class="${aw ? 'col-awarded' : ''}">
                      ${
                        form.showFreightInput
                          ? `<input class="input" type="number" min="0" style="width:100%;height:26px;font-size:12.5px" placeholder="$ 0" value="${v.firstFreight || ''}" data-action="pa-vendor-logistics" data-tab-id="${esc(tab.id)}" data-idx="${vi}" data-field="firstFreight" />`
                          : `<span style="color:var(--color-text-description)">${v.firstFreight ? fmtMoneyTight(v.firstFreight) : ''}</span>`
                      }
                    </td>`;
                  })
                  .join('')}
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last');
                    return `<td class="${aw ? 'col-awarded' : ''}">
                      ${
                        form.showFreightInput
                          ? `<input class="input" type="number" min="0" style="width:100%;height:26px;font-size:12.5px" placeholder="$ 0" value="${v.lastFreight || ''}" data-action="pa-vendor-logistics" data-tab-id="${esc(tab.id)}" data-idx="${vi}" data-field="lastFreight" />`
                          : `<span style="color:var(--color-text-description)">${v.lastFreight ? fmtMoneyTight(v.lastFreight) : ''}</span>`
                      }
                    </td>`;
                  })
                  .join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td style="text-align:right">
                  <span style="display:inline-flex;align-items:center;gap:6px">
                    <span>Clearance Agent</span>
                    <button type="button" class="btn-icon-sm btn-text" style="color:var(--color-text-description);width:18px;height:18px" data-action="pa-toggle-logistics" data-tab-id="${esc(tab.id)}" data-field="showClearanceInput" title="${form.showClearanceInput ? 'Hide Clearance Agent input' : 'Add Clearance Agent fee'}">
                      ${form.showClearanceInput ? icon.minusCircle(13) : icon.plusSquare(13)}
                    </button>
                  </span>
                </td>
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first');
                    return `<td class="${aw ? 'col-awarded' : ''}">
                      ${
                        form.showClearanceInput
                          ? `<input class="input" type="number" min="0" style="width:100%;height:26px;font-size:12.5px" placeholder="$ 0" value="${v.firstClearance || ''}" data-action="pa-vendor-logistics" data-tab-id="${esc(tab.id)}" data-idx="${vi}" data-field="firstClearance" />`
                          : `<span style="color:var(--color-text-description)">${v.firstClearance ? fmtMoneyTight(v.firstClearance) : ''}</span>`
                      }
                    </td>`;
                  })
                  .join('')}
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last');
                    return `<td class="${aw ? 'col-awarded' : ''}">
                      ${
                        form.showClearanceInput
                          ? `<input class="input" type="number" min="0" style="width:100%;height:26px;font-size:12.5px" placeholder="$ 0" value="${v.lastClearance || ''}" data-action="pa-vendor-logistics" data-tab-id="${esc(tab.id)}" data-idx="${vi}" data-field="lastClearance" />`
                          : `<span style="color:var(--color-text-description)">${v.lastClearance ? fmtMoneyTight(v.lastClearance) : ''}</span>`
                      }
                    </td>`;
                  })
                  .join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td style="text-align:right;font-weight:700">Est. Awarded Logistics Fee</td>
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first');
                    const tot = Number(v.firstFreight || 0) + Number(v.firstClearance || 0);
                    return `<td class="${aw ? 'col-awarded' : ''}"><strong>${tot ? fmtMoneyTight(tot) : ''}</strong></td>`;
                  })
                  .join('')}
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last');
                    const tot = Number(v.lastFreight || 0) + Number(v.lastClearance || 0);
                    return `<td class="${aw ? 'col-awarded' : ''}"><strong>${tot ? fmtMoneyTight(tot) : ''}</strong></td>`;
                  })
                  .join('')}
                <td colspan="2"></td>
              </tr>
              <tr style="background:#fafbe8">
                <td colspan="8" style="text-align:right;font-weight:700;font-size:15px">Total Price</td>
                <td colspan="${vendors.length * 2}" style="font-weight:700;font-size:15px">${fmtMoneyTight(grandTotal)}</td>
                <td colspan="2">
                  ${(() => {
                    const awardedPrev = form.items.reduce((s, it) => (it.awardedVendorIdx >= 0 ? s + Number(it.previousPrice || 0) * Number(it.qty || 1) : s), 0);
                    const pct = awardedPrev > 0 ? Math.abs((totalSavings / awardedPrev) * 100).toFixed(2) : '0.00';
                    return `
                      <div style="font-size:12px;color:var(--color-text-description)">Total Cost Saving</div>
                      <strong>${fmtMoneyTight(Math.abs(totalSavings))}</strong>
                      <span style="color:${totalSavings >= 0 ? '#52c41a' : '#ff4d4f'};font-size:12px"> ${totalSavings >= 0 ? '↓' : '↑'} ${pct}%</span>
                    `;
                  })()}
                </td>
              </tr>
              <tr>
                <td colspan="7" rowspan="4" style="text-align:center;font-weight:700">Non-Price Criteria</td>
                <td style="text-align:right">Delivery Lead Time</td>
                ${vendors.map((v) => `<td>${esc(v.leadTime)}</td>`).join('')}
                ${vendors.map((v) => `<td>${esc(v.leadTime)}</td>`).join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td style="text-align:right">Payment Term</td>
                ${vendors.map((v) => `<td>${esc(v.paymentTerm)}</td>`).join('')}
                ${vendors.map((v) => `<td>${esc(v.paymentTerm)}</td>`).join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td style="text-align:right">Warranty</td>
                ${vendors.map((v) => `<td>${esc(v.warranty)}</td>`).join('')}
                ${vendors.map((v) => `<td>${esc(v.warranty)}</td>`).join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td style="text-align:right">Trade Term</td>
                ${vendors.map((v) => `<td>${esc(v.tradeTerm)}</td>`).join('')}
                ${vendors.map((v) => `<td>${esc(v.tradeTerm)}</td>`).join('')}
                <td colspan="2"></td>
              </tr>
            </tbody>
          </table>
        </div>

      <div class="grid-3-resp" style="margin-bottom:16px">
        <div class="info-card">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:8px">Awarded Recommendation and Justification <span style="color:#ff4d4f">*</span></div>
          <textarea class="textarea" style="min-height:92px" placeholder="Share why you think this recommendation makes sense and what justifies it." data-action="pa-form-text" data-tab-id="${esc(tab.id)}" data-field="justification">${esc(form.justification)}</textarea>
        </div>

        <div class="info-card">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:8px">PRO Unit Manager <span style="color:#ff4d4f">*</span></div>
          <div style="font-size:12px;color:var(--color-text-description);margin-bottom:10px">Example : Company OFL, OFL approval</div>
          <div class="ant-radio-group">
            ${PRO_MANAGERS.map(
              (m) => {
                const isSel = form.proManagerName === m.name;
                return `
              <label class="ant-radio-wrapper">
                <span class="ant-radio ${isSel ? 'ant-radio-checked' : ''}">
                  <input type="radio" name="proMgr-${esc(tab.id)}" value="${esc(m.name)}" ${isSel ? 'checked' : ''} data-action="pa-set-manager" data-tab-id="${esc(tab.id)}" />
                  <span class="ant-radio-inner"></span>
                </span>
                <span style="display:flex;flex-direction:column;gap:1px;line-height:1.25">
                  <span>${esc(m.name)}</span>
                  ${m.title ? `<span style="font-size:11px;color:var(--color-text-description)">${esc(m.title)}</span>` : ''}
                </span>
              </label>`;
              }
            ).join('')}
          </div>
        </div>

        <div class="info-card">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:8px">Request's Function Manager</div>
          ${
            form.items.some((it) => it.awardedVendorIdx >= 0)
              ? `<div style="font-size:13px"><strong>ICT (OFL):</strong> 000183 - Seth Pisal Kauv, 000183 - Seth Pisal Kauv</div>`
              : `<div style="font-size:13px;color:var(--color-text-description)">Please select a vendor quotation in the comparison table first.</div>`
          }
        </div>
      </div>

      <div class="upload-zone" data-action="trigger-file-input" data-input-id="pa-file-input-${esc(tab.id)}">
        <input type="file" id="pa-file-input-${esc(tab.id)}" multiple accept=".pdf,.png,.jpg,.jpeg" style="display:none" data-action="pa-upload-files" data-tab-id="${esc(tab.id)}" />
        <img src="${ASSETS.ui.uploadFile}" alt="" />
        <div style="font-weight:700">Upload Attachment</div>
        <div style="font-size:14px;color:var(--color-text-secondary)">Drag and drop here or <span style="color:var(--color-link);text-decoration:underline">Click to choose file</span> (4 MB Max) Support PDF, PNG, JPG.</div>
      </div>
    </div>
  `;
}

/* ==================== PA DETAIL & QUICK VIEW ==================== */
export function renderPADetailBody(pa, { isDrawer = false } = {}) {
  const subKey = isDrawer ? `drawer:pa:${pa.id}` : `pa:${pa.id}`;
  const activeSub = state.detailSubTab[subKey] || 'summary';
  const canApprovePA = state.currentUser?.role !== 'officer';
  const canClaim = canApprovePA && pa.status === 'Pending' && !pa.claimedBy;
  const isClaimed = canApprovePA && pa.status === 'Pending' && Boolean(pa.claimedBy);

  return `
    ${
      !isDrawer
        ? `<div class="page-header" style="margin-bottom:16px">
            <div>
              <div class="breadcrumb">
                <span class="breadcrumb-item" data-action="go-home">${icon.home(14)} Procurement</span>
                <span>/</span>
                <span class="breadcrumb-item" data-action="switch-tab" data-mod="pa" data-tab-id="pa-list">Purchase Approval</span>
                <span>/</span>
                <span class="breadcrumb-item is-last">${esc(pa.status === 'Drafted' ? 'Drafted' : pa.code)}</span>
              </div>
              <div class="page-title-row">
                <h1 class="page-title">${esc(pa.status === 'Drafted' ? 'Drafted' : pa.code)}</h1>
                ${pa.status !== 'Drafted' ? `<button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(pa.code)}">${icon.copy(14)}</button>` : ''}
                ${renderStatusDot(pa.status)}
              </div>
              <div style="display:flex;gap:14px;font-size:13px;color:var(--color-text-secondary);margin-top:4px">
                <span>Created by <strong>${esc(pa.createdBy)}</strong></span>
                <span>${icon.calendar(13)} Created <strong>${esc(pa.createDate)}</strong></span>
              </div>
              ${
                isClaimed
                  ? `<div class="claim-banner" style="margin-top:8px"><img src="${ASSETS.avatarAdmin}" alt="" /><span>You have claimed this task.</span></div>`
                  : ''
              }
            </div>
            <div class="page-actions">
              ${canClaim ? `<button class="btn btn-primary" data-action="pa-confirm-claim" data-id="${esc(pa.id)}">${icon.checkCircle(14)} Claim</button>` : ''}
              ${
                isClaimed
                  ? `<button class="btn btn-text-primary" data-action="pa-confirm-unclaim" data-id="${esc(pa.id)}">${icon.close(12)} Unclaim</button>
                     <button class="btn btn-danger-outline" data-action="pa-open-approval" data-id="${esc(pa.id)}" data-mode="reject">${icon.closeCircle(14)} Reject</button>
                     <button class="btn btn-primary" data-action="pa-open-approval" data-id="${esc(pa.id)}" data-mode="approve">${icon.checkCircle(14)} Reviewed</button>`
                  : ''
              }
              <button class="btn" data-action="row-menu-action" data-menu-act="view-flow" data-mod="pa" data-id="${esc(pa.id)}" title="View Flow" aria-label="View Flow">${icon.partition(14)}<span>View Flow</span></button>
              <button class="btn btn-icon" data-action="open-row-menu" data-mod="pa" data-id="${esc(pa.id)}">${icon.ellipsis(14)}</button>
            </div>
          </div>`
        : `<div style="margin-bottom:12px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
              <div class="page-title-row">
                <h2 style="margin:0;font-size:20px;font-weight:700">
                  <span class="cell-link" data-action="drawer-open-full" data-mod="pa" data-id="${esc(pa.id)}" title="Open Detail Page">${esc(pa.status === 'Drafted' ? 'Drafted' : pa.code)}</span>
                </h2>
                ${pa.status !== 'Drafted' ? `<button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(pa.code)}" title="Copy">${icon.copy(13)}</button>` : ''}
                ${renderStatusDot(pa.status)}
              </div>
              <div class="page-actions">
                ${canClaim ? `<button class="btn btn-primary" data-action="pa-confirm-claim" data-id="${esc(pa.id)}">${icon.checkCircle(14)} Claim</button>` : ''}
                ${
                  isClaimed
                    ? `<button class="btn btn-text-primary" data-action="pa-confirm-unclaim" data-id="${esc(pa.id)}">${icon.close(12)} Unclaim</button>
                       <button class="btn btn-danger-outline" data-action="pa-open-approval" data-id="${esc(pa.id)}" data-mode="reject">${icon.closeCircle(14)} Reject</button>
                       <button class="btn btn-primary" data-action="pa-open-approval" data-id="${esc(pa.id)}" data-mode="approve">${icon.checkCircle(14)} Reviewed</button>`
                    : ''
                }
                <button class="btn" data-action="row-menu-action" data-menu-act="view-flow" data-mod="pa" data-id="${esc(pa.id)}" title="View Flow" aria-label="View Flow">${icon.partition(14)}<span>View Flow</span></button>
              <button class="btn btn-icon" data-action="open-row-menu" data-mod="pa" data-id="${esc(pa.id)}">${icon.ellipsis(14)}</button>
              </div>
            </div>
            ${
              isClaimed
                ? `<div class="claim-banner" style="margin-top:8px"><img src="${ASSETS.avatarAdmin}" alt="" /><span>You have claimed this task.</span></div>`
                : ''
            }
          </div>`
    }

    <div class="detail-top-grid">
      <div class="info-card">
        <div class="info-kv-grid">
          <div class="info-k info-k-bar"><strong>Requester</strong></div>
          <div>${esc(pa.requesterName)} ${esc(pa.requesterId)} ${esc(pa.requesterRole)}</div>
          <div class="info-k">Company / Function :</div>
          <div class="info-v-muted">${esc(pa.requesterFunc)}, ${esc(pa.company)}</div>
          <div class="info-k">Expected Date :</div>
          <div class="info-v-muted">${esc(pa.expectedDate)}</div>
          <div class="info-k">Contact :</div>
          <div><a href="tel:${esc(pa.requesterPhone)}">${icon.phone(12)} ${esc(pa.requesterPhone)}</a></div>
        </div>
      </div>

      <div class="info-card">
        <div class="info-kv-grid">
          <div class="info-k info-k-bar"><strong>Sub Function Propose</strong></div>
          <div>Assigned to ${esc(pa.assignedTo)} &nbsp; <span class="status-dot-wrap"><span class="status-dot dot-green"></span><span class="text-status-green">Active</span></span></div>
          <div class="info-k">Task Started Date</div>
          <div class="info-v-muted">${esc(pa.expectedDate)} ${format12hTime('10:55:11')}</div>
          <div class="info-k">Task End Date</div>
          <div class="info-v-muted">${esc(pa.expectedDate)} ${format12hTime('10:55:11')}</div>
        </div>
      </div>
    </div>

    <div class="detail-tabs">
      ${[
        { key: 'summary', label: 'Summary', ic: icon.form(14) },
        { key: 'comparison', label: 'Comparison Detail', ic: icon.product(14) },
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
      activeSub === 'summary'
        ? `
      <div class="split-reason-card">
        <div class="split-reason-col">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:6px">Remark and Justification</div>
          <div>${esc(pa.justification)}</div>
        </div>
        <div class="split-reason-col">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:6px">PRO Unit Manager</div>
          <div>${esc(pa.proManager?.name)} - ${esc(pa.proManager?.code)}</div>
        </div>
      </div>

      <div class="section-card">
        <table class="line-table">
          <thead>
            <tr>
              <th style="width:40px"></th>
              <th style="width:72px">Company</th>
              <th style="width:105px">Source</th>
              <th style="width:130px">Item Code</th>
              <th>Description</th>
              <th style="width:55px">Qty</th>
              <th style="width:65px">UoM</th>
              <th style="width:140px">Chosen Vendor</th>
              <th style="width:95px;text-align:right">Unit Price</th>
              <th style="width:100px">Budget Code</th>
              <th style="width:100px;text-align:right">Total Price</th>
            </tr>
          </thead>
          <tbody>
            ${pa.summaryItems
              .map(
                (it, idx) => `
              <tr>
                <td style="text-align:center">${idx + 1}</td>
                <td>${esc(it.company)}</td>
                <td><span class="cell-link" data-action="open-detail-link" data-mod="pr" data-id="${esc(it.source)}">${esc(it.source)}</span></td>
                <td><div style="font-size:12px;color:var(--color-text-description)">${esc(it.code)}</div><strong>${esc(it.name)}</strong></td>
                <td>${esc(it.description)}</td>
                <td>${it.qty}</td>
                <td>${esc(it.uom)}</td>
                <td>
                  <div class="cell-link" data-action="open-detail-link" data-mod="pq" data-id="${esc(it.chosenPq)}">${esc(it.chosenPq)}</div>
                  <div>${esc(it.chosenVendor)}</div>
                </td>
                <td style="text-align:right">${fmtMoney(it.unitPrice, false)}</td>
                <td>${esc(it.budgetCode || '-')}</td>
                <td style="text-align:right;font-weight:500">${fmtMoney(it.totalPrice, false)}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
        ${renderDetailSummaryFooter({
          subTotal: pa.subTotalDue,
          discountPct: pa.discountPct,
          discountAmt: pa.discountAmt,
          vatPct: pa.vatPct,
          totalDue: pa.totalPrice,
        })}
      </div>
    `
        : activeSub === 'comparison'
        ? (() => {
            const cVendors = pa.compVendors || [];
            const calcD = (v, offer) => {
              const prices = offer === 'first' ? v.firstPrices || [] : v.lastPrices || [];
              const sub = (pa.summaryItems || []).reduce((s, it, idx) => s + Number(prices[idx] ?? it.unitPrice ?? 0) * Number(it.qty || 1), 0);
              const disc = v.discountType === 'amount' ? Number(v.discountVal || 0) : v.discountType === 'pct' ? (sub * Number(v.discountVal || 0)) / 100 : 0;
              const vat = ((sub - disc) * Number(v.vatPct || 0)) / 100;
              const total = Math.max(0, sub - disc + vat);
              return { sub, disc, vat, total };
            };
            const totPrev = (pa.summaryItems || []).reduce((s, it) => s + Number(it.previousPrice || it.unitPrice || 0) * Number(it.qty || 1), 0);
            const totSave = (pa.summaryItems || []).reduce((s, it) => s + (Number(it.previousPrice || it.unitPrice || 0) - Number(it.unitPrice || 0)) * Number(it.qty || 1), 0);
            const totPct = totPrev > 0 ? Math.abs((totSave / totPrev) * 100).toFixed(2) : '0.00';
            return `
      <div class="compare-table-wrap" data-scroll-key="pa-compare-detail">
        <table class="compare-table">
          <thead>
            <tr>
              <th rowspan="2" style="width:36px"></th>
              <th rowspan="2" style="width:72px">Company</th>
              <th rowspan="2" style="width:120px">Item Code</th>
              <th rowspan="2" style="min-width:190px">Description</th>
              <th rowspan="2" style="width:48px">Qty</th>
              <th rowspan="2" style="width:55px">UoM</th>
              <th rowspan="2" style="min-width:88px">Previous Price</th>
              <th rowspan="2" style="min-width:88px">Target Price</th>
              <th colspan="${cVendors.length}" class="hdr-first-offer">First Offer Unit Price</th>
              <th colspan="${cVendors.length}" class="hdr-last-offer">Last Offer Unit Price</th>
              <th rowspan="2" style="min-width:130px">Cost Saving / Unit</th>
              <th rowspan="2" style="min-width:110px">Remark</th>
            </tr>
            <tr>
              ${cVendors.map((v, vi) => `<th style="text-align:left" class="${(pa.summaryItems || []).some((it) => (it.awardedVendorIdx ?? 1) === vi && it.awardedOffer === 'first') ? 'col-awarded' : ''}"><div style="font-size:11px;color:var(--color-text-description);font-weight:400">${esc(v.firstPq)}</div><span class="cell-link" style="font-size:12.5px">${esc(v.vendorName)}</span></th>`).join('')}
              ${cVendors.map((v, vi) => `<th style="text-align:left" class="${(pa.summaryItems || []).some((it) => (it.awardedVendorIdx ?? 1) === vi && (it.awardedOffer || 'last') === 'last') ? 'col-awarded' : ''}"><div style="font-size:11px;color:var(--color-text-description);font-weight:400">${esc(v.lastPq)}</div><span class="cell-link" style="font-size:12.5px">${esc(v.vendorName)}</span></th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${(pa.summaryItems || [])
              .map((it, idx) => {
                const awVi = it.awardedVendorIdx ?? 1;
                const awOff = it.awardedOffer || 'last';
                const awSav = Number(it.previousPrice || it.unitPrice || 0) - Number(it.unitPrice || 0);
                const awPct = it.previousPrice ? Math.abs((awSav / it.previousPrice) * 100).toFixed(2) : '0.00';
                return `
              <tr>
                <td style="text-align:center">${idx + 1}</td>
                <td>${esc(it.company || pa.company)}</td>
                <td>${esc(it.code)}<br/><strong>${esc(it.name)}</strong></td>
                <td>${esc(it.description)}</td>
                <td>${it.qty}</td>
                <td>${esc(it.uom || 'Unit')}</td>
                <td>${fmtMoneyTight(it.previousPrice || it.unitPrice)}</td>
                <td>${fmtMoneyTight(it.targetPrice || it.unitPrice)}</td>
                ${cVendors.map((v, vi) => {
                  const isAw = vi === awVi && awOff === 'first';
                  return `<td class="${isAw ? 'col-awarded' : ''}">${fmtMoneyTight(v.firstPrices?.[idx] ?? it.unitPrice)} ${isAw ? '✓' : ''}</td>`;
                }).join('')}
                ${cVendors.map((v, vi) => {
                  const isAw = vi === awVi && awOff === 'last';
                  return `<td class="${isAw ? 'col-awarded' : ''}">${fmtMoneyTight(v.lastPrices?.[idx] ?? it.unitPrice)} ${isAw ? '✓' : ''}</td>`;
                }).join('')}
                <td>
                  <div style="font-size:12px;color:var(--color-text-secondary)">Cost of Saving</div>
                  <div><strong>${fmtMoneyTight(Math.abs(awSav))}</strong> <span style="color:${awSav >= 0 ? '#52c41a' : '#ff4d4f'};font-size:12px">${awSav >= 0 ? '↓' : '↑'} ${awPct}%</span></div>
                </td>
                <td>${esc(it.remark || '')}</td>
              </tr>`;
              })
              .join('')}
            <tr>
              <td colspan="8" style="text-align:right;font-weight:500">Sub Total</td>
              ${cVendors.map((v) => `<td>${fmtMoneyTight(calcD(v, 'first').sub)}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${fmtMoneyTight(calcD(v, 'last').sub)}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td colspan="8" style="text-align:right;font-weight:500">Discount</td>
              ${cVendors.map((v) => { const d = calcD(v, 'first').disc; return `<td><span style="color:var(--color-text-description)">${d > 0 ? `- ${fmtMoneyTight(d)}` : 'No Discount'}</span></td>`; }).join('')}
              ${cVendors.map((v, vi) => { const d = calcD(v, 'last').disc; return `<td class="${vi === 1 ? 'col-awarded' : ''}"><span style="color:var(--color-text-description)">${d > 0 ? `- ${fmtMoneyTight(d)}` : 'No Discount'}</span></td>`; }).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td colspan="8" style="text-align:right;font-weight:500">VAT</td>
              ${cVendors.map((v) => `<td>${v.vatPct ? `${v.vatPct}% <span style="color:var(--color-text-description)">≈ ${fmtMoneyTight(calcD(v, 'first').vat)}</span>` : `<span style="color:var(--color-text-description)">No VAT</span>`}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${v.vatPct ? `${v.vatPct}% <span style="color:var(--color-text-description)">≈ ${fmtMoneyTight(calcD(v, 'last').vat)}</span>` : `<span style="color:var(--color-text-description)">No VAT</span>`}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td colspan="8" style="text-align:right;font-weight:700">Total</td>
              ${cVendors.map((v) => `<td><strong>${fmtMoneyTight(calcD(v, 'first').total)}</strong></td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}"><strong>${fmtMoneyTight(calcD(v, 'last').total)}</strong></td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td colspan="8" style="text-align:right;font-weight:700">Total Awarded Amount</td>
              <td colspan="${cVendors.length * 2}" style="font-weight:700">${fmtMoneyTight(pa.totalPrice)}</td>
              <td colspan="2"></td>
            </tr>
            <tr>
              <td colspan="7" rowspan="3" style="text-align:center;font-weight:700">Estimated Logistics Fee</td>
              <td style="text-align:right">Freight</td>
              ${cVendors.map((v) => `<td>${v.firstFreight ? fmtMoneyTight(v.firstFreight) : ''}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${v.lastFreight ? fmtMoneyTight(v.lastFreight) : ''}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td style="text-align:right">Clearance Agent</td>
              ${cVendors.map((v) => `<td>${v.firstClearance ? fmtMoneyTight(v.firstClearance) : ''}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${v.lastClearance ? fmtMoneyTight(v.lastClearance) : ''}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td style="text-align:right;font-weight:700">Est. Awarded Logistics Fee</td>
              ${cVendors.map((v) => `<td>${(Number(v.firstFreight || 0) + Number(v.firstClearance || 0)) ? fmtMoneyTight(Number(v.firstFreight || 0) + Number(v.firstClearance || 0)) : ''}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${(Number(v.lastFreight || 0) + Number(v.lastClearance || 0)) ? fmtMoneyTight(Number(v.lastFreight || 0) + Number(v.lastClearance || 0)) : ''}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr style="background:#fafbe8">
              <td colspan="8" style="text-align:right;font-weight:700;font-size:15px">Total Price</td>
              <td colspan="${cVendors.length * 2}" style="font-weight:700;font-size:15px">${fmtMoneyTight(pa.totalPrice)}</td>
              <td colspan="2">
                <div style="font-size:12px;color:var(--color-text-description)">Total Cost Saving</div>
                <strong>${fmtMoneyTight(Math.abs(totSave))}</strong>
                <span style="color:${totSave >= 0 ? '#52c41a' : '#ff4d4f'};font-size:12px"> ${totSave >= 0 ? '↓' : '↑'} ${totPct}%</span>
              </td>
            </tr>
            <tr>
              <td colspan="7" rowspan="4" style="text-align:center;font-weight:700">Non-Price Criteria</td>
              <td style="text-align:right">Delivery Lead Time</td>
              ${cVendors.map((v) => `<td>${esc(v.leadTime || '-')}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${esc(v.leadTime || '-')}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td style="text-align:right">Payment Term</td>
              ${cVendors.map((v) => `<td>${esc(v.paymentTerm || '-')}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${esc(v.paymentTerm || '-')}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td style="text-align:right">Warranty</td>
              ${cVendors.map((v) => `<td>${esc(v.warranty || '-')}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${esc(v.warranty || '-')}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td style="text-align:right">Trade Term</td>
              ${cVendors.map((v) => `<td>${esc(v.tradeTerm || '-')}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${esc(v.tradeTerm || '-')}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
          })()
        : activeSub === 'activities'
        ? renderActivityTimeline(pa.activities)
        : `
      <div class="detail-attachment-pane">
        ${
          !pa.attachments || pa.attachments.length === 0
            ? renderEmptyState('No attachments')
            : pa.attachments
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

export function renderPADetail(tab) {
  const pa = getRecord('pa', tab.recordId);
  if (!pa) return `<div class="screen-content"><p>Purchase Approval not found.</p></div>`;
  return `<div class="screen-content">${renderPADetailBody(pa, { isDrawer: false })}</div>`;
}

/* ==================== PA MODALS ==================== */
export function renderPAVendorColMenu() {
  const vm = state.vendorColMenu;
  if (!vm) return '';
  const form = ensurePAFormState(vm.tabId);
  const canRemove = (form.compVendors || []).length >= 3;
  const top = Math.min(window.innerHeight - 200, vm.y);
  const left = Math.max(12, Math.min(window.innerWidth - 230, vm.x));

  return `
    <div class="floating-menu" id="vendor-col-menu" style="top:${Math.max(40, top)}px;left:${left}px;width:210px">
      <button class="menu-item" data-action="pa-vendor-menu-act" data-act="info">${icon.infoCircle(14)} <span>Info</span></button>
      <button class="menu-item" data-action="pa-vendor-menu-act" data-act="switch-pos">${icon.swap(14)} <span>Switch Offer Position</span></button>
      <button class="menu-item" data-action="pa-vendor-menu-act" data-act="change-quote">${icon.form(14)} <span>Change Vendor Quote</span></button>
      <button class="menu-item" data-action="pa-vendor-menu-act" data-act="change">${icon.reload(14)} <span>Change Vendor</span></button>
      ${
        canRemove
          ? `<button class="menu-item is-danger" data-action="pa-vendor-menu-act" data-act="remove">${icon.trash(14)} <span>Remove Vendor</span></button>`
          : ''
      }
    </div>
  `;
}

export function renderPAVendorInfoModal(modal) {
  const form = ensurePAFormState(modal.tabId);
  const v = (form.compVendors || [])[modal.vidx];
  if (!v) return '';
  const pqId = modal.offer === 'last' ? v.lastPq : v.firstPq;
  const pq = getRecord('pq', pqId) || state.pqs.find((q) => q.vendorName === v.vendorName);
  if (!pq) return '';
  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:980px">
        <div class="modal-header">
          <h3 class="modal-title">${esc(pq.quoteNo)} — Quotation Detail</h3>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body" style="max-height:78vh;overflow-y:auto">
          ${renderPQDetailBody(pq, { isDrawer: true })}
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-primary" data-action="close-modal">Close</button>
        </div>
      </div>
    </div>
  `;
}

export function renderPAVendorQuoteModal(modal) {
  const form = ensurePAFormState(modal.tabId);
  const v = (form.compVendors || [])[modal.vidx];
  if (!v) return '';
  const isLast = modal.offer === 'last';
  const currentPqNo = isLast ? v.lastPq : v.firstPq;
  const selectedInCompare = new Set([v.firstPq, v.lastPq].filter(Boolean));

  const orderRank = (o) => {
    const m = String(o || '').match(/(\d+)/);
    return m ? Number(m[1]) : 99;
  };
  const currentPq = state.pqs.find((q) => q.quoteNo === currentPqNo);
  const allVendorQuotes = state.pqs
    .filter((q) => q.vendorName === v.vendorName && q.status !== 'Voided')
    .sort((a, b) => {
      const diff = orderRank(a.quoteOrder) - orderRank(b.quoteOrder);
      if (diff !== 0) return diff;
      if (selectedInCompare.has(a.quoteNo) && !selectedInCompare.has(b.quoteNo)) return -1;
      if (!selectedInCompare.has(a.quoteNo) && selectedInCompare.has(b.quoteNo)) return 1;
      if (currentPq) {
        const aSameSrc = a.source === currentPq.source ? 0 : 1;
        const bSameSrc = b.source === currentPq.source ? 0 : 1;
        if (aSameSrc !== bSameSrc) return aSameSrc - bSameSrc;
      }
      return String(a.quoteNo || '').localeCompare(String(b.quoteNo || ''));
    });

  // Deduplicate by quoteOrder so each quote order appears only once
  const seenOrders = new Set();
  const vendorQuotes = [];
  for (const q of allVendorQuotes) {
    const key = q.quoteOrder || q.quoteNo;
    if (seenOrders.has(key)) continue;
    seenOrders.add(key);
    vendorQuotes.push(q);
  }

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:680px">
        <div class="modal-header">
          <h3 class="modal-title">Change Vendor Quote — ${esc(v.vendorName)} (${isLast ? 'Last Offer' : 'First Offer'})</h3>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body" style="max-height:70vh;overflow-y:auto" data-scroll-key="pa-vendor-quote-body">
          ${
            vendorQuotes.length === 0
              ? `<div style="padding:32px;text-align:center;color:var(--color-text-description)">No quotations found for ${esc(v.vendorName)}.</div>`
              : `<div style="display:flex;flex-direction:column;gap:8px">
                  ${vendorQuotes
                    .map((q) => {
                      const isAlreadySelected = selectedInCompare.has(q.quoteNo);
                      const isCurrent = q.quoteNo === currentPqNo;
                      const orderColor = q.quoteOrder === '1st Offer' ? 'blue' : 'pink';
                      return `
                        <div class="vendor-pick-card ${isAlreadySelected ? 'is-disabled' : ''}" data-action="${isAlreadySelected ? '' : 'pa-pick-vendor-quote'}" data-pq-id="${esc(q.id)}">
                          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
                            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                              <strong style="font-size:14px">${esc(q.quoteNo)}</strong>
                              ${renderStatusDot(q.quoteOrder, orderColor, { blackText: true })}
                              <span style="font-size:12px;color:var(--color-text-description)">Source: ${esc(q.source && q.source !== 'Direct' ? q.source : 'No-PR')}</span>
                            </div>
                            <div style="display:flex;align-items:center;gap:8px">
                              ${
                                isAlreadySelected
                                  ? `<span class="pre-vendor-tag" style="background:#f5f5f5;color:rgba(0,0,0,0.45);border:1px solid #d9d9d9">${isCurrent ? 'Current' : 'Selected'}</span>`
                                  : ''
                              }
                              <strong style="font-size:14px">${fmtMoneyTight(q.amountDue)}</strong>
                            </div>
                          </div>
                          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--color-text-description);margin-top:6px">
                            <span>Issued: ${esc(q.issuedDate)} · ${(q.items || []).length} item${(q.items || []).length === 1 ? '' : 's'}</span>
                            <span>${esc(q.status)}</span>
                          </div>
                        </div>`;
                    })
                    .join('')}
                </div>`
          }
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" data-action="close-modal">Cancel</button>
        </div>
      </div>
    </div>
  `;
}

export function renderPAVendorModal(modal) {
  const tabId = modal.tabId;
  const form = ensurePAFormState(tabId);
  const allPools = buildVendorQuotePools();
  const curName = state.currentUser?.name || 'Admin Admin';
  const q = (modal.search || '').trim().toLowerCase();
  const pools = allPools.filter((v) => {
    if (modal.filterCompany && v.company !== modal.filterCompany) return false;
    if (modal.filterPreVendor && !v.preVendor) return false;
    if (modal.filterCreatedByMe && !(v.quotes || []).some((pq) => pq.createdBy === curName)) return false;
    if (q) {
      const itemText = (v.quotes || [])
        .flatMap((pq) => (pq.items || []).map((it) => `${it.code || ''} ${it.name || ''} ${it.description || ''}`))
        .join(' ');
      const hay = `${v.vendorName} ${v.company} ${v.firstPq} ${v.lastPq} ${v.prSource || ''} ${itemText}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const isChange = modal.mode === 'change';
  const existingIds = form.compVendors.map((v) => v.vendorId);
  const pickedIds = modal.selectedIds || [];

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:768px;height:680px;max-height:85vh">
        <div class="modal-header">
          <h3 class="modal-title">${isChange ? 'Change Vendor' : 'Add Vendor'}</h3>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div style="padding:12px 24px;border-bottom:1px solid var(--color-border-secondary);display:flex;gap:10px;align-items:center;flex-wrap:wrap">
          <div class="search-box" style="flex:1;min-width:220px;height:34px;border-radius:6px;background:#fff;border-color:var(--color-border)">
            <span style="color:var(--color-text-description);margin-right:8px;display:inline-flex">${icon.search(14)}</span>
            <input type="text" placeholder="Search vendor, PQ code, PR source, item..." value="${esc(modal.search || '')}" data-action="pa-modal-vendor-search" />
          </div>
          ${renderAntSelect({
            id: 'pa-modal-vendor-company',
            value: modal.filterCompany || '',
            placeholder: 'All Company',
            variant: 'outlined',
            height: 34,
            options: [{ value: '', label: 'All Company' }, ...COMPANIES.map((c) => ({ value: c, label: c }))],
            onSelectType: 'pa-modal-filter-company',
          })}
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;white-space:nowrap">
            <input type="checkbox" ${modal.filterPreVendor ? 'checked' : ''} style="width:15px;height:15px;accent-color:var(--color-primary)" data-action="pa-modal-filter-prevendor" />
            <span>Pre Vendor</span>
          </label>
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;white-space:nowrap">
            <input type="checkbox" ${modal.filterCreatedByMe ? 'checked' : ''} style="width:15px;height:15px;accent-color:var(--color-primary)" data-action="pa-modal-filter-createdbyme" />
            <span>Created by me</span>
          </label>
        </div>
        <div class="modal-body" data-scroll-key="pa-vendor-modal-body" style="overflow-y:auto">
          ${
            pools.length === 0
              ? renderEmptyState('No matching vendors', 'Try adjusting your search or filters.')
              : `<div class="vendor-select-grid">
            ${pools
              .map((v) => {
                const alreadyAdded = !isChange && existingIds.includes(v.vendorId);
                const isSelected = isChange ? modal.selectedVid === v.vendorId : pickedIds.includes(v.vendorId);
                return `
                  <div class="vendor-pick-card ${isSelected ? 'is-selected' : ''} ${alreadyAdded ? 'is-disabled' : ''}" data-action="${alreadyAdded ? '' : 'pa-modal-pick-vendor'}" data-vid="${esc(v.vendorId)}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                      <div style="display:flex;align-items:center;gap:8px">
                        ${!isChange ? `<input type="checkbox" ${alreadyAdded || isSelected ? 'checked' : ''} ${alreadyAdded ? 'disabled' : ''} style="width:15px;height:15px;accent-color:var(--color-primary);cursor:${alreadyAdded ? 'not-allowed' : 'pointer'}" />` : ''}
                        <strong>${esc(v.vendorName)}</strong>
                      </div>
                      <div style="display:flex;gap:6px;align-items:center">
                        ${alreadyAdded ? `<span class="pre-vendor-tag" style="background:#f5f5f5;color:rgba(0,0,0,0.45);border-color:#d9d9d9">Added</span>` : ''}
                        ${v.preVendor ? `<span class="pre-vendor-tag">Pre Vendor</span>` : ''}
                      </div>
                    </div>
                    <div style="display:flex;align-items:center;gap:4px;font-size:12px;color:var(--color-text-description);padding-left:24px;margin-top:2px">${icon.product(14)} ${esc(v.company)}</div>
                    <div class="offer-split-box">
                      <div>
                        <div style="font-size:12px;color:var(--color-text)">${esc(v.firstPq)}</div>
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:2px">
                          ${renderStatusDot(v.firstOrder || '1st Offer', 'blue', { blackText: true })}
                          <span style="font-size:14px;font-weight:400;color:var(--color-text)">${fmtMoneyTight(v.firstAmount)}</span>
                        </div>
                      </div>
                      <div style="border-left:1px dashed var(--color-border-secondary);padding-left:8px">
                        <div style="font-size:12px;color:var(--color-text)">${esc(v.lastPq)}</div>
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:2px">
                          ${renderStatusDot(v.lastOrder || '2nd Offer', 'pink', { blackText: true })}
                          <span style="font-size:14px;font-weight:400;color:var(--color-text)">${fmtMoneyTight(v.lastAmount)}</span>
                        </div>
                      </div>
                    </div>
                  </div>`;
              })
              .join('')}
          </div>`
          }
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" data-action="close-modal">Cancel</button>
          ${
            !isChange
              ? `<button type="button" class="btn btn-primary" ${pickedIds.length === 0 ? 'disabled' : ''} data-action="pa-modal-commit-vendors">Add Selected (${pickedIds.length})</button>`
              : ''
          }
        </div>
      </div>
    </div>
  `;
}

export function renderPAApprovalModal(modal) {
  const pa = getRecord('pa', modal.id);
  if (!pa) return '';
  const isReject = modal.mode === 'reject';

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:576px">
        <div class="modal-header">
          <h3 class="modal-title">${esc(pa.code)} Approval</h3>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body">
          <div class="segmented" style="margin-bottom:14px">
            <button type="button" class="segmented-btn ${modal.tab === 'approval' ? 'is-active' : ''}" data-action="approval-modal-tab" data-tab="approval">Approval</button>
            <button type="button" class="segmented-btn ${modal.tab === 'activities' ? 'is-active' : ''}" data-action="approval-modal-tab" data-tab="activities">Activities</button>
          </div>
          ${
            modal.tab === 'approval'
              ? `<div class="info-card" style="margin-bottom:14px">
                  <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:6px">Justification</div>
                  <div>${esc(pa.justification)}</div>
                </div>`
              : `<div style="max-height:240px;overflow-y:auto;margin-bottom:14px">
                  ${pa.activities
                    .map(
                      (act) => `
                    <div class="activity-card">
                      ${act.status ? `<div style="margin-bottom:4px">${renderStatusDot(act.status)}</div>` : ''}
                      <div class="activity-title">${esc(act.title)}</div>
                      <div class="activity-meta"><span>${esc(act.actor)}</span><span>${esc(act.time)}</span></div>
                      <div class="activity-comment">${icon.arrowRightCircle(14)} <span>${esc(act.comment)}</span></div>
                    </div>`
                    )
                    .join('')}
                </div>`
          }
          <div class="form-field" style="margin-bottom:0">
            <label class="form-label"><span class="req">*</span> Approval Comment</label>
            <textarea class="textarea" style="min-height:110px" maxlength="500" placeholder="Check and Approved" data-action="approval-modal-comment">${esc(modal.comment || '')}</textarea>
            <div class="field-meta"><span>${(modal.comment || '').length}/500</span></div>
          </div>
        </div>
        <div class="modal-footer" style="justify-content:space-between">
          <div>
            <input type="file" id="pa-approval-file" style="display:none" multiple data-action="approval-modal-files" />
            <button type="button" class="btn" style="border-style:dashed" data-action="trigger-file-input" data-input-id="pa-approval-file">${icon.upload(14)} Add File</button>
          </div>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn" data-action="close-modal">Cancel</button>
            <button type="button" class="btn ${isReject ? 'btn-danger' : 'btn-primary'}" data-action="pa-submit-approval">${isReject ? 'Reject' : 'Reviewed'}</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderPAAdvFilterModal(advMenu) {
  const draft = advMenu.draft;
  const vendors = [...new Set(state.pas.map((a) => a.chosenVendor))].sort();
  const sources = [...new Set(state.pas.map((a) => a.prSource))].sort();
  const creators = [...new Set(state.pas.map((a) => a.createdBy))].sort();
  const width = 460;
  const left = Math.max(12, Math.min(window.innerWidth - width - 16, advMenu.x));
  const top = Math.max(40, Math.min(window.innerHeight - 440, advMenu.y));

  return `
    <div class="adv-filter-popover" id="adv-filter-popover" style="top:${top}px;left:${left}px;width:${width}px">
      <div class="modal-header">
        <div>
          <h3 class="modal-title">Advanced Filter</h3>
          <p class="modal-subtitle">Select and find the exact PA</p>
        </div>
        <button class="btn-icon-sm btn-text" data-action="close-adv-filter">${icon.close(14)}</button>
      </div>
      <div class="modal-body">
        <div class="adv-box">
          <span style="color:var(--color-text-description)">Find that PA where</span>
          ${renderAntSelect({
            id: 'adv-pa-vendor',
            value: draft.vendor || '',
            placeholder: 'Chosen Vendor',
            variant: 'outlined',
            height: 30,
            options: [{ value: '', label: 'Chosen Vendor' }, ...vendors.map((v) => ({ value: v, label: v }))],
            onSelectType: 'adv-draft-field',
            payload: { key: 'vendor' },
          })}
          <span style="color:var(--color-text-description)">got chose on</span>
          ${renderAntSelect({
            id: 'adv-pa-mode',
            value: draft.mode || '',
            placeholder: 'Items / Pre Service',
            variant: 'outlined',
            height: 30,
            options: [
              { value: '', label: 'Items / Pre Service' },
              { value: 'Item', label: 'Items' },
              { value: 'Pre-Service', label: 'Pre Service' },
            ],
            onSelectType: 'adv-draft-field',
            payload: { key: 'mode' },
          })}
          <span style="color:var(--color-text-description)">of</span>
          ${renderAntSelect({
            id: 'adv-pa-prSource',
            value: draft.prSource || '',
            placeholder: 'PR Source',
            variant: 'outlined',
            height: 30,
            options: [{ value: '', label: 'PR Source' }, ...sources.map((s) => ({ value: s, label: s }))],
            onSelectType: 'adv-draft-field',
            payload: { key: 'prSource' },
          })}
        </div>

        <div style="font-size:12px;color:var(--color-text-description);margin-bottom:10px">Only add any of the following if you can</div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
          <span style="color:var(--color-text-description)">The PA was</span>
          ${renderAntSelect({
            id: 'adv-pa-createdBy',
            value: draft.createdBy || '',
            placeholder: 'Created by',
            variant: 'outlined',
            height: 30,
            options: [{ value: '', label: 'Created by' }, ...creators.map((c) => ({ value: c, label: c }))],
            onSelectType: 'adv-draft-field',
            payload: { key: 'createdBy' },
          })}
          <span style="color:var(--color-text-description)">, its status is</span>
          ${renderAntSelect({
            id: 'adv-pa-status',
            value: draft.status || '',
            placeholder: 'PA status',
            variant: 'outlined',
            height: 30,
            options: [
              { value: '', label: 'PA status' },
              ...['Pending', 'Drafted', 'In Progress', 'Approved', 'Rejected'].map((s) => ({ value: s, label: s })),
            ],
            onSelectType: 'adv-draft-field',
            payload: { key: 'status' },
          })}
          <span style="color:var(--color-text-description)">created date</span>
          ${renderAdvDateRangeTrigger({
            mod: 'pa',
            from: draft.dateFrom || '',
            to: draft.dateTo || '',
            fromKey: 'dateFrom',
            toKey: 'dateTo',
          })}
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-text" data-action="adv-filter-reset" data-mod="pa">Reset</button>
        <button type="button" class="btn btn-primary" data-action="adv-filter-apply" data-mod="pa">Find</button>
      </div>
    </div>
  `;
}
