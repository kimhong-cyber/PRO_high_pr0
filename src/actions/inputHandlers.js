import { VENDORS } from '../data/seed.js';
import { fmtMoney, nowTimestamp, sanitizeRichHtml, stripRichHtml } from '../icons.js';
import { state, notify } from '../store.js';
import { createAttachmentRecord } from '../utils/attachments.js';
import { ensurePRFormState } from '../pages/pr/PRFormPage.js';
import { ensurePQFormState } from '../pages/pq/PQFormPage.js';
import { ensurePAFormState } from '../pages/pa/PAFormPage.js';
import { ensurePOFormState } from '../pages/po/POFormPage.js';

export function syncPRCreateUI(tabId, changedEl) {
  const form = ensurePRFormState(tabId);
  if (changedEl) {
    const metaCounter = changedEl.parentElement?.querySelector('.field-meta span:last-child');
    if (metaCounter && metaCounter.textContent.includes('/500')) {
      metaCounter.textContent = `${changedEl.value.length}/500`;
    }
  }
  const totalAmount = (form.items || []).reduce((sum, it) => sum + Number(it.qty || 0) * Number(it.unitPrice || 0), 0);
  const metaPill = document.querySelector('#create-sticky-header .create-sticky-meta');
  if (metaPill) metaPill.textContent = `${form.items.length} item${form.items.length === 1 ? '' : 's'} · ${fmtMoney(totalAmount)}`;

  const footerTotal = document.querySelector('.line-table-footer strong');
  if (footerTotal) footerTotal.textContent = fmtMoney(totalAmount, false);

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
  const draftBtn = document.querySelector(`[data-action="pr-save-draft"][data-tab-id="${tabId}"]`);
  if (draftBtn) draftBtn.disabled = !hasAny;
  const submitBtn = document.querySelector(`[data-action="pr-submit-form"][data-tab-id="${tabId}"]`);
  if (submitBtn) submitBtn.disabled = !canSubmit;
}

export function syncPQCreateUI(tabId) {
  const form = ensurePQFormState(tabId);
  const subTotal = (form.items || []).reduce((s, it) => s + Number(it.qty || 0) * Number(it.unitPrice || 0), 0);
  const discAmt =
    form.discountMode === 'amount'
      ? Number(form.discountAmt || 0)
      : Number(((subTotal * Number(form.discountPct || 0)) / 100).toFixed(2));
  const vatAmt = Number((((subTotal - discAmt) * Number(form.vatPct || 0)) / 100).toFixed(2));
  const totalDue = Math.max(0, subTotal - discAmt + vatAmt);

  const metaPill = document.querySelector('#create-sticky-header .create-sticky-meta');
  if (metaPill) metaPill.textContent = `${form.items.length} item${form.items.length === 1 ? '' : 's'} · ${fmtMoney(totalDue)}`;

  const summaryValues = document.querySelectorAll('.pq-summary-inner .pq-summary-value');
  if (summaryValues.length >= 2) {
    summaryValues[0].textContent = fmtMoney(subTotal, false);
    summaryValues[summaryValues.length - 1].textContent = fmtMoney(totalDue, false);
  }
  const readonlyVat = document.querySelector('.pq-summary-inner input[readonly]');
  if (readonlyVat) {
    const hasVatPct = form.vatPct !== '' && form.vatPct !== null && form.vatPct !== undefined;
    readonlyVat.value = hasVatPct
      ? `$ ${vatAmt.toLocaleString('en-US', { minimumFractionDigits: vatAmt % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`
      : '';
  }

  const hasAny = Boolean(form.vendorName || form.vendorRef || form.items.length);
  const canSave = Boolean(
    form.vendorName && form.contactPerson && form.phone1 && form.issuedDate && form.requiredDate && form.validUntil && form.vendorRef && form.items.length > 0
  );
  const resetBtn = document.querySelector(`[data-action="pq-reset-form"][data-tab-id="${tabId}"]`);
  if (resetBtn) resetBtn.disabled = !hasAny;
  const saveBtn = document.querySelector(`[data-action="pq-submit-form"][data-tab-id="${tabId}"]`);
  if (saveBtn) saveBtn.disabled = !canSave;
}

