import { VENDORS, SHIP_TO_PRESETS } from '../data/seed.js';
import {
  state,
  notify,
  openTab,
  closeTab,
  openDetail,
  getRecord,
  addToast,
  savePOForm,
  postPOToSAP,
  claimPO,
  unclaimPO,
  approvePO,
  rejectPO,
  buildPOChangeEntry,
  savePODetailEdits,
} from '../store.js';
import { ensurePOFormState } from '../pages/po/POFormPage.js';
import { openPOEdit } from './formHelpers.js';

export function handlePOAction(act, target, e) {
  switch (act) {
    case 'po-open-create':
      openTab('po', { id: `po-new-${Date.now()}`, type: 'create', label: 'New PO' });
      return true;

    case 'po-post-sap':
      e.stopPropagation();
      postPOToSAP(target.getAttribute('data-id'));
      return true;

    case 'po-set-company': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      form.company = target.getAttribute('data-company');
      notify();
      return true;
    }

    case 'po-set-vendor-type': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      const vt = target.getAttribute('data-val');
      form.vendorType = vt;
      form.vendorId = '';
      form.vendorName = '';
      form.contactPerson = '';
      form.phone1 = '';
      form.phone2 = '';
      form.email = '';
      form.address = '';
      form.hasVat = 'No';
      form.vatPct = '';
      form.paymentTerm = '';
      notify();
      return true;
    }

    case 'po-set-vat-radio': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      const val = target.value || 'No';
      form.hasVat = val;
      if (val === 'Yes' && !form.vatPct) form.vatPct = '10';
      if (val === 'No') form.vatPct = '';
      notify();
      return true;
    }

    case 'po-set-mode': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      const nextMode = target.getAttribute('data-mode');
      if (form.mode === nextMode) return true;
      form.mode = nextMode;
      form.items =
        nextMode === 'Pre-Service'
          ? [
              {
                id: `po-ps-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                company: form.company || 'OFL',
                source: 'Direct',
                code: '',
                name: '',
                description: '',
                qty: 1,
                uom: 'Service',
                chosenPq: '-',
                chosenVendor: form.vendorName || '-',
                unitPrice: 0,
                budgetCode: '',
              },
            ]
          : [];
      notify();
      return true;
    }

    case 'po-add-preservice-row': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      form.items.push({
        id: `po-ps-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        company: form.company || 'OFL',
        source: 'Direct',
        code: '',
        name: '',
        description: '',
        qty: 1,
        uom: 'Service',
        chosenPq: '-',
        chosenVendor: form.vendorName || '-',
        unitPrice: 0,
        budgetCode: '',
      });
      notify();
      return true;
    }

    case 'po-open-picker': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePOFormState(tabId);
      const firstPa = state.pas.find((a) => a.status !== 'Drafted' && a.status !== 'Rejected');
      const firstPr = state.prs.find((p) => p.status === 'Approved');
      const firstPq = state.pqs.find((q) => q.status !== 'Rejected' && q.status !== 'Voided');
      state.modal = {
        type: 'po-picker',
        tabId,
        picker: {
          mode: 'pa',
          search: '',
          companyFilter: '',
          vendorFilter: '',
          preServiceOnly: form.mode === 'Pre-Service',
          preVendorOnly: false,
          activePaId: firstPa?.id || '',
          activePrId: firstPr?.id || '',
          activePqId: firstPq?.id || '',
          paId: form.linkedPaId || '',
          pqId: '',
          vendorName: form.vendorName || '',
          vendorId: form.vendorId || '',
          discountPct: form.discountPct || '',
          vatPct: form.vatPct || '',
          remark: '',
          proManagerName: form.proManagerName || '',
          selected: [],
        },
      };
      notify();
      return true;
    }

    case 'po-picker-tab':
      if (state.modal?.picker) {
        state.modal.picker.mode = target.getAttribute('data-mode');
        notify();
      }
      return true;

    case 'po-picker-preservice':
      if (state.modal?.picker) {
        state.modal.picker.preServiceOnly = target.checked ?? !state.modal.picker.preServiceOnly;
        notify();
      }
      return true;

    case 'po-picker-prevendor':
      if (state.modal?.picker) {
        state.modal.picker.preVendorOnly = target.checked ?? !state.modal.picker.preVendorOnly;
        notify();
      }
      return true;

    case 'po-picker-select-pa':
      if (state.modal?.picker) {
        state.modal.picker.activePaId = target.getAttribute('data-id');
        notify();
      }
      return true;

    case 'po-picker-select-pr':
      if (state.modal?.picker) {
        state.modal.picker.activePrId = target.getAttribute('data-id');
        notify();
      }
      return true;

    case 'po-picker-select-pq':
      if (state.modal?.picker) {
        state.modal.picker.activePqId = target.getAttribute('data-id');
        notify();
      }
      return true;

    case 'po-picker-toggle-all-pa': {
      const picker = state.modal?.picker;
      const pa = getRecord('pa', target.getAttribute('data-id'));
      if (!picker || !pa) return true;
      const allSelected = (pa.summaryItems || []).every((_, idx) =>
        picker.selected.some((s) => s._pickKey === `pa:${pa.id}:${idx}`)
      );
      if (allSelected) {
        picker.selected = picker.selected.filter((s) => !s._pickKey.startsWith(`pa:${pa.id}:`));
        picker.paId = '';
      } else {
        picker.paId = pa.id;
        picker.vendorName = pa.chosenVendor;
        picker.discountPct = pa.discountPct || '';
        picker.vatPct = pa.vatPct || 10;
        picker.proManagerName = pa.proManager?.name || '';
        picker.selected = (pa.summaryItems || []).map((it, idx) => ({
          _pickKey: `pa:${pa.id}:${idx}`,
          company: it.company || pa.company || 'OFL',
          source: it.source || pa.prSource,
          code: it.code,
          name: it.name,
          description: it.description,
          qty: it.qty,
          prQty: it.qty,
          uom: it.uom,
          chosenPq: it.chosenPq || pa.chosenPq,
          chosenVendor: it.chosenVendor || pa.chosenVendor,
          unitPrice: it.unitPrice,
          budgetCode: it.budgetCode || 'IT-CCP01',
          totalPrice: it.totalPrice,
          srv: pa.srv,
        }));
      }
      notify();
      return true;
    }

    case 'po-picker-toggle-all-pr': {
      const picker = state.modal?.picker;
      const pr = getRecord('pr', target.getAttribute('data-id'));
      if (!picker || !pr) return true;
      const allSelected = (pr.items || []).every((_, idx) =>
        picker.selected.some((s) => s._pickKey === `pr:${pr.id}:${idx}`)
      );
      if (allSelected) {
        picker.selected = picker.selected.filter((s) => !s._pickKey.startsWith(`pr:${pr.id}:`));
      } else {
        (pr.items || []).forEach((it, idx) => {
          const key = `pr:${pr.id}:${idx}`;
          if (!picker.selected.some((s) => s._pickKey === key)) {
            picker.selected.push({
              _pickKey: key,
              company: it.company || pr.bu,
              source: pr.code,
              code: it.code,
              name: it.name,
              description: it.description,
              qty: it.qty,
              prQty: it.qty,
              uom: it.uom,
              chosenPq: '-',
              chosenVendor: '',
              unitPrice: it.unitPrice,
              budgetCode: it.budgetCode || 'IT-CCP01',
              totalPrice: it.totalPrice,
              srv: pr.mode === 'Pre-Service',
            });
          }
        });
      }
      notify();
      return true;
    }

    case 'po-picker-toggle-all-pq': {
      const picker = state.modal?.picker;
      const pq = getRecord('pq', target.getAttribute('data-id'));
      if (!picker || !pq) return true;
      const allSelected = (pq.items || []).every((_, idx) =>
        picker.selected.some((s) => s._pickKey === `pq:${pq.id}:${idx}`)
      );
      if (allSelected) {
        picker.selected = picker.selected.filter((s) => !s._pickKey.startsWith(`pq:${pq.id}:`));
        picker.pqId = '';
      } else {
        picker.pqId = pq.id;
        picker.vendorId = pq.vendorId;
        picker.vendorName = pq.vendorName;
        picker.discountPct = pq.discountPct || '';
        picker.vatPct = pq.vatPct || '';
        picker.selected = (pq.items || []).map((it, idx) => ({
          _pickKey: `pq:${pq.id}:${idx}`,
          company: it.company || pq.company || 'OFL',
          source: it.source || pq.source || 'Direct',
          code: it.code,
          name: it.name,
          description: it.description,
          qty: it.qty,
          prQty: it.qty,
          uom: it.uom,
          chosenPq: pq.quoteNo,
          chosenVendor: pq.vendorName,
          unitPrice: it.unitPrice,
          budgetCode: it.budgetCode || 'IT-CCP01',
          totalPrice: it.totalPrice,
          srv: pq.srv,
        }));
      }
      notify();
      return true;
    }

    case 'po-picker-toggle-item': {
      const picker = state.modal?.picker;
      if (!picker) return true;
      const srcType = target.getAttribute('data-src-type');
      const id = target.getAttribute('data-id');
      const idx = Number(target.getAttribute('data-idx'));
      const key = `${srcType}:${id}:${idx}`;
      const existIdx = picker.selected.findIndex((s) => s._pickKey === key);
      if (existIdx >= 0) {
        picker.selected.splice(existIdx, 1);
      } else if (srcType === 'pa') {
        const pa = getRecord('pa', id);
        const it = pa?.summaryItems?.[idx];
        if (pa && it) {
          picker.paId = pa.id;
          picker.vendorName = pa.chosenVendor;
          picker.discountPct = pa.discountPct || '';
          picker.vatPct = pa.vatPct || 10;
          picker.proManagerName = pa.proManager?.name || '';
          picker.selected.push({
            _pickKey: key,
            company: it.company || pa.company || 'OFL',
            source: it.source || pa.prSource,
            code: it.code,
            name: it.name,
            description: it.description,
            qty: it.qty,
            prQty: it.qty,
            uom: it.uom,
            chosenPq: it.chosenPq || pa.chosenPq,
            chosenVendor: it.chosenVendor || pa.chosenVendor,
            unitPrice: it.unitPrice,
            budgetCode: it.budgetCode || 'IT-CCP01',
            totalPrice: it.totalPrice,
            srv: pa.srv,
          });
        }
      } else if (srcType === 'pr') {
        const pr = getRecord('pr', id);
        const it = pr?.items?.[idx];
        if (pr && it) {
          picker.selected.push({
            _pickKey: key,
            company: it.company || pr.bu,
            source: pr.code,
            code: it.code,
            name: it.name,
            description: it.description,
            qty: it.qty,
            prQty: it.qty,
            uom: it.uom,
            chosenPq: '-',
            chosenVendor: '',
            unitPrice: it.unitPrice,
            budgetCode: it.budgetCode || 'IT-CCP01',
            totalPrice: it.totalPrice,
            srv: pr.mode === 'Pre-Service',
          });
        }
      } else if (srcType === 'pq') {
        const pq = getRecord('pq', id);
        const it = pq?.items?.[idx];
        if (pq && it) {
          picker.pqId = pq.id;
          picker.vendorId = pq.vendorId;
          picker.vendorName = pq.vendorName;
          picker.discountPct = pq.discountPct || '';
          picker.vatPct = pq.vatPct || '';
          picker.selected.push({
            _pickKey: key,
            company: it.company || pq.company || 'OFL',
            source: it.source || pq.source || 'Direct',
            code: it.code,
            name: it.name,
            description: it.description,
            qty: it.qty,
            prQty: it.qty,
            uom: it.uom,
            chosenPq: pq.quoteNo,
            chosenVendor: pq.vendorName,
            unitPrice: it.unitPrice,
            budgetCode: it.budgetCode || 'IT-CCP01',
            totalPrice: it.totalPrice,
            srv: pq.srv,
          });
        }
      }
      notify();
      return true;
    }

    case 'po-picker-clear-all':
      if (state.modal?.picker) {
        state.modal.picker.selected = [];
        state.modal.picker.paId = '';
        state.modal.picker.pqId = '';
        notify();
      }
      return true;

    case 'po-picker-remove-one':
      if (state.modal?.picker) {
        state.modal.picker.selected.splice(Number(target.getAttribute('data-idx')), 1);
        notify();
      }
      return true;

    case 'po-picker-commit': {
      const m = state.modal;
      if (!m?.picker) return true;
      const form = ensurePOFormState(m.tabId);
      const pk = m.picker;
      pk.selected.forEach((it) => {
        const { _pickKey, ...clean } = it;
        form.items.push(clean);
      });
      if (pk.selected.some((s) => s.srv)) form.mode = 'Pre-Service';
      if (pk.paId) {
        const pa = getRecord('pa', pk.paId);
        form.linkedPaId = pk.paId;
        if (pa) {
          form.company = pa.company || form.company;
          form.deliveryDate = form.deliveryDate || pa.expectedDate || '2026-11-30';
          form.prSource = pa.prSource;
          form.chosenPq = pa.chosenPq;
          if (pa.vatPct !== undefined) form.vatPct = String(pa.vatPct);
          if (!form.proManagerName && pa.proManager?.name) form.proManagerName = pa.proManager.name;
          const v = VENDORS.find((x) => x.name === pa.chosenVendor);
          if (v) {
            form.vendorId = v.id;
            form.vendorType = v.type;
            form.vendorName = v.name;
            form.contactPerson = v.contact;
            form.phone1 = v.phone1;
            form.phone2 = v.phone2;
            form.email = v.email;
            form.address = v.address;
            if (!form.payToAddress) form.payToAddress = v.address;
            if (!form.shipToAddress) {
              form.shipToLabel = SHIP_TO_PRESETS[0].label;
              form.shipToAddress = SHIP_TO_PRESETS[0].address;
            }
          }
        }
      } else if (pk.pqId) {
        const pq = getRecord('pq', pk.pqId);
        if (pq) {
          form.chosenPq = pq.quoteNo;
          form.prSource = pq.source;
          if (pq.discountPct) {
            form.discountMode = 'pct';
            form.discountPct = String(pq.discountPct);
            form.discountAmt = String(pq.discountAmt || 0);
          }
          if (pq.vatPct) form.vatPct = String(pq.vatPct);
          form.deliveryDate = form.deliveryDate || pq.requiredDate || '2026-11-30';
          const v = VENDORS.find((x) => x.id === pq.vendorId || x.name === pq.vendorName);
          if (v) {
            form.vendorId = v.id;
            form.vendorType = v.type;
            form.vendorName = v.name;
            form.contactPerson = pq.vendorContact || v.contact;
            form.phone1 = pq.phone1 || v.phone1;
            form.phone2 = pq.phone2 || v.phone2;
            form.email = pq.email || v.email;
            form.address = pq.address || v.address;
            form.paymentTerm = pq.paymentTerms || form.paymentTerm || 'COD';
            if (!form.payToAddress) form.payToAddress = form.address;
            if (!form.shipToAddress) {
              form.shipToLabel = SHIP_TO_PRESETS[0].label;
              form.shipToAddress = SHIP_TO_PRESETS[0].address;
            }
          }
        }
      }
      state.modal = null;
      notify();
      return true;
    }

    case 'po-unlink-pa': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      form.linkedPaId = null;
      notify();
      return true;
    }

    case 'po-clear-items': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      form.items = [];
      form.linkedPaId = null;
      notify();
      return true;
    }

    case 'po-remove-item': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      form.items.splice(Number(target.getAttribute('data-idx')), 1);
      notify();
      return true;
    }

    case 'po-set-manager': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      form.proManagerName = target.getAttribute('data-name');
      notify();
      return true;
    }

    case 'po-remove-attach': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      form.attachments.splice(Number(target.getAttribute('data-idx')), 1);
      notify();
      return true;
    }

    case 'po-cancel-form':
      closeTab('po', target.getAttribute('data-tab-id'));
      return true;

    case 'po-submit-form': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePOFormState(tabId);
      const saved = savePOForm(form, false, form.editId);
      closeTab('po', tabId);
      openDetail('po', saved.id);
      return true;
    }

    case 'po-edit-open':
      openPOEdit(target.getAttribute('data-id'));
      return true;

    case 'po-export-pdf':
      state.modal = { type: 'pdf', mod: 'po', id: target.getAttribute('data-id') };
      notify();
      return true;

    case 'po-confirm-claim': {
      const id = target.getAttribute('data-id');
      const po = getRecord('po', id);
      state.modal = {
        type: 'confirm',
        title: `Claim ${po.code}?`,
        body: 'You can unclaim this later, even though you already claimed it.',
        okText: 'Claim',
        onOk: () => claimPO(id),
      };
      notify();
      return true;
    }

    case 'po-confirm-unclaim': {
      const id = target.getAttribute('data-id');
      const po = getRecord('po', id);
      state.modal = {
        type: 'confirm',
        title: `Unclaim ${po.code}?`,
        body: 'You can claim it again later on.',
        okText: 'Unclaim',
        onOk: () => unclaimPO(id),
      };
      notify();
      return true;
    }

    case 'po-detail-start-edit': {
      const id = target.getAttribute('data-id');
      const po = getRecord('po', id);
      if (!po || po.status !== 'Pending') return true;
      state.poDetailEdit = {
        id,
        items: JSON.parse(JSON.stringify(po.items || [])),
      };
      notify();
      return true;
    }

    case 'po-detail-cancel-edit':
      state.poDetailEdit = null;
      notify();
      return true;

    case 'po-detail-reset-edit': {
      const id = target.getAttribute('data-id');
      const po = getRecord('po', id);
      if (po && state.poDetailEdit?.id === id) {
        state.poDetailEdit.items = JSON.parse(JSON.stringify(po.items || []));
        notify();
      }
      return true;
    }

    case 'po-detail-save-edit': {
      const id = target.getAttribute('data-id');
      if (state.poDetailEdit && state.poDetailEdit.id === id) {
        savePODetailEdits(id, state.poDetailEdit.items);
        state.poDetailEdit = null;
        notify();
      }
      return true;
    }

    case 'po-detail-toggle-remove': {
      const idx = Number(target.getAttribute('data-idx'));
      if (state.poDetailEdit?.items?.[idx]) {
        state.poDetailEdit.items[idx]._removed = !state.poDetailEdit.items[idx]._removed;
        notify();
      }
      return true;
    }

    case 'po-open-approval': {
      const id = target.getAttribute('data-id');
      const po = getRecord('po', id);
      const mode = target.getAttribute('data-mode');
      state.modal = {
        type: 'po-approval',
        id,
        mode,
        tab: mode === 'reject' ? 'activities' : 'requisition',
        editing: false,
        editItems: JSON.parse(JSON.stringify(po?.items || [])),
        savedEdits: null,
        comment: '',
        files: [],
      };
      notify();
      return true;
    }

    case 'po-dmd-start-edit':
      if (state.modal) {
        state.modal.editing = true;
        notify();
      }
      return true;

    case 'po-dmd-cancel-edit':
      if (state.modal) {
        const po = getRecord('po', state.modal.id);
        state.modal.editItems = JSON.parse(JSON.stringify(state.modal.savedEdits || po?.items || []));
        state.modal.editing = false;
        notify();
      }
      return true;

    case 'po-dmd-reset-edit':
      if (state.modal) {
        const po = getRecord('po', state.modal.id);
        state.modal.editItems = JSON.parse(JSON.stringify(po?.items || []));
        state.modal.savedEdits = null;
        notify();
      }
      return true;

    case 'po-dmd-save-edit':
      if (state.modal) {
        state.modal.savedEdits = JSON.parse(JSON.stringify(state.modal.editItems || []));
        state.modal.editing = false;
        notify();
      }
      return true;

    case 'po-dmd-toggle-remove':
      if (state.modal?.editItems) {
        const it = state.modal.editItems[Number(target.getAttribute('data-idx'))];
        if (it) {
          it._removed = !it._removed;
          notify();
        }
      }
      return true;

    case 'po-submit-approval': {
      const m = state.modal;
      if (!(m.comment || '').trim()) {
        addToast({ title: 'Comment Required', message: 'Please enter an Approval Comment.', type: 'error' });
        return true;
      }
      if (m.mode === 'reject') {
        rejectPO(m.id, m.comment, m.files);
      } else {
        const po = getRecord('po', m.id);
        const edits = m.editItems || [];
        const entry = buildPOChangeEntry(po, po?.items || [], edits, 'DMD (Approve / Edit PO)');
        approvePO(m.id, m.comment, m.files, entry ? { items: edits, changeHistory: [entry] } : null);
      }
      state.modal = null;
      notify();
      return true;
    }

    default:
      return false;
  }
}
