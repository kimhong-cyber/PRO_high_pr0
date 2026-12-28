import { esc, icon, fmtMoney } from '../../icons.js';
import { COMPANIES, VENDORS } from '../../data/seed.js';
import { state, getRecord } from '../../store.js';
import { renderStatusDot, renderAntSelect, renderAdvDateRangeTrigger } from '../../components/shell.js';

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
