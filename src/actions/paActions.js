import {
  state,
  notify,
  openTab,
  closeTab,
  openDetail,
  getRecord,
  addToast,
  savePAForm,
  claimPA,
  unclaimPA,
  approvePA,
  rejectPA,
} from '../store.js';
import { ensurePAFormState, buildVendorQuotePools } from '../pages/pa/PAFormPage.js';

export function handlePAAction(act, target, e) {
  switch (act) {
    case 'pa-open-create':
      openTab('pa', { id: `pa-new-${Date.now()}`, type: 'create', label: 'New PA' });
      return true;

    case 'pa-toggle-vendor': {
      e.stopPropagation();
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      const vid = target.getAttribute('data-vid');
      const idx = form.selectedVendorIds.indexOf(vid);
      if (idx !== -1) form.selectedVendorIds.splice(idx, 1);
      else {
        if (form.selectedVendorIds.length >= 3) {
          addToast({ title: 'Maximum 3 Vendors', message: 'You can select up to 3 vendors for comparison.', type: 'info' });
          return true;
        }
        form.selectedVendorIds.push(vid);
      }
      notify();
      return true;
    }

    case 'pa-toggle-sel-detail': {
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      const vid = target.getAttribute('data-vid');
      if (!form.expandedSelectedIds) form.expandedSelectedIds = {};
      const isCurrentlyExpanded = form.expandedSelectedIds[vid] !== false;
      form.expandedSelectedIds[vid] = !isCurrentlyExpanded;
      notify();
      return true;
    }

    case 'pa-set-sel-offer': {
      e.stopPropagation();
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      const vid = target.getAttribute('data-vid');
      const val = target.getAttribute('data-val');
      if (!form.selectedOfferTab) form.selectedOfferTab = {};
      form.selectedOfferTab[vid] = val;
      notify();
      return true;
    }

    case 'pa-start-comparing': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePAFormState(tabId);
      const pools = buildVendorQuotePools();
      form.compVendors = form.selectedVendorIds.map((vid) => pools.find((v) => v.vendorId === vid)).filter(Boolean);
      const baseItems = form.compVendors[0]?.firstItems || [];
      form.items = baseItems.map((it, idx) => ({
        id: it.id || `cmp-${idx + 1}`,
        company: it.company || form.compVendors[0]?.company || 'OFL',
        source: it.source || 'Direct',
        code: it.code || '',
        name: it.name || '',
        description: it.description || it.name || '',
        qty: Number(it.qty || 1),
        uom: it.uom || 'Unit',
        previousPrice: Number(it.unitPrice || 0) ? Math.round(Number(it.unitPrice) * 1.1) : 0,
        targetPrice: Number(it.unitPrice || 0) ? Math.round(Number(it.unitPrice) * 0.95) : 0,
        budgetCode: it.budgetCode || 'IT-CCP01',
        awardedVendorIdx: -1,
        awardedOffer: 'last',
        remark: '',
      }));
      form.mode = form.compVendors.some((v) => v.srv) ? 'Pre-Service' : 'Item';
      form.step = 'compare';
      notify();
      return true;
    }

    case 'pa-remove-comp-vendor': {
      const tabId = target.getAttribute('data-tab-id');
      const vidx = Number(target.getAttribute('data-vidx'));
      const form = ensurePAFormState(tabId);
      if (form.compVendors.length <= 2) {
        addToast({ title: 'Vendor Required', message: 'At least 2 vendors are required for comparison.', type: 'info' });
        return true;
      }
      const removed = form.compVendors.splice(vidx, 1)[0];
      if (removed) {
        form.selectedVendorIds = form.selectedVendorIds.filter((id) => id !== removed.vendorId);
      }
      form.items.forEach((it) => {
        if (it.awardedVendorIdx === vidx) it.awardedVendorIdx = -1;
        else if (it.awardedVendorIdx > vidx) it.awardedVendorIdx -= 1;
      });
      notify();
      return true;
    }

    case 'pa-back-to-vendors': {
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      form.step = 'select-vendors';
      notify();
      return true;
    }

    case 'pa-comp-tab': {
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      form.compTab = target.getAttribute('data-val');
      notify();
      return true;
    }

    case 'pa-set-mode': {
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      form.mode = target.getAttribute('data-mode');
      notify();
      return true;
    }

    case 'pa-award-cell': {
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      const idx = Number(target.getAttribute('data-idx'));
      const vidx = Number(target.getAttribute('data-vidx'));
      const offer = target.getAttribute('data-offer');
      form.items[idx].awardedVendorIdx = vidx;
      form.items[idx].awardedOffer = offer;
      notify();
      return true;
    }

    case 'pa-award-col': {
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      const vidx = Number(target.getAttribute('data-vidx'));
      const offer = target.getAttribute('data-offer');
      form.items.forEach((it) => {
        it.awardedVendorIdx = vidx;
        it.awardedOffer = offer;
      });
      notify();
      return true;
    }

    case 'pa-unselect-all': {
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      form.items.forEach((it) => {
        it.awardedVendorIdx = -1;
      });
      notify();
      return true;
    }

    case 'pa-open-add-vendor':
      state.modal = { type: 'pa-vendor-modal', mode: 'add', tabId: target.getAttribute('data-tab-id'), selectedIds: [] };
      notify();
      return true;

    case 'pa-open-change-vendor':
      state.modal = {
        type: 'pa-vendor-modal',
        mode: 'change',
        tabId: target.getAttribute('data-tab-id'),
        vidx: Number(target.getAttribute('data-vidx')),
      };
      notify();
      return true;

    case 'pa-modal-pick-vendor': {
      const form = ensurePAFormState(state.modal.tabId);
      const vid = target.getAttribute('data-vid');
      const v = buildVendorQuotePools().find((x) => x.vendorId === vid);
      if (!v) return true;
      if (state.modal.mode === 'change') {
        form.compVendors[state.modal.vidx] = v;
        state.modal = null;
      } else {
        if (!state.modal.selectedIds) state.modal.selectedIds = [];
        const idx = state.modal.selectedIds.indexOf(vid);
        if (idx !== -1) {
          state.modal.selectedIds.splice(idx, 1);
        } else {
          if (form.compVendors.length + state.modal.selectedIds.length >= 3) {
            addToast({ title: 'Maximum 3 Vendors', message: 'You can compare up to 3 vendors at a time.', type: 'info' });
            return true;
          }
          state.modal.selectedIds.push(vid);
        }
      }
      notify();
      return true;
    }

    case 'pa-modal-commit-vendors': {
      const form = ensurePAFormState(state.modal.tabId);
      const pools = buildVendorQuotePools();
      for (const vid of state.modal.selectedIds || []) {
        const v = pools.find((x) => x.vendorId === vid);
        if (v && form.compVendors.length < 3 && !form.compVendors.some((x) => x.vendorId === vid)) {
          form.compVendors.push(v);
        }
      }
      state.modal = null;
      notify();
      return true;
    }

    case 'pa-open-vendor-menu': {
      e.stopPropagation();
      const tabId = target.getAttribute('data-tab-id');
      const vidx = Number(target.getAttribute('data-vidx'));
      const offer = target.getAttribute('data-offer') || 'first';
      const rect = target.getBoundingClientRect();
      state.rowMenu = null;
      state.colFilterMenu = null;
      state.advFilterMenu = null;
      state.selectMenu = null;
      state.dateRangeMenu = null;
      if (state.vendorColMenu && state.vendorColMenu.tabId === tabId && state.vendorColMenu.vidx === vidx && state.vendorColMenu.offer === offer) {
        state.vendorColMenu = null;
      } else {
        state.vendorColMenu = { tabId, vidx, offer, x: rect.left, y: rect.bottom + 6 };
      }
      notify();
      return true;
    }

    case 'pa-vendor-menu-act': {
      const vm = state.vendorColMenu;
      if (!vm) return true;
      const vAct = target.getAttribute('data-act');
      const form = ensurePAFormState(vm.tabId);
      const vidx = vm.vidx;
      state.vendorColMenu = null;

      if (vAct === 'info') {
        state.modal = { type: 'pa-vendor-info', tabId: vm.tabId, vidx, offer: vm.offer };
      } else if (vAct === 'switch-pos') {
        if (form.compVendors.length > 1) {
          const nextIdx = (vidx + 1) % form.compVendors.length;
          const tmp = form.compVendors[vidx];
          form.compVendors[vidx] = form.compVendors[nextIdx];
          form.compVendors[nextIdx] = tmp;
          form.items.forEach((it) => {
            if (it.awardedVendorIdx === vidx) it.awardedVendorIdx = nextIdx;
            else if (it.awardedVendorIdx === nextIdx) it.awardedVendorIdx = vidx;
          });
        }
      } else if (vAct === 'change-quote') {
        state.modal = { type: 'pa-vendor-quote', tabId: vm.tabId, vidx, offer: vm.offer };
      } else if (vAct === 'change') {
        state.modal = { type: 'pa-vendor-modal', mode: 'change', tabId: vm.tabId, vidx };
      } else if (vAct === 'remove') {
        if (form.compVendors.length <= 2) {
          addToast({ title: 'Vendor Required', message: 'At least 2 vendors are required for comparison.', type: 'info' });
        } else {
          const removed = form.compVendors.splice(vidx, 1)[0];
          if (removed) {
            form.selectedVendorIds = form.selectedVendorIds.filter((id) => id !== removed.vendorId);
          }
          form.items.forEach((it) => {
            if (it.awardedVendorIdx === vidx) it.awardedVendorIdx = -1;
            else if (it.awardedVendorIdx > vidx) it.awardedVendorIdx -= 1;
          });
        }
      }
      notify();
      return true;
    }

    case 'pa-pick-vendor-quote': {
      const m = state.modal;
      if (!m || m.type !== 'pa-vendor-quote') return true;
      const form = ensurePAFormState(m.tabId);
      const v = (form.compVendors || [])[m.vidx];
      const pq = getRecord('pq', target.getAttribute('data-pq-id'));
      if (!v || !pq || pq.quoteNo === v.firstPq || pq.quoteNo === v.lastPq) return true;

      const mappedPrices = form.items.map((it, idx) => {
        const byCode = (pq.items || []).find((qi) => qi.code === it.code);
        const fallback = (pq.items || [])[idx] || (pq.items || [])[0];
        return Number(byCode?.unitPrice ?? fallback?.unitPrice ?? (m.offer === 'last' ? v.lastPrices[idx] : v.firstPrices[idx]) ?? 0);
      });

      if (m.offer === 'last') {
        v.lastPq = pq.quoteNo;
        v.lastAmount = pq.amountDue;
        v.lastPrices = mappedPrices;
      } else {
        v.firstPq = pq.quoteNo;
        v.firstAmount = pq.amountDue;
        v.firstPrices = mappedPrices;
      }
      if (pq.discountPct !== undefined) v.discountPct = pq.discountPct;
      if (pq.vatPct !== undefined) v.vatPct = pq.vatPct;

      state.modal = null;
      addToast({ title: 'Quotation Updated', message: `${v.vendorName} (${m.offer === 'last' ? 'Last Offer' : 'First Offer'}) changed to ${pq.quoteNo} (${pq.quoteOrder}).`, type: 'success' });
      notify();
      return true;
    }

    case 'pa-toggle-logistics': {
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      const field = target.getAttribute('data-field');
      form[field] = !form[field];
      notify();
      return true;
    }

    case 'pa-cancel-form':
      closeTab('pa', target.getAttribute('data-tab-id'));
      return true;

    case 'pa-save-draft': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePAFormState(tabId);
      const saved = savePAForm(form, true);
      closeTab('pa', tabId);
      openDetail('pa', saved.id);
      return true;
    }

    case 'pa-submit-form': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePAFormState(tabId);
      const saved = savePAForm(form, false);
      closeTab('pa', tabId);
      openDetail('pa', saved.id);
      return true;
    }

    case 'pa-export-pdf':
      state.modal = { type: 'pdf', mod: 'pa', id: target.getAttribute('data-id') };
      notify();
      return true;

    case 'pa-confirm-claim': {
      const id = target.getAttribute('data-id');
      const pa = getRecord('pa', id);
      state.modal = {
        type: 'confirm',
        title: `Claim ${pa.code}?`,
        body: 'You can unclaim this later, even though you already claimed it.',
        okText: 'Claim',
        onOk: () => claimPA(id),
      };
      notify();
      return true;
    }

    case 'pa-confirm-unclaim': {
      const id = target.getAttribute('data-id');
      const pa = getRecord('pa', id);
      state.modal = {
        type: 'confirm',
        title: `Unclaim ${pa.code}?`,
        body: 'You can claim it again later on.',
        okText: 'Unclaim',
        onOk: () => unclaimPA(id),
      };
      notify();
      return true;
    }

    case 'pa-open-approval':
      state.modal = {
        type: 'pa-approval',
        id: target.getAttribute('data-id'),
        mode: target.getAttribute('data-mode'),
        tab: 'approval',
        comment: '',
        files: [],
      };
      notify();
      return true;

    case 'pa-submit-approval': {
      const m = state.modal;
      if (!(m.comment || '').trim()) {
        addToast({ title: 'Comment Required', message: 'Please enter an Approval Comment.', type: 'error' });
        return true;
      }
      if (m.mode === 'reject') rejectPA(m.id, m.comment, m.files);
      else approvePA(m.id, m.comment, m.files);
      state.modal = null;
      notify();
      return true;
    }

    default:
      return false;
  }
}