export function syncPOCreateUI(tabId) {
  const form = ensurePOFormState(tabId);
  const subTotal = (form.items || []).reduce((s, it) => s + Number(it.qty || 0) * Number(it.unitPrice || 0), 0);
  const discAmt =
    form.discountMode === 'amount'
      ? Number(form.discountAmt || 0)
      : Number(((subTotal * Number(form.discountPct || 0)) / 100).toFixed(2));
  const vatAmt = Number((((subTotal - discAmt) * Number(form.vatPct || 0)) / 100).toFixed(2));
  const totalDue = Math.max(0, subTotal - discAmt + vatAmt);

  const metaPill = document.querySelector('#create-sticky-header .create-sticky-meta');
  if (metaPill) metaPill.textContent = `${form.items.length} item${form.items.length === 1 ? '' : 's'} · ${fmtMoney(totalDue)}`;

  const summaryValues = document.querySelectorAll('.pq-summary-inner .pq-summary-value');
  if (summaryValues.length >= 2) {
    summaryValues[0].textContent = fmtMoney(subTotal, false);
    summaryValues[summaryValues.length - 1].textContent = fmtMoney(totalDue, false);
  }
  const readonlyVat = document.querySelector('.pq-summary-inner input[readonly]');
  if (readonlyVat) {
    const hasVatPct = form.vatPct !== '' && form.vatPct !== null && form.vatPct !== undefined;
    readonlyVat.value = hasVatPct
      ? `$ ${vatAmt.toLocaleString('en-US', { minimumFractionDigits: vatAmt % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`
      : '';
  }

  const canRequest = Boolean(
    form.vendorName && form.contactPerson && form.phone1 && form.payToAddress && form.shipToAddress && form.deliveryDate && form.items.length > 0
  );
  const reqBtn = document.querySelector(`[data-action="po-submit-form"][data-tab-id="${tabId}"]`);
  if (reqBtn) reqBtn.disabled = !canRequest;
}

export function syncPACreateUI(tabId) {
  const form = ensurePAFormState(tabId);
  const canSubmit = Boolean((form.justification || '').trim() && form.proManagerName && form.items.length > 0);
  const submitBtn = document.querySelector(`[data-action="pa-submit-form"][data-tab-id="${tabId}"]`);
  if (submitBtn) submitBtn.disabled = !canSubmit;
}

function syncRowTotalCell(el, total) {
  const row = el.closest('tr');
  if (!row) return;
  const cells = row.querySelectorAll('td');
  for (let i = cells.length - 1; i >= 0; i--) {
    if (cells[i].querySelector('button, input')) continue;
    if (cells[i].textContent.includes('$')) {
      cells[i].textContent = fmtMoney(total, false);
      break;
    }
  }
}

