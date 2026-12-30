import { VENDORS, SHIP_TO_PRESETS } from '../data/seed.js';
import {
  state,
  notify,
  goModule,
  openTab,
  switchTab,
  closeTab,
  openDetail,
  triggerViewLoading,
  triggerDrawerLoading,
  getRecord,
  addToast,
  dismissToast,
  resetDemoData,
  setCurrentUser,
  markPRManagerSeen,
  markPROfficerSeen,
  markRecordSeen,
  hasRecordUnreadActivity,
  markRecordActivitySeen,
  closePR,
  closePRItem,
  voidPQ,
} from '../store.js';
import { getAntSelectConfig } from '../components/shell.js';
import { findAttachmentRecord } from '../utils/attachments.js';
import { ensurePRFormState } from '../pages/pr/PRFormPage.js';
import { ensurePQFormState } from '../pages/pq/PQFormPage.js';
import { ensurePAFormState } from '../pages/pa/PAFormPage.js';
import { ensurePOFormState } from '../pages/po/POFormPage.js';
import {
  openPREdit,
  openPRDuplicate,
  openPQEdit,
  openPQDuplicate,
  openPQFromPR,
  openPOFromSource,
  togglePQCompareRow,
} from './formHelpers.js';

export function handleGlobalAction(act, target, e) {
  switch (act) {
    case 'go-home':
      state.drawer = null;
      goModule('home');
      return true;

    case 'scroll-to-top':
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;

    case 'nav-placeholder': {
      const label = target.getAttribute('data-label');
      addToast({ title: `${label} Module`, message: 'This prototype focuses on PRO (PR, PQ, PA, PO).', type: 'info' });
      return true;
    }

    case 'open-user-menu':
      state.modal = { type: 'role-switcher' };
      notify();
      return true;

    case 'switch-user-role': {
      const role = target.getAttribute('data-role') || 'admin';
      const name = target.getAttribute('data-name') || 'Admin Admin';
      const label = target.getAttribute('data-label') || name;
      setCurrentUser({ role, name, label });
      state.modal = null;
      notify();
      return true;
    }

    case 'open-reset-confirm':
      state.modal = {
        type: 'confirm',
        title: 'Reset Prototype Data?',
        body: 'This will reset everything back to default and delete all records you created across PR, PQ, PA, and PO.',
        okText: 'Reset Data',
        danger: true,
        onOk: () => resetDemoData(),
      };
      notify();
      return true;

    case 'enter-module': {
      const mod = target.getAttribute('data-mod');
      goModule(mod);
      return true;
    }

    case 'switch-tab': {
      const mod = target.getAttribute('data-mod');
      const tabId = target.getAttribute('data-tab-id');
      switchTab(mod, tabId);
      return true;
    }

    case 'close-tab': {
      e.stopPropagation();
      const mod = target.getAttribute('data-mod');
      const tabId = target.getAttribute('data-tab-id');
      closeTab(mod, tabId);
      return true;
    }

    case 'new-tab-create': {
      const mod = target.getAttribute('data-mod');
      const id = `${mod}-new-${Date.now()}`;
      const label = mod === 'pr' ? 'New PR' : mod === 'pq' ? 'New Quotation' : mod === 'pa' ? 'New PA' : 'New PO';
      openTab(mod, { id, type: 'create', label });
      return true;
    }

    case 'set-scope': {
      const mod = target.getAttribute('data-mod');
      const val = target.getAttribute('data-scope') || '';
      const flt = state.listFilter[mod];
      flt.myTask = val === 'myTask';
      flt.assignedToMe = val === 'assignedToMe';
      flt.unassignedOnly = val === 'unassigned';
      if (mod === 'pr' && (flt.statusTab === 'Unassigned' || val === 'unassigned' || val === 'assignedToMe')) {
        flt.statusTab = 'All';
      }
      flt.page = 1;
      notify();
      return true;
    }

    case 'toggle-my-task': {
      const mod = target.getAttribute('data-mod');
      if (state.listFilter[mod]) {
        const nextVal = !state.listFilter[mod].myTask;
        state.listFilter[mod].myTask = nextVal;
        if (nextVal) {
          state.listFilter[mod].assignedToMe = false;
          state.listFilter[mod].unassignedOnly = false;
          if (mod === 'pr' && state.listFilter[mod].statusTab === 'Unassigned') {
            state.listFilter[mod].statusTab = 'All';
          }
        }
        state.listFilter[mod].page = 1;
        notify();
      }
      return true;
    }

    case 'toggle-assigned-to-me': {
      const mod = target.getAttribute('data-mod');
      if (state.listFilter[mod]) {
        const nextVal = !state.listFilter[mod].assignedToMe;
        state.listFilter[mod].assignedToMe = nextVal;
        if (nextVal) {
          state.listFilter[mod].myTask = false;
          if (mod === 'pr' && state.listFilter[mod].statusTab === 'Unassigned') {
            state.listFilter[mod].statusTab = 'All';
          }
        }
        state.listFilter[mod].page = 1;
        notify();
      }
      return true;
    }

    case 'toggle-unassigned': {
      const mod = target.getAttribute('data-mod') || 'pr';
      if (state.listFilter[mod]) {
        const nextVal = !state.listFilter[mod].unassignedOnly;
        state.listFilter[mod].unassignedOnly = nextVal;
        if (nextVal) {
          state.listFilter[mod].myTask = false;
          state.listFilter[mod].assignedToMe = false;
        }
        state.listFilter[mod].page = 1;
        notify();
      }
      return true;
    }

    case 'list-reload': {
      const mod = target.getAttribute('data-mod');
      triggerViewLoading(mod, `${mod}-list`, 'list', 150);
      addToast({ title: 'Refreshed', message: `${mod.toUpperCase()} list synchronized.`, type: 'info' });
      return true;
    }

    case 'list-toggle-expand': {
      const mod = target.getAttribute('data-mod');
      const nextExpanded = !state.listFilter[mod].expanded;
      state.listFilter[mod].expanded = nextExpanded;
      if (nextExpanded) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
      notify();
      return true;
    }

    case 'status-tab': {
      const mod = target.getAttribute('data-mod');
      const tab = target.getAttribute('data-tab');
      state.listFilter[mod].statusTab = tab;
      if (mod === 'pr' && tab === 'Unassigned') {
        state.listFilter[mod].myTask = false;
      }
      state.listFilter[mod].page = 1;
      if (!state.listFilter[mod].seenTabs) state.listFilter[mod].seenTabs = {};
      state.listFilter[mod].seenTabs[tab] = true;
      notify();
      return true;
    }

    case 'sort-col': {
      const mod = target.getAttribute('data-mod');
      const field = target.getAttribute('data-field');
      const flt = state.listFilter[mod];
      if (flt.sortField !== field) {
        flt.sortField = field;
        flt.sortDir = 'asc';
      } else if (flt.sortDir === 'asc') {
        flt.sortDir = 'desc';
      } else {
        flt.sortField = '';
        flt.sortDir = '';
      }
      notify();
      return true;
    }

    case 'pg-set': {
      const mod = target.getAttribute('data-mod');
      const p = Number(target.getAttribute('data-page'));
      if (p >= 1) {
        state.listFilter[mod].page = p;
        notify();
      }
      return true;
    }

    case 'clear-search-box': {
      const box = target.closest('.search-box');
      const input = box?.querySelector('input');
      if (input) {
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.focus();
      }
      return true;
    }

    case 'clear-filters': {
      const mod = target.getAttribute('data-mod');
      const flt = state.listFilter[mod];
      flt.search = '';
      flt.company = '';
      flt.func = '';
      flt.officer = '';
      flt.category = [];
      flt.createdBy = '';
      flt.quoteOrder = '';
      flt.source = '';
      flt.dateFrom = '';
      flt.dateTo = '';
      flt.myTask = false;
      flt.assignedToMe = false;
      flt.unassignedOnly = false;
      Object.keys(flt.adv).forEach((k) => (flt.adv[k] = ''));
      flt.colFilters = {};
      flt.page = 1;
      notify();
      return true;
    }

    case 'open-col-filter': {
      e.stopPropagation();
      const mod = target.getAttribute('data-mod');
      const field = target.getAttribute('data-field');
      const label = target.getAttribute('data-label');
      const rect = target.getBoundingClientRect();
      state.rowMenu = null;
      if (state.colFilterMenu && state.colFilterMenu.module === mod && state.colFilterMenu.field === field) {
        state.colFilterMenu = null;
      } else {
        state.colFilterMenu = { module: mod, field, label, x: rect.left, y: rect.bottom + 4, search: '' };
      }
      notify();
      return true;
    }

    case 'apply-col-filter': {
      const mod = target.getAttribute('data-mod');
      const field = target.getAttribute('data-field');
      const val = target.getAttribute('data-val');
      if (!state.listFilter[mod].colFilters) state.listFilter[mod].colFilters = {};
      if (val) state.listFilter[mod].colFilters[field] = val;
      else delete state.listFilter[mod].colFilters[field];
      state.listFilter[mod].page = 1;
      state.colFilterMenu = null;
      notify();
      return true;
    }

    case 'pq-picker-open-date-range': {
      e.stopPropagation();
      const picker = state.modal?.picker;
      if (!picker) return true;
      const rect = target.getBoundingClientRect();
      state.rowMenu = null;
      state.colFilterMenu = null;
      state.advFilterMenu = null;
      state.selectMenu = null;
      if (state.dateRangeMenu && state.dateRangeMenu.scope === 'pq-picker') {
        state.dateRangeMenu = null;
      } else {
        const refDate = picker.dateFrom ? new Date(`${picker.dateFrom}T00:00:00`) : new Date(2026, 10, 1);
        const validDate = Number.isNaN(refDate.getTime()) ? new Date(2026, 10, 1) : refDate;
        state.dateRangeMenu = {
          scope: 'pq-picker',
          mod: 'pq-picker',
          fromKey: 'dateFrom',
          toKey: 'dateTo',
          x: Math.min(window.innerWidth - 340, rect.left),
          y: rect.bottom + 8,
          from: picker.dateFrom || '',
          to: picker.dateTo || '',
          calYear: validDate.getFullYear(),
          calMonth: validDate.getMonth(),
        };
      }
      notify();
      return true;
    }

    case 'open-date-range': {
      e.stopPropagation();
      const mod = target.getAttribute('data-mod');
      const flt = state.listFilter[mod];
      const rect = target.getBoundingClientRect();
      state.rowMenu = null;
      state.colFilterMenu = null;
      state.advFilterMenu = null;
      state.selectMenu = null;
      if (state.dateRangeMenu && state.dateRangeMenu.scope === 'list' && state.dateRangeMenu.mod === mod) {
        state.dateRangeMenu = null;
      } else {
        const refDate = flt.dateFrom ? new Date(`${flt.dateFrom}T00:00:00`) : new Date(2026, 10, 1);
        const validDate = Number.isNaN(refDate.getTime()) ? new Date(2026, 10, 1) : refDate;
        state.dateRangeMenu = {
          scope: 'list',
          mod,
          fromKey: 'dateFrom',
          toKey: 'dateTo',
          x: rect.left,
          y: rect.bottom + 8,
          from: flt.dateFrom || '',
          to: flt.dateTo || '',
          calYear: validDate.getFullYear(),
          calMonth: validDate.getMonth(),
        };
      }
      notify();
      return true;
    }

    case 'open-adv-date-range': {
      e.stopPropagation();
      const mod = target.getAttribute('data-mod');
      const fromKey = target.getAttribute('data-from-key') || 'dateFrom';
      const toKey = target.getAttribute('data-to-key') || 'dateTo';
      const draft = state.advFilterMenu?.draft || {};
      const rect = target.getBoundingClientRect();
      state.rowMenu = null;
      state.colFilterMenu = null;
      state.selectMenu = null;
      if (state.dateRangeMenu && state.dateRangeMenu.scope === 'adv' && state.dateRangeMenu.mod === mod) {
        state.dateRangeMenu = null;
      } else {
        const curFrom = draft[fromKey] || '';
        const refDate = curFrom ? new Date(`${curFrom}T00:00:00`) : new Date(2026, 10, 1);
        const validDate = Number.isNaN(refDate.getTime()) ? new Date(2026, 10, 1) : refDate;
        state.dateRangeMenu = {
          scope: 'adv',
          mod,
          fromKey,
          toKey,
          x: rect.left,
          y: rect.bottom + 8,
          from: curFrom,
          to: draft[toKey] || '',
          calYear: validDate.getFullYear(),
          calMonth: validDate.getMonth(),
        };
      }
      notify();
      return true;
    }

    case 'open-form-date-picker': {
      e.stopPropagation();
      const mod = target.getAttribute('data-mod') || 'pr';
      const tabId = target.getAttribute('data-tab-id');
      const field = target.getAttribute('data-field');
      const form = mod === 'pq' ? ensurePQFormState(tabId) : mod === 'po' ? ensurePOFormState(tabId) : ensurePRFormState(tabId);
      const curVal = form[field] || '';
      const rect = target.getBoundingClientRect();
      state.rowMenu = null;
      state.colFilterMenu = null;
      state.advFilterMenu = null;
      state.selectMenu = null;
      if (state.dateRangeMenu && state.dateRangeMenu.scope === 'form' && state.dateRangeMenu.tabId === tabId && state.dateRangeMenu.field === field) {
        state.dateRangeMenu = null;
      } else {
        const refDate = curVal ? new Date(`${curVal}T00:00:00`) : new Date();
        const validDate = Number.isNaN(refDate.getTime()) ? new Date() : refDate;
        state.dateRangeMenu = {
          scope: 'form',
          single: true,
          mod,
          tabId,
          field,
          x: rect.left,
          y: rect.bottom + 6,
          from: curVal,
          to: '',
          calYear: validDate.getFullYear(),
          calMonth: validDate.getMonth(),
        };
      }
      notify();
      return true;
    }

    case 'dr-cal-nav': {
      e.stopPropagation();
      if (!state.dateRangeMenu) return true;
      const delta = Number(target.getAttribute('data-delta') || 0);
      const next = new Date(state.dateRangeMenu.calYear, state.dateRangeMenu.calMonth + delta, 1);
      state.dateRangeMenu.calYear = next.getFullYear();
      state.dateRangeMenu.calMonth = next.getMonth();
      notify();
      return true;
    }

    case 'dr-cal-pick': {
      e.stopPropagation();
      const drm = state.dateRangeMenu;
      if (!drm) return true;
      const d = target.getAttribute('data-date');
      if (drm.single && drm.scope === 'form') {
        const form = drm.mod === 'pq' ? ensurePQFormState(drm.tabId) : drm.mod === 'po' ? ensurePOFormState(drm.tabId) : ensurePRFormState(drm.tabId);
        form[drm.field] = d;
        state.dateRangeMenu = null;
        notify();
        return true;
      }
      if (!drm.from || (drm.from && drm.to)) {
        drm.from = d;
        drm.to = '';
      } else if (d < drm.from) {
        drm.to = drm.from;
        drm.from = d;
      } else {
        drm.to = d;
      }
      notify();
      return true;
    }

    case 'date-range-clear': {
      e.stopPropagation();
      const mod = target.getAttribute('data-mod');
      const drm = state.dateRangeMenu;
      if (drm?.scope === 'form') {
        const form = drm.mod === 'pq' ? ensurePQFormState(drm.tabId) : drm.mod === 'po' ? ensurePOFormState(drm.tabId) : ensurePRFormState(drm.tabId);
        form[drm.field] = '';
      } else if (drm?.scope === 'pq-picker' && state.modal?.picker) {
        state.modal.picker.dateFrom = '';
        state.modal.picker.dateTo = '';
      } else if (drm?.scope === 'adv' && state.advFilterMenu) {
        state.advFilterMenu.draft[drm.fromKey] = '';
        state.advFilterMenu.draft[drm.toKey] = '';
      } else {
        state.listFilter[mod].dateFrom = '';
        state.listFilter[mod].dateTo = '';
        state.listFilter[mod].page = 1;
      }
      state.dateRangeMenu = null;
      notify();
      return true;
    }

    case 'date-range-apply': {
      e.stopPropagation();
      const mod = target.getAttribute('data-mod');
      const drm = state.dateRangeMenu;
      if (drm?.scope === 'pq-picker' && state.modal?.picker) {
        state.modal.picker.dateFrom = drm.from || '';
        state.modal.picker.dateTo = drm.to || '';
      } else if (drm?.scope === 'adv' && state.advFilterMenu) {
        state.advFilterMenu.draft[drm.fromKey] = drm.from || '';
        state.advFilterMenu.draft[drm.toKey] = drm.to || '';
      } else {
        state.listFilter[mod].dateFrom = drm?.from || '';
        state.listFilter[mod].dateTo = drm?.to || '';
        state.listFilter[mod].page = 1;
      }
      state.dateRangeMenu = null;
      notify();
      return true;
    }

    case 'open-ant-select': {
      e.stopPropagation();
      const id = target.getAttribute('data-select-id');
      const cfg = getAntSelectConfig(id);
      if (!cfg) return true;
      const rect = target.getBoundingClientRect();
      state.rowMenu = null;
      state.colFilterMenu = null;
      if (!target.closest('#adv-filter-popover')) {
        state.advFilterMenu = null;
      }
      state.dateRangeMenu = null;
      if (state.selectMenu && state.selectMenu.id === id) {
        state.selectMenu = null;
      } else {
        state.selectMenu = {
          id,
          x: rect.left,
          y: rect.bottom + 4,
          width: rect.width,
          ...cfg,
        };
      }
      notify();
      return true;
    }

    case 'pick-pq-source-pr': {
      e.stopPropagation();
      state.listFilter.pq.source = 'PR';
      state.listFilter.pq.sourcePrSearch = target.getAttribute('data-pr') || '';
      state.listFilter.pq.page = 1;
      state.selectMenu = null;
      notify();
      return true;
    }

    case 'pq-source-pr-back': {
      e.stopPropagation();
      if (state.selectMenu) {
        state.selectMenu.mode = null;
        notify();
      }
      return true;
    }

    case 'pick-ant-select': {
      e.stopPropagation();
      const sm = state.selectMenu;
      if (!sm) return true;
      const val = target.getAttribute('data-opt-value') ?? '';
      const p = sm.payload || {};
      switch (sm.onSelectType) {
        case 'scope-select': {
          const mod = p.mod;
          const flt = state.listFilter[mod];
          flt.myTask = val === 'myTask';
          flt.assignedToMe = val === 'assignedToMe';
          flt.unassignedOnly = val === 'unassigned';
          flt.page = 1;
          state.selectMenu = null;
          notify();
          return true;
        }
        case 'filter-select':
          if (sm.multiple) {
            const curArr = Array.isArray(state.listFilter[p.mod][p.key]) ? [...state.listFilter[p.mod][p.key]] : [];
            if (val === '') {
              state.listFilter[p.mod][p.key] = [];
              state.listFilter[p.mod].page = 1;
              state.selectMenu = null;
              notify();
              return true;
            }
            const next = curArr.includes(val) ? curArr.filter((x) => x !== val) : [...curArr, val];
            state.listFilter[p.mod][p.key] = next;
            state.listFilter[p.mod].page = 1;
            state.selectMenu = { ...sm, value: next };
            notify();
            return true;
          }
          state.listFilter[p.mod][p.key] = val;
          state.listFilter[p.mod].page = 1;
          if (p.mod === 'pq' && p.key === 'source') {
            if (val === 'PR') {
              state.selectMenu = { ...sm, mode: 'pr-search', prSearch: state.listFilter.pq.sourcePrSearch || '' };
              notify();
              return true;
            }
            state.listFilter.pq.sourcePrSearch = '';
          }
          break;
        case 'pg-size':
          state.listFilter[p.mod].pageSize = Number(val || 20);
          state.listFilter[p.mod].page = 1;
          break;
        case 'pr-item-field': {
          const form = ensurePRFormState(p.tabId);
          if (form.items[p.idx]) form.items[p.idx][p.field] = val;
          break;
        }
        case 'po-item-field': {
          const form = ensurePOFormState(p.tabId);
          if (form.items[p.idx]) form.items[p.idx][p.field] = val;
          break;
        }
        case 'adv-draft-field':
          if (state.advFilterMenu) state.advFilterMenu.draft[p.key] = val;
          break;
        case 'pq-payment-terms': {
          const form = ensurePQFormState(p.tabId);
          form.paymentTerms = val;
          break;
        }
        case 'po-payment-term': {
          const form = ensurePOFormState(p.tabId);
          form.paymentTerm = val;
          break;
        }
        case 'pq-pick-vendor': {
          const form = ensurePQFormState(p.tabId);
          const v = VENDORS.find((x) => x.id === val);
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
          break;
        }
        case 'pq-picker-filter':
          if (state.modal?.picker) {
            if (sm.multiple) {
              const curArr = Array.isArray(state.modal.picker[p.key]) ? [...state.modal.picker[p.key]] : [];
              if (val === '') {
                state.modal.picker[p.key] = [];
                state.selectMenu = null;
                notify();
                return true;
              }
              const next = curArr.includes(val) ? curArr.filter((x) => x !== val) : [...curArr, val];
              state.modal.picker[p.key] = next;
              state.selectMenu = { ...sm, value: next };
              notify();
              return true;
            }
            state.modal.picker[p.key] = val;
          }
          break;
        case 'pa-vendor-filter-vendor': {
          const form = ensurePAFormState(p.tabId);
          form.filterVendor = val;
          break;
        }
        case 'pa-vendor-filter-company': {
          const form = ensurePAFormState(p.tabId);
          form.filterCompany = val;
          break;
        }
        case 'pa-modal-filter-company': {
          if (state.modal?.type === 'pa-vendor-modal') {
            state.modal.filterCompany = val;
          }
          break;
        }
        case 'po-vendor': {
          const form = ensurePOFormState(p.tabId);
          const v = VENDORS.find((x) => x.id === val);
          if (v) {
            form.vendorId = v.id;
            form.vendorName = v.name;
            form.contactPerson = v.contact;
            form.phone1 = v.phone1;
            form.phone2 = v.phone2;
            form.email = v.email;
            form.address = v.address;
            if (form.vendorType === 'SAP Vendor') {
              form.paymentTerm = v.paymentTerms || form.paymentTerm || 'COD';
            }
          } else {
            form.vendorId = '';
            form.vendorName = '';
          }
          break;
        }
        case 'po-payto-preset': {
          const form = ensurePOFormState(p.tabId);
          form.payToPreset = val;
          if (val === 'vendor') form.payToAddress = form.address || '';
          else {
            const preset = SHIP_TO_PRESETS.find((s) => s.id === val);
            if (preset) form.payToAddress = preset.address;
          }
          break;
        }
        case 'po-shipto-preset': {
          const form = ensurePOFormState(p.tabId);
          form.shipToPreset = val;
          const preset = SHIP_TO_PRESETS.find((s) => s.id === val);
          if (preset) {
            form.shipToLabel = preset.label;
            form.shipToAddress = preset.address;
          }
          break;
        }
        case 'po-pick-comp':
          if (state.modal?.picker) state.modal.picker.companyFilter = val;
          break;
        case 'po-pick-vendor':
          if (state.modal?.picker) state.modal.picker.vendorFilter = val;
          break;
        case 'picker-set-subcat':
          if (state.modal?.picker) state.modal.picker.subCategory = val;
          break;
        case 'pq-addr-select': {
          if (state.modal?.draft) {
            state.modal.draft[p.field] = val;
            if (p.field === 'province') {
              state.modal.draft.district = '';
              state.modal.draft.commune = '';
              state.modal.draft.village = '';
            } else if (p.field === 'district') {
              state.modal.draft.commune = '';
              state.modal.draft.village = '';
            } else if (p.field === 'commune') {
              state.modal.draft.village = '';
            }
          }
          break;
        }
        default:
          break;
      }
      state.selectMenu = null;
      notify();
      return true;
    }

    case 'open-adv-filter': {
      e.stopPropagation();
      const mod = target.getAttribute('data-mod');
      const rect = target.getBoundingClientRect();
      state.rowMenu = null;
      state.colFilterMenu = null;
      state.dateRangeMenu = null;
      state.selectMenu = null;
      if (state.advFilterMenu && state.advFilterMenu.mod === mod) {
        state.advFilterMenu = null;
      } else {
        state.advFilterMenu = {
          mod,
          x: rect.left,
          y: rect.bottom + 8,
          draft: { ...state.listFilter[mod].adv },
        };
      }
      notify();
      return true;
    }

    case 'close-adv-filter':
      state.advFilterMenu = null;
      notify();
      return true;

    case 'adv-filter-reset': {
      const mod = target.getAttribute('data-mod');
      Object.keys(state.listFilter[mod].adv).forEach((k) => (state.listFilter[mod].adv[k] = ''));
      state.listFilter[mod].page = 1;
      state.advFilterMenu = null;
      state.dateRangeMenu = null;
      state.selectMenu = null;
      notify();
      return true;
    }

    case 'adv-filter-apply': {
      const mod = target.getAttribute('data-mod');
      state.listFilter[mod].adv = { ...(state.advFilterMenu?.draft || {}) };
      state.listFilter[mod].page = 1;
      state.advFilterMenu = null;
      state.dateRangeMenu = null;
      state.selectMenu = null;
      notify();
      return true;
    }

    case 'table-row-click': {
      if (e._drawerDismissed || e._menuDismissed) return true;
      const mod = target.getAttribute('data-mod');
      const id = target.getAttribute('data-id');
      markRecordSeen(mod, id);
      if (mod === 'pq' && state.pqCompareMode?.active) {
        togglePQCompareRow(id);
        notify();
        return true;
      }
      if (state.drawer?.kind === 'quickview' && state.drawer.module === mod) {
        state.drawer = { kind: 'quickview', module: mod, id };
        triggerDrawerLoading(mod, id, 150);
        notify();
      } else {
        openDetail(mod, id);
      }
      return true;
    }

    case 'open-detail-link': {
      e.preventDefault();
      e.stopPropagation();
      const mod = target.getAttribute('data-mod');
      const id = target.getAttribute('data-id');
      markRecordSeen(mod, id);
      if (state.drawer?.kind === 'quickview' && state.drawer.module === mod) {
        state.drawer = { kind: 'quickview', module: mod, id };
        triggerDrawerLoading(mod, id, 150);
        notify();
      } else {
        state.drawer = null;
        openDetail(mod, id);
      }
      return true;
    }

    case 'flow-open-detail': {
      e.preventDefault();
      e.stopPropagation();
      if ((state.currentUser?.role || 'admin') === 'requester') return true;
      const mod = target.getAttribute('data-mod');
      const id = target.getAttribute('data-id');
      if (!mod || !id) return true;
      markRecordSeen(mod, id);
      state.drawer = { kind: 'quickview', module: mod, id, aboveModal: true };
      triggerDrawerLoading(mod, id, 150);
      notify();
      return true;
    }

    case 'drawer-open-full': {
      const mod = target.getAttribute('data-mod');
      const id = target.getAttribute('data-id');
      state.drawer = null;
      openDetail(mod, id);
      return true;
    }

    case 'open-row-menu': {
      e.stopPropagation();
      const mod = target.getAttribute('data-mod');
      const id = target.getAttribute('data-id');
      const rect = target.getBoundingClientRect();
      state.colFilterMenu = null;
      state.advFilterMenu = null;
      state.selectMenu = null;
      state.dateRangeMenu = null;
      state.vendorColMenu = null;
      const fromTable = Boolean(target.closest('.data-table'));
      if (state.rowMenu && state.rowMenu.module === mod && state.rowMenu.id === id && state.rowMenu.fromTable === fromTable) {
        state.rowMenu = null;
      } else {
        state.rowMenu = { module: mod, id, fromTable, x: rect.left, y: rect.bottom + 4 };
      }
      notify();
      return true;
    }

    case 'row-menu-action': {
      const mAct = target.getAttribute('data-menu-act');
      const mod = target.getAttribute('data-mod');
      const id = target.getAttribute('data-id');
      state.rowMenu = null;
      const rec = getRecord(mod === 'pr-item' ? 'pr' : mod, id);
      if (!rec) return true;

      if (mod === 'pr-item') {
        const idx = Number(target.getAttribute('data-idx'));
        const it = rec.items?.[idx];
        if (!it) return true;
        if (mAct === 'add-spec') {
          state.drawer = { kind: 'pr-item-spec', id, idx, note: '', files: [] };
          notify();
        } else if (mAct === 'close-item-pr' && !it.closed && rec.status === 'Approved') {
          const openCount = rec.items.filter((x) => !x.closed).length;
          state.modal = {
            type: 'confirm',
            title: `Close item "${it.name}"?`,
            body: `Confirm closing row #${idx + 1} (${it.name}) in ${rec.code}? Items can be closed when the actual purchased amount is under the requested amount.${openCount === 1 ? ' Since this is the last open item, closing it will also close the PR.' : ''}`,
            okText: 'Close Item',
            danger: true,
            onOk: () => closePRItem(id, idx),
          };
          notify();
        }
        return true;
      }

      if (mAct === 'quick-view') {
        markRecordSeen(mod, id);
        state.drawer = { kind: 'quickview', module: mod, id };
        triggerDrawerLoading(mod, id, 150);
        notify();
      } else if (mAct === 'create-pq-from' && mod === 'pr') {
        openPQFromPR(id);
      } else if (mAct === 'create-po-from') {
        openPOFromSource(mod, id);
      } else if (mAct === 'create-pa-from' && mod === 'pq' && rec.status === 'Pending') {
        state.pqCompareMode = { active: true, vendors: [] };
        togglePQCompareRow(id);
        notify();
      } else if (mAct === 'open-new-tab') {
        markRecordSeen(mod, id);
        openDetail(mod, id);
      } else if (mAct === 'assign-officer' && mod === 'pr') {
        state.modal = { type: 'pr-assign-officer', id, selectedOfficer: rec.assignedOfficer || '', search: '' };
        notify();
      } else if (mAct === 'close-pr' && mod === 'pr' && rec.status === 'Approved') {
        state.modal = {
          type: 'confirm',
          title: `Close ${rec.code}?`,
          body: `Confirm closing ${rec.code}? A Purchase Requisition can be closed when the actual purchased amount is under the requested amount.`,
          okText: 'Close PR',
          danger: true,
          onOk: () => closePR(id),
        };
        notify();
      } else if (mAct === 'edit') {
        if (mod === 'pr') openPREdit(id);
        else if (mod === 'pq') {
          state.modal = {
            type: 'confirm',
            title: `Edit ${rec.quoteNo}?`,
            body: 'You can modify the details of this quotation as needed.',
            okText: 'Edit',
            onOk: () => openPQEdit(id),
          };
          notify();
        }
      } else if (mAct === 'duplicate') {
        if (mod === 'pr') openPRDuplicate(id);
        else if (mod === 'pq') openPQDuplicate(id);
      } else if (mAct === 'export-pdf') {
        state.modal = { type: 'pdf', mod, id };
        notify();
      } else if (mAct === 'view-flow') {
        state.modal = { type: 'flow', mod, id };
        notify();
      } else if (mAct === 'view-diagram') {
        state.modal = { type: 'diagram', mod, id };
        notify();
      } else if (mAct === 'void' && mod === 'pq' && rec.status === 'Pending') {
        state.modal = {
          type: 'confirm',
          title: `Void ${rec.quoteNo}?`,
          body: 'This will mark the quotation as Voided and exclude it from Quote Comparison.',
          okText: 'Void',
          danger: true,
          onOk: () => voidPQ(id),
        };
        notify();
      }
      return true;
    }

    case 'close-drawer':
      state.drawer = null;
      notify();
      return true;

    case 'close-drawer-backdrop':
      if (e.target === target) {
        state.drawer = null;
        notify();
      }
      return true;

    case 'close-modal':
      state.modal = null;
      notify();
      return true;

    case 'close-modal-backdrop':
      if (e.target === target) {
        state.modal = null;
        notify();
      }
      return true;

    case 'confirm-modal-ok': {
      const fn = state.modal?.onOk;
      state.modal = null;
      if (fn) fn();
      notify();
      return true;
    }

    case 'dismiss-toast':
      dismissToast(target.getAttribute('data-id'));
      return true;

    case 'toast-open-detail':
      e.preventDefault();
      openDetail(target.getAttribute('data-mod'), target.getAttribute('data-id'));
      return true;

    case 'copy-text': {
      e.stopPropagation();
      const txt = target.getAttribute('data-text');
      navigator.clipboard?.writeText(txt).catch(() => {});
      addToast({ title: 'Copied', message: `${txt} copied to clipboard.`, type: 'info' });
      return true;
    }

    case 'quick-view-row': {
      e.stopPropagation();
      const mod = target.getAttribute('data-mod');
      const id = target.getAttribute('data-id');
      markRecordSeen(mod, id);
      state.rowMenu = null;
      state.drawer = { kind: 'quickview', module: mod, id };
      triggerDrawerLoading(mod, id, 150);
      notify();
      return true;
    }

    case 'set-detail-subtab': {
      const subKey = target.getAttribute('data-sub-key') || '';
      const val = target.getAttribute('data-val') || '';
      state.detailSubTab[subKey] = val;
      if (val === 'activities' && subKey.includes(':')) {
        const [mod, id] = subKey.split(':');
        const rec = getRecord(mod, id);
        if (rec && hasRecordUnreadActivity(mod, rec)) {
          state.latestActivityHighlight = state.latestActivityHighlight || {};
          state.latestActivityHighlight[subKey] = true;
          markRecordActivitySeen(mod, id);
        }
      } else if (state.latestActivityHighlight?.[subKey]) {
        delete state.latestActivityHighlight[subKey];
      }
      notify();
      return true;
    }

    case 'toggle-item-row-flow': {
      const key = target.getAttribute('data-flow-key');
      if (!key) return true;
      state.expandedItemRows[key] = !state.expandedItemRows[key];
      notify();
      return true;
    }

    case 'preview-attachment': {
      e.preventDefault();
      const matched = findAttachmentRecord({
        attId: target.getAttribute('data-att-id'),
        name: target.getAttribute('data-name'),
        size: target.getAttribute('data-size'),
        time: target.getAttribute('data-time'),
      });
      state.drawer = {
        kind: 'attachment',
        file: matched,
      };
      notify();
      return true;
    }

    case 'trigger-file-input':
      document.getElementById(target.getAttribute('data-input-id'))?.click();
      return true;

    case 'att-clear-all': {
      const mod = target.getAttribute('data-mod');
      const tabId = target.getAttribute('data-tab-id');
      const form =
        mod === 'pr'
          ? ensurePRFormState(tabId)
          : mod === 'pq'
          ? ensurePQFormState(tabId)
          : mod === 'pa'
          ? ensurePAFormState(tabId)
          : ensurePOFormState(tabId);
      form.attachments = [];
      state.editingAttachment = null;
      notify();
      return true;
    }

    case 'att-remove': {
      const mod = target.getAttribute('data-mod');
      const tabId = target.getAttribute('data-tab-id');
      const idx = Number(target.getAttribute('data-idx'));
      const form =
        mod === 'pr'
          ? ensurePRFormState(tabId)
          : mod === 'pq'
          ? ensurePQFormState(tabId)
          : mod === 'pa'
          ? ensurePAFormState(tabId)
          : ensurePOFormState(tabId);
      if (Array.isArray(form.attachments)) {
        form.attachments.splice(idx, 1);
      }
      if (state.editingAttachment && state.editingAttachment.mod === mod && state.editingAttachment.tabId === tabId) {
        state.editingAttachment = null;
      }
      notify();
      return true;
    }

    case 'att-edit-start': {
      const mod = target.getAttribute('data-mod');
      const tabId = target.getAttribute('data-tab-id');
      const idx = Number(target.getAttribute('data-idx'));
      const form =
        mod === 'pr'
          ? ensurePRFormState(tabId)
          : mod === 'pq'
          ? ensurePQFormState(tabId)
          : mod === 'pa'
          ? ensurePAFormState(tabId)
          : ensurePOFormState(tabId);
      const item = form.attachments?.[idx];
      if (!item) return true;
      state.editingAttachment = { mod, tabId, idx, name: item.name || '' };
      notify();
      return true;
    }

    case 'att-edit-save': {
      const mod = target.getAttribute('data-mod');
      const tabId = target.getAttribute('data-tab-id');
      const idx = Number(target.getAttribute('data-idx'));
      const form =
        mod === 'pr'
          ? ensurePRFormState(tabId)
          : mod === 'pq'
          ? ensurePQFormState(tabId)
          : mod === 'pa'
          ? ensurePAFormState(tabId)
          : ensurePOFormState(tabId);
      const trimmed = (state.editingAttachment?.name || '').trim();
      if (trimmed && form.attachments?.[idx]) {
        form.attachments[idx].name = trimmed;
      }
      state.editingAttachment = null;
      notify();
      return true;
    }

    case 'att-edit-cancel':
      state.editingAttachment = null;
      notify();
      return true;

    case 'trigger-print':
      window.print();
      return true;

    case 'approval-modal-tab':
      state.modal.tab = target.getAttribute('data-tab');
      notify();
      return true;

    default:
      return false;
  }
}
