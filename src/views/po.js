import {
  ASSETS,
  esc,
  icon,
  fmtMoney,
  fmtMoneyTight,
  todayDate,
  format12hTime,
} from '../icons.js';
import {
  COMPANIES,
  VENDORS,
  PRO_MANAGERS,
  SHIP_TO_PRESETS,
  BUDGET_CODES,
  UOMS,
} from '../data/seed.js';
import { state, getRecord } from '../store.js';
import {
  renderCodeCell,
  renderCodeActionsCell,
  renderRowRightActionsCell,
  renderVendorCell,
  renderStatusDot,
  renderActivityTimeline,
  renderItemFlowToggle,
  renderItemDocumentFlowRow,
  renderSortHeader,
  renderFilterHeader,
  renderPagination,
  renderAntSelect,
  renderAdvDateRangeTrigger,
  renderEmptyState,
  renderDetailSummaryFooter,
} from '../components/shell.js';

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
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      if (typeof av === 'boolean' && typeof bv === 'boolean') return (Number(av) - Number(bv)) * dir;
      return String(av || '').localeCompare(String(bv || '')) * dir;
    });
  }

  return rows;
}

export function renderPOList() {
  const flt = state.listFilter.po;
  const filtered = getFilteredPOs();
  const total = filtered.length;
  const start = (flt.page - 1) * flt.pageSize;
  const pageRows = filtered.slice(start, start + flt.pageSize);
  const pendingCount = state.pos.filter((r) => r.status === 'Pending').length;
  const advCount = Object.values(flt.adv || {}).filter(Boolean).length;
  const activeDrawerId = state.drawer?.kind === 'quickview' && state.drawer.module === 'po' ? state.drawer.id : null;

  return `
    <div class="screen-content ${flt.expanded ? 'is-expanded' : ''}" id="screen-content-po">
      <div class="page-header">
        <div>
          <div class="breadcrumb">
            <span class="breadcrumb-item" data-action="go-home">${icon.home(14)} Procurement</span>
            <span>/</span>
            <span class="breadcrumb-item is-last">Purchase Order</span>
          </div>
          <h1 class="page-title">Purchase Order</h1>
        </div>
        <div class="page-actions">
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
        </div>
      </div>

      <div class="list-sticky-controls" id="sticky-controls">
        <div class="filter-toolbar">
          <div class="search-box">
            <input type="text" placeholder="Search anything related to PO" value="${esc(flt.search)}" data-action="filter-search" data-mod="po" />
            <span class="search-icon">${icon.search(14)}</span>
          </div>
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
          </button>

          ${
            flt.search || flt.company || flt.createdBy || flt.dateFrom || flt.dateTo || advCount > 0 || Object.keys(flt.colFilters || {}).length > 0
              ? `<button class="btn btn-text" style="color:var(--color-primary)" data-action="clear-filters" data-mod="po">Clear filters</button>`
              : ''
          }
        </div>

        <div class="status-tabs">
          ${['All', 'Draft', 'Pending', 'In Progress', 'Approved', 'Rejected']
            .map(
              (st) => `
            <button class="status-tab ${flt.statusTab === st ? 'is-active' : ''}" data-action="status-tab" data-mod="po" data-tab="${st}">
              <span>${st}</span>
              ${st === 'Pending' && pendingCount > 0 ? `<span class="tab-badge">${pendingCount}</span>` : ''}
            </button>`
            )
            .join('')}
        </div>

        <div class="table-top-bar">
          <button class="btn adv-filter-btn my-task-btn ${flt.myTask ? 'is-active' : ''}" data-action="toggle-my-task" data-mod="po">
            ${icon.form(14)}
            <span>My Task</span>
          </button>
          ${renderPagination('po', total, flt)}
        </div>
      </div>

      <div class="table-outer">
        <div class="table-scroll" id="table-scroll-po">
          <table class="data-table po-data-table">
            <colgroup>
              <col style="width:152px" />
              <col style="width:${Math.min(260, Math.max(168, Math.round(Math.max(12, ...pageRows.map((r) => String(r.chosenVendor || '').length)) * 7.8 + 28)))}px" />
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
            </colgroup>
            <thead>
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
              </tr>
            </thead>
            <tbody>
              ${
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
                      .map((r, idx) => {
                        const isSel = activeDrawerId === r.id;
                        const isMenuOpen = state.rowMenu?.module === 'po' && state.rowMenu?.id === r.id;

                        return `
                  <tr class="${isSel ? 'is-row-selected' : ''}" data-action="table-row-click" data-mod="po" data-id="${esc(r.id)}">
                    <td class="col-frozen-2">
                      ${renderCodeCell('po', r.id, r.formNo, { allowCopy: r.status !== 'Drafted' })}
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
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

/* ==================== PO CREATE / EDIT FORM ==================== */
export function ensurePOFormState(tabId, initialData = null) {
  if (!state.forms[tabId]) {
    state.forms[tabId] = initialData
      ? JSON.parse(JSON.stringify(initialData))
      : {
          company: 'OFL',
          vendorType: 'SAP Vendor', // 'SAP Vendor' | 'Pre Vendor' | 'Minor Vendor'
          vendorId: '',
          vendorName: '',
          vendorRef: '',
          contactPerson: '',
          phone1: '',
          phone2: '',
          email: '',
          address: '',
          payToPreset: '',
          payToAddress: '',
          shipToPreset: SHIP_TO_PRESETS[0].id,
          shipToLabel: SHIP_TO_PRESETS[0].label,
          shipToAddress: SHIP_TO_PRESETS[0].address,
          deliveryDate: '',
          paymentTerm: '',
          mode: 'Item', // 'Item' | 'Pre-Service'
          items: [],
          discountPct: '',
          discountAmt: '',
          discountMode: 'pct',
          vatPct: '',
          remark: '',
          proManagerName: '',
          linkedPaId: null,
          prSource: '',
          chosenPq: '',
          attachments: [],
          editId: null,
        };
  }
  return state.forms[tabId];
}

export function renderPOCreate(tab) {
  const form = ensurePOFormState(tab.id, tab.initialForm);
  const isEdit = Boolean(form.editId);
  const vendorPool =
    form.vendorType === 'Minor Vendor'
      ? VENDORS
      : VENDORS.filter((v) => v.type === form.vendorType);

  const subTotal = (form.items || []).reduce(
    (s, it) => s + Number(it.qty || 0) * Number(it.unitPrice || 0),
    0
  );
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
      ? hasDiscAmt
        ? subTotal > 0
          ? String(Number(((discAmt / subTotal) * 100).toFixed(2)))
          : '0'
        : ''
      : form.discountPct;
  const displayDiscAmt =
    form.discountMode === 'pct' ? (hasDiscPct ? String(discAmt) : '') : form.discountAmt;
  const hasVatPct = form.vatPct !== '' && form.vatPct !== null && form.vatPct !== undefined;
  const displayVatAmt = hasVatPct
    ? `$ ${vatAmt.toLocaleString('en-US', {
        minimumFractionDigits: vatAmt % 1 === 0 ? 0 : 2,
        maximumFractionDigits: 2,
      })}`
    : '';

  const isPreService = form.mode === 'Pre-Service';
  const canRequest = Boolean(
    form.vendorName &&
      form.contactPerson &&
      form.phone1 &&
      form.payToAddress &&
      form.shipToAddress &&
      form.deliveryDate &&
      form.items.length > 0
  );

  return `
    <div class="screen-content">
      <div class="page-header create-sticky-header" id="create-sticky-header" style="margin-bottom:16px">
        <div>
          <div class="breadcrumb">
            <span class="breadcrumb-item" data-action="go-home">${icon.home(14)} Procurement</span>
            <span>/</span>
            <span class="breadcrumb-item" data-action="switch-tab" data-mod="po" data-tab-id="po-list">Purchase Order</span>
            <span>/</span>
            <span class="breadcrumb-item is-last">${isEdit ? `Edit ${esc(form.editId)}` : 'Create New PO'}</span>
          </div>
          <h1 class="page-title">${isEdit ? `Edit ${esc(form.editId)}` : 'Create New Purchase Order'}</h1>
        </div>
        <div class="page-actions">
          <span class="create-sticky-meta">${form.items.length} item${form.items.length === 1 ? '' : 's'} · ${fmtMoney(totalDue)}</span>
          <button class="btn btn-text-primary" data-action="po-cancel-form" data-tab-id="${esc(tab.id)}">Cancel</button>
          <button class="btn btn-primary" ${!canRequest ? 'disabled' : ''} data-action="po-submit-form" data-tab-id="${esc(tab.id)}">
            ${icon.check(13)} Request
          </button>
        </div>
      </div>

      <div class="grid-3-resp" style="margin-bottom:16px">
        <!-- Card 1: Order Information -->
        <div class="info-card">
          <div class="section-card-title" style="margin-bottom:14px">${icon.form(15)} Order Information</div>

          <div class="form-field">
            <label class="form-label"><span class="req">*</span> Company <span style="color:var(--color-text-description)">${icon.infoCircle(12)}</span></label>
            <div class="company-cards" style="grid-template-columns:repeat(4,1fr);gap:8px">
              ${COMPANIES.map(
                (c) => `
                <button type="button" class="company-card ${form.company === c ? 'is-selected' : ''}" style="min-height:66px;padding:8px 6px" data-action="po-set-company" data-tab-id="${esc(tab.id)}" data-company="${c}">
                  ${form.company === c ? `<span class="company-check-badge">${icon.check(9)}</span>` : ''}
                  <img src="${ASSETS.companies[c]}" alt="${c}" style="width:24px;height:24px" />
                  <span style="font-size:12px">${c}</span>
                </button>`
              ).join('')}
            </div>
          </div>

          <div class="form-field">
            <label class="form-label"><span class="req">*</span> Vendor Type <span style="color:var(--color-text-description)">${icon.infoCircle(12)}</span></label>
            <div class="segmented" style="display:grid;grid-template-columns:1fr 1fr 1fr;width:100%">
              ${['SAP Vendor', 'Pre Vendor', 'Minor Vendor']
                .map(
                  (vt) => `
                <button type="button" class="segmented-btn ${form.vendorType === vt ? 'is-active' : ''}" data-action="po-set-vendor-type" data-tab-id="${esc(tab.id)}" data-val="${vt}">${vt}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="form-field" style="margin-bottom:0">
            <label class="form-label"><span class="req">*</span> Vendor</label>
            ${
              form.vendorType === 'Minor Vendor'
                ? `<input class="input" placeholder="Enter minor vendor name" value="${esc(form.vendorName)}" data-action="po-form-field" data-tab-id="${esc(tab.id)}" data-field="vendorName" />`
                : renderAntSelect({
                    id: `po-vendor-${tab.id}`,
                    value: form.vendorId,
                    placeholder: 'Please Select',
                    variant: 'outlined',
                    options: [
                      { value: '', label: 'Please Select' },
                      ...vendorPool.map((v) => ({ value: v.id, label: v.name })),
                    ],
                    onSelectType: 'po-vendor',
                    payload: { tabId: tab.id },
                    style: 'width:100%;height:32px',
                  })
            }
          </div>
        </div>

        <!-- Card 2: Supplier Contact -->
        <div class="info-card">
          <div class="section-card-title" style="margin-bottom:14px">${icon.phone(14)} Supplier Contact</div>

          <div class="form-field">
            <label class="form-label"><span class="req">*</span> Contact Person Name <span style="color:var(--color-text-description)">${icon.infoCircle(12)}</span></label>
            <input class="input" placeholder="Enter vendor's name" value="${esc(form.contactPerson)}" data-action="po-form-field" data-tab-id="${esc(tab.id)}" data-field="contactPerson" />
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div class="form-field">
              <label class="form-label"><span class="req">*</span> Phone Number 1</label>
              <input class="input" placeholder="Enter vendor primary phone" value="${esc(form.phone1)}" data-action="po-form-field" data-tab-id="${esc(tab.id)}" data-field="phone1" />
            </div>
            <div class="form-field">
              <label class="form-label">Phone Number 2 <span class="opt">(optional)</span></label>
              <input class="input" placeholder="Enter vendor secondary phone" value="${esc(form.phone2)}" data-action="po-form-field" data-tab-id="${esc(tab.id)}" data-field="phone2" />
            </div>
          </div>

          <div class="form-field">
            <label class="form-label">Email <span class="opt">(optional)</span></label>
            <input class="input" placeholder="Enter vendor's email" value="${esc(form.email)}" data-action="po-form-field" data-tab-id="${esc(tab.id)}" data-field="email" />
          </div>

          ${
            form.vendorType === 'Pre Vendor'
              ? `<div class="form-field">
                  <label class="form-label">VAT</label>
                  <div style="display:flex;align-items:center;gap:24px;height:32px">
                    <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-size:14px">
                      <input type="radio" name="po-vat-${esc(tab.id)}" value="Yes" ${form.hasVat === 'Yes' ? 'checked' : ''} data-action="po-set-vat-radio" data-tab-id="${esc(tab.id)}" />
                      <span>Yes</span>
                    </label>
                    <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-size:14px">
                      <input type="radio" name="po-vat-${esc(tab.id)}" value="No" ${form.hasVat !== 'Yes' ? 'checked' : ''} data-action="po-set-vat-radio" data-tab-id="${esc(tab.id)}" />
                      <span>No</span>
                    </label>
                  </div>
                </div>`
              : ''
          }

          <div class="form-field" style="margin-bottom:0">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
              <label class="form-label" style="margin-bottom:0">Address <span class="opt">(optional)</span></label>
              ${
                form.vendorType === 'Pre Vendor'
                  ? `<button type="button" class="btn btn-text" style="height:20px;padding:0 4px;font-size:12px;color:var(--color-primary)" data-action="pq-open-add-address" data-mod="po" data-tab-id="${esc(tab.id)}">+ Add address</button>`
                  : ''
              }
            </div>
            <textarea class="textarea" style="min-height:70px" placeholder="Enter vendor's address. Ex : Sangkat Depo I, Khan Toul Kok, Phnom Penh, Cambodia" data-action="po-form-field" data-tab-id="${esc(tab.id)}" data-field="address">${esc(form.address)}</textarea>
          </div>
        </div>

        <!-- Card 3: Delivery and Payment -->
        <div class="info-card">
          <div class="section-card-title" style="margin-bottom:14px">${icon.infoCircle(14)} Delivery and Payment</div>

          <div class="form-field">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <label class="form-label" style="margin-bottom:0"><span class="req">*</span> Pay To Address</label>
              ${renderAntSelect({
                id: `po-payto-preset-${tab.id}`,
                value: form.payToPreset || '',
                placeholder: 'Please Select',
                variant: 'borderless',
                height: 24,
                options: [
                  { value: '', label: 'Please Select' },
                  ...(form.address ? [{ value: 'vendor', label: form.vendorName || 'Vendor Address' }] : []),
                  ...SHIP_TO_PRESETS.map((s) => ({ value: s.id, label: s.label })),
                ],
                onSelectType: 'po-payto-preset',
                payload: { tabId: tab.id },
              })}
            </div>
            <textarea class="textarea" style="min-height:60px" placeholder="Enter Pay To address" data-action="po-form-field" data-tab-id="${esc(tab.id)}" data-field="payToAddress">${esc(form.payToAddress)}</textarea>
          </div>

          <div class="form-field">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <label class="form-label" style="margin-bottom:0"><span class="req">*</span> Ship To Address</label>
              ${renderAntSelect({
                id: `po-shipto-preset-${tab.id}`,
                value: form.shipToPreset || '',
                placeholder: 'Please Select',
                variant: 'borderless',
                height: 24,
                options: [
                  { value: '', label: 'Please Select' },
                  ...SHIP_TO_PRESETS.map((s) => ({ value: s.id, label: s.label })),
                ],
                onSelectType: 'po-shipto-preset',
                payload: { tabId: tab.id },
              })}
            </div>
            <textarea class="textarea" style="min-height:60px" placeholder="Enter Ship To address" data-action="po-form-field" data-tab-id="${esc(tab.id)}" data-field="shipToAddress">${esc(form.shipToAddress)}</textarea>
          </div>

          <div class="form-field">
            <label class="form-label"><span class="req">*</span> Delivery Date</label>
            <button type="button"
              class="date-range-trigger is-outlined"
              style="width:100%;height:32px;justify-content:space-between;background:#ffffff;border-color:var(--color-border);color:${form.deliveryDate ? 'var(--color-text)' : 'var(--color-text-placeholder)'}"
              data-action="open-form-date-picker"
              data-mod="po"
              data-tab-id="${esc(tab.id)}"
              data-field="deliveryDate">
              <span>${form.deliveryDate ? esc(form.deliveryDate) : 'Select date'}</span>
              <span style="color:var(--color-text-description);display:inline-flex">${icon.calendar(14)}</span>
            </button>
          </div>

          <div class="form-field" style="margin-bottom:0">
            <label class="form-label"><span class="req">*</span> Payment Term</label>
            ${(() => {
              const baseTerms = ['COD', 'CR30', '14 days', '30 days', 'Net 15', 'Net 30', '50% upfront, 50% on delivery'];
              const termOpts = form.paymentTerm && !baseTerms.includes(form.paymentTerm) ? [form.paymentTerm, ...baseTerms] : baseTerms;
              return renderAntSelect({
                id: `po-payment-term-${tab.id}`,
                value: form.paymentTerm || '',
                placeholder: 'Select payment term',
                mutedPlaceholder: true,
                options: [{ value: '', label: 'Select payment term' }, ...termOpts.map((t) => ({ value: t, label: t }))],
                variant: 'outlined',
                onSelectType: 'po-payment-term',
                payload: { tabId: tab.id },
                style: 'width:100%',
              });
            })()}
          </div>
        </div>
      </div>

      <!-- Items Card -->
      <div class="section-card">
        <div class="section-card-toolbar">
          <div class="segmented">
            <button type="button" class="segmented-btn ${form.mode === 'Item' ? 'is-active' : ''}" data-action="po-set-mode" data-tab-id="${esc(tab.id)}" data-mode="Item">Item</button>
            <button type="button" class="segmented-btn ${form.mode === 'Pre-Service' ? 'is-active' : ''}" data-action="po-set-mode" data-tab-id="${esc(tab.id)}" data-mode="Pre-Service">Pre-Service</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            ${
              form.items.length > 0
                ? `<button type="button" class="btn btn-primary-outline" data-action="${isPreService ? 'po-add-preservice-row' : 'po-open-picker'}" data-tab-id="${esc(tab.id)}">
                    ${icon.plus(13)} ${isPreService ? 'Add Row' : 'Add More'}
                  </button>`
                : ''
            }
            <button type="button" class="btn btn-icon btn-text" style="color:${form.items.length ? '#ff4d4f' : 'rgba(0,0,0,0.25)'}" ${form.items.length ? '' : 'disabled'} data-action="po-clear-items" data-tab-id="${esc(tab.id)}" title="Clear all lines">${icon.trash(15)}</button>
          </div>
        </div>

        <div class="line-table-scroll">
        <table class="line-table">
          <thead>
            <tr>
              <th style="width:40px"></th>
              <th style="width:70px">Company</th>
              ${form.items.length > 0 ? `<th style="width:105px">Source</th>` : ''}
              <th style="width:${isPreService ? '180px' : '140px'}">${isPreService ? 'Service' : 'Item Code'}</th>
              <th>Description</th>
              <th style="width:76px">Qty</th>
              <th style="width:${isPreService ? '100px' : '76px'}">UoM</th>
              ${form.items.length > 0 ? `<th style="width:135px">Chosen Vendor</th>` : ''}
              <th style="width:110px;text-align:right">Unit Price</th>
              <th style="width:${isPreService ? '125px' : '110px'}">Budget Code</th>
              <th style="width:105px;text-align:right">Total Price</th>
              ${form.items.length > 0 ? `<th style="width:36px"></th>` : ''}
            </tr>
          </thead>
          <tbody>
            ${
              form.items.length === 0
                ? `<tr>
                    <td colspan="9" style="padding:0">
                      <div class="empty-items-drop" data-action="${isPreService ? 'po-add-preservice-row' : 'po-open-picker'}" data-tab-id="${esc(tab.id)}">
                        <img src="${ASSETS.ui.addItem}" alt="Add" />
                        <div style="font-weight:700;font-size:15px">${isPreService ? 'Click to Add Pre-Service' : 'Click to Add Items / Service'}</div>
                        <div style="font-size:13px;color:var(--color-text-description)">${isPreService ? 'Enter service details manually (not recorded in SAP)' : 'Select and add from PA, Approved PR, or Quotation'}</div>
                      </div>
                    </td>
                  </tr>`
                : form.items
                    .map(
                      (it, idx) => `
                  <tr>
                    <td style="text-align:center">${idx + 1}</td>
                    <td>${esc(it.company || form.company)}</td>
                    <td>
                      ${
                        it.source && it.source !== 'Direct'
                          ? `<span class="cell-link" data-action="open-detail-link" data-mod="pr" data-id="${esc(it.source)}">${esc(it.source)}</span>`
                          : `<span style="color:var(--color-text-description)">No-PR</span>`
                      }
                    </td>
                    <td>
                      ${
                        isPreService
                          ? `<input class="input" style="height:28px;font-size:13px" placeholder="Enter service name" value="${esc(it.name || '')}" data-action="po-item-field" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-field="name" />`
                          : `${it.code ? `<div style="font-size:11px;color:var(--color-text-description)">${esc(it.code)}</div>` : ''}<div style="font-weight:700">${esc(it.name)}</div>`
                      }
                    </td>
                    <td>
                      <input class="input" style="height:28px;font-size:13px" placeholder="Specification..." value="${esc(it.description || '')}" data-action="po-item-field" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-field="description" />
                    </td>
                    <td>
                      <input class="input" type="number" min="1" style="height:28px;font-size:13px;width:64px" value="${it.qty}" data-action="po-item-field" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-field="qty" />
                    </td>
                    <td>
                      ${
                        isPreService
                          ? renderAntSelect({
                              id: `po-uom-${tab.id}-${idx}`,
                              value: it.uom || 'Service',
                              placeholder: 'UoM',
                              options: UOMS.map((u) => ({ value: u, label: u })),
                              variant: 'outlined',
                              height: 28,
                              onSelectType: 'po-item-field',
                              payload: { tabId: tab.id, idx, field: 'uom' },
                              style: 'width:100%',
                            })
                          : esc(it.uom || 'Unit')
                      }
                    </td>
                    <td>
                      ${
                        it.chosenPq && it.chosenPq !== '-'
                          ? `<div class="cell-link" style="font-size:12px" data-action="open-detail-link" data-mod="pq" data-id="${esc(it.chosenPq)}">${esc(it.chosenPq)}</div>`
                          : ''
                      }
                      <div style="font-size:12.5px">${esc(it.chosenVendor || form.vendorName || '-')}</div>
                    </td>
                    <td>
                      <input class="input" type="number" min="0" step="0.01" style="height:28px;font-size:13px;text-align:right" value="${it.unitPrice}" data-action="po-item-field" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-field="unitPrice" />
                    </td>
                    <td>
                      ${
                        isPreService
                          ? renderAntSelect({
                              id: `po-budget-${tab.id}-${idx}`,
                              value: it.budgetCode || '',
                              placeholder: 'Select',
                              mutedPlaceholder: true,
                              options: [{ value: '', label: 'Select' }, ...BUDGET_CODES.map((b) => ({ value: b, label: b }))],
                              variant: 'outlined',
                              height: 28,
                              onSelectType: 'po-item-field',
                              payload: { tabId: tab.id, idx, field: 'budgetCode' },
                              style: 'width:100%',
                            })
                          : esc(it.budgetCode || 'IT-CCP01')
                      }
                    </td>
                    <td style="text-align:right;font-weight:500">${fmtMoney(Number(it.qty || 0) * Number(it.unitPrice || 0), false)}</td>
                    <td style="text-align:center">
                      <button type="button" class="btn-icon-sm btn-text" style="color:var(--color-text-description)" data-action="po-remove-item" data-tab-id="${esc(tab.id)}" data-idx="${idx}">${icon.close(11)}</button>
                    </td>
                  </tr>`
                    )
                    .join('')
            }
          </tbody>
        </table>
        </div>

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
                        <input class="pq-compact-input" type="number" min="0" max="100" step="any" placeholder="Discount" value="${esc(displayDiscPct)}" data-action="po-form-field" data-tab-id="${esc(tab.id)}" data-field="discountPct" />
                      </div>
                      <div class="pq-compact-cell">
                        <span class="pq-compact-prefix">$</span>
                        <input class="pq-compact-input" type="number" min="0" step="any" placeholder="Discount" value="${esc(displayDiscAmt)}" data-action="po-form-field" data-tab-id="${esc(tab.id)}" data-field="discountAmt" />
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
                              <input class="pq-compact-input" type="number" min="0" max="100" step="any" placeholder="VAT" value="${esc(form.vatPct)}" data-action="po-form-field" data-tab-id="${esc(tab.id)}" data-field="vatPct" />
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
                </div>
              </div>`
            : ''
        }
      </div>

      ${
        form.items.length > 0
          ? `<div class="grid-2-resp" style="margin-bottom:16px">
              <div class="info-card">
                <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:10px">PO Remark</div>
                <textarea class="textarea" style="min-height:86px" placeholder="Share why you think this recommendation makes sense and what justifies it." data-action="po-form-field" data-tab-id="${esc(tab.id)}" data-field="remark">${esc(form.remark)}</textarea>
              </div>
              <div class="info-card">
                <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:10px">PRO Unit Manager <span class="req">*</span></div>
                <div style="border:1px solid var(--color-border-secondary);border-radius:8px;padding:12px">
                  <div style="font-size:12px;color:var(--color-text-description);margin-bottom:10px">Example : Company OFL, OFL approval</div>
                  <div class="ant-radio-group">
                    ${PRO_MANAGERS.map(
                      (m) => {
                        const isSel = form.proManagerName === m.name;
                        return `
                      <label class="ant-radio-wrapper" data-action="po-set-manager" data-tab-id="${esc(tab.id)}" data-name="${esc(m.name)}">
                        <span class="ant-radio ${isSel ? 'ant-radio-checked' : ''}">
                          <input type="radio" name="poProMgr-${esc(tab.id)}" value="${esc(m.name)}" ${isSel ? 'checked' : ''} />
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
              </div>
            </div>`
          : ''
      }

      <div class="upload-zone" data-action="trigger-file-input" data-input-id="po-file-input-${esc(tab.id)}">
        <input type="file" id="po-file-input-${esc(tab.id)}" multiple accept=".pdf,.png,.jpg,.jpeg" style="display:none" data-action="po-upload-files" data-tab-id="${esc(tab.id)}" />
        <img src="${ASSETS.ui.uploadFile}" alt="" />
        <div style="font-weight:700">Upload Attachment</div>
        <div style="font-size:14px;color:var(--color-text-secondary)">Drag and drop here or <span style="color:var(--color-link);text-decoration:underline">Click to choose file</span> (4 MB Max) Support PDF, PNG, JPG.</div>
      </div>

      ${
        form.attachments.length > 0
          ? `<div class="section-card" style="padding:12px 16px">
              ${form.attachments
                .map(
                  (f, idx) => `
                <div class="attach-row">
                  <span style="color:var(--color-link);cursor:pointer" data-action="preview-attachment" data-name="${esc(f.name)}" data-size="${esc(f.size)}" data-time="${esc(format12hTime(f.uploadedAt))}">${icon.paperclip(14)} ${esc(f.name)}</span>
                  <button type="button" class="btn-icon-sm btn-text" style="color:#ff4d4f" data-action="po-remove-attach" data-tab-id="${esc(tab.id)}" data-idx="${idx}">${icon.trash(14)}</button>
                </div>`
                )
                .join('')}
            </div>`
          : ''
      }
    </div>
  `;
}

/* ==================== PO PICKER MODAL (PA | PR | QUOTATION) ==================== */
export function renderPOPickerModal(modal) {
  const picker = modal.picker;
  const tabMode = picker.mode || 'pa'; // 'pa' | 'pr' | 'quotation'
  const q = (picker.search || '').trim().toLowerCase();

  const pas = state.pas.filter((a) => {
    if (a.status === 'Drafted' || a.status === 'Rejected') return false;
    if (picker.companyFilter && a.company !== picker.companyFilter) return false;
    if (picker.prSourceFilter && a.prSource !== picker.prSourceFilter) return false;
    if (!q) return true;
    return `${a.code} ${a.chosenVendor} ${a.prSource}`.toLowerCase().includes(q);
  });

  const prs = state.prs.filter((p) => {
    if (p.status !== 'Approved') return false;
    if (picker.preServiceOnly && p.mode !== 'Pre-Service') return false;
    if (picker.companyFilter && p.bu !== picker.companyFilter) return false;
    if (!q) return true;
    const itemText = (p.items || []).map((it) => `${it.name || ''} ${it.code || ''} ${it.description || ''}`).join(' ');
    return `${p.code} ${p.requester} ${p.bu} ${itemText}`.toLowerCase().includes(q);
  });

  const pqs = state.pqs.filter((pq) => {
    if (pq.status === 'Rejected' || pq.status === 'Voided') return false;
    if (picker.preVendorOnly && !pq.preVendor) return false;
    if (picker.vendorFilter && pq.vendorName !== picker.vendorFilter) return false;
    if (!q) return true;
    return `${pq.quoteNo} ${pq.vendorName} ${pq.source}`.toLowerCase().includes(q);
  });

  const activePa = pas.find((x) => x.id === picker.activePaId) || pas[0] || null;
  const activePr = prs.find((x) => x.id === picker.activePrId) || prs[0] || null;
  const activePq = pqs.find((x) => x.id === picker.activePqId) || pqs[0] || null;

  const selTotal = picker.selected.reduce((s, it) => s + Number(it.qty || 1) * Number(it.unitPrice || 0), 0);

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:1000px">
        <div class="modal-header">
          <h3 class="modal-title">Item Finder</h3>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body">
          <div class="picker-modal-body">
            <div class="picker-left">
              <div class="picker-left-top">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                  <div class="segmented">
                    <button type="button" class="segmented-btn ${tabMode === 'pa' ? 'is-active' : ''}" data-action="po-picker-tab" data-mode="pa">PA</button>
                    <button type="button" class="segmented-btn ${tabMode === 'pr' ? 'is-active' : ''}" data-action="po-picker-tab" data-mode="pr">PR</button>
                    <button type="button" class="segmented-btn ${tabMode === 'quotation' ? 'is-active' : ''}" data-action="po-picker-tab" data-mode="quotation">Quotation</button>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px">
                    ${
                      tabMode === 'pa'
                        ? renderAntSelect({
                            id: 'po-pick-comp',
                            value: picker.companyFilter || '',
                            placeholder: 'Company',
                            variant: 'filled',
                            height: 28,
                            options: [{ value: '', label: 'All BU' }, ...COMPANIES.map((c) => ({ value: c, label: c }))],
                            onSelectType: 'po-pick-comp',
                            style: 'min-width:110px',
                          })
                        : tabMode === 'pr'
                        ? `<label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;cursor:pointer">
                            <input type="checkbox" ${picker.preServiceOnly ? 'checked' : ''} style="accent-color:var(--color-primary)" data-action="po-picker-preservice" />
                            <span>Pre-Service</span>
                          </label>`
                        : `${renderAntSelect({
                            id: 'po-pick-vendor',
                            value: picker.vendorFilter || '',
                            placeholder: 'Vendor',
                            variant: 'filled',
                            height: 28,
                            options: [{ value: '', label: 'All Vendors' }, ...VENDORS.map((v) => ({ value: v.name, label: v.name }))],
                            onSelectType: 'po-pick-vendor',
                            style: 'min-width:130px',
                          })}
                          <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;white-space:nowrap">
                            <input type="checkbox" ${picker.preVendorOnly ? 'checked' : ''} style="accent-color:var(--color-primary)" data-action="po-picker-prevendor" />
                            <span>Pre Vendor</span>
                          </label>`
                    }
                  </div>
                </div>
                <div class="search-box" style="width:100%;background:#fff;border-color:var(--color-border)">
                  <span style="color:var(--color-text-description);margin-right:6px;display:inline-flex">${icon.search(14)}</span>
                  <input type="text" placeholder="${tabMode === 'pa' ? 'Search PA code, vendor, or PR source' : tabMode === 'pr' ? 'Search PR code, requester, or item name' : 'Search quotation no or vendor name'}" value="${esc(picker.search || '')}" data-action="po-picker-search" />
                </div>
              </div>

              <div class="picker-left-split" style="grid-template-columns:210px 1fr">
                ${
                  tabMode === 'pa'
                    ? `<div class="picker-cats" data-scroll-key="po-pick-pa-list">
                        ${pas
                          .map((a) => {
                            const hasSel = picker.selected.some((s) => s._pickKey?.startsWith(`pa:${a.id}:`));
                            return `
                          <button type="button" class="picker-cat-item ${activePa?.id === a.id ? 'is-active' : ''}" style="flex-direction:column;align-items:flex-start;gap:2px" data-action="po-picker-select-pa" data-id="${esc(a.id)}">
                            <div style="display:flex;justify-content:space-between;width:100%;font-weight:600">
                              <span>${esc(a.code)}</span>
                              ${hasSel ? `<span style="color:var(--color-primary)">${icon.check(11)}</span>` : ''}
                            </div>
                            <div style="display:flex;justify-content:space-between;width:100%;font-size:12px;color:var(--color-text-description)">
                              <span>${fmtMoney(a.totalPrice, false)}</span>
                              <span>${esc(a.company)}</span>
                            </div>
                          </button>`;
                          })
                          .join('')}
                      </div>
                      <div class="picker-list" data-scroll-key="po-pick-pa-items">
                        ${
                          !activePa
                            ? `<div style="padding:32px;text-align:center;color:var(--color-text-description)">No Purchase Approvals available.</div>`
                            : (() => {
                                const allSel =
                                  (activePa.summaryItems || []).length > 0 &&
                                  (activePa.summaryItems || []).every((_, idx) =>
                                    picker.selected.some((s) => s._pickKey === `pa:${activePa.id}:${idx}`)
                                  );
                                return `
                              <div class="picker-group-hdr" style="display:flex;justify-content:space-between;align-items:center">
                                <span style="font-size:13px"><strong>${esc(activePa.code)}</strong> &nbsp;|&nbsp; Vendor: ${esc(activePa.chosenVendor)}</span>
                                <button type="button" class="btn-text-primary" style="border:none;background:transparent;cursor:pointer;font-size:13px" data-action="po-picker-toggle-all-pa" data-id="${esc(activePa.id)}">${allSel ? 'Deselect all' : 'Select all'} ${icon.check(11)}</button>
                              </div>
                              ${(activePa.summaryItems || [])
                                .map((it, idx) => {
                                  const key = `pa:${activePa.id}:${idx}`;
                                  const checked = picker.selected.some((s) => s._pickKey === key);
                                  return `
                                    <div class="picker-item-row ${checked ? 'is-selected' : ''}" data-action="po-picker-toggle-item" data-src-type="pa" data-id="${esc(activePa.id)}" data-idx="${idx}">
                                      <div style="flex:1;min-width:0">
                                        <div><strong>${esc(it.name)}</strong> <span style="color:var(--color-text-secondary)">× ${it.qty} ${esc(it.uom)}</span></div>
                                        <div style="font-size:12px;color:var(--color-text-description)">${esc(it.code)} &nbsp; Unit Price <strong>${fmtMoney(it.unitPrice, false)}</strong></div>
                                        <div class="cell-ellipsis" style="font-size:11.5px;color:var(--color-text-description);margin-top:2px">${esc(it.description)}</div>
                                      </div>
                                      <input type="checkbox" ${checked ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--color-primary);cursor:pointer;flex-shrink:0" />
                                    </div>`;
                                })
                                .join('')}`;
                              })()
                        }
                      </div>`
                    : tabMode === 'pr'
                    ? `<div class="picker-cats" data-scroll-key="po-pick-pr-list">
                        ${prs
                          .map((p) => {
                            const hasSel = picker.selected.some((s) => s._pickKey?.startsWith(`pr:${p.id}:`));
                            return `
                          <button type="button" class="picker-cat-item ${activePr?.id === p.id ? 'is-active' : ''}" style="flex-direction:column;align-items:flex-start;gap:2px" data-action="po-picker-select-pr" data-id="${esc(p.id)}">
                            <div style="display:flex;justify-content:space-between;width:100%;font-weight:600">
                              <span>${esc(p.code)}</span>
                              ${hasSel ? `<span style="color:var(--color-primary)">${icon.check(11)}</span>` : ''}
                            </div>
                            <div style="font-size:12px;color:var(--color-text-description)">${esc(p.requester)} • ${esc(p.bu)}</div>
                          </button>`;
                          })
                          .join('')}
                      </div>
                      <div class="picker-list" data-scroll-key="po-pick-pr-items">
                        ${
                          !activePr
                            ? `<div style="padding:32px;text-align:center;color:var(--color-text-description)">No Approved PRs match.</div>`
                            : (() => {
                                const allSel =
                                  (activePr.items || []).length > 0 &&
                                  (activePr.items || []).every((_, idx) =>
                                    picker.selected.some((s) => s._pickKey === `pr:${activePr.id}:${idx}`)
                                  );
                                return `
                              <div class="picker-group-hdr" style="display:flex;justify-content:space-between;align-items:center">
                                <strong>${esc(activePr.code)}</strong>
                                <button type="button" class="btn-text-primary" style="border:none;background:transparent;cursor:pointer;font-size:13px" data-action="po-picker-toggle-all-pr" data-id="${esc(activePr.id)}">${allSel ? 'Deselect all' : 'Select all'} ${icon.check(11)}</button>
                              </div>
                              ${(activePr.items || [])
                                .map((it, idx) => {
                                  const key = `pr:${activePr.id}:${idx}`;
                                  const checked = picker.selected.some((s) => s._pickKey === key);
                                  return `
                                    <div class="picker-item-row ${checked ? 'is-selected' : ''}" data-action="po-picker-toggle-item" data-src-type="pr" data-id="${esc(activePr.id)}" data-idx="${idx}">
                                      <div style="flex:1;min-width:0">
                                        <div><strong>${esc(it.name)}</strong> <span style="color:var(--color-text-secondary)">× ${it.qty} ${esc(it.uom)}</span></div>
                                        <div style="font-size:12px;color:var(--color-text-description)">${esc(it.code)} &nbsp; Est. Unit Price <strong>${fmtMoney(it.unitPrice, false)}</strong></div>
                                        <div class="cell-ellipsis" style="font-size:11.5px;color:var(--color-text-description);margin-top:2px">${esc(it.description)}</div>
                                      </div>
                                      <input type="checkbox" ${checked ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--color-primary);cursor:pointer;flex-shrink:0" />
                                    </div>`;
                                })
                                .join('')}`;
                              })()
                        }
                      </div>`
                    : `<div class="picker-cats" data-scroll-key="po-pick-pq-list">
                        ${pqs
                          .map((pq) => {
                            const hasSel = picker.selected.some((s) => s._pickKey?.startsWith(`pq:${pq.id}:`));
                            return `
                          <button type="button" class="picker-cat-item ${activePq?.id === pq.id ? 'is-active' : ''}" style="flex-direction:column;align-items:flex-start;gap:2px" data-action="po-picker-select-pq" data-id="${esc(pq.id)}">
                            <div style="display:flex;justify-content:space-between;width:100%;font-weight:600">
                              <span class="cell-ellipsis">${esc(pq.vendorName)}</span>
                              ${hasSel ? `<span style="color:var(--color-primary)">${icon.check(11)}</span>` : ''}
                            </div>
                            <div style="display:flex;justify-content:space-between;width:100%;font-size:12px;color:var(--color-text-description)">
                              <span>${esc(pq.quoteNo)}</span>
                              <span>${fmtMoney(pq.amountDue, false)}</span>
                            </div>
                            ${pq.preVendor ? `<span class="pre-vendor-tag" style="height:18px;line-height:18px;font-size:11px;padding:0 5px;margin-top:2px">Pre Vendor</span>` : ''}
                          </button>`;
                          })
                          .join('')}
                      </div>
                      <div class="picker-list" data-scroll-key="po-pick-pq-items">
                        ${
                          !activePq
                            ? `<div style="padding:32px;text-align:center;color:var(--color-text-description)">No Quotations available.</div>`
                            : (() => {
                                const allSel =
                                  (activePq.items || []).length > 0 &&
                                  (activePq.items || []).every((_, idx) =>
                                    picker.selected.some((s) => s._pickKey === `pq:${activePq.id}:${idx}`)
                                  );
                                return `
                              <div class="picker-group-hdr" style="display:flex;justify-content:space-between;align-items:center">
                                <div>
                                  <strong>${esc(activePq.quoteNo)}</strong>
                                  <span style="font-size:12px;color:var(--color-text-description);margin-left:6px">${esc(activePq.vendorName)}</span>
                                </div>
                                <button type="button" class="btn-text-primary" style="border:none;background:transparent;cursor:pointer;font-size:13px" data-action="po-picker-toggle-all-pq" data-id="${esc(activePq.id)}">${allSel ? 'Deselect all' : 'Select all'} ${icon.check(11)}</button>
                              </div>
                              ${(activePq.items || [])
                                .map((it, idx) => {
                                  const key = `pq:${activePq.id}:${idx}`;
                                  const checked = picker.selected.some((s) => s._pickKey === key);
                                  return `
                                    <div class="picker-item-row ${checked ? 'is-selected' : ''}" data-action="po-picker-toggle-item" data-src-type="pq" data-id="${esc(activePq.id)}" data-idx="${idx}">
                                      <div style="flex:1;min-width:0">
                                        <div><strong>${esc(it.name)}</strong> <span style="color:var(--color-text-secondary)">× ${it.qty} ${esc(it.uom)}</span></div>
                                        <div style="font-size:12px;color:var(--color-text-description)">${esc(it.code)} &nbsp; Unit Price <strong>${fmtMoney(it.unitPrice, false)}</strong></div>
                                        <div class="cell-ellipsis" style="font-size:11.5px;color:var(--color-text-description);margin-top:2px">${esc(it.description)}</div>
                                      </div>
                                      <input type="checkbox" ${checked ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--color-primary);cursor:pointer;flex-shrink:0" />
                                    </div>`;
                                })
                                .join('')}`;
                              })()
                        }
                      </div>`
                }
              </div>
            </div>

            <div class="picker-right">
              <div style="font-weight:700;font-size:15px;margin-bottom:10px">Selected for Purchase Order (${picker.selected.length})</div>
              <div style="flex:1;overflow-y:auto" data-scroll-key="po-picker-right">
                ${
                  picker.selected.length === 0
                    ? `<div style="padding:40px 12px;text-align:center;color:var(--color-text-description);font-size:13px">Select items from a PA, Approved PR, or Quotation.</div>`
                    : `<div style="border:1px solid var(--color-border-secondary);border-radius:8px;padding:10px">
                        ${
                          picker.paId
                            ? `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid var(--color-border-secondary)">
                                <div>
                                  <strong style="font-size:13px">${esc(picker.paId)}</strong>
                                  <div style="font-size:12px;color:var(--color-text-description)">Vendor : ${esc(picker.vendorName || '')}</div>
                                </div>
                                <button type="button" class="btn-icon-sm btn-text" style="color:#ff4d4f" data-action="po-picker-clear-all">${icon.minusCircle(14)}</button>
                              </div>`
                            : ''
                        }
                        ${picker.selected
                          .map(
                            (it, idx) => `
                          <div style="display:flex;justify-content:space-between;align-items:flex-start;font-size:12.5px;padding:6px 0;border-bottom:1px solid var(--color-border-secondary)">
                            <div style="min-width:0;flex:1">
                              <div><strong>${esc(it.name)}</strong> × ${it.qty} ${esc(it.uom)}</div>
                              <div style="font-size:11.5px;color:var(--color-text-description)">${esc(it.code || '')} ${it.source ? `<span style="color:var(--color-link)">${esc(it.source)}</span>` : ''}</div>
                            </div>
                            <div style="display:flex;align-items:center;gap:6px">
                              <span>${fmtMoney(it.unitPrice, false)}</span>
                              <button type="button" class="btn-icon-sm btn-text" style="color:var(--color-text-description)" data-action="po-picker-remove-one" data-idx="${idx}">${icon.close(10)}</button>
                            </div>
                          </div>`
                          )
                          .join('')}
                        <div style="display:flex;justify-content:space-between;font-size:12.5px;padding-top:8px">
                          <span style="color:var(--color-text-description)">Total Price</span>
                          <strong>${fmtMoney(selTotal, false)}</strong>
                        </div>
                      </div>`
                }
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-primary" ${picker.selected.length === 0 ? 'disabled' : ''} data-action="po-picker-commit">Added</button>
        </div>
      </div>
    </div>
  `;
}

/* ==================== PO DETAIL & QUICK VIEW ==================== */
export function renderPODetailBody(po, { isDrawer = false } = {}) {
  const subKey = isDrawer ? `drawer:po:${po.id}` : `po:${po.id}`;
  const activeSub = state.detailSubTab[subKey] || 'form';
  const isAdmin = (state.currentUser?.role || 'admin') === 'admin';
  const canClaim = po.status === 'Pending' && !po.claimedBy;
  const isClaimed = po.status === 'Pending' && Boolean(po.claimedBy);

  return `
    ${
      !isDrawer
        ? `<div class="page-header" style="margin-bottom:16px">
            <div>
              <div class="breadcrumb">
                <span class="breadcrumb-item" data-action="go-home">${icon.home(14)} Procurement</span>
                <span>/</span>
                <span class="breadcrumb-item" data-action="switch-tab" data-mod="po" data-tab-id="po-list">Purchase Order</span>
                <span>/</span>
                <span class="breadcrumb-item is-last">${esc(po.status === 'Drafted' ? 'Drafted' : po.code)}</span>
              </div>
              <div class="page-title-row">
                <h1 class="page-title">${esc(po.status === 'Drafted' ? 'Drafted' : po.code)}</h1>
                ${po.status !== 'Drafted' ? `<button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(po.code)}" title="Copy PO number">${icon.copy(14)}</button>` : ''}
                ${renderStatusDot(po.status)}
              </div>
              <div style="display:flex;gap:14px;font-size:13px;color:var(--color-text-secondary);margin-top:4px;flex-wrap:wrap">
                <span>${icon.form(12)} Created by <strong>${esc(po.createdBy)}</strong></span>
                <span>${icon.calendar(12)} Created <strong>${esc(po.createdDate)}</strong></span>
              </div>
              ${
                isClaimed
                  ? `<div class="claim-banner" style="margin-top:8px"><img src="${ASSETS.avatarAdmin}" alt="" /><span>You have claimed this task.</span></div>`
                  : ''
              }
            </div>
            <div class="page-actions">
              ${
                po.status === 'Drafted'
                  ? `<button class="btn btn-primary" data-action="po-edit-open" data-id="${esc(po.id)}">${icon.form(14)} Edit & Request</button>`
                  : ''
              }
              ${
                canClaim
                  ? `<button class="btn btn-primary" data-action="po-confirm-claim" data-id="${esc(po.id)}">${icon.checkCircle(14)} Claim</button>`
                  : ''
              }
              ${
                isClaimed
                  ? `<button class="btn btn-text-primary" data-action="po-confirm-unclaim" data-id="${esc(po.id)}">${icon.close(12)} Unclaim</button>
                     <button class="btn btn-danger-outline" data-action="po-open-approval" data-id="${esc(po.id)}" data-mode="reject">${icon.closeCircle(14)} Reject</button>
                     <button class="btn btn-primary" data-action="po-open-approval" data-id="${esc(po.id)}" data-mode="approve">${icon.checkCircle(14)} Approve</button>`
                  : ''
              }
              <button class="btn" data-action="row-menu-action" data-menu-act="view-flow" data-mod="po" data-id="${esc(po.id)}" title="View Flow" aria-label="View Flow">${icon.partition(14)}<span>View Flow</span></button>
              <button class="btn btn-icon" data-action="open-row-menu" data-mod="po" data-id="${esc(po.id)}">${icon.ellipsis(14)}</button>
            </div>
          </div>`
        : `<div style="margin-bottom:12px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
              <div class="page-title-row">
                <h2 style="margin:0;font-size:20px;font-weight:700">
                  <span class="cell-link" data-action="drawer-open-full" data-mod="po" data-id="${esc(po.id)}" title="Open Detail Page">${esc(po.status === 'Drafted' ? 'Drafted' : po.code)}</span>
                </h2>
                ${po.status !== 'Drafted' ? `<button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(po.code)}" title="Copy">${icon.copy(13)}</button>` : ''}
                ${renderStatusDot(po.status)}
              </div>
              <div class="page-actions">
                ${
                  po.status === 'Drafted'
                    ? `<button class="btn btn-primary" data-action="po-edit-open" data-id="${esc(po.id)}">${icon.form(14)} Edit & Request</button>`
                    : ''
                }
                ${
                  canClaim
                    ? `<button class="btn btn-primary" data-action="po-confirm-claim" data-id="${esc(po.id)}">${icon.checkCircle(14)} Claim</button>`
                    : ''
                }
                ${
                  isClaimed
                    ? `<button class="btn btn-text-primary" data-action="po-confirm-unclaim" data-id="${esc(po.id)}">${icon.close(12)} Unclaim</button>
                       <button class="btn btn-danger-outline" data-action="po-open-approval" data-id="${esc(po.id)}" data-mode="reject">${icon.closeCircle(14)} Reject</button>
                       <button class="btn btn-primary" data-action="po-open-approval" data-id="${esc(po.id)}" data-mode="approve">${icon.checkCircle(14)} Approve</button>`
                    : ''
                }
                <button class="btn" data-action="row-menu-action" data-menu-act="view-flow" data-mod="po" data-id="${esc(po.id)}" title="View Flow" aria-label="View Flow">${icon.partition(14)}<span>View Flow</span></button>
              <button class="btn btn-icon" data-action="open-row-menu" data-mod="po" data-id="${esc(po.id)}">${icon.ellipsis(14)}</button>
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
          <div>${esc(po.requester)} ${esc(po.requesterId)} ${esc(po.requesterRole)}</div>
          <div class="info-k">Company / Function :</div>
          <div class="info-v-muted">${esc(po.requesterFunc)}, ${esc(po.company)}</div>
          <div class="info-k">Expected Date :</div>
          <div class="info-v-muted">${esc(po.expectedDate)}</div>
          <div class="info-k">Contact :</div>
          <div><a href="tel:${esc(po.requesterPhone)}">${icon.phone(12)} ${esc(po.requesterPhone)}</a></div>
        </div>
      </div>

      <div class="info-card">
        <div class="info-kv-grid">
          <div class="info-k info-k-bar"><strong>DMD (Approve / Edit PO)</strong></div>
          <div>Assigned to ${esc(po.assignedTo)} &nbsp; <span class="status-dot-wrap"><span class="status-dot dot-green"></span><span class="text-status-green">Active</span></span></div>
          <div class="info-k">Task Started Date</div>
          <div class="info-v-muted">${esc(po.expectedDate)} ${format12hTime('10:55:11')}</div>
          <div class="info-k">Task End Date</div>
          <div class="info-v-muted">${esc(po.expectedDate)} ${format12hTime('10:55:11')}</div>
        </div>
      </div>
    </div>

    <div class="detail-tabs">
      ${[
        { key: 'form', label: 'Data Form', ic: icon.form(14) },
        { key: 'activities', label: 'Activities', ic: icon.unorderedList(14) },
        { key: 'attachment', label: 'Attachment', ic: icon.paperclip(14) },
        { key: 'change-history', label: (po.changeHistory || []).length ? `Change History (${po.changeHistory.length})` : 'Change History', ic: icon.history(14), hasDot: (po.changeHistory || []).length > 0 },
      ]
        .map(
          (t) => `
        <button class="detail-tab ${activeSub === t.key ? 'is-active' : ''}" data-action="set-detail-subtab" data-sub-key="${esc(subKey)}" data-val="${t.key}">
          ${t.ic}<span>${t.label}</span>${t.hasDot ? `<span class="tab-dot-badge" title="Changes recorded"></span>` : ''}
        </button>`
        )
        .join('')}
    </div>

    ${
      activeSub === 'form'
        ? `
      <div class="info-card po-vendor-grid-3" style="margin-bottom:16px">
        <div class="info-kv-grid" style="grid-template-columns:125px 1fr">
          <div class="info-k info-k-bar"><strong>Vendor</strong></div>
          <div style="display:flex;align-items:center;gap:6px">
            <span>${esc(po.chosenVendor)}</span>
            <button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(po.chosenVendor)}">${icon.copy(12)}</button>
          </div>
          <div class="info-k">Vendor Ref. No :</div>
          <div class="info-v-muted">${esc(po.vendorRef || '-')}</div>
          <div class="info-k">Contact :</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;font-size:12.5px">
            <span style="color:var(--color-link)">${esc(po.vendorContact)}</span>
            <a href="tel:${esc(po.phone1)}">${icon.phone(12)} ${esc(po.phone1)}</a>
            ${po.email ? `<a href="mailto:${esc(po.email)}">${icon.mail(12)} ${esc(po.email)}</a>` : ''}
          </div>
          <div class="info-k">Address :</div>
          <div class="info-v-muted">${esc(po.address || '-')}</div>
          <div class="info-k">Payment Terms :</div>
          <div class="info-v-muted">${esc(po.paymentTerm || 'COD')}</div>
          <div class="info-k">Delivery Date :</div>
          <div class="info-v-muted">${esc(po.deliveryDate || '-')}</div>
        </div>

        <div style="border-left:1px solid var(--color-border-secondary);padding-left:16px;display:flex;flex-direction:column;gap:10px;font-size:13px">
          <div>
            <div class="info-k" style="margin-bottom:2px">Pay To</div>
            <div class="info-v-muted">${esc(po.payToName || po.chosenVendor)}</div>
          </div>
          <div>
            <div class="info-k" style="margin-bottom:2px">Pay to Address</div>
            <div class="info-v-muted">${esc(po.payToAddress || po.address || '-')}</div>
          </div>
          <div>
            <div class="info-k" style="margin-bottom:2px">Ship to</div>
            <div class="info-v-muted">${esc(po.shipToLabel || 'Head Office')}</div>
          </div>
          <div>
            <div class="info-k" style="margin-bottom:2px">Ship to Address</div>
            <div class="info-v-muted">${esc(po.shipToAddress || '-')}</div>
          </div>
        </div>

        <div style="border-left:1px solid var(--color-border-secondary);padding-left:16px">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:8px">PO Remark</div>
          <div style="color:var(--color-text)">${esc(po.remark || 'No remark added')}</div>
        </div>
      </div>

      ${(() => {
        const isEditingDetail = isAdmin && po.status === 'Pending' && state.poDetailEdit?.id === po.id;
        const displayItems = isEditingDetail ? state.poDetailEdit.items : po.items || [];
        const origSub = (po.items || []).reduce((s, x) => s + Number(x.qty || 0) * Number(x.unitPrice || 0), 0);
        const origDisc = Number(((origSub * Number(po.discountPct || 0)) / 100).toFixed(2));
        const origTax = Number((((origSub - origDisc) * Number(po.vatPct || 0)) / 100).toFixed(2));
        const origTotal = Math.max(0, origSub - origDisc + origTax);

        const activeDisplay = displayItems.filter((x) => !x._removed);
        const calcSub = isEditingDetail
          ? activeDisplay.reduce((s, x) => s + Number(x.qty || 0) * Number(x.unitPrice || 0), 0)
          : po.subTotalDue;
        const calcDisc = isEditingDetail ? Number(((calcSub * Number(po.discountPct || 0)) / 100).toFixed(2)) : po.discountAmt;
        const calcVat = isEditingDetail ? Number((((calcSub - calcDisc) * Number(po.vatPct || 0)) / 100).toFixed(2)) : po.vatAmt;
        const calcTotal = isEditingDetail ? Number(Math.max(0, calcSub - calcDisc + calcVat).toFixed(2)) : po.totalPrice;

        const deltaSub = calcSub - origSub;
        const deltaTotal = calcTotal - origTotal;
        const fmtDiff = (d) => (d === 0 ? '' : `${d < 0 ? '-' : '+'}$ ${Math.abs(d).toLocaleString('en-US')}`);
        const detailChanges = [];
        if (isEditingDetail) {
          displayItems.forEach((it, idx) => {
            const orig = (po.items || [])[idx];
            if (it._removed) {
              detailChanges.push(`${it.name} ${orig?.qty || it.qty} ${it.uom} removed`);
            } else if (orig) {
              const parts = [];
              if (Number(it.qty) !== Number(orig.qty)) parts.push(`Qty ${orig.qty} → ${it.qty}`);
              if (Number(it.unitPrice) !== Number(orig.unitPrice)) parts.push(`Price $${orig.unitPrice} → $${it.unitPrice}`);
              if (parts.length) detailChanges.push(`${it.name}: ${parts.join(', ')}`);
            }
          });
        }

        return `
      <div class="section-card">
        ${
          isAdmin && po.status === 'Pending'
            ? `<div style="display:flex;justify-content:flex-end;align-items:center;gap:10px;padding:10px 16px;border-bottom:1px solid var(--color-border-secondary);background:#fafafa">
                ${
                  isEditingDetail
                    ? `<button type="button" class="btn btn-text" data-action="po-detail-cancel-edit">Cancel</button>
                       <button type="button" class="btn btn-text" data-action="po-detail-reset-edit" data-id="${esc(po.id)}">Reset</button>
                       <button type="button" class="btn btn-text-primary" data-action="po-detail-save-edit" data-id="${esc(po.id)}">${icon.check(12)} Save Edit</button>`
                    : `<button type="button" class="btn btn-text" style="color:var(--color-link)" data-action="po-detail-start-edit" data-id="${esc(po.id)}">${icon.form(13)} Edit</button>`
                }
              </div>`
            : ''
        }
        <div class="line-table-scroll">
        <table class="line-table">
          <thead>
            <tr>
              <th style="width:36px"></th>
              <th style="width:40px"></th>
              <th style="width:72px">Company</th>
              <th style="width:105px">Source</th>
              <th style="width:130px">${po.srv ? 'Service' : 'Item Code'}</th>
              <th>Description</th>
              <th style="width:95px">Qty</th>
              <th style="width:65px">UoM</th>
              <th style="width:95px;text-align:right">Unit Price</th>
              <th style="width:90px;text-align:center">Discount (%)</th>
              <th style="width:100px">Budget Code</th>
              <th style="width:100px;text-align:right">Total Price</th>
              <th style="width:110px">Remarks</th>
              ${isEditingDetail ? '<th style="width:40px"></th>' : ''}
            </tr>
          </thead>
          <tbody>
            ${displayItems
              .map((it, idx) => {
                const origQty = Number(it.prQty ?? (po.items || [])[idx]?.qty ?? it.qty);
                const diffQty = Number(it.qty) - origQty;
                const lineTotal = isEditingDetail
                  ? it._removed
                    ? 0
                    : Number((Number(it.qty || 0) * Number(it.unitPrice || 0)).toFixed(2))
                  : it.totalPrice;
                return `
              <tr style="${it._removed ? 'opacity:0.45;background:#fafafa' : ''}">
                <td style="text-align:center">${renderItemFlowToggle(`po:${po.id}:${idx}`)}</td>
                <td style="text-align:center">${idx + 1}</td>
                <td>${esc(it.company || po.company)}</td>
                <td>
                  ${
                    it.source && it.source !== 'Direct'
                      ? `<span class="cell-link" data-action="open-detail-link" data-mod="pr" data-id="${esc(it.source)}">${esc(it.source)}</span>`
                      : `<span style="color:var(--color-text-description)">No-PR</span>`
                  }
                </td>
                <td>${it.code ? `<div style="font-size:12px;color:var(--color-text-description)">${esc(it.code)}</div>` : ''}<strong>${esc(it.name)}</strong></td>
                <td>${esc(it.description)}</td>
                <td>
                  ${
                    isEditingDetail && !it._removed
                      ? `<input class="input" type="number" min="1" style="width:66px;height:28px;font-size:13px" value="${it.qty}" data-action="po-detail-qty" data-idx="${idx}" />
                         ${diffQty !== 0 ? `<div style="font-size:11px;color:#d48806;margin-top:2px">was ${origQty} (${diffQty > 0 ? `${diffQty} exceed` : `${Math.abs(diffQty)} less`})</div>` : ''}`
                      : `<span>${it.qty}</span>`
                  }
                </td>
                <td>${esc(it.uom)}</td>
                <td style="text-align:right">
                  ${
                    isEditingDetail && !it._removed
                      ? `<input class="input" type="number" min="0" step="0.01" style="width:82px;height:28px;font-size:13px;text-align:right" value="${it.unitPrice}" data-action="po-detail-price" data-idx="${idx}" />
                         ${Number(it.unitPrice) !== Number((po.items || [])[idx]?.unitPrice ?? it.unitPrice) ? `<div style="font-size:11px;color:#d48806;margin-top:2px">was $${Number((po.items || [])[idx]?.unitPrice ?? it.unitPrice)}</div>` : ''}`
                      : fmtMoney(it.unitPrice, false)
                  }
                </td>
                <td style="text-align:center">${it.discountPct ? `${it.discountPct}%` : '-'}</td>
                <td>${esc(it.budgetCode || '-')}</td>
                <td style="text-align:right;font-weight:500">${fmtMoney(lineTotal, false)}</td>
                <td>${esc(it.remark || '')}</td>
                ${
                  isEditingDetail
                    ? `<td style="text-align:center">
                        <button type="button" class="btn-icon-sm btn-text" style="color:${it._removed ? 'var(--color-link)' : '#ff4d4f'}" data-action="po-detail-toggle-remove" data-idx="${idx}" title="${it._removed ? 'Restore item' : 'Remove item'}">
                          ${it._removed ? icon.reload(13) : icon.trash(13)}
                        </button>
                      </td>`
                    : ''
                }
              </tr>
              ${renderItemDocumentFlowRow({ mod: 'po', rec: po, item: it, idx, colSpan: isEditingDetail ? 14 : 13 })}`;
              })
              .join('')}
          </tbody>
        </table>
        </div>
        ${
          isEditingDetail
            ? `<div class="po-dmd-summary-grid">
                <div>
                  <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:8px">Change History</div>
                  ${
                    detailChanges.length === 0
                      ? `<div style="font-size:13px;color:var(--color-text-secondary)">Nothing changed in this purchase order.</div>`
                      : `<ul style="margin:0;padding-left:18px;font-size:13px;color:var(--color-text-secondary)">
                          ${detailChanges.map((c) => `<li>${esc(c)}</li>`).join('')}
                        </ul>`
                  }
                </div>
                <div style="background:#fff;border:1px solid var(--color-border-secondary);border-radius:8px;padding:12px 16px;font-size:13px">
                  <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr 1fr;gap:6px;font-weight:700;margin-bottom:8px;text-align:right">
                    <span style="text-align:left"></span>
                    <span>Original</span>
                    <span>Change</span>
                    <span>Final</span>
                  </div>
                  <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr 1fr;gap:6px;padding:4px 0;text-align:right">
                    <span style="text-align:left;color:var(--color-text-secondary)">Sub Total Due</span>
                    <span>${fmtMoney(origSub, false)}</span>
                    <span style="color:${deltaSub <= 0 ? '#52c41a' : '#ff4d4f'}">${esc(fmtDiff(deltaSub))}</span>
                    <span>${fmtMoney(calcSub, false)}</span>
                  </div>
                  <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr 1fr;gap:6px;padding:4px 0;text-align:right;color:var(--color-text-description)">
                    <span style="text-align:left">Discount</span>
                    <span>-${fmtMoney(origDisc, false)}</span>
                    <span></span>
                    <span>-${fmtMoney(calcDisc, false)}</span>
                  </div>
                  <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr 1fr;gap:6px;padding:4px 0;text-align:right;color:var(--color-text-description)">
                    <span style="text-align:left">Tax</span>
                    <span>${fmtMoney(origTax, false)}</span>
                    <span></span>
                    <span>${fmtMoney(calcVat, false)}</span>
                  </div>
                  <div style="border-top:1px dashed var(--color-border-secondary);margin:6px 0"></div>
                  <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr 1fr;gap:6px;padding:4px 0;text-align:right;font-weight:700;font-size:14px">
                    <span style="text-align:left">Total Payment Due</span>
                    <span>${fmtMoney(origTotal, false)}</span>
                    <span style="color:${deltaTotal <= 0 ? '#52c41a' : '#ff4d4f'}">${esc(fmtDiff(deltaTotal))}</span>
                    <span>${fmtMoney(calcTotal, false)}</span>
                  </div>
                </div>
              </div>`
            : renderDetailSummaryFooter({
                subTotal: calcSub,
                discountPct: po.discountPct,
                discountAmt: calcDisc,
                vatPct: po.vatPct,
                vatAmt: calcVat,
                totalDue: calcTotal,
              })
        }
      </div>`;
      })()}
    `
        : activeSub === 'activities'
        ? renderActivityTimeline(po.activities || [])
        : activeSub === 'attachment'
        ? `
      <div class="detail-attachment-pane">
        ${
          !po.attachments || po.attachments.length === 0
            ? renderEmptyState('No attachments')
            : po.attachments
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
        : `
      <div style="display:flex;flex-direction:column;gap:14px">
        ${(() => {
          const history = po.changeHistory || [];
          if (history.length === 0) {
            return renderEmptyState('No changes recorded', 'No items or quantities were edited during PO approval.');
          }
          const structured = history.filter((h) => h && typeof h === 'object' && Array.isArray(h.lines));
          const legacyStrings = history.filter((h) => typeof h === 'string');
          const overLines = [];
          structured.forEach((h) => {
            (h.lines || []).forEach((l) => {
              if (Number(l.overQty || 0) > 0) overLines.push(l);
            });
          });
          const totalOverAmt = overLines.reduce((s, l) => s + Number(l.overAmount || 0), 0);

          return `
            ${
              overLines.length > 0
                ? `<div class="section-card" style="padding:14px 16px">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px">
                      <strong style="font-size:13.5px;color:var(--color-text)">${overLines.length} line orders more than its source documents allow</strong>
                      <span style="font-size:13px;color:var(--color-text-secondary)">Over by <strong style="color:#d46b08">${fmtMoney(totalOverAmt, true)}</strong></span>
                    </div>
                    <div class="line-table-scroll">
                      <table class="line-table">
                        <thead>
                          <tr>
                            <th style="width:44px">#</th>
                            <th>Item</th>
                            <th style="width:110px;text-align:right">Ordered</th>
                            <th style="width:130px;text-align:right">Open on source</th>
                            <th style="width:120px">Source</th>
                            <th style="width:95px;text-align:right">Over</th>
                            <th style="width:120px;text-align:right">Over amount</th>
                            <th style="width:180px">Reason</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${overLines
                            .map(
                              (l, idx) => `
                            <tr>
                              <td>${idx + 1}</td>
                              <td>${l.code ? `<span style="color:var(--color-text-description)">${esc(l.code)} · </span>` : ''}${esc(l.name)}</td>
                              <td style="text-align:right">${l.orderedQty} ${esc(l.uom)}</td>
                              <td style="text-align:right">${l.openOnSource} ${esc(l.uom)}</td>
                              <td>${esc(l.source || '-')}</td>
                              <td style="text-align:right;font-weight:600;color:#d46b08">+${l.overQty} ${esc(l.uom)}</td>
                              <td style="text-align:right;font-weight:600;color:#d46b08">+${fmtMoney(l.overAmount, true)}</td>
                              <td>${esc(l.reason || '-')}</td>
                            </tr>`
                            )
                            .join('')}
                        </tbody>
                      </table>
                    </div>
                  </div>`
                : ''
            }
            ${structured
              .map((entry) => {
                const net = Number(entry.netChange || 0);
                const netPrefix = net >= 0 ? '+' : '-';
                const netColor = net >= 0 ? '#d46b08' : '#389e0d';
                return `
                  <div class="section-card" style="padding:14px 16px">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px">
                      <div>
                        <div style="font-weight:700;font-size:13.5px;color:var(--color-text)">${esc(entry.title || 'DMD (Approve / Edit PO)')}</div>
                        <div style="font-size:12px;color:var(--color-text-description);margin-top:2px">${esc(entry.actor || 'admin')} · ${esc(entry.time || '')}</div>
                      </div>
                      <div style="font-size:13px;color:var(--color-text-secondary);white-space:nowrap">
                        Net change <strong style="color:${netColor}">${netPrefix}${fmtMoney(Math.abs(net), true)}</strong>
                      </div>
                    </div>
                    <div class="line-table-scroll">
                      <table class="line-table">
                        <thead>
                          <tr>
                            <th style="width:44px">#</th>
                            <th>Item</th>
                            <th>Change</th>
                            <th style="width:180px;text-align:right">Line net</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${(entry.lines || [])
                            .map(
                              (l, idx) => `
                            <tr>
                              <td>${idx + 1}</td>
                              <td>${l.code ? `${esc(l.code)}-` : ''}${esc(l.name)}</td>
                              <td>${esc(l.changeText)}</td>
                              <td style="text-align:right">${fmtMoney(l.oldLineNet, true)} → ${fmtMoney(l.newLineNet, true)}</td>
                            </tr>`
                            )
                            .join('')}
                        </tbody>
                      </table>
                    </div>
                  </div>
                `;
              })
              .join('')}
            ${
              legacyStrings.length > 0
                ? `<div class="section-card" style="padding:14px 16px">
                    <div style="font-weight:700;font-size:13.5px;margin-bottom:8px">DMD Edit / Change History</div>
                    ${legacyStrings.map((c) => `<div style="font-size:13px;margin-top:4px">• ${esc(c)}</div>`).join('')}
                  </div>`
                : ''
            }
          `;
        })()}
      </div>
    `
    }
  `;
}

export function renderPODetail(tab) {
  const po = getRecord('po', tab.recordId);
  if (!po) return `<div class="screen-content"><p>Purchase Order not found.</p></div>`;
  return `<div class="screen-content">${renderPODetailBody(po, { isDrawer: false })}</div>`;
}

/* ==================== PO DMD APPROVAL / EDIT MODAL & ADV FILTER ==================== */
export function renderPOApprovalModal(modal) {
  const po = getRecord('po', modal.id);
  if (!po) return '';
  const isReject = modal.mode === 'reject';

  if (isReject) {
    return `
      <div class="modal-backdrop" data-action="close-modal-backdrop">
        <div class="modal-card" style="width:576px">
          <div class="modal-header">
            <h3 class="modal-title">${esc(po.code)} Approval</h3>
            <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
          </div>
          <div class="modal-body">
            <div style="max-height:260px;overflow-y:auto;margin-bottom:14px">
              ${(po.activities || [])
                .map(
                  (act) => `
                <div class="activity-card">
                  ${act.status ? `<div style="margin-bottom:4px">${renderStatusDot(act.status)}</div>` : ''}
                  <div class="activity-title">${esc(act.title)}</div>
                  <div class="activity-meta">
                    <span>${esc(act.actor)} - ${esc(act.role)}</span>
                    <span>${icon.calendar(12)} ${esc(act.time)}</span>
                  </div>
                  <div class="activity-comment">${icon.arrowRightCircle(14)} <span>${esc(act.comment)}</span></div>
                </div>`
                )
                .join('')}
            </div>

            <div class="form-field" style="margin-bottom:0">
              <label class="form-label"><span class="req">*</span> Approval Comment</label>
              <textarea class="textarea" style="min-height:110px" maxlength="500" placeholder="Provide rejection reason..." data-action="approval-modal-comment">${esc(modal.comment || '')}</textarea>
              <div class="field-meta"><span>${(modal.comment || '').length}/500</span></div>
            </div>
          </div>
          <div class="modal-footer" style="justify-content:space-between">
            <div>
              <input type="file" id="po-approval-file" style="display:none" multiple data-action="approval-modal-files" />
              <button type="button" class="btn" style="border-style:dashed" data-action="trigger-file-input" data-input-id="po-approval-file">
                ${icon.upload(14)} Add File ${modal.files?.length ? `(${modal.files.length})` : ''}
              </button>
            </div>
            <div style="display:flex;gap:8px">
              <button type="button" class="btn" data-action="close-modal">Cancel</button>
              <button type="button" class="btn btn-danger" data-action="po-submit-approval">Reject</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // DMD Approval / Edit 1140px modal
  const editItems = modal.editItems || po.items || [];
  const origSub = (po.items || []).reduce((s, it) => s + Number(it.qty || 0) * Number(it.unitPrice || 0), 0);
  const origDisc = Number(((origSub * Number(po.discountPct || 0)) / 100).toFixed(2));
  const origTax = Number((((origSub - origDisc) * Number(po.vatPct || 0)) / 100).toFixed(2));
  const origTotal = Math.max(0, origSub - origDisc + origTax);

  const finalSub = editItems
    .filter((it) => !it._removed)
    .reduce((s, it) => s + Number(it.qty || 0) * Number(it.unitPrice || 0), 0);
  const finalDisc = Number(((finalSub * Number(po.discountPct || 0)) / 100).toFixed(2));
  const finalTax = Number((((finalSub - finalDisc) * Number(po.vatPct || 0)) / 100).toFixed(2));
  const finalTotal = Math.max(0, finalSub - finalDisc + finalTax);

  const deltaSub = finalSub - origSub;
  const deltaTotal = finalTotal - origTotal;

  const changes = [];
  editItems.forEach((it, idx) => {
    const orig = (po.items || [])[idx];
    if (it._removed) {
      changes.push(`${it.name} ${orig?.qty || it.qty} ${it.uom} removed`);
    } else if (orig) {
      const parts = [];
      if (Number(it.qty) !== Number(orig.qty)) parts.push(`Qty ${orig.qty} → ${it.qty}`);
      if (Number(it.unitPrice) !== Number(orig.unitPrice)) parts.push(`Price $${orig.unitPrice} → $${it.unitPrice}`);
      if (parts.length) changes.push(`${it.name}: ${parts.join(', ')}`);
    }
  });

  const fmtDiff = (d) => (d === 0 ? '' : `${d < 0 ? '-' : '+'}$ ${Math.abs(d).toLocaleString('en-US')}`);

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:1140px">
        <div class="modal-header">
          <h3 class="modal-title">DMD Approval / Edit</h3>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body" style="max-height:80vh;overflow-y:auto">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
            <div class="segmented">
              <button type="button" class="segmented-btn ${(modal.tab || 'requisition') === 'requisition' ? 'is-active' : ''}" data-action="approval-modal-tab" data-tab="requisition">Requisition</button>
              <button type="button" class="segmented-btn ${modal.tab === 'activities' ? 'is-active' : ''}" data-action="approval-modal-tab" data-tab="activities">Activities</button>
            </div>
            ${
              (modal.tab || 'requisition') === 'requisition'
                ? modal.editing
                  ? `<div style="display:flex;gap:10px;align-items:center">
                      <button type="button" class="btn btn-text" data-action="po-dmd-cancel-edit">Cancel</button>
                      <button type="button" class="btn btn-text" data-action="po-dmd-reset-edit">Reset</button>
                      <button type="button" class="btn btn-text-primary" data-action="po-dmd-save-edit">${icon.check(12)} Save Edit</button>
                    </div>`
                  : `<button type="button" class="btn btn-text" style="color:var(--color-link)" data-action="po-dmd-start-edit">${icon.form(13)} Edit</button>`
                : ''
            }
          </div>

          ${
            modal.tab === 'activities'
              ? `<div style="max-height:300px;overflow-y:auto;margin-bottom:14px">
                  ${(po.activities || [])
                    .map(
                      (act) => `
                    <div class="activity-card">
                      ${act.status ? `<div style="margin-bottom:4px">${renderStatusDot(act.status)}</div>` : ''}
                      <div class="activity-title">${esc(act.title)}</div>
                      <div class="activity-meta">
                        <span>${esc(act.actor)} - ${esc(act.role)}</span>
                        <span>${icon.calendar(12)} ${esc(act.time)}</span>
                      </div>
                      <div class="activity-comment">${icon.arrowRightCircle(14)} <span>${esc(act.comment)}</span></div>
                    </div>`
                    )
                    .join('')}
                </div>`
              : `<div class="section-card" style="margin-bottom:16px">
                  <div class="line-table-scroll">
        <table class="line-table">
                    <thead>
                      <tr>
                        <th style="width:40px"></th>
                        <th style="width:72px">Company</th>
                        <th style="width:120px">Item Code</th>
                        <th style="width:105px">Source</th>
                        <th>Description</th>
                        <th style="width:95px">Qty</th>
                        <th style="width:70px">UoM</th>
                        <th style="width:125px">Chosen Vendor</th>
                        <th style="width:95px;text-align:right">Unit Price</th>
                        <th style="width:100px;text-align:right">Total Price</th>
                        ${modal.editing ? `<th style="width:40px"></th>` : ''}
                      </tr>
                    </thead>
                    <tbody>
                      ${editItems
                        .map((it, idx) => {
                          const origQty = Number(it.prQty ?? (po.items || [])[idx]?.qty ?? it.qty);
                          const diffQty = Number(it.qty) - origQty;
                          return `
                        <tr style="${it._removed ? 'opacity:0.45;background:#fafafa' : ''}">
                          <td style="text-align:center">${idx + 1}</td>
                          <td>${esc(it.company || po.company)}</td>
                          <td>${it.code ? `<div style="font-size:11px;color:var(--color-text-description)">${esc(it.code)}</div>` : ''}<strong>${esc(it.name)}</strong></td>
                          <td><span style="color:var(--color-link)">${esc(it.source || po.prSource)}</span></td>
                          <td>${esc(it.description)}</td>
                          <td>
                            ${
                              modal.editing && !it._removed
                                ? `<input class="input" type="number" min="1" style="width:66px;height:28px;font-size:13px" value="${it.qty}" data-action="po-dmd-qty" data-idx="${idx}" />
                                   ${diffQty !== 0 ? `<div style="font-size:11px;color:#d48806;margin-top:2px">was ${origQty} (${diffQty > 0 ? `${diffQty} exceed` : `${Math.abs(diffQty)} less`})</div>` : ''}`
                                : `<span>${it.qty}</span>`
                            }
                          </td>
                          <td>${esc(it.uom)}</td>
                          <td>
                            ${it.chosenPq ? `<div style="font-size:11.5px;color:var(--color-link)">${esc(it.chosenPq)}</div>` : ''}
                            <div style="font-size:12.5px">${esc(it.chosenVendor || po.chosenVendor)}</div>
                          </td>
                          <td style="text-align:right">
                            ${
                              modal.editing && !it._removed
                                ? `<input class="input" type="number" min="0" step="0.01" style="width:82px;height:28px;font-size:13px;text-align:right" value="${it.unitPrice}" data-action="po-dmd-price" data-idx="${idx}" />
                                   ${Number(it.unitPrice) !== Number((po.items || [])[idx]?.unitPrice ?? it.unitPrice) ? `<div style="font-size:11px;color:#d48806;margin-top:2px">was $${Number((po.items || [])[idx]?.unitPrice ?? it.unitPrice)}</div>` : ''}`
                                : fmtMoney(it.unitPrice, false)
                            }
                          </td>
                          <td style="text-align:right;font-weight:500">${fmtMoney(it._removed ? 0 : Number(it.qty || 0) * Number(it.unitPrice || 0), false)}</td>
                          ${
                            modal.editing
                              ? `<td style="text-align:center">
                                  <button type="button" class="btn-icon-sm btn-text" style="color:${it._removed ? 'var(--color-link)' : '#ff4d4f'}" data-action="po-dmd-toggle-remove" data-idx="${idx}" title="${it._removed ? 'Restore item' : 'Remove item'}">
                                    ${it._removed ? icon.reload(13) : icon.trash(13)}
                                  </button>
                                </td>`
                              : ''
                          }
                        </tr>`;
                        })
                        .join('')}
                    </tbody>
                  </table>
                  </div>

                  <div class="po-dmd-summary-grid">
                    <div>
                      <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:8px">Change History</div>
                      ${
                        changes.length === 0
                          ? `<div style="font-size:13px;color:var(--color-text-secondary)">Nothing changed in this purchase order.</div>`
                          : `<ul style="margin:0;padding-left:18px;font-size:13px;color:var(--color-text-secondary)">
                              ${changes.map((c) => `<li>${esc(c)}</li>`).join('')}
                            </ul>`
                      }
                    </div>

                    <div style="background:#fff;border:1px solid var(--color-border-secondary);border-radius:8px;padding:12px 16px;font-size:13px">
                      <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr 1fr;gap:6px;font-weight:700;margin-bottom:8px;text-align:right">
                        <span style="text-align:left"></span>
                        <span>Original</span>
                        <span>Change</span>
                        <span>Final</span>
                      </div>
                      <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr 1fr;gap:6px;padding:4px 0;text-align:right">
                        <span style="text-align:left;color:var(--color-text-secondary)">Sub Total Due</span>
                        <span>${fmtMoney(origSub, false)}</span>
                        <span style="color:${deltaSub <= 0 ? '#52c41a' : '#ff4d4f'}">${esc(fmtDiff(deltaSub))}</span>
                        <span>${fmtMoney(finalSub, false)}</span>
                      </div>
                      <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr 1fr;gap:6px;padding:4px 0;text-align:right;color:var(--color-text-description)">
                        <span style="text-align:left">Discount</span>
                        <span>-${fmtMoney(origDisc, false)}</span>
                        <span></span>
                        <span>-${fmtMoney(finalDisc, false)}</span>
                      </div>
                      <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr 1fr;gap:6px;padding:4px 0;text-align:right;color:var(--color-text-description)">
                        <span style="text-align:left">Tax</span>
                        <span>${fmtMoney(origTax, false)}</span>
                        <span></span>
                        <span>${fmtMoney(finalTax, false)}</span>
                      </div>
                      <div style="border-top:1px dashed var(--color-border-secondary);margin:6px 0"></div>
                      <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr 1fr;gap:6px;padding:4px 0;text-align:right;font-weight:700;font-size:14px">
                        <span style="text-align:left">Total Payment Due</span>
                        <span>${fmtMoney(origTotal, false)}</span>
                        <span style="color:${deltaTotal <= 0 ? '#52c41a' : '#ff4d4f'}">${esc(fmtDiff(deltaTotal))}</span>
                        <span>${fmtMoney(finalTotal, false)}</span>
                      </div>
                    </div>
                  </div>
                </div>`
          }

          <div class="form-field" style="margin-bottom:0">
            <label class="form-label"><span class="req">*</span> Approval Comment</label>
            <textarea class="textarea" style="min-height:92px" maxlength="500" placeholder="Write your comment here" data-action="approval-modal-comment">${esc(modal.comment || '')}</textarea>
            <div class="field-meta"><span>${(modal.comment || '').length}/500</span></div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" data-action="close-modal">Cancel</button>
          <button type="button" class="btn btn-primary" data-action="po-submit-approval">Approve</button>
        </div>
      </div>
    </div>
  `;
}

export function renderPOAdvFilterModal(advMenu) {
  const draft = advMenu.draft;
  const vendors = [...new Set(state.pos.map((o) => o.chosenVendor))].sort();
  const sources = [...new Set(state.pos.map((o) => o.prSource).filter(Boolean))].sort();
  const creators = [...new Set(state.pos.map((o) => o.createdBy))].sort();
  const width = 460;
  const left = Math.max(12, Math.min(window.innerWidth - width - 16, advMenu.x));
  const top = Math.max(40, Math.min(window.innerHeight - 400, advMenu.y));

  return `
    <div class="adv-filter-popover" id="adv-filter-popover" style="top:${top}px;left:${left}px;width:${width}px">
      <div class="modal-header">
        <div>
          <h3 class="modal-title">Advanced Filter</h3>
          <p class="modal-subtitle">Select and find the exact PO</p>
        </div>
        <button class="btn-icon-sm btn-text" data-action="close-adv-filter">${icon.close(14)}</button>
      </div>
      <div class="modal-body">
        <div class="adv-box">
          <span style="color:var(--color-text-description)">Find that PO where</span>
          ${renderAntSelect({
            id: 'adv-po-vendor',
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
            id: 'adv-po-mode',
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
            id: 'adv-po-source',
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
          <span style="color:var(--color-text-description)">PO was created by</span>
          ${renderAntSelect({
            id: 'adv-po-createdby',
            value: draft.createdBy || '',
            placeholder: 'Created by',
            variant: 'outlined',
            height: 30,
            options: [{ value: '', label: 'Created by' }, ...creators.map((c) => ({ value: c, label: c }))],
            onSelectType: 'adv-draft-field',
            payload: { key: 'createdBy' },
          })}
          <span style="color:var(--color-text-description)">and its status is</span>
          ${renderAntSelect({
            id: 'adv-po-status',
            value: draft.status || '',
            placeholder: 'PO status',
            variant: 'outlined',
            height: 30,
            options: [
              { value: '', label: 'PO status' },
              { value: 'Drafted', label: 'Drafted' },
              { value: 'Pending', label: 'Pending' },
              { value: 'In Progress', label: 'In Progress' },
              { value: 'Approved', label: 'Approved' },
              { value: 'Rejected', label: 'Rejected' },
            ],
            onSelectType: 'adv-draft-field',
            payload: { key: 'status' },
          })}
          <span style="color:var(--color-text-description)">between</span>
          ${renderAdvDateRangeTrigger({ mod: 'po', from: draft.dateFrom || '', to: draft.dateTo || '', fromKey: 'dateFrom', toKey: 'dateTo', placeholder: 'Created Date Range' })}
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-text" data-action="adv-filter-reset" data-mod="po">Reset</button>
        <button type="button" class="btn btn-primary" data-action="adv-filter-apply" data-mod="po">Find</button>
      </div>
    </div>
  `;
}
