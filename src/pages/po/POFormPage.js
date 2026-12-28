import { ASSETS, esc, icon, fmtMoney, format12hTime } from '../../icons.js';
import { COMPANIES, VENDORS, PRO_MANAGERS, SHIP_TO_PRESETS, BUDGET_CODES, UOMS } from '../../data/seed.js';
import { state } from '../../store.js';
import { renderAntSelect } from '../../components/shell.js';
import { renderPageHeader } from '../../components/ui/PageHeader.js';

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

export function renderPOFormPage(tab) {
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

  const headerHtml = renderPageHeader({
    isSticky: true,
    id: 'create-sticky-header',
    style: 'margin-bottom:16px',
    breadcrumb: [
      { label: 'Procurement', iconHtml: icon.home(14), action: 'go-home' },
      { label: 'Purchase Order', action: 'switch-tab', attrs: 'data-mod="po" data-tab-id="po-list"' },
      { label: isEdit ? `Edit ${form.editId}` : 'Create New PO', isLast: true },
    ],
    titleHtml: `<h1 class="page-title">${isEdit ? `Edit ${esc(form.editId)}` : 'Create New Purchase Order'}</h1>`,
    actionsHtml: `
      <span class="create-sticky-meta">${form.items.length} item${form.items.length === 1 ? '' : 's'} · ${fmtMoney(totalDue)}</span>
      <button class="btn btn-text-primary" data-action="po-cancel-form" data-tab-id="${esc(tab.id)}">Cancel</button>
      <button class="btn btn-primary" ${!canRequest ? 'disabled' : ''} data-action="po-submit-form" data-tab-id="${esc(tab.id)}">
        ${icon.check(13)} Request
      </button>
    `,
  });

  return `
    <div class="screen-content">
      ${headerHtml}

      <div class="grid-3-resp" style="margin-bottom:16px">
        <!-- Card 1: Order Information -->
        <div class="info-card">
          <div class="section-card-title" style="margin-bottom:14px">${icon.form(15)} Order Information</div>

          <div class="form-field">
            <label class="form-label"><span class="req">*</span> Company <span class="info-tip-icon" tabindex="0" data-tooltip="Select the legal entity / company issuing this Purchase Order." aria-label="Select the legal entity / company issuing this Purchase Order.">${icon.infoCircle(12)}</span></label>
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
            <label class="form-label"><span class="req">*</span> Vendor Type <span class="info-tip-icon" tabindex="0" data-tooltip="Choose SAP Vendor (registered), Pre Vendor (temporary), or Minor Vendor (one-off purchase)." aria-label="Choose SAP Vendor (registered), Pre Vendor (temporary), or Minor Vendor (one-off purchase).">${icon.infoCircle(12)}</span></label>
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
            <label class="form-label"><span class="req">*</span> Contact Person Name <span class="info-tip-icon" tabindex="0" data-tooltip="Primary supplier contact person receiving PO and delivery communications." aria-label="Primary supplier contact person receiving PO and delivery communications.">${icon.infoCircle(12)}</span></label>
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
                    ${PRO_MANAGERS.map((m) => {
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
                    }).join('')}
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

export const renderPOCreate = renderPOFormPage;
