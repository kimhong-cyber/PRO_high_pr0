import { ASSETS, esc, icon, fmtMoney, format12hTime } from '../../icons.js';
import { VENDORS } from '../../data/seed.js';
import { state } from '../../store.js';
import { renderAntSelect } from '../../components/shell.js';
import { renderPageHeader } from '../../components/ui/PageHeader.js';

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

export function renderPQFormPage(tab) {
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
  const displayDiscAmt = form.discountMode === 'pct' ? (hasDiscPct ? String(discAmt) : '') : form.discountAmt;
  const hasVatPct = form.vatPct !== '' && form.vatPct !== null && form.vatPct !== undefined;
  const displayVatAmt = hasVatPct
    ? `$ ${vatAmt.toLocaleString('en-US', { minimumFractionDigits: vatAmt % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`
    : '';

  const hasAny = Boolean(form.vendorName || form.vendorRef || form.items.length);
  const canSave = Boolean(
    form.vendorName && form.contactPerson && form.phone1 && form.issuedDate && form.requiredDate && form.validUntil && form.vendorRef && form.items.length > 0
  );

  const headerHtml = renderPageHeader({
    isSticky: true,
    id: 'create-sticky-header',
    style: 'margin-bottom:16px',
    breadcrumb: [
      { label: 'Procurement', iconHtml: icon.home(14), action: 'go-home' },
      { label: 'Quotation', action: 'switch-tab', attrs: 'data-mod="pq" data-tab-id="pq-list"' },
      { label: isEdit ? `Edit ${form.editId}` : 'Create New Quotation', isLast: true },
    ],
    titleHtml: `<h1 class="page-title">${isEdit ? `Edit ${esc(form.editId)}` : 'Create New Quotation'}</h1>`,
    actionsHtml: `
      <span class="create-sticky-meta">${form.items.length} item${form.items.length === 1 ? '' : 's'} · ${fmtMoney(totalDue)}</span>
      <button class="btn btn-text-primary" data-action="pq-cancel-form" data-tab-id="${esc(tab.id)}">Cancel</button>
      <button class="btn btn-text" ${!hasAny ? 'disabled' : ''} data-action="pq-reset-form" data-tab-id="${esc(tab.id)}">${icon.reload(13)} Reset</button>
      <button class="btn btn-primary" ${!canSave ? 'disabled' : ''} data-action="pq-submit-form" data-tab-id="${esc(tab.id)}">
        ${icon.check(13)} Save
      </button>
    `,
  });

  return `
    <div class="screen-content">
      ${headerHtml}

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

export const renderPQCreate = renderPQFormPage;
