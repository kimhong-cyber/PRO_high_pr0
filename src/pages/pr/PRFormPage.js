import { ASSETS, esc, icon, fmtMoney, format12hTime } from '../../icons.js';
import { COMPANIES, BUDGET_CODES, UOMS } from '../../data/seed.js';
import { state } from '../../store.js';
import { renderAntSelect } from '../../components/shell.js';
import { renderPageHeader } from '../../components/ui/PageHeader.js';

export function ensurePRFormState(tabId, initialData = null) {
  if (!state.forms[tabId]) {
    state.forms[tabId] = initialData
      ? JSON.parse(JSON.stringify(initialData))
      : {
          company: '',
          expectedDate: '',
          budgetCodeRequired: true,
          reason: '',
          remark: '',
          mode: 'Item',
          items: [],
          attachments: [],
          editId: null,
        };
  }
  state.forms[tabId].budgetCodeRequired = true;
  return state.forms[tabId];
}

export function renderPRFormPage(tab) {
  const form = ensurePRFormState(tab.id, tab.initialForm || null);
  const isEdit = Boolean(form.editId);
  const reasonChars = (form.reason || '').length;
  const remarkChars = (form.remark || '').length;
  const totalAmount = (form.items || []).reduce((sum, it) => sum + Number(it.qty || 0) * Number(it.unitPrice || 0), 0);

  const hasAny = Boolean(form.company || form.expectedDate || (form.reason || '').trim() || (form.items || []).length);
  const isPreService = form.mode === 'Pre-Service';
  const canSubmit = Boolean(
    form.company &&
      form.expectedDate &&
      (form.reason || '').trim().length > 0 &&
      (form.items || []).length > 0 &&
      (!isPreService || form.items.every((it) => Boolean((it.name || '').trim()))) &&
      (!form.budgetCodeRequired || form.items.every((it) => Boolean(it.budgetCode)))
  );

  const headerHtml = renderPageHeader({
    isSticky: true,
    id: 'create-sticky-header',
    style: 'margin-bottom:16px',
    breadcrumb: [
      { label: 'Procurement', iconHtml: icon.home(14), action: 'go-home' },
      { label: 'Purchase Requisition', action: 'switch-tab', attrs: 'data-mod="pr" data-tab-id="pr-list"' },
      { label: isEdit ? `Edit ${form.editId}` : 'Create New PR', isLast: true },
    ],
    titleHtml: `<h1 class="page-title">${isEdit ? `Edit Purchase Requisition (${esc(form.editId)})` : 'Create New Purchase Requisition'}</h1>`,
    actionsHtml: `
      <span class="create-sticky-meta">${form.items.length} item${form.items.length === 1 ? '' : 's'} · ${fmtMoney(totalAmount)}</span>
      <button class="btn btn-text-primary" data-action="pr-cancel-form" data-tab-id="${esc(tab.id)}">Cancel</button>
      <button class="btn btn-primary-outline" ${!hasAny ? 'disabled' : ''} data-action="pr-save-draft" data-tab-id="${esc(tab.id)}">
        ${icon.check(13)}
        <span>Save as Draft</span>
      </button>
      <button class="btn btn-primary" ${!canSubmit ? 'disabled' : ''} data-action="pr-submit-form" data-tab-id="${esc(tab.id)}">
        ${icon.check(13)}
        <span>Submit</span>
      </button>
    `,
  });

  return `
    <div class="screen-content">
      ${headerHtml}

      <div class="form-grid-3">
        <div>
          <div class="form-field">
            <label class="form-label"><span class="req">*</span> Company <span class="info-tip-icon" tabindex="0" data-tooltip="Select requisitioning entity / company for this Purchase Requisition." aria-label="Select requisitioning entity / company for this Purchase Requisition.">${icon.infoCircle(13)}</span></label>
            <div class="company-cards">
              ${COMPANIES.map(
                (c) => `
                <button type="button" class="company-card ${form.company === c ? 'is-selected' : ''}" data-action="pr-set-company" data-tab-id="${esc(tab.id)}" data-company="${c}">
                  ${form.company === c ? `<span class="company-check-badge">${icon.check(9)}</span>` : ''}
                  <img src="${ASSETS.companies[c]}" alt="${c}" />
                  <span>${c}</span>
                </button>`
              ).join('')}
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
            <div class="form-field">
              <label class="form-label"><span class="req">*</span> Expected Date <span class="info-tip-icon" tabindex="0" data-tooltip="Expected delivery date when requested items or services are needed." aria-label="Expected delivery date when requested items or services are needed.">${icon.infoCircle(13)}</span></label>
              <button type="button"
                class="date-range-trigger is-outlined"
                style="width:100%;height:32px;justify-content:space-between;background:#ffffff;border-color:var(--color-border);color:${form.expectedDate ? 'var(--color-text)' : 'var(--color-text-placeholder)'}"
                data-action="open-form-date-picker"
                data-tab-id="${esc(tab.id)}"
                data-field="expectedDate">
                <span>${form.expectedDate ? esc(form.expectedDate) : 'Select date'}</span>
                <span style="color:var(--color-text-description);display:inline-flex">${icon.calendar(14)}</span>
              </button>
            </div>
            <div class="form-field">
              <label class="form-label"><span class="req">*</span> Budget Code Required <span class="info-tip-icon" tabindex="0" data-tooltip="Budget code assignment is always required for every line item in a Purchase Requisition." aria-label="Budget code assignment is always required for every line item in a Purchase Requisition.">${icon.infoCircle(13)}</span></label>
              <div style="padding-top:4px">
                <button type="button" class="switch is-on is-disabled" disabled data-tab-id="${esc(tab.id)}" aria-pressed="true" aria-disabled="true">
                  <span class="switch-thumb"></span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="form-field">
          <label class="form-label"><span class="req">*</span> Summary</label>
          <textarea class="textarea" maxlength="500" placeholder="Share why you need this requisition, example : the objective, benefit, usage scope, urgency." data-action="pr-form-field" data-tab-id="${esc(tab.id)}" data-field="reason">${esc(form.reason)}</textarea>
          <div class="field-meta">
            <span>Minimum 30 words</span>
            <span>${reasonChars}/500</span>
          </div>
        </div>

        <div class="form-field">
          <label class="form-label">Remark <span class="opt">(optional)</span></label>
          <textarea class="textarea" maxlength="500" placeholder="Add remark" data-action="pr-form-field" data-tab-id="${esc(tab.id)}" data-field="remark">${esc(form.remark)}</textarea>
          <div class="field-meta">
            <span>${remarkChars}/500</span>
          </div>
        </div>
      </div>

      <div class="section-card">
        <div class="section-card-toolbar">
          <div class="segmented">
            <button type="button" class="segmented-btn ${form.mode === 'Item' ? 'is-active' : ''}" data-action="pr-switch-mode" data-tab-id="${esc(tab.id)}" data-mode="Item">Item</button>
            <button type="button" class="segmented-btn ${form.mode === 'Pre-Service' ? 'is-active' : ''}" data-action="pr-switch-mode" data-tab-id="${esc(tab.id)}" data-mode="Pre-Service">Pre-Service</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            ${
              form.items.length > 0
                ? `<button type="button" class="btn btn-primary-outline" data-action="${isPreService ? 'pr-add-preservice-row' : 'pr-open-item-picker'}" data-tab-id="${esc(tab.id)}">${icon.plus(13)} ${isPreService ? 'Add Row' : 'Add More'}</button>`
                : ''
            }
            <button type="button" class="btn btn-text btn-icon" style="color:${form.items.length ? '#ff4d4f' : 'rgba(0,0,0,0.25)'}" ${form.items.length ? '' : 'disabled'} data-action="pr-clear-items" data-tab-id="${esc(tab.id)}" title="Clear all items">
              ${icon.trash(15)}
            </button>
          </div>
        </div>

        <table class="line-table">
          <thead>
            <tr>
              <th style="width:42px"></th>
              <th style="width:86px">Company</th>
              <th style="width:${isPreService ? '190px' : '155px'}">${isPreService ? 'Service' : 'Item Code'}</th>
              <th>Description</th>
              <th style="width:94px">Qty</th>
              <th style="width:105px">UoM</th>
              <th style="width:115px">Unit Price</th>
              <th style="width:130px">Budget Code</th>
              <th style="width:120px;text-align:right">Total Price</th>
              <th style="width:42px"></th>
            </tr>
          </thead>
          <tbody>
            ${
              form.items.length === 0
                ? `<tr>
                    <td colspan="10" style="padding:0">
                      <div class="empty-items-drop" data-action="${isPreService ? 'pr-add-preservice-row' : 'pr-open-item-picker'}" data-tab-id="${esc(tab.id)}">
                        <img src="${ASSETS.ui.addItem}" alt="" />
                        <div style="font-weight:700;font-size:14px;color:var(--color-text)">${isPreService ? 'Click to Add Pre-Service' : 'Click to Add Items / Service'}</div>
                        <div style="font-size:14px;color:var(--color-text-secondary)">${isPreService ? 'Enter service details manually (not recorded in SAP)' : 'Select and add what you want to requsition'}</div>
                      </div>
                    </td>
                  </tr>`
                : form.items
                    .map(
                      (it, idx) => `
                  <tr>
                    <td style="text-align:center;color:var(--color-text-secondary)">${idx + 1}</td>
                    <td>${esc(it.company || form.company || 'OFL')}</td>
                    <td>
                      ${
                        isPreService
                          ? `<input class="input" placeholder="Enter service name" value="${esc(it.name)}" data-action="pr-item-field" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-field="name" />`
                          : `<div style="font-size:12px;color:var(--color-text-description)">${esc(it.code)}</div>
                             <div style="font-weight:700">${esc(it.name)}</div>`
                      }
                    </td>
                    <td>
                      <input class="input" placeholder="Write item specification here to make item more clarify" value="${esc(it.description)}" data-action="pr-item-field" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-field="description" />
                    </td>
                    <td>
                      <div class="qty-stepper">
                        <button type="button" data-action="pr-item-qty-step" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-delta="-1">-</button>
                        <input type="number" min="1" value="${it.qty}" data-action="pr-item-field" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-field="qty" />
                        <button type="button" data-action="pr-item-qty-step" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-delta="1">+</button>
                      </div>
                    </td>
                    <td>
                      ${renderAntSelect({
                        id: `pr-uom-${tab.id}-${idx}`,
                        value: it.uom,
                        placeholder: 'UoM',
                        options: UOMS.map((u) => ({ value: u, label: u })),
                        variant: 'outlined',
                        onSelectType: 'pr-item-field',
                        payload: { tabId: tab.id, idx, field: 'uom' },
                        style: 'width:100%',
                      })}
                    </td>
                    <td>
                      <input class="input" type="number" min="0" step="0.01" ${form.mode === 'Item' ? 'disabled' : ''} value="${it.unitPrice}" style="text-align:right" data-action="pr-item-field" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-field="unitPrice" />
                    </td>
                    <td>
                      ${renderAntSelect({
                        id: `pr-budget-${tab.id}-${idx}`,
                        value: it.budgetCode || '',
                        placeholder: 'Select',
                        mutedPlaceholder: true,
                        options: [{ value: '', label: 'Select' }, ...BUDGET_CODES.map((b) => ({ value: b, label: b }))],
                        variant: 'outlined',
                        onSelectType: 'pr-item-field',
                        payload: { tabId: tab.id, idx, field: 'budgetCode' },
                        style: 'width:100%',
                      })}
                    </td>
                    <td style="text-align:right;font-weight:500">${fmtMoney(Number(it.qty || 0) * Number(it.unitPrice || 0), false)}</td>
                    <td style="text-align:center">
                      <button type="button" class="btn-icon-sm btn-text" style="color:var(--color-text-description)" data-action="pr-remove-item" data-tab-id="${esc(tab.id)}" data-idx="${idx}" title="Remove item">${icon.close(12)}</button>
                    </td>
                  </tr>`
                    )
                    .join('')
            }
          </tbody>
        </table>
        ${
          form.items.length > 0
            ? `<div class="line-table-footer">
                <span style="font-size:12px;color:var(--color-text-description)">
                  ${form.mode === 'Pre-Service' ? 'Pre-Service items are not recorded in SAP (unit prices are editable).' : 'SAP Items use catalog Last Purchase Price.'}
                </span>
                <div style="display:flex;align-items:center;gap:16px">
                  <span style="color:var(--color-text-secondary)">Total Amount</span>
                  <strong style="font-size:16px">${fmtMoney(totalAmount, false)}</strong>
                </div>
              </div>`
            : ''
        }
      </div>

      <div class="upload-zone" id="pr-upload-zone" data-action="trigger-file-input" data-input-id="pr-file-input-${esc(tab.id)}">
        <input type="file" id="pr-file-input-${esc(tab.id)}" multiple accept=".pdf,.png,.jpg,.jpeg" style="display:none" data-action="pr-upload-files" data-tab-id="${esc(tab.id)}" />
        <img src="${ASSETS.ui.uploadFile}" alt="" />
        <div style="font-weight:700">Upload Attachment</div>
        <div style="font-size:14px;color:var(--color-text-secondary);text-align:center">
          Drag and drop here or <span style="color:var(--color-link);text-decoration:underline">Click to choose file</span> (4 MB Max) Support PDF, PNG, JPG.
        </div>
      </div>

      ${
        form.attachments.length > 0
          ? `<div style="margin-top:12px;display:flex;flex-direction:column;gap:8px">
              ${form.attachments
                .map(
                  (f, idx) => `
                <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border:1px solid var(--color-border-secondary);border-radius:6px;background:#fff">
                  <div style="display:flex;align-items:center;gap:8px">
                    <span style="color:var(--color-link)">${icon.paperclip(14)}</span>
                    <span style="color:var(--color-link);cursor:pointer" data-action="preview-attachment" data-name="${esc(f.name)}" data-size="${esc(f.size)}" data-time="${esc(format12hTime(f.uploadedAt))}">${esc(f.name)}</span>
                    <small style="color:var(--color-text-description)">(${esc(f.size)})</small>
                  </div>
                  <button type="button" class="btn-icon-sm btn-text" style="color:#ff4d4f" data-action="pr-remove-att" data-tab-id="${esc(tab.id)}" data-idx="${idx}">${icon.trash(13)}</button>
                </div>`
                )
                .join('')}
            </div>`
          : ''
      }
    </div>
  `;
}

export const renderPRCreate = renderPRFormPage;
