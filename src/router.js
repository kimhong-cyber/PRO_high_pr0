import { state, getRecord } from './store.js';

export const MODULE_SLUGS = {
  home: '/',
  pr: '/procurement/purchase_requisition',
  pq: '/procurement/quotation',
  pa: '/procurement/purchase_approval',
  po: '/procurement/purchase_order',
};

const SEGMENT_TO_MODULE = {
  '': 'home',
  procurement: 'home',
  procument: 'home',
};

const SUBSEGMENT_TO_MODULE = {
  purchase_requisition: 'pr',
  purchase_requistion: 'pr',
  pr: 'pr',
  quotation: 'pq',
  quotations: 'pq',
  pq: 'pq',
  purchase_approval: 'pa',
  pa: 'pa',
  purchase_order: 'po',
  purchase_orders: 'po',
  po: 'po',
};

/**
 * Parse a URL pathname into a route descriptor { mod, action, id }.
 */
export function parseRoute(pathname = '/') {
  const clean = String(pathname || '/').replace(/\/+$/, '') || '/';
  const parts = clean.split('/').filter(Boolean);

  if (parts.length === 0) {
    return { mod: 'home', action: 'home', id: null };
  }

  const root = parts[0].toLowerCase();
  if (!(root in SEGMENT_TO_MODULE)) {
    return { mod: 'home', action: 'home', id: null };
  }

  if (parts.length === 1) {
    return { mod: 'home', action: 'home', id: null };
  }

  const mod = SUBSEGMENT_TO_MODULE[parts[1].toLowerCase()];
  if (!mod) {
    return { mod: 'home', action: 'home', id: null };
  }

  if (parts.length === 2) {
    return { mod, action: 'list', id: null };
  }

  const third = decodeURIComponent(parts[2]);
  if (third.toLowerCase() === 'create') {
    return { mod, action: 'create', id: null };
  }

  return { mod, action: 'detail', id: third };
}

/**
 * Compute canonical URL pathname from current application state.
 */
export function buildRoutePath(s = state) {
  const mod = s.module || 'home';
  if (mod === 'home') {
    return MODULE_SLUGS.home;
  }
  const base = MODULE_SLUGS[mod] || MODULE_SLUGS.home;
  const activeId = s.activeTab?.[mod];
  const tab = (s.tabs?.[mod] || []).find((t) => t.id === activeId);
  if (!tab || tab.type === 'list') {
    return base;
  }
  if (tab.type === 'create') {
    return `${base}/create`;
  }
  if (tab.type === 'detail' && tab.recordId) {
    return `${base}/${encodeURIComponent(tab.recordId)}`;
  }
  return base;
}

let _isApplyingRoute = false;

/**
 * Push or replace browser URL to reflect current state.
 */
export function syncUrlFromState({ replace = false } = {}) {
  if (_isApplyingRoute || typeof window === 'undefined' || !window.history?.pushState) return;
  const targetPath = buildRoutePath(state);
  const currentPath = window.location.pathname || '/';
  if (currentPath === targetPath) return;
  const method = replace ? 'replaceState' : 'pushState';
  window.history[method]({ path: targetPath }, '', targetPath);
}

/**
 * Apply a URL pathname into application state without mutating history stack.
 */
export function applyRouteToState(pathname) {
  const route = parseRoute(pathname);
  _isApplyingRoute = true;
  try {
    state.drawer = null;
    state.rowMenu = null;
    state.colFilterMenu = null;
    state.advFilterMenu = null;
    state.selectMenu = null;
    state.dateRangeMenu = null;
    state.vendorColMenu = null;
    state.pqCompareMode = null;

    if (route.mod === 'home') {
      state.module = 'home';
      return;
    }

    const mod = route.mod;
    state.module = mod;

    if (route.action === 'list') {
      state.activeTab[mod] = `${mod}-list`;
      return;
    }

    if (route.action === 'create') {
      const existingCreate = (state.tabs[mod] || []).find((t) => t.type === 'create');
      if (existingCreate) {
        state.activeTab[mod] = existingCreate.id;
      } else {
        const labelMap = { pr: 'Create New PR', pq: 'Create New Quotation', pa: 'Create New PA', po: 'Create New PO' };
        const id = `${mod}-create-route`;
        state.tabs[mod].push({ id, type: 'create', label: labelMap[mod] || 'Create New', closable: true });
        state.activeTab[mod] = id;
      }
      return;
    }

    if (route.action === 'detail' && route.id) {
      const rec = getRecord(mod, route.id);
      if (rec) {
        const tabId = `${mod}-detail-${rec.id}`;
        const label = rec.status === 'Drafted' ? 'Drafted' : (rec.code || rec.quoteNo || rec.formNo || rec.id);
        const list = state.tabs[mod];
        const existing = list.find((t) => t.id === tabId);
        if (!existing) {
          list.push({ id: tabId, type: 'detail', recordId: rec.id, label, closable: true });
        } else {
          Object.assign(existing, { label });
        }
        state.activeTab[mod] = tabId;
      } else {
        state.activeTab[mod] = `${mod}-list`;
      }
    }
  } finally {
    _isApplyingRoute = false;
  }
}