export function bindInputAndChangeHandlers() {
  document.addEventListener('input', (e) => {
    const el = e.target;
    const act = el.getAttribute?.('data-action');
    if (!act) return;

    if (act === 'filter-search') {
      const mod = el.getAttribute('data-mod');
      state.listFilter[mod].search = el.value;
      state.listFilter[mod].page = 1;
      notify();
    } else if (act === 'pq-source-pr-popover-search') {
      if (state.selectMenu) {
        state.selectMenu.prSearch = el.value;
        notify();
      }
    } else if (act === 'col-filter-search') {
      if (state.colFilterMenu) {
        state.colFilterMenu.search = el.value;
        notify();
      }
    } else if (act === 'pr-assign-officer-search') {
      if (state.modal?.type === 'pr-assign-officer') {
        state.modal.search = el.value;
        notify();
      }
    } else if (act === 'pr-form-field') {
      const tabId = el.getAttribute('data-tab-id');
      const form = ensurePRFormState(tabId);
      form[el.getAttribute('data-field')] = el.value;
      syncPRCreateUI(tabId, el);
    } else if (act === 'pr-item-field') {
      const tabId = el.getAttribute('data-tab-id');
      const form = ensurePRFormState(tabId);
      const idx = Number(el.getAttribute('data-idx'));
      const f = el.getAttribute('data-field');
      form.items[idx][f] = f === 'qty' || f === 'unitPrice' ? Number(el.value || 0) : el.value;
      if (f === 'qty' || f === 'unitPrice') {
        const it = form.items[idx];
        syncRowTotalCell(el, Number(it.qty || 0) * Number(it.unitPrice || 0));
      }
      syncPRCreateUI(tabId, null);
    } else if (act === 'picker-search') {
      state.modal.picker.search = el.value;
      notify();
    } else if (act === 'picker-sel-qty') {
      state.modal.picker.selected[Number(el.getAttribute('data-idx'))].qty = Math.max(1, Number(el.value || 1));
    } else if (act === 'approval-modal-comment' || act === 'pq-select-comment') {
      state.modal.comment = el.value;
      const metaCounter = el.parentElement?.querySelector('.field-meta span');
      if (metaCounter) metaCounter.textContent = `${el.value.length}/500`;
    } else if (act === 'pr-spec-note') {
      if (state.drawer?.kind === 'pr-item-spec') {
        const isEditable = el.isContentEditable;
        const plain = isEditable ? stripRichHtml(el.innerHTML).trim() : (el.value || '');
        state.drawer.note = isEditable ? (plain ? sanitizeRichHtml(el.innerHTML) : '') : el.value;
        const metaCounter = el.closest('.form-field')?.querySelector('.field-meta span, .rich-editor-count');
        if (metaCounter) metaCounter.textContent = `${plain.length}/500`;
      }
    } else if (act === 'pq-add-address-field') {
      if (state.modal?.draft) {
        state.modal.draft[el.getAttribute('data-field')] = el.value;
      }
    } else if (act === 'pq-form-field') {
      const tabId = el.getAttribute('data-tab-id');
      const form = ensurePQFormState(tabId);
      const field = el.getAttribute('data-field');
      form[field] = el.value;
      if (field === 'discountPct') {
        form.discountMode = 'pct';
        const sub = (form.items || []).reduce((s, it) => s + Number(it.qty || 0) * Number(it.unitPrice || 0), 0);
        form.discountAmt = el.value === '' ? '' : (sub > 0 ? String(Number(((sub * Number(el.value || 0)) / 100).toFixed(2))) : '0');
        const amtInput = document.querySelector(`[data-action="pq-form-field"][data-tab-id="${tabId}"][data-field="discountAmt"]`);
        if (amtInput) amtInput.value = form.discountAmt;
      } else if (field === 'discountAmt') {
        form.discountMode = 'amount';
        const sub = (form.items || []).reduce((s, it) => s + Number(it.qty || 0) * Number(it.unitPrice || 0), 0);
        form.discountPct = el.value === '' ? '' : (sub > 0 ? String(Number(((Number(el.value || 0) / sub) * 100).toFixed(2))) : '0');
        const pctInput = document.querySelector(`[data-action="pq-form-field"][data-tab-id="${tabId}"][data-field="discountPct"]`);
        if (pctInput) pctInput.value = form.discountPct;
      }
      syncPQCreateUI(tabId);
    } else if (act === 'pq-item-field') {
      const tabId = el.getAttribute('data-tab-id');
      const form = ensurePQFormState(tabId);
      const idx = Number(el.getAttribute('data-idx'));
      const f = el.getAttribute('data-field');
      form.items[idx][f] = f === 'qty' || f === 'unitPrice' ? Number(el.value || 0) : el.value;
      if (f === 'qty' || f === 'unitPrice') {
        const it = form.items[idx];
        syncRowTotalCell(el, Number(it.qty || 0) * Number(it.unitPrice || 0));
      }
      syncPQCreateUI(tabId);
    } else if (act === 'pq-picker-search') {
      state.modal.picker.search = el.value;
      notify();
    } else if (act === 'pa-vendor-search') {
      const form = ensurePAFormState(el.getAttribute('data-tab-id'));
      form.search = el.value;
      notify();
    } else if (act === 'pa-modal-vendor-search') {
      if (state.modal?.type === 'pa-vendor-modal') {
        state.modal.search = el.value;
        notify();
      }
    } else if (act === 'pa-item-field') {
      const form = ensurePAFormState(el.getAttribute('data-tab-id'));
      const idx = Number(el.getAttribute('data-idx'));
      const f = el.getAttribute('data-field');
      form.items[idx][f] = f === 'targetPrice' ? Number(el.value || 0) : el.value;
    } else if (act === 'pa-form-num') {
      const form = ensurePAFormState(el.getAttribute('data-tab-id'));
      form[el.getAttribute('data-field')] = Number(el.value || 0);
      notify();
    } else if (act === 'pa-vendor-logistics') {
      const form = ensurePAFormState(el.getAttribute('data-tab-id'));
      const v = (form.compVendors || [])[Number(el.getAttribute('data-idx'))];
      if (v) {
        v[el.getAttribute('data-field')] = Number(el.value || 0);
        notify();
      }
    } else if (act === 'pa-form-text') {
      const tabId = el.getAttribute('data-tab-id');
      const form = ensurePAFormState(tabId);
      form[el.getAttribute('data-field')] = el.value;
      syncPACreateUI(tabId);
    } else if (act === 'po-form-field') {
      const tabId = el.getAttribute('data-tab-id');
      const form = ensurePOFormState(tabId);
      const field = el.getAttribute('data-field');
      form[field] = el.value;
      if (field === 'discountPct') {
        form.discountMode = 'pct';
        const sub = (form.items || []).reduce((s, it) => s + Number(it.qty || 0) * Number(it.unitPrice || 0), 0);
        form.discountAmt = el.value === '' ? '' : sub > 0 ? String(Number(((sub * Number(el.value || 0)) / 100).toFixed(2))) : '0';
        const amtInput = document.querySelector(`[data-action="po-form-field"][data-tab-id="${tabId}"][data-field="discountAmt"]`);
        if (amtInput) amtInput.value = form.discountAmt;
      } else if (field === 'discountAmt') {
        form.discountMode = 'amount';
        const sub = (form.items || []).reduce((s, it) => s + Number(it.qty || 0) * Number(it.unitPrice || 0), 0);
        form.discountPct = el.value === '' ? '' : sub > 0 ? String(Number(((Number(el.value || 0) / sub) * 100).toFixed(2))) : '0';
        const pctInput = document.querySelector(`[data-action="po-form-field"][data-tab-id="${tabId}"][data-field="discountPct"]`);
        if (pctInput) pctInput.value = form.discountPct;
      }
      syncPOCreateUI(tabId);
    } else if (act === 'po-item-field') {
      const tabId = el.getAttribute('data-tab-id');
      const form = ensurePOFormState(tabId);
      const idx = Number(el.getAttribute('data-idx'));
      const f = el.getAttribute('data-field');
      form.items[idx][f] = f === 'qty' || f === 'unitPrice' ? Number(el.value || 0) : el.value;
      if (f === 'qty' || f === 'unitPrice') {
        const it = form.items[idx];
        syncRowTotalCell(el, Number(it.qty || 0) * Number(it.unitPrice || 0));
      }
      syncPOCreateUI(tabId);
    } else if (act === 'po-picker-search') {
      state.modal.picker.search = el.value;
      notify();
    } else if (act === 'po-dmd-qty') {
      if (state.modal?.editItems) {
        const it = state.modal.editItems[Number(el.getAttribute('data-idx'))];
        if (it) {
          it.qty = Math.max(1, Number(el.value || 1));
          notify();
        }
      }
    } else if (act === 'po-dmd-price') {
      if (state.modal?.editItems) {
        const it = state.modal.editItems[Number(el.getAttribute('data-idx'))];
        if (it) {
          it.unitPrice = Math.max(0, Number(el.value || 0));
          notify();
        }
      }
    } else if (act === 'po-detail-qty') {
      if (state.poDetailEdit?.items) {
        const it = state.poDetailEdit.items[Number(el.getAttribute('data-idx'))];
        if (it) {
          it.qty = Math.max(1, Number(el.value || 1));
          notify();
        }
      }
    } else if (act === 'po-detail-price') {
      if (state.poDetailEdit?.items) {
        const it = state.poDetailEdit.items[Number(el.getAttribute('data-idx'))];
        if (it) {
          it.unitPrice = Math.max(0, Number(el.value || 0));
          notify();
        }
      }
    } else if (act === 'att-edit-name') {
      if (state.editingAttachment) {
        state.editingAttachment.name = el.value;
      }
    }
  });

  document.addEventListener('change', (e) => {
    const el = e.target;
    const act = el.getAttribute?.('data-action');
    if (!act) return;

    if (act === 'filter-select') {
      const mod = el.getAttribute('data-mod');
      const key = el.getAttribute('data-key');
      state.listFilter[mod][key] = el.value;
      state.listFilter[mod].page = 1;
      notify();
    } else if (act === 'pg-size') {
      const mod = el.getAttribute('data-mod');
      state.listFilter[mod].pageSize = Number(el.value || 20);
      state.listFilter[mod].page = 1;
      notify();
    } else if (act === 'pg-jump') {
      const mod = el.getAttribute('data-mod');
      const p = Math.max(1, Number(el.value || 1));
      state.listFilter[mod].page = p;
      notify();
    } else if (act === 'adv-draft-field') {
      if (state.advFilterMenu) {
        state.advFilterMenu.draft[el.getAttribute('data-key')] = el.value;
      }
    } else if (act === 'dr-input-change') {
      if (state.dateRangeMenu) {
        const k = el.getAttribute('data-key');
        state.dateRangeMenu[k] = el.value;
        if (k === 'from' && el.value) {
          const d = new Date(`${el.value}T00:00:00`);
          if (!Number.isNaN(d.getTime())) {
            state.dateRangeMenu.calYear = d.getFullYear();
            state.dateRangeMenu.calMonth = d.getMonth();
          }
        }
        notify();
      }
    } else if (act === 'pq-pick-vendor') {
      const form = ensurePQFormState(el.getAttribute('data-tab-id'));
      const v = VENDORS.find((x) => x.id === el.value);
      if (v) {
        form.vendorId = v.id;
        form.vendorName = v.name;
        form.contactPerson = v.contact;
        form.phone1 = v.phone1;
        form.phone2 = v.phone2;
        form.email = v.email;
        form.address = v.address;
        form.paymentTerms = v.paymentTerms;
        form.warranty = v.warranty;
        form.leadTime = v.leadTime;
      } else {
        form.vendorId = '';
        form.vendorName = '';
      }
      notify();
    } else if (act === 'pq-picker-filter') {
      state.modal.picker[el.getAttribute('data-key')] = el.value;
      notify();
    } else if (act === 'pa-vendor-filter-company') {
      const form = ensurePAFormState(el.getAttribute('data-tab-id'));
      form.filterCompany = el.value;
      notify();
    } else if (act === 'pa-vendor-filter-prevendor') {
      const form = ensurePAFormState(el.getAttribute('data-tab-id'));
      form.filterPreVendor = el.checked;
      notify();
    } else if (act === 'pa-modal-filter-prevendor') {
      if (state.modal?.type === 'pa-vendor-modal') {
        state.modal.filterPreVendor = el.checked;
        notify();
      }
    } else if (act === 'pa-modal-filter-createdbyme') {
      if (state.modal?.type === 'pa-vendor-modal') {
        state.modal.filterCreatedByMe = el.checked;
        notify();
      }
    } else if (act === 'pa-set-manager') {
      const form = ensurePAFormState(el.getAttribute('data-tab-id'));
      form.proManagerName = el.value;
      notify();
    } else if (act === 'att-replace-file') {
      const mod = el.getAttribute('data-mod');
      const tabId = el.getAttribute('data-tab-id');
      const idx = Number(el.getAttribute('data-idx'));
      const file = el.files?.[0];
      if (file) {
        const form =
          mod === 'pr'
            ? ensurePRFormState(tabId)
            : mod === 'pq'
            ? ensurePQFormState(tabId)
            : mod === 'pa'
            ? ensurePAFormState(tabId)
            : ensurePOFormState(tabId);
        if (form.attachments?.[idx]) {
          form.attachments[idx] = createAttachmentRecord(file, nowTimestamp());
        }
        state.editingAttachment = null;
        notify();
      }
    } else if (act === 'pr-upload-files' || act === 'pq-upload-files' || act === 'pa-upload-files' || act === 'po-upload-files') {
      const tabId = el.getAttribute('data-tab-id');
      const form = act.startsWith('pr')
        ? ensurePRFormState(tabId)
        : act.startsWith('pq')
        ? ensurePQFormState(tabId)
        : act.startsWith('pa')
        ? ensurePAFormState(tabId)
        : ensurePOFormState(tabId);
      const ts = nowTimestamp();
      Array.from(el.files || []).forEach((f) => {
        form.attachments.push(createAttachmentRecord(f, ts));
      });
      state.editingAttachment = null;
      notify();
    } else if (act === 'approval-modal-files') {
      const ts = nowTimestamp();
      state.modal.files = Array.from(el.files || []).map((f) => createAttachmentRecord(f, ts));
      notify();
    } else if (act === 'pr-spec-upload-files') {
      if (state.drawer?.kind === 'pr-item-spec') {
        const ts = nowTimestamp();
        state.drawer.files = state.drawer.files || [];
        Array.from(el.files || []).forEach((f) => {
          state.drawer.files.push(createAttachmentRecord(f, ts));
        });
        notify();
      }
    }
  });

  document.addEventListener('dragover', (e) => {
    const zone = e.target.closest?.('.upload-zone');
    if (!zone) return;
    e.preventDefault();
    zone.classList.add('is-drag');
  });

  document.addEventListener('dragleave', (e) => {
    const zone = e.target.closest?.('.upload-zone');
    if (!zone) return;
    if (!e.relatedTarget || !zone.contains(e.relatedTarget)) {
      zone.classList.remove('is-drag');
    }
  });

  document.addEventListener('drop', (e) => {
    const zone = e.target.closest?.('.upload-zone');
    if (!zone) return;
    e.preventDefault();
    zone.classList.remove('is-drag');
    const files = Array.from(e.dataTransfer?.files || []);
    if (files.length === 0) return;
    const input = zone.querySelector('input[type="file"]');
    const act = input?.getAttribute('data-action');
    const tabId = input?.getAttribute('data-tab-id');
    if (!act || !tabId) return;
    const form = act.startsWith('pr')
      ? ensurePRFormState(tabId)
      : act.startsWith('pq')
      ? ensurePQFormState(tabId)
      : act.startsWith('pa')
      ? ensurePAFormState(tabId)
      : ensurePOFormState(tabId);
    const ts = nowTimestamp();
    files.forEach((f) => {
      form.attachments.push(createAttachmentRecord(f, ts));
    });
    state.editingAttachment = null;
    notify();
  });
}
