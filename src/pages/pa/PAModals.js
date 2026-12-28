import { esc, icon, fmtMoneyTight } from '../../icons.js';
import { COMPANIES } from '../../data/seed.js';
import { state, getRecord } from '../../store.js';
import { renderStatusDot, renderAntSelect, renderAdvDateRangeTrigger, renderEmptyState } from '../../components/shell.js';
import { renderPQDetailBody } from '../pq/PQDetailPage.js';
import { ensurePAFormState, buildVendorQuotePools } from './PAFormPage.js';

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
