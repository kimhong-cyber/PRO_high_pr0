import { CATALOG_ITEMS, VENDORS } from '../data/seed.js';
import {
  state,
  notify,
  openTab,
  closeTab,
  openDetail,
  getRecord,
  addToast,
  markPRManagerSeen,
  markPROfficerSeen,
  triggerDrawerLoading,
  savePQForm,
  selectPQ,
} from '../store.js';
import { ensurePQFormState } from '../pages/pq/PQFormPage.js';
import { getFilteredPQs } from '../pages/pq/PQListPage.js';
import { ensurePOFormState } from '../pages/po/POFormPage.js';
import { openPQEdit, openPQDuplicate, togglePQCompareRow } from './formHelpers.js';

export function handlePQAction(act, target, e) {
  switch (act) {
    case 'pq-open-create':
      openTab('pq', { id: `pq-new-${Date.now()}`, type: 'create', label: 'New Quotation' });
      return true;

    case 'pq-set-vendor-type': {
      const form = ensurePQFormState(target.getAttribute('data-tab-id'));
      form.vendorType = target.getAttribute('data-type');
      form.vendorId = '';
      form.vendorName = '';
      form.contactPerson = '';
      form.phone1 = '';
      form.phone2 = '';
      form.email = '';
      form.address = '';
      form.paymentTerms = '';
      form.hasVat = 'No';
      form.vatPct = '';
      notify();
      return true;
    }

    case 'pq-set-vat-radio': {
      const form = ensurePQFormState(target.getAttribute('data-tab-id'));
      const val = target.value || 'No';
      form.hasVat = val;
      if (val === 'Yes' && !form.vatPct) form.vatPct = '10';
      if (val === 'No') form.vatPct = '';
      notify();
      return true;
    }

    case 'pq-open-add-address': {
      const tabId = target.getAttribute('data-tab-id');
      const mod = target.getAttribute('data-mod') || 'pq';
      state.modal = {
        type: 'pq-add-address',
        mod,
        tabId,
        draft: {
          country: 'Cambodia',
          houseNo: '',
          streetNo: '',
          streetName: '',
          province: '',
          district: '',
          commune: '',
          village: '',
          showDirections: true,
          landmark: '',
          directions: '',
          latitude: '',
          longitude: '',
        },
      };
      notify();
      return true;
    }

    case 'pq-add-address-toggle-dir':
      if (state.modal?.draft) {
        state.modal.draft.showDirections = state.modal.draft.showDirections === false;
        notify();
      }
      return true;

    case 'pq-submit-add-address': {
      if (!state.modal || state.modal.type !== 'pq-add-address') return true;
      const d = state.modal.draft || {};
      const parts = [
        d.houseNo ? `#${d.houseNo}` : '',
        d.streetNo ? `St. ${d.streetNo}` : '',
        d.streetName || '',
        d.village || '',
        d.commune || '',
        d.district || '',
        d.province || '',
        d.country || 'Cambodia',
      ].filter(Boolean);
      if (state.modal.mod === 'po') {
        const form = ensurePOFormState(state.modal.tabId);
        form.address = parts.join(', ');
      } else {
        const form = ensurePQFormState(state.modal.tabId);
        form.address = parts.join(', ');
      }
      state.modal = null;
      notify();
      return true;
    }

    case 'pq-open-pr-picker': {
      const tabId = target.getAttribute('data-tab-id');
      state.modal = {
        type: 'pq-pr-picker',
        tabId,
        picker: {
          kind: 'PR',
          company: '',
          search: '',
          activePrId: '',
          selected: [],
        },
      };
      notify();
      return true;
    }

    case 'pq-picker-kind':
      state.modal.picker.kind = target.getAttribute('data-kind');
      notify();
      return true;

    case 'pq-picker-set-cat':
      state.modal.picker.category = target.getAttribute('data-cat');
      state.modal.picker.subCategory = '';
      notify();
      return true;

    case 'pq-picker-select-pr':
      state.modal.picker.activePrId = target.getAttribute('data-id');
      notify();
      return true;

    case 'pq-picker-quickview': {
      const mod = target.getAttribute('data-mod');
      const id = target.getAttribute('data-id');
      if (!mod || !id) return true;
      if (mod === 'pr') {
        markPRManagerSeen(id);
        markPROfficerSeen(id);
      }
      state.drawer = { kind: 'quickview', module: mod, id, aboveModal: true };
      triggerDrawerLoading(mod, id, 150);
      notify();
      return true;
    }

    case 'pq-picker-select-all-pr': {
      const pr = getRecord('pr', target.getAttribute('data-pr-id'));
      if (!pr) return true;
      const allSel =
        pr.items.length > 0 &&
        pr.items.every((it) => state.modal.picker.selected.some((s) => s._key === `${pr.code}::${it.id}`));
      if (allSel) {
        const prKeys = new Set(pr.items.map((it) => `${pr.code}::${it.id}`));
        state.modal.picker.selected = state.modal.picker.selected.filter((s) => !prKeys.has(s._key));
      } else {
        for (const it of pr.items) {
          const key = `${pr.code}::${it.id}`;
          if (!state.modal.picker.selected.some((s) => s._key === key)) {
            state.modal.picker.selected.push({
              _key: key,
              company: it.company || pr.bu,
              code: it.code,
              name: it.name,
              description: it.description,
              qty: it.qty,
              uom: it.uom,
              unitPrice: it.unitPrice,
              budgetCode: it.budgetCode,
              source: pr.code,
            });
          }
        }
      }
      notify();
      return true;
    }

    case 'pq-picker-toggle-pr-item': {
      const pr = getRecord('pr', target.getAttribute('data-pr-id'));
      const itemId = target.getAttribute('data-item-id');
      const it = pr?.items.find((x) => x.id === itemId);
      if (!pr || !it) return true;
      const key = `${pr.code}::${it.id}`;
      const idx = state.modal.picker.selected.findIndex((s) => s._key === key);
      if (idx !== -1) state.modal.picker.selected.splice(idx, 1);
      else {
        state.modal.picker.selected.push({
          _key: key,
          company: it.company || pr.bu,
          code: it.code,
          name: it.name,
          description: it.description,
          qty: it.qty,
          uom: it.uom,
          unitPrice: it.unitPrice,
          budgetCode: it.budgetCode,
          source: pr.code,
        });
      }
      notify();
      return true;
    }

    case 'pq-picker-toggle-direct': {
      const code = target.getAttribute('data-code');
      const hasDirect = state.modal.picker.selected.some((s) => s.source === 'Direct' && s.code === code);
      if (hasDirect) {
        state.modal.picker.selected = state.modal.picker.selected.filter((s) => !(s.source === 'Direct' && s.code === code));
      } else {
        const it = CATALOG_ITEMS.find((x) => x.code === code);
        if (!it) return true;
        state.modal.picker.selected.push({
          _key: `Direct::${it.code}::${Date.now()}`,
          company: 'OFL',
          code: it.code,
          name: it.name,
          description: it.name,
          qty: 1,
          uom: it.uom,
          unitPrice: it.price,
          budgetCode: it.defaultBudget,
          source: 'Direct',
        });
      }
      notify();
      return true;
    }

    case 'pq-picker-add-direct': {
      e.stopPropagation();
      const it = CATALOG_ITEMS.find((x) => x.code === target.getAttribute('data-code'));
      if (!it) return true;
      state.modal.picker.selected.push({
        _key: `Direct::${it.code}::${Date.now()}::${Math.random().toString(36).slice(2, 6)}`,
        company: 'OFL',
        code: it.code,
        name: it.name,
        description: it.name,
        qty: 1,
        uom: it.uom,
        unitPrice: it.price,
        budgetCode: it.defaultBudget,
        source: 'Direct',
      });
      notify();
      return true;
    }

    case 'pq-picker-remove-src': {
      const src = target.getAttribute('data-src');
      state.modal.picker.selected = state.modal.picker.selected.filter((s) => s.source !== src);
      notify();
      return true;
    }

    case 'pq-picker-remove-item': {
      const key = target.getAttribute('data-key');
      state.modal.picker.selected = state.modal.picker.selected.filter((s) => s._key !== key);
      notify();
      return true;
    }

    case 'pq-picker-commit': {
      const form = ensurePQFormState(state.modal.tabId);
      form.items.push(...state.modal.picker.selected.map(({ _key, ...rest }) => ({ ...rest })));
      state.modal = null;
      notify();
      return true;
    }

    case 'pq-remove-item': {
      const form = ensurePQFormState(target.getAttribute('data-tab-id'));
      form.items.splice(Number(target.getAttribute('data-idx')), 1);
      notify();
      return true;
    }

    case 'pq-clear-items': {
      const form = ensurePQFormState(target.getAttribute('data-tab-id'));
      form.items = [];
      notify();
      return true;
    }

    case 'pq-remove-att': {
      const form = ensurePQFormState(target.getAttribute('data-tab-id'));
      form.attachments.splice(Number(target.getAttribute('data-idx')), 1);
      notify();
      return true;
    }

    case 'pq-cancel-form':
      closeTab('pq', target.getAttribute('data-tab-id'));
      return true;

    case 'pq-reset-form': {
      const tabId = target.getAttribute('data-tab-id');
      delete state.forms[tabId];
      notify();
      return true;
    }

    case 'pq-submit-form': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePQFormState(tabId);
      const saved = savePQForm(form, form.editId);
      closeTab('pq', tabId);
      openDetail('pq', saved.id);
      return true;
    }

    case 'pq-export-pdf':
      state.modal = { type: 'pdf', mod: 'pq', id: target.getAttribute('data-id') };
      notify();
      return true;

    case 'pq-duplicate':
      openPQDuplicate(target.getAttribute('data-id'));
      return true;

    case 'pq-confirm-edit': {
      const id = target.getAttribute('data-id');
      const pq = getRecord('pq', id);
      state.modal = {
        type: 'confirm',
        title: `Edit ${pq.quoteNo}?`,
        body: 'You can modify the details of this quotation as needed.',
        okText: 'Edit',
        onOk: () => openPQEdit(id),
      };
      notify();
      return true;
    }

    case 'pq-open-select-modal':
      state.modal = { type: 'pq-select', id: target.getAttribute('data-id'), comment: '' };
      notify();
      return true;

    case 'pq-submit-select':
      if (!(state.modal.comment || '').trim()) {
        addToast({ title: 'Comment Required', message: 'Please provide a reason for selecting this quotation.', type: 'error' });
        return true;
      }
      selectPQ(state.modal.id, state.modal.comment);
      state.modal = null;
      notify();
      return true;

    case 'pq-toggle-group': {
      const groupKey = target.getAttribute('data-group');
      if (!groupKey) return true;
      state.pqCollapsedGroups = state.pqCollapsedGroups || {};
      if (state.pqCollapsedGroups[groupKey]) {
        delete state.pqCollapsedGroups[groupKey];
      } else {
        const flt = state.listFilter.pq;
        const rows = getFilteredPQs();
        const pageSize = flt.pageSize || 20;
        const page = Math.min(flt.page || 1, Math.max(1, Math.ceil(rows.length / pageSize)));
        const pageRows = rows.slice((page - 1) * pageSize, page * pageSize);
        const visibleGroups = [...new Set(pageRows.map((r) => r.source || 'Direct'))];
        const expandedCount = visibleGroups.filter((g) => !state.pqCollapsedGroups[g]).length;
        if (expandedCount <= 1) {
          addToast({ title: 'Cannot Collapse', message: 'At least one group must remain open.', type: 'warning' });
          return true;
        }
        state.pqCollapsedGroups[groupKey] = true;
      }
      notify();
      return true;
    }

    case 'pq-group-create-pa':
      state.pqCompareMode = { active: true, vendors: [] };
      notify();
      return true;

    case 'pq-compare-toggle-row':
      togglePQCompareRow(target.getAttribute('data-id'));
      notify();
      return true;

    case 'pq-compare-clear':
      if (state.pqCompareMode) {
        state.pqCompareMode.vendors = [];
        notify();
      }
      return true;

    case 'pq-compare-remove-vendor':
      if (state.pqCompareMode) {
        state.pqCompareMode.vendors.splice(Number(target.getAttribute('data-vidx')), 1);
        notify();
      }
      return true;

    case 'pq-compare-clear-slot': {
      if (!state.pqCompareMode) return true;
      const vIdx = Number(target.getAttribute('data-vidx'));
      const slot = target.getAttribute('data-slot');
      const v = state.pqCompareMode.vendors[vIdx];
      if (!v) return true;
      if (slot === 'first') v.firstPqId = null;
      else v.lastPqId = null;
      if (!v.firstPqId && !v.lastPqId) state.pqCompareMode.vendors.splice(vIdx, 1);
      notify();
      return true;
    }

    case 'pq-compare-swap-slots': {
      if (!state.pqCompareMode) return true;
      const v = state.pqCompareMode.vendors[Number(target.getAttribute('data-vidx'))];
      if (v) {
        const tmp = v.firstPqId;
        v.firstPqId = v.lastPqId;
        v.lastPqId = tmp;
        notify();
      }
      return true;
    }

    case 'pq-compare-cancel':
      state.pqCompareMode = null;
      notify();
      return true;

    case 'pq-compare-create-pa': {
      const cmp = state.pqCompareMode;
      if (!cmp || cmp.vendors.length < 2 || cmp.vendors.length > 3) return true;
      if (!cmp.vendors.every((v) => v.firstPqId && v.lastPqId)) return true;

      const compVendors = cmp.vendors.map((entry) => {
        const firstQ = getRecord('pq', entry.firstPqId);
        const lastQ = getRecord('pq', entry.lastPqId);
        const vMeta = VENDORS.find((x) => x.id === entry.vendorId || x.name === entry.vendorName);
        const firstItems = firstQ?.items || [];
        const lastItems = lastQ?.items || firstItems;
        return {
          vendorId: entry.vendorId,
          vendorName: entry.vendorName,
          preVendor: vMeta ? vMeta.type === 'Pre Vendor' : Boolean(firstQ?.preVendor),
          company: firstQ?.company || entry.company || 'OFL',
          srv: Boolean(firstQ?.srv || lastQ?.srv),
          firstPq: firstQ?.quoteNo || entry.firstPqId,
          firstOrder: firstQ?.quoteOrder || '1st Offer',
          firstAmount: firstQ?.amountDue || 0,
          lastPq: lastQ?.quoteNo || entry.lastPqId,
          lastOrder: lastQ?.quoteOrder || '2nd Offer',
          lastAmount: lastQ?.amountDue || 0,
          leadTime: lastQ?.leadTime || firstQ?.leadTime || vMeta?.leadTime || '2-3 days',
          paymentTerm: lastQ?.paymentTerms || firstQ?.paymentTerms || vMeta?.paymentTerms || '14 days',
          warranty: lastQ?.warranty || firstQ?.warranty || vMeta?.warranty || '1 Year',
          tradeTerm: lastQ?.tradeTerms || firstQ?.tradeTerms || 'DDP',
          specification: lastQ?.specifications || firstQ?.specifications || 'Meets specification',
          attachments: firstQ?.attachments?.length ? firstQ.attachments : lastQ?.attachments || [],
          firstPrices: firstItems.map((x) => Number(x.unitPrice || 0)),
          lastPrices: lastItems.map((x) => Number(x.unitPrice || 0)),
          firstItems,
          lastItems,
          discountType: lastQ?.discountPct ? 'pct' : 'none',
          discountVal: lastQ?.discountPct || 0,
          vatPct: lastQ?.vatPct ?? firstQ?.vatPct ?? 10,
        };
      });

      const baseItems = compVendors[0]?.firstItems || [];
      const items = baseItems.map((it) => ({
        company: it.company || compVendors[0].company || 'OFL',
        code: it.code,
        name: it.name,
        description: it.description,
        qty: it.qty || 1,
        uom: it.uom || 'Unit',
        previousPrice: Math.round((it.unitPrice || 100) * 1.1),
        targetPrice: Math.round((it.unitPrice || 100) * 0.95),
        source: it.source || 'Direct',
        awardedVendorIdx: -1,
        awardedOffer: 'last',
        remark: '',
        budgetCode: it.budgetCode || 'IT-CCP01',
      }));

      compVendors.forEach((v) => {
        v.firstPrices = items.map((it, idx) => Number(v.firstItems[idx]?.unitPrice ?? v.firstItems[0]?.unitPrice ?? 0));
        v.lastPrices = items.map((it, idx) => Number(v.lastItems[idx]?.unitPrice ?? v.lastItems[0]?.unitPrice ?? 0));
      });

      state.pqCompareMode = null;
      const tabId = `pa-new-${Date.now()}`;
      openTab('pa', {
        id: tabId,
        type: 'create',
        label: 'New PA',
        initialForm: {
          step: 'compare',
          search: '',
          filterVendor: '',
          filterCompany: '',
          filterPreVendor: false,
          selectedVendorIds: compVendors.map((v) => v.vendorId),
          expandedSelectedIds: {},
          selectedOfferTab: {},
          compTab: 'table',
          mode: compVendors.some((v) => v.srv) ? 'Pre-Service' : 'Item',
          compVendors,
          items,
          freightFee: 0,
          clearanceFee: 0,
          showFreightInput: false,
          showClearanceInput: false,
          justification: '',
          proManagerName: '',
          attachments: [],
        },
      });
      return true;
    }

    default:
      return false;
  }
}
