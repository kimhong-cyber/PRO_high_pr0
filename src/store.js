import { buildSeedData, ensureCompletedFlowDemoData, syncAutoClosePRs, PRO_MANAGERS, PROCUREMENT_OFFICERS, CATALOG_ITEMS } from './data/seed.js';
import { nowTimestamp, todayDate } from './icons.js';

const STORAGE_KEY = 'ies_pro_prototype_v1';

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(
        raw
          .replace(/Kong Seyha|Hongch(?:uo|ou)n Naron/g, 'Duk Sreysros')
          .replace(/Dav Lina/g, 'Seiha Sao')
          .replace(/Um Phanith/g, 'Boroth')
          .replace(/Meas Sokha|Sokhom Hay/g, 'Kim Mara')
          .replace(/Chann Vicheka|Thol Khom/g, 'Linh Thom')
          .replace(/Nhem Sophea|Pheun Reach/g, 'Thai Rithy')
      );
      if (parsed && Array.isArray(parsed.prs) && Array.isArray(parsed.pqs) && Array.isArray(parsed.pas)) {
        if (!Array.isArray(parsed.pos) || parsed.pos.length === 0) {
          parsed.pos = buildSeedData().pos;
        } else {
          // Backfill SAP columns on any previously persisted POs
          parsed.pos.forEach((po, idx) => {
            if (po.sapStatus === undefined) {
              const isDraft = po.status === 'Drafted';
              po.sapStatus = isDraft ? 'Blank' : idx === 5 ? 'Failed' : idx === 1 || idx === 2 ? 'Blank' : 'Posted';
              po.docNum = po.sapStatus === 'Posted' ? `26000${String(200 + (((idx + 1) * 41) % 799)).padStart(3, '0')}` : '';
              po.postedDt = po.sapStatus === 'Posted' ? po.createdDate || '2026-11-13' : '';
            }
          });
        }
        parsed.prs.forEach((pr, idx) => {
          const canHaveOfficer = pr.status === 'Approved' || pr.status === 'Closed';
          if (!canHaveOfficer) {
            pr.assignedOfficer = '';
            pr.assignedBy = '';
            pr.assignedOfficerDate = '';
            pr.sapStatus = 'Blank';
            pr.docNum = '';
            pr.postedDt = '';
          } else if (pr.assignedOfficer === undefined) {
            pr.assignedOfficer = idx % 4 === 0 ? '' : PROCUREMENT_OFFICERS[idx % PROCUREMENT_OFFICERS.length];
            pr.assignedBy = pr.assignedOfficer ? PRO_MANAGERS[0].name : '';
            pr.assignedOfficerDate = pr.assignedOfficer ? `${pr.requestedDate || '2026-11-10'} 09:35:10` : '';
          } else if (pr.assignedOfficer && !pr.assignedBy) {
            const assignAct = (pr.activities || []).slice().reverse().find((a) => String(a.title || '').startsWith('Assigned to '));
            pr.assignedBy = assignAct?.actor || PRO_MANAGERS[0].name;
          }
          if (pr.managerSeen === undefined) {
            pr.managerSeen = Boolean(pr.assignedOfficer) || !canHaveOfficer;
          }
          if (pr.officerSeen === undefined) {
            pr.officerSeen = false;
          }
          if (pr.requesterSeen === undefined) {
            pr.requesterSeen = !(pr.code === 'PR-000094' || pr.code === 'PR-000099');
          }
          if (!pr.category) {
            pr.category = pr.srv ? 'Services' : (CATALOG_ITEMS.find((c) => c.code === pr.items?.[0]?.code)?.category || 'IT Infrastructure & Software');
          }
        });
        parsed.pqs.forEach((pq) => {
          if (!pq.category) {
            pq.category = CATALOG_ITEMS.find((c) => c.code === pq.items?.[0]?.code)?.category || 'IT Infrastructure & Software';
          }
        });
        ensureCompletedFlowDemoData(parsed);
        return parsed;
      }
    }
  } catch (e) {
    // ignore corrupted storage
  }
  return buildSeedData();
}

const initial = loadPersisted();

function createDefaultListFilters() {
  return {
    pr: {
      statusTab: 'All',
      search: '',
      company: '',
      officer: '',
      category: [],
      dateFrom: '',
      dateTo: '',
      myTask: false,
      assignedToMe: false,
      adv: { requester: '', company: '', officer: '', category: '', mode: '', reqDateFrom: '', reqDateTo: '', expDateFrom: '', expDateTo: '', prStatus: '', sourcingStatus: '', sapStatus: '' },
      colFilters: {},
      sortField: '',
      sortDir: '',
      page: 1,
      pageSize: 20,
      expanded: false,
    },
    pq: {
      statusTab: 'All',
      search: '',
      company: '',
      createdBy: '',
      source: '',
      category: [],
      dateFrom: '',
      dateTo: '',
      myTask: false,
      assignedToMe: false,
      adv: { vendor: '', vendorType: '', source: '', company: '', createdBy: '', status: '', dateFrom: '', dateTo: '' },
      colFilters: {},
      sortField: '',
      sortDir: '',
      page: 1,
      pageSize: 20,
      expanded: false,
    },
    pa: {
      statusTab: 'All',
      search: '',
      company: '',
      source: '',
      quoteOffer: '',
      dateFrom: '',
      dateTo: '',
      myTask: false,
      assignedToMe: false,
      adv: { vendor: '', mode: '', prSource: '', createdBy: '', status: '', dateFrom: '', dateTo: '' },
      colFilters: {},
      sortField: '',
      sortDir: '',
      page: 1,
      pageSize: 20,
      expanded: false,
    },
    po: {
      statusTab: 'All',
      search: '',
      company: '',
      createdBy: '',
      dateFrom: '',
      dateTo: '',
      myTask: false,
      assignedToMe: false,
      adv: { vendor: '', mode: '', prSource: '', createdBy: '', status: '', dateFrom: '', dateTo: '' },
      colFilters: {},
      sortField: '',
      sortDir: '',
      page: 1,
      pageSize: 20,
      expanded: false,
    },
  };
}

export const state = {
  module: 'home', // 'home' | 'pr' | 'pq' | 'pa' | 'po'
  prs: initial.prs,
  pqs: initial.pqs,
  pas: initial.pas,
  pos: initial.pos,

  tabs: {
    pr: [{ id: 'pr-list', type: 'list', label: 'PR List', closable: false }],
    pq: [{ id: 'pq-list', type: 'list', label: 'Quotation List', closable: false }],
    pa: [{ id: 'pa-list', type: 'list', label: 'PA List', closable: false }],
    po: [{ id: 'po-list', type: 'list', label: 'PO List', closable: false }],
  },
  activeTab: {
    pr: 'pr-list',
    pq: 'pq-list',
    pa: 'pa-list',
    po: 'po-list',
  },

  listFilter: createDefaultListFilters(),

  // Active prototype role/user
  currentUser: { role: 'admin', name: 'Admin Admin', label: 'Admin Admin' },

  // Draft/Form working states keyed by tabId
  forms: {},

  // Detail sub-tab selection keyed by `${module}:${id}`
  detailSubTab: {},
  expandedItemRows: {},
  editingAttachment: null, // { mod, tabId, idx, name }

  // Floating row menu, column filter popover, advanced filter popover, select & date-range popovers
  rowMenu: null, // { module, id, x, y }
  colFilterMenu: null, // { module, field, label, x, y, search }
  advFilterMenu: null, // { mod, x, y, draft }
  selectMenu: null, // { id, x, y, width, value, options, onSelectType, payload }
  dateRangeMenu: null, // { mod, x, y, from, to, calYear, calMonth }
  vendorColMenu: null, // { tabId, vidx, offer, x, y }
  pqCompareMode: null, // { active: true, vendors: [{ vendorId, vendorName, company, firstPqId, lastPqId }] }

  // Right slide-over drawer
  drawer: null, // { kind: 'quickview', module, id, subTab } | { kind: 'attachment', file }
  loadingView: null, // { mod, tabId, kind }
  loadingDrawer: null, // { module, id }

  // Active modal
  modal: null,

  // Toast stack
  toasts: [],
};

const listeners = new Set();

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function persist() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ prs: state.prs, pqs: state.pqs, pas: state.pas, pos: state.pos })
    );
  } catch (e) {
    // ignore storage quota errors
  }
}

export function notify() {
  listeners.forEach((fn) => fn());
}

export function addToast({ title, message, linkModule, linkId, type = 'success' }) {
  const id = 't-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
  state.toasts.push({ id, title, message, linkModule, linkId, type });
  notify();
  setTimeout(() => {
    dismissToast(id);
  }, 5500);
}

export function dismissToast(id) {
  const idx = state.toasts.findIndex((t) => t.id === id);
  if (idx !== -1) {
    state.toasts.splice(idx, 1);
    notify();
  }
}

export function resetDemoData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    // ignore storage errors
  }
  const fresh = buildSeedData();
  state.prs = fresh.prs;
  state.pqs = fresh.pqs;
  state.pas = fresh.pas;
  state.pos = fresh.pos;
  state.tabs = {
    pr: [{ id: 'pr-list', type: 'list', label: 'PR List', closable: false }],
    pq: [{ id: 'pq-list', type: 'list', label: 'Quotation List', closable: false }],
    pa: [{ id: 'pa-list', type: 'list', label: 'PA List', closable: false }],
    po: [{ id: 'po-list', type: 'list', label: 'PO List', closable: false }],
  };
  state.activeTab = { pr: 'pr-list', pq: 'pq-list', pa: 'pa-list', po: 'po-list' };
  state.listFilter = createDefaultListFilters();
  state.forms = {};
  state.detailSubTab = {};
  state.expandedItemRows = {};
  state.drawer = null;
  state.loadingView = null;
  state.loadingDrawer = null;
  state.modal = null;
  state.rowMenu = null;
  state.colFilterMenu = null;
  state.advFilterMenu = null;
  state.selectMenu = null;
  state.dateRangeMenu = null;
  state.vendorColMenu = null;
  state.pqCompareMode = null;
  state.currentUser = { role: 'admin', name: 'Admin Admin', label: 'Admin Admin' };
  persist();
  addToast({ title: 'Demo Data Restored', message: 'Reset to default PR, PQ, PA, and PO records.', type: 'info' });
}

let _viewLoadTimer = 0;
let _drawerLoadTimer = 0;

export function triggerViewLoading(mod, tabId, kind = 'list', ms = 150) {
  clearTimeout(_viewLoadTimer);
  if (!mod || mod === 'home') {
    state.loadingView = null;
    return;
  }
  state.loadingView = { mod, tabId, kind };
  _viewLoadTimer = setTimeout(() => {
    state.loadingView = null;
    notify();
  }, ms);
}

export function triggerDrawerLoading(mod, id, ms = 150) {
  clearTimeout(_drawerLoadTimer);
  if (!mod || !id) {
    state.loadingDrawer = null;
    return;
  }
  state.loadingDrawer = { module: mod, id };
  _drawerLoadTimer = setTimeout(() => {
    state.loadingDrawer = null;
    notify();
  }, ms);
}

export function goModule(mod) {
  state.module = mod;
  if (mod && state.activeTab[mod]) {
    state.activeTab[mod] = `${mod}-list`;
  }
  state.drawer = null;
  state.loadingDrawer = null;
  state.rowMenu = null;
  state.colFilterMenu = null;
  state.advFilterMenu = null;
  state.selectMenu = null;
  state.dateRangeMenu = null;
  state.vendorColMenu = null;
  state.pqCompareMode = null;
  if (mod && mod !== 'home') {
    triggerViewLoading(mod, `${mod}-list`, 'list', 150);
  } else {
    state.loadingView = null;
  }
  notify();
}

export function openTab(mod, tabObj) {
  state.module = mod;
  const list = state.tabs[mod];
  const existing = list.find((t) => t.id === tabObj.id);
  if (!existing) {
    list.push({ closable: true, ...tabObj });
  } else {
    Object.assign(existing, tabObj);
  }
  state.activeTab[mod] = tabObj.id;
  state.rowMenu = null;
  state.colFilterMenu = null;
  state.advFilterMenu = null;
  state.selectMenu = null;
  state.dateRangeMenu = null;
  state.vendorColMenu = null;
  state.pqCompareMode = null;
  if (tabObj.type === 'detail' || tabObj.type === 'create' || tabObj.type === 'list') {
    triggerViewLoading(mod, tabObj.id, tabObj.type, 150);
  }
  notify();
}

export function switchTab(mod, tabId) {
  state.module = mod;
  state.activeTab[mod] = tabId;
  state.rowMenu = null;
  state.colFilterMenu = null;
  state.advFilterMenu = null;
  state.selectMenu = null;
  state.dateRangeMenu = null;
  state.vendorColMenu = null;
  state.pqCompareMode = null;
  notify();
}

export function closeTab(mod, tabId) {
  const list = state.tabs[mod];
  const idx = list.findIndex((t) => t.id === tabId);
  if (idx <= 0) return;
  list.splice(idx, 1);
  delete state.forms[tabId];
  if (state.activeTab[mod] === tabId) {
    const next = list[Math.max(0, idx - 1)];
    state.activeTab[mod] = next.id;
  }
  notify();
}

export function openDetail(mod, id) {
  const rec = getRecord(mod, id);
  if (!rec) return;
  const label = rec.status === 'Drafted' ? 'Drafted' : (rec.code || rec.quoteNo || rec.formNo || id);
  openTab(mod, {
    id: `${mod}-detail-${id}`,
    type: 'detail',
    recordId: id,
    label,
  });
}

export function getRecord(mod, id) {
  if (mod === 'pr') return state.prs.find((x) => x.id === id);
  if (mod === 'pq') return state.pqs.find((x) => x.id === id);
  if (mod === 'pa') return state.pas.find((x) => x.id === id);
  if (mod === 'po') return state.pos.find((x) => x.id === id || x.code === id);
  return null;
}

function nextCode(prefix, list) {
  let max = 0;
  for (const item of list) {
    const m = String(item.code || item.quoteNo || item.id || '').match(/(\d+)$/);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `${prefix}-${String(max + 1).padStart(6, '0')}`;
}

/* ==================== PR CRUD & WORKFLOW ==================== */
export function savePRForm(form, asDraft = false, editId = null) {
  const totalAmount = (form.items || []).reduce(
    (sum, it) => sum + Number(it.qty || 0) * Number(it.unitPrice || 0),
    0
  );
  const items = (form.items || []).map((it, i) => ({
    ...it,
    id: it.id || `li-new-${Date.now()}-${i}`,
    company: it.company || form.company || 'OFL',
    totalPrice: Number((Number(it.qty || 0) * Number(it.unitPrice || 0)).toFixed(2)),
  }));

  const isSrv = form.mode === 'Pre-Service';
  const ts = nowTimestamp();
  const today = todayDate();

  if (editId) {
    const existing = state.prs.find((p) => p.id === editId);
    if (existing) {
      const nextStatus = asDraft ? 'Drafted' : existing.status === 'Drafted' ? 'Pending' : existing.status;
      Object.assign(existing, {
        bu: form.company,
        expectedDt: form.expectedDate || existing.expectedDt,
        budgetCodeRequired: true,
        reason: form.reason,
        remark: form.remark,
        mode: form.mode,
        srv: isSrv,
        items,
        totalAmount,
        attachments: [...(form.attachments || [])],
        status: nextStatus,
        formNo: nextStatus === 'Drafted' ? 'Drafted' : existing.code,
        requestedDate: nextStatus === 'Drafted' ? '-' : existing.requestedDate === '-' ? today : existing.requestedDate,
        requestedDateTime: nextStatus === 'Drafted' ? '-' : ts,
        activities: [
          ...existing.activities,
          {
            title: asDraft ? 'Updated Draft' : 'Submitted Requisition',
            actor: 'Admin Admin',
            role: 'Requester',
            time: ts,
            status: null,
            comment: form.reason || 'Updated PR details',
          },
        ],
      });
      persist();
      addToast({
        title: `${existing.code} Updated`,
        message: `${existing.code} has been ${asDraft ? 'saved as draft' : 'updated and submitted'}.`,
        linkModule: 'pr',
        linkId: existing.id,
      });
      return existing;
    }
  }

  const code = nextCode('PR', state.prs);
  const status = asDraft ? 'Drafted' : 'Pending';
  const newPR = {
    id: code,
    formNo: asDraft ? 'Drafted' : code,
    code,
    requester: state.currentUser?.name || 'Admin Admin',
    requesterId: state.currentUser?.role === 'requester' ? '005102' : '004921',
    requesterRole: state.currentUser?.role === 'requester' ? 'Operations Executive' : 'Procurement Admin',
    requesterPhone: state.currentUser?.role === 'requester' ? '012889900' : '098765434',
    bu: form.company || 'OFL',
    func: 'PRO',
    reason: form.reason || '',
    remark: form.remark || '',
    budgetCodeRequired: true,
    mode: form.mode || 'Item',
    srv: isSrv,
    totalAmount,
    expectedDt: form.expectedDate || today,
    status,
    requestedDate: asDraft ? '-' : today,
    requestedDateTime: asDraft ? '-' : ts,
    docNum: '',
    postedDt: '',
    sapStatus: 'Blank',
    claimedBy: null,
    assignedTo: 'Kauv Seth Pisal',
    assignedOfficer: '',
    assignedBy: '',
    managerSeen: false,
    officerSeen: false,
    category: isSrv ? 'Services' : (CATALOG_ITEMS.find((c) => c.code === items[0]?.code)?.category || items[0]?.category || 'IT Infrastructure & Software'),
    taskStartedDate: ts,
    taskEndDate: ts,
    items,
    attachments: [...(form.attachments || [])],
    activities: [
      {
        title: `Admin Admin ${asDraft ? 'Saved Draft' : 'Created'}`,
        actor: 'Admin Admin',
        role: 'Procurement Admin',
        time: ts,
        status: null,
        comment: form.reason || 'Created new purchase requisition.',
      },
    ],
  };

  state.prs.unshift(newPR);
  persist();
  addToast({
    title: asDraft ? 'Draft Saved' : `${code} Submitted`,
    message: `${code} has been recorded in the PR table${asDraft ? ' as Drafted' : ' and is pending approval'}.`,
    linkModule: 'pr',
    linkId: newPR.id,
  });
  return newPR;
}

export function postPRToSAP(prId) {
  const pr = state.prs.find((p) => p.id === prId);
  if (!pr) return;
  const num = `26000${Math.floor(100 + Math.random() * 899)}`;
  const dt = todayDate();
  pr.sapStatus = 'Posted';
  pr.docNum = num;
  pr.postedDt = dt;
  pr.activities.push({
    title: 'Posted to SAP',
    actor: 'Admin Admin',
    role: 'SAP Integration',
    time: nowTimestamp(),
    status: 'Posted',
    comment: `Generated SAP Document Number ${num}`,
  });
  persist();
  addToast({
    title: `${pr.code} Posted to SAP`,
    message: `SAP DocNum ${num} posted on ${dt}.`,
    linkModule: 'pr',
    linkId: pr.id,
  });
}

export function setCurrentUser(user) {
  state.currentUser = { ...user };
  state.module = 'home';
  state.activeTab = { pr: 'pr-list', pq: 'pq-list', pa: 'pa-list', po: 'po-list' };
  state.drawer = null;
  state.modal = null;
  state.rowMenu = null;
  state.colFilterMenu = null;
  state.advFilterMenu = null;
  state.selectMenu = null;
  state.dateRangeMenu = null;
  state.vendorColMenu = null;
  state.pqCompareMode = null;
  state.listFilter.pr.page = 1;
  state.listFilter.pr.statusTab = 'All';
  state.listFilter.pr.myTask = false;
  state.listFilter.pr.assignedToMe = false;
  notify();
}

export function hasRecordUnreadUpdate(mod, rec) {
  if (!rec || rec.status === 'Drafted') return false;
  const curRole = state.currentUser?.role || 'admin';
  const curName = state.currentUser?.name || 'Admin Admin';
  if (mod === 'pr') {
    if (curRole === 'requester') {
      return rec.requesterSeen === false;
    }
    if (curRole === 'officer') {
      return (rec.assignedOfficer === curName && rec.officerSeen === false) || (rec.requester === curName && rec.requesterSeen === false);
    }
    return rec.managerSeen === false;
  }
  if (curRole === 'officer') return rec.officerSeen === false;
  if (curRole === 'manager' || curRole === 'admin') return rec.managerSeen === false;
  return false;
}

export function hasPRSpecUpdate(pr) {
  if (!pr || pr.status === 'Drafted') return false;
  const curRole = state.currentUser?.role || 'admin';
  if (curRole === 'requester') {
    const hasPending = (pr.items || []).some((it) => (it.specRequests || []).some((s) => s.status === 'Pending'));
    return Boolean(pr.specUnread?.requester || hasPending);
  }
  return Boolean(pr.specUnread?.[curRole]);
}

export function markPRSpecSeen(prId) {
  const pr = state.prs.find((p) => p.id === prId);
  if (!pr) return;
  const curRole = state.currentUser?.role || 'admin';
  if (pr.specUnread?.[curRole]) {
    pr.specUnread[curRole] = false;
    persist();
  }
}

export function hasRecordUnreadActivity(mod, rec) {
  if (!rec || rec.status === 'Drafted') return false;
  const curRole = state.currentUser?.role || 'admin';
  return Boolean(rec.activityUnread?.[curRole] || hasRecordUnreadUpdate(mod, rec));
}

export function markRecordActivitySeen(mod, id) {
  const rec = getRecord(mod, id);
  if (!rec) return;
  const curRole = state.currentUser?.role || 'admin';
  let changed = false;
  if (rec.activityUnread?.[curRole]) {
    rec.activityUnread[curRole] = false;
    changed = true;
  }
  if (hasRecordUnreadUpdate(mod, rec)) {
    markRecordSeen(mod, id, { keepActivityUnread: false });
    changed = false; // markRecordSeen already persists
  }
  if (changed) persist();
}

export function markRecordSeen(mod, id, { keepActivityUnread = true } = {}) {
  const rec = getRecord(mod, id);
  if (!rec) return;
  const curRole = state.currentUser?.role || 'admin';
  const curName = state.currentUser?.name || 'Admin Admin';
  const wasUnread = hasRecordUnreadUpdate(mod, rec);
  let changed = false;
  if (curRole === 'manager' || curRole === 'admin') {
    if (rec.managerSeen === false) {
      rec.managerSeen = true;
      changed = true;
    }
  } else if (curRole === 'officer') {
    if (rec.officerSeen === false) {
      rec.officerSeen = true;
      changed = true;
    }
    if (mod === 'pr' && rec.requester === curName && rec.requesterSeen === false) {
      rec.requesterSeen = true;
      changed = true;
    }
  } else if (curRole === 'requester' && mod === 'pr') {
    if (rec.requesterSeen === false) {
      rec.requesterSeen = true;
      changed = true;
    }
  }
  if (wasUnread && keepActivityUnread) {
    rec.activityUnread = rec.activityUnread || {};
    rec.activityUnread[curRole] = true;
    changed = true;
  }
  if (changed) persist();
}

export function markPRManagerSeen(prId) {
  if (state.currentUser?.role !== 'manager') return;
  const pr = state.prs.find((p) => p.id === prId);
  if (pr && !pr.managerSeen) {
    pr.managerSeen = true;
    persist();
  }
}

export function markPROfficerSeen(prId) {
  if (state.currentUser?.role !== 'officer') return;
  const pr = state.prs.find((p) => p.id === prId);
  if (pr && !pr.officerSeen) {
    pr.officerSeen = true;
    persist();
  }
}

export function assignPROfficer(prId, officerName) {
  const pr = state.prs.find((p) => p.id === prId);
  if (!pr) return;
  const mgrName = state.currentUser?.role === 'manager' ? state.currentUser.name : PRO_MANAGERS[0].name;
  pr.assignedOfficer = officerName || '';
  pr.assignedBy = officerName ? mgrName : '';
  pr.assignedOfficerDate = officerName ? nowTimestamp() : '';
  pr.managerSeen = true;
  pr.officerSeen = false;
  if (officerName) {
    pr.activities.push({
      title: `Assigned to ${officerName}`,
      actor: mgrName,
      role: 'Procurement Manager',
      time: nowTimestamp(),
      status: 'Pending',
      comment: `Assigned PR to Procurement Officer ${officerName}.`,
    });
  }
  persist();
  addToast({
    title: officerName ? `${pr.code} Assigned` : `${pr.code} Unassigned`,
    message: officerName ? `Assigned ${pr.code} to ${officerName}.` : `Removed Procurement Officer assignment from ${pr.code}.`,
    linkModule: 'pr',
    linkId: pr.id,
  });
  notify();
}

export function claimPR(prId) {
  const pr = state.prs.find((p) => p.id === prId);
  if (!pr) return;
  pr.claimedBy = 'Admin Admin';
  persist();
  notify();
}

export function unclaimPR(prId) {
  const pr = state.prs.find((p) => p.id === prId);
  if (!pr) return;
  pr.claimedBy = null;
  persist();
  notify();
}

export function proposePR(prId, comment, files = []) {
  const pr = state.prs.find((p) => p.id === prId);
  if (!pr) return;
  pr.status = 'Approved';
  pr.approvedAt = Date.now();
  pr.claimedBy = null;
  pr.managerSeen = false;
  pr.requesterSeen = false;
  const idx = state.prs.indexOf(pr);
  if (idx > 0) {
    state.prs.splice(idx, 1);
    state.prs.unshift(pr);
  }
  pr.activities.push({
    title: 'Function Manager Propose',
    actor: 'Admin Admin',
    role: 'Approver',
    time: nowTimestamp(),
    status: 'Approved',
    comment: comment || 'Check and Approved',
  });
  if (files.length) pr.attachments.push(...files);
  persist();
  addToast({
    title: `${pr.code} Approved`,
    message: `${pr.code} has successfully approved and is now ready for the next step in the procurement process.`,
    linkModule: 'pr',
    linkId: pr.id,
  });
}

export function rejectPR(prId, comment, files = []) {
  const pr = state.prs.find((p) => p.id === prId);
  if (!pr) return;
  pr.status = 'Rejected';
  pr.claimedBy = null;
  pr.activities.push({
    title: 'Function Manager Propose',
    actor: 'Admin Admin',
    role: 'Approver',
    time: nowTimestamp(),
    status: 'Rejected',
    comment: comment || 'Rejected',
  });
  if (files.length) pr.attachments.push(...files);
  persist();
  addToast({
    title: `${pr.code} Rejected`,
    message: `${pr.code} has successfully rejected, check its activities.`,
    linkModule: 'pr',
    linkId: pr.id,
    type: 'info',
  });
}

export function closePRItem(prId, idx) {
  const pr = state.prs.find((p) => p.id === prId);
  if (!pr || !Array.isArray(pr.items) || !pr.items[idx]) return;
  const it = pr.items[idx];
  if (it.closed) return;
  const actor = state.currentUser?.name || 'Procurement Officer';
  const role = state.currentUser?.roleLabel || 'Procurement Officer';
  const time = nowTimestamp();
  it.closed = true;
  it.closedBy = actor;
  it.closedAt = time;
  pr.activities = pr.activities || [];
  pr.requesterSeen = false;
  pr.activities.push({
    title: 'Item Closed',
    actor,
    role,
    time,
    status: 'Closed',
    comment: `Closed item "${it.name}" (actual purchased amount is under requested amount).`,
  });
  const extraAutoClosed = syncAutoClosePRs(state, { time, actor: 'System', role: 'Auto-Close' });
  const prAutoClosed = pr.status === 'Closed';
  persist();
  notify();
  addToast({
    title: prAutoClosed ? `${pr.code} Closed` : 'Item Closed',
    message: prAutoClosed
      ? `Closed "${it.name}" — all remaining items are fulfilled or closed, so ${pr.code} is now Closed.`
      : `Closed item "${it.name}" in ${pr.code}.`,
    linkModule: 'pr',
    linkId: pr.id,
    type: 'info',
  });
  extraAutoClosed.forEach((entry) => {
    if (entry.pr.id !== pr.id) {
      addToast({
        title: `${entry.pr.code} Auto-Closed`,
        message: `${entry.pr.code} automatically closed — requested quantities fulfilled by ${entry.poCodes.join(', ')}.`,
        linkModule: 'pr',
        linkId: entry.pr.id,
        type: 'info',
      });
    }
  });
}

export function closePR(prId) {
  const pr = state.prs.find((p) => p.id === prId);
  if (!pr || pr.status !== 'Approved') return;
  const actor = state.currentUser?.name || 'Procurement Officer';
  const role = state.currentUser?.roleLabel || 'Procurement Officer';
  const time = nowTimestamp();
  pr.status = 'Closed';
  pr.items = (pr.items || []).map((it) =>
    it.closed ? it : { ...it, closed: true, closedBy: actor, closedAt: time }
  );
  pr.activities = pr.activities || [];
  pr.requesterSeen = false;
  pr.activities.push({
    title: 'PR Closed',
    actor,
    role,
    time,
    status: 'Closed',
    comment: 'Purchase Requisition closed (actual purchased amount is under requested amount).',
  });
  persist();
  notify();
  addToast({
    title: `${pr.code} Closed`,
    message: `${pr.code} has been closed.`,
    linkModule: 'pr',
    linkId: pr.id,
    type: 'info',
  });
}

export function addPRItemSpecRequest(prId, idx, note, files = []) {
  const pr = state.prs.find((p) => p.id === prId);
  const it = pr?.items?.[idx];
  if (!pr || !it) return;
  const time = nowTimestamp();
  const curRole = state.currentUser?.role || 'admin';
  const actor = state.currentUser?.name || 'Duk Sreysros';
  const role =
    curRole === 'manager'
      ? 'Procurement Manager'
      : curRole === 'officer'
      ? 'Procurement Officer'
      : 'Admin';
  it.specOpen = true;
  it.specRequests = it.specRequests || [];
  it.specRequests.push({
    id: `spec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    requestedBy: actor,
    requestedRole: role,
    requestedAt: time,
    requestNote: (note || '').trim(),
    requestFiles: [...(files || [])],
    status: 'Pending',
    answerNote: '',
    answeredBy: '',
    answeredAt: '',
    answerFiles: [],
  });
  if (files?.length) {
    pr.attachments = pr.attachments || [];
    pr.attachments.push(...files);
  }
  pr.requesterSeen = false;
  pr.specUnread = { requester: true, officer: false, manager: false, admin: false };
  persist();
  notify();
  addToast({
    title: 'Specification Requested',
    message: `Sent specification request for "${it.name}" to the requester.`,
    linkModule: 'pr',
    linkId: pr.id,
    type: 'info',
  });
}

export function answerPRItemSpecRequest(prId, idx, note, files = []) {
  const pr = state.prs.find((p) => p.id === prId);
  const it = pr?.items?.[idx];
  if (!pr || !it || pr.requester !== state.currentUser?.name) return;
  const time = nowTimestamp();
  const actor = state.currentUser?.name || pr.requester || 'Requester';
  const role = state.currentUser?.label || 'Requester';
  it.specOpen = true;
  it.specOpen = true;
  it.specRequests = it.specRequests || [];
  const pending = [...it.specRequests].reverse().find((s) => s.status === 'Pending');
  if (pending) {
    pending.status = 'Answered';
    pending.answeredBy = actor;
    pending.answeredAt = time;
    pending.answerNote = (note || '').trim();
    pending.answerFiles = [...(files || [])];
  } else {
    it.specRequests.push({
      id: `spec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      requestedBy: pr.assignedOfficer || 'Duk Sreysros',
      requestedAt: time,
      requestNote: '',
      requestFiles: [],
      status: 'Answered',
      answerNote: (note || '').trim(),
      answeredBy: actor,
      answeredAt: time,
      answerFiles: [...(files || [])],
    });
  }
  if (files?.length) {
    pr.attachments = pr.attachments || [];
    pr.attachments.push(...files);
  }
  pr.officerSeen = false;
  pr.managerSeen = false;
  pr.specUnread = { requester: false, officer: true, manager: true, admin: true };
  persist();
  notify();
  addToast({
    title: 'Specification Submitted',
    message: `Submitted specification response for "${it.name}".`,
    linkModule: 'pr',
    linkId: pr.id,
    type: 'success',
  });
}

export function stopPRItemSpecRequest(prId, idx) {
  const pr = state.prs.find((p) => p.id === prId);
  const it = pr?.items?.[idx];
  if (!pr || !it) return;
  const curRole = state.currentUser?.role || 'admin';
  const curName = state.currentUser?.name || '';
  if (curRole === 'requester') return;
  if (curRole === 'officer' && pr.assignedOfficer !== curName) return;
  const time = nowTimestamp();
  const isOpen = Boolean(it.specOpen) || (it.specRequests || []).some((s) => s.status === 'Pending');
  if (!isOpen) return;
  it.specOpen = false;
  (it.specRequests || []).forEach((s) => {
    if (s.status === 'Pending') {
      s.status = 'Stopped';
      s.stoppedBy = curName || pr.assignedOfficer || 'Procurement Officer';
      s.stoppedAt = time;
    }
  });
  const anyOtherOpen = (pr.items || []).some((x) => Boolean(x.specOpen) || (x.specRequests || []).some((s) => s.status === 'Pending'));
  if (!anyOtherOpen && pr.specUnread) {
    pr.specUnread.requester = false;
  }
  persist();
  notify();
  addToast({
    title: 'Conversation Ended',
    message: `Ended conversation for "${it.name}".`,
    linkModule: 'pr',
    linkId: pr.id,
    type: 'info',
  });
}

/* ==================== PQ CRUD & WORKFLOW ==================== */
export function savePQForm(form, editId = null) {
  const items = (form.items || []).map((it, idx) => ({
    ...it,
    id: it.id || `pqi-new-${Date.now()}-${idx}`,
    totalPrice: Number((Number(it.qty || 0) * Number(it.unitPrice || 0)).toFixed(2)),
  }));
  const subTotal = items.reduce((s, x) => s + Number(x.totalPrice || 0), 0);
  const discountPct = Number(form.discountPct || 0);
  const discountAmt = form.discountMode === 'amount'
    ? Number(form.discountAmt || 0)
    : Number(((subTotal * discountPct) / 100).toFixed(2));
  const vatPct = Number(form.vatPct || 0);
  const vatAmt = Number((((subTotal - discountAmt) * vatPct) / 100).toFixed(2));
  const amountDue = Number(Math.max(0, subTotal - discountAmt + vatAmt).toFixed(2));
  const sources = [...new Set(items.map((x) => x.source).filter(Boolean))];
  const sourceLabel = sources.length ? sources[0] : 'Direct';
  const company = items[0]?.company || form.company || 'OFL';
  const ts = nowTimestamp();

  if (editId) {
    const pq = state.pqs.find((x) => x.id === editId);
    if (pq) {
      Object.assign(pq, {
        vendorId: form.vendorId,
        vendorName: form.vendorName,
        vendorType: form.vendorType,
        preVendor: form.vendorType === 'Pre Vendor',
        vendorContact: form.contactPerson,
        phone1: form.phone1,
        phone2: form.phone2,
        email: form.email,
        address: form.address,
        issuedDate: form.issuedDate,
        requiredDate: form.requiredDate,
        validUntil: form.validUntil,
        vendorRef: form.vendorRef,
        paymentTerms: form.paymentTerms,
        tradeTerms: form.tradeTerms,
        warranty: form.warranty,
        leadTime: form.leadTime,
        specifications: form.specifications,
        quoteRemark: form.quoteRemark,
        items,
        subTotal,
        discountPct,
        discountAmt,
        vatPct,
        vatAmt,
        amountDue,
        source: sourceLabel,
        company,
        attachments: [...(form.attachments || [])],
      });
      pq.activities.push({
        title: 'Admin Admin Updated Quotation',
        actor: 'Admin Admin',
        role: 'Procurement Officer',
        time: ts,
        status: null,
        comment: 'Updated quotation details and pricing.',
      });
      persist();
      addToast({
        title: `${pq.quoteNo} Updated`,
        message: `${pq.quoteNo} has been updated successfully.`,
        linkModule: 'pq',
        linkId: pq.id,
      });
      return pq;
    }
  }

  const code = nextCode('PQ', state.pqs);
  const isDirect = sourceLabel === 'Direct';
  const isDuplicate = Boolean(form.parentQuoteId || form.quoteGroupId);
  let quoteGroupId = null;
  const parentQuoteId = form.parentQuoteId || null;

  if (isDirect) {
    if (isDuplicate) {
      quoteGroupId = form.quoteGroupId || form.parentQuoteId;
    } else {
      quoteGroupId = code;
    }
  } else {
    quoteGroupId = form.quoteGroupId || sourceLabel;
  }

  // Compute offer number:
  // - Standalone Direct quote: always 1st Offer
  // - Duplicated Direct quote: count within same quoteGroupId + vendorName (new vendor starts at 1st Offer inside same group)
  // - PR-sourced quote: count within same vendor + source
  const priorCount = isDirect
    ? isDuplicate
      ? state.pqs.filter((q) => (q.quoteGroupId || q.id) === quoteGroupId && q.vendorName === form.vendorName && q.status !== 'Voided').length
      : 0
    : state.pqs.filter((q) => q.vendorName === form.vendorName && q.source === sourceLabel && q.status !== 'Voided').length;
  const n = priorCount + 1;
  const quoteOrder = n === 1 ? '1st Offer' : n === 2 ? '2nd Offer' : n === 3 ? '3rd Offer' : `${n}th Offer`;

  const newPQ = {
    id: code,
    quoteNo: code,
    quoteOrder,
    category: CATALOG_ITEMS.find((c) => c.code === items[0]?.code)?.category || items[0]?.category || 'IT Infrastructure & Software',
    quoteGroupId,
    parentQuoteId,
    vendorId: form.vendorId || 'V-CUSTOM',
    vendorName: form.vendorName,
    vendorType: form.vendorType || 'SAP Vendor',
    preVendor: form.vendorType === 'Pre Vendor',
    vendorContact: form.contactPerson || '',
    phone1: form.phone1 || '',
    phone2: form.phone2 || '',
    email: form.email || '',
    address: form.address || '',
    vendorRef: form.vendorRef || '',
    paymentTerms: form.paymentTerms || 'COD',
    tradeTerms: form.tradeTerms || 'N/A',
    warranty: form.warranty || 'N/A',
    leadTime: form.leadTime || 'N/A',
    specifications: form.specifications || 'N/A',
    srv: items.some((x) => String(x.code || '').startsWith('PRE-')),
    issuedDate: form.issuedDate || todayDate(),
    requiredDate: form.requiredDate || todayDate(),
    validUntil: form.validUntil || todayDate(),
    subTotal,
    discountPct,
    discountAmt,
    vatPct,
    vatAmt,
    amountDue,
    createdBy: state.currentUser?.name || 'Admin Admin',
    source: sourceLabel,
    company,
    status: 'Pending',
    quoteRemark: form.quoteRemark || 'Standard vendor quotation.',
    buyerRemark: '',
    ownerRemark: '',
    items,
    activities: [
      {
        title: 'Admin Admin Created Quotation',
        actor: 'Admin Admin',
        role: 'Procurement Officer',
        time: ts,
        status: null,
        comment: form.quoteRemark ? `Remark : ${form.quoteRemark}` : 'Created vendor quotation.',
      },
    ],
    attachments: [...(form.attachments || [])],
  };

  state.pqs.unshift(newPQ);
  persist();
  addToast({
    title: `${code} Created`,
    message: `${code} (${quoteOrder}) for ${newPQ.vendorName} recorded in Quotation list.`,
    linkModule: 'pq',
    linkId: newPQ.id,
  });
  return newPQ;
}

export function selectPQ(pqId, comment) {
  const pq = state.pqs.find((x) => x.id === pqId);
  if (!pq) return;
  pq.status = 'Selected';
  pq.activities.push({
    title: 'Procurement Manager Selected Quotation',
    actor: 'Admin Admin',
    role: 'Function Manager',
    time: nowTimestamp(),
    status: 'Selected',
    comment: comment || 'Skip the PA, this vendor goes straight to PO',
  });
  persist();
  addToast({
    title: `${pq.quoteNo} Selected`,
    message: `${pq.quoteNo} is now marked as Selected and ready for PO.`,
    linkModule: 'pq',
    linkId: pq.id,
  });
}

export function voidPQ(pqId) {
  const pq = state.pqs.find((x) => x.id === pqId);
  if (!pq) return;
  pq.status = 'Voided';
  pq.activities.push({
    title: 'Quotation Voided',
    actor: 'Admin Admin',
    role: 'Procurement Officer',
    time: nowTimestamp(),
    status: 'Voided',
    comment: 'Quotation voided from action menu.',
  });
  persist();
  addToast({
    title: `${pq.quoteNo} Voided`,
    message: `${pq.quoteNo} status updated to Voided.`,
    linkModule: 'pq',
    linkId: pq.id,
    type: 'info',
  });
}

/* ==================== PA CRUD & WORKFLOW ==================== */
export function savePAForm(form, asDraft = false) {
  const code = nextCode('PA', state.pas);
  const status = asDraft ? 'Drafted' : 'Pending';
  const ts = nowTimestamp();
  const awardedItems = (form.items || []).map((it, idx) => {
    const vIdx = it.awardedVendorIdx ?? 0;
    const v = form.compVendors[vIdx] || form.compVendors[0];
    const offerType = it.awardedOffer || 'last';
    const unitPrice = offerType === 'first'
      ? Number(v.firstPrices[idx] ?? it.unitPrice ?? 0)
      : Number(v.lastPrices[idx] ?? it.unitPrice ?? 0);
    return {
      ...it,
      chosenPq: offerType === 'first' ? v.firstPq : v.lastPq,
      chosenVendor: v.vendorName,
      unitPrice,
      totalPrice: Number((unitPrice * Number(it.qty || 1)).toFixed(2)),
      awardedVendorIdx: vIdx,
      awardedOffer: offerType,
    };
  });

  const subTotalDue = awardedItems.reduce((s, x) => s + Number(x.totalPrice || 0), 0);
  const totalAwardedLogistics = Number(form.freightFee || 0) + Number(form.clearanceFee || 0);
  const totalPrice = Number((subTotalDue + totalAwardedLogistics).toFixed(2));
  const primaryVendor = awardedItems[0]?.chosenVendor || form.compVendors[0]?.vendorName || 'Leeco Technology';
  const primaryPq = awardedItems[0]?.chosenPq || form.compVendors[0]?.lastPq || 'PQ-000001';
  const proMgr = PRO_MANAGERS.find((m) => m.name === form.proManagerName) || PRO_MANAGERS[1];

  const newPA = {
    id: code,
    formNo: asDraft ? 'Drafted' : code,
    code,
    chosenVendor: primaryVendor,
    chosenPq: primaryPq,
    justification: form.justification || '',
    totalPrice,
    subTotalDue,
    discountPct: 0,
    discountAmt: 0,
    vatPct: 10,
    freightFee: Number(form.freightFee || 0),
    clearanceFee: Number(form.clearanceFee || 0),
    prSource: awardedItems[0]?.source || 'PR-000014',
    createdBy: state.currentUser?.name || 'Admin Admin',
    requesterName: 'Chea Sokdara',
    requesterId: '004921',
    requesterRole: 'Supervisor, Graphic Design',
    requesterFunc: 'MKT',
    requesterPhone: '098765434',
    company: awardedItems[0]?.company || 'OFL',
    srv: form.mode === 'Pre-Service',
    mode: form.mode || 'Item',
    createDate: todayDate(),
    expectedDate: '2026-11-30',
    status,
    proManager: proMgr,
    claimedBy: null,
    assignedTo: 'Kauv Seth Pisal',
    compVendors: JSON.parse(JSON.stringify(form.compVendors)),
    summaryItems: awardedItems,
    activities: [
      {
        title: `Admin Admin ${asDraft ? 'Saved Draft' : 'Created'}`,
        actor: 'Admin Admin',
        role: 'Procurement Officer',
        time: ts,
        status: null,
        comment: form.justification || 'Created Purchase Approval comparison.',
      },
    ],
    attachments: [...(form.attachments || [])],
  };

  state.pas.unshift(newPA);
  persist();
  addToast({
    title: asDraft ? 'PA Draft Saved' : `${code} Submitted`,
    message: `${code} for ${primaryVendor} recorded in Purchase Approval list.`,
    linkModule: 'pa',
    linkId: newPA.id,
  });
  return newPA;
}

export function claimPA(paId) {
  const pa = state.pas.find((x) => x.id === paId);
  if (!pa) return;
  pa.claimedBy = 'Admin Admin';
  persist();
  notify();
}

export function unclaimPA(paId) {
  const pa = state.pas.find((x) => x.id === paId);
  if (!pa) return;
  pa.claimedBy = null;
  persist();
  notify();
}

export function approvePA(paId, comment, files = []) {
  const pa = state.pas.find((x) => x.id === paId);
  if (!pa) return;
  pa.status = 'Approved';
  pa.claimedBy = null;

  // Update Quotation statuses: winning vendor's chosen PQ -> Selected, rest in comparison -> Rejected
  const winningPqIds = new Set(
    [pa.chosenPq, ...(pa.summaryItems || []).map((x) => x.chosenPq)].filter(Boolean)
  );
  const comparedPqIds = new Set();
  (pa.compVendors || pa.vendors || []).forEach((v) => {
    if (v.firstPq) comparedPqIds.add(v.firstPq);
    if (v.lastPq) comparedPqIds.add(v.lastPq);
  });
  state.pqs.forEach((pq) => {
    const inComparison =
      winningPqIds.has(pq.id) ||
      winningPqIds.has(pq.quoteNo) ||
      comparedPqIds.has(pq.id) ||
      comparedPqIds.has(pq.quoteNo) ||
      (pa.prSource && pa.prSource !== 'Direct' && pq.source === pa.prSource);
    if (!inComparison) return;
    if (winningPqIds.has(pq.id) || winningPqIds.has(pq.quoteNo)) {
      pq.status = 'Selected';
    } else if (pq.status !== 'Voided') {
      pq.status = 'Rejected';
    }
  });

  pa.activities.push({
    title: 'PRO Unit Manager Reviewed',
    actor: 'Admin Admin',
    role: 'Approver',
    time: nowTimestamp(),
    status: 'Approved',
    comment: comment || 'Check and Approved',
  });
  if (files.length) pa.attachments.push(...files);
  persist();
  addToast({
    title: `${pa.code} Approved`,
    message: `${pa.code} has been approved and is ready for Purchase Order.`,
    linkModule: 'pa',
    linkId: pa.id,
  });
}

export function rejectPA(paId, comment, files = []) {
  const pa = state.pas.find((x) => x.id === paId);
  if (!pa) return;
  pa.status = 'Rejected';
  pa.claimedBy = null;
  pa.activities.push({
    title: 'PRO Unit Manager Reviewed',
    actor: 'Admin Admin',
    role: 'Approver',
    time: nowTimestamp(),
    status: 'Rejected',
    comment: comment || 'Rejected',
  });
  if (files.length) pa.attachments.push(...files);
  persist();
  addToast({
    title: `${pa.code} Rejected`,
    message: `${pa.code} has been rejected. See activities for details.`,
    linkModule: 'pa',
    linkId: pa.id,
    type: 'info',
  });
}

/* ==================== PO CRUD & WORKFLOW ==================== */
export function savePOForm(form, asDraft = false, editId = null) {
  const code = editId || nextCode('PO', state.pos);
  const items = (form.items || []).map((it, idx) => ({
    ...it,
    id: it.id || `poi-new-${Date.now()}-${idx}`,
    prQty: it.prQty ?? it.qty ?? 1,
    discountPct: Number(it.discountPct || 0),
    totalPrice: Number((Number(it.qty || 0) * Number(it.unitPrice || 0)).toFixed(2)),
  }));
  const subTotalDue = items.reduce((s, x) => s + Number(x.totalPrice || 0), 0);
  const discountPct = Number(form.discountPct || 0);
  const discountAmt =
    form.discountMode === 'amount'
      ? Number(form.discountAmt || 0)
      : Number(((subTotalDue * discountPct) / 100).toFixed(2));
  const vatPct = Number(form.vatPct || 0);
  const vatAmt = Number((((subTotalDue - discountAmt) * vatPct) / 100).toFixed(2));
  const totalPrice = asDraft ? 0 : Number(Math.max(0, subTotalDue - discountAmt + vatAmt).toFixed(2));
  const ts = nowTimestamp();
  const today = todayDate();
  const proMgr = PRO_MANAGERS.find((m) => m.name === form.proManagerName) || PRO_MANAGERS[1];
  const sources = [...new Set(items.map((x) => x.source).filter((s) => s && s !== 'Direct'))];
  const prSource = sources[0] || form.prSource || 'Direct';
  const pqs = [...new Set(items.map((x) => x.chosenPq).filter(Boolean))];
  const chosenPq = pqs[0] || form.chosenPq || '-';
  const isSrv = form.mode === 'Pre-Service';

  if (editId) {
    const po = state.pos.find((x) => x.id === editId);
    if (po) {
      Object.assign(po, {
        company: form.company || 'OFL',
        vendorId: form.vendorId,
        vendorType: form.vendorType,
        chosenVendor: form.vendorName || po.chosenVendor,
        vendorContact: form.contactPerson,
        phone1: form.phone1,
        phone2: form.phone2,
        email: form.email,
        address: form.address,
        payToName: form.vendorName || po.payToName,
        payToAddress: form.payToAddress,
        shipToLabel: form.shipToLabel || 'Head Office',
        shipToAddress: form.shipToAddress,
        deliveryDate: form.deliveryDate || today,
        paymentTerm: form.paymentTerm || 'COD',
        srv: isSrv,
        mode: form.mode || 'Item',
        subTotalDue,
        discountPct,
        discountAmt,
        vatPct,
        vatAmt,
        totalPrice,
        paymentDue: totalPrice,
        prSource,
        chosenPq,
        linkedPaId: form.linkedPaId || null,
        remark: form.remark,
        proManager: proMgr,
        items,
        attachments: [...(form.attachments || [])],
        status: asDraft ? 'Drafted' : 'Pending',
        formNo: asDraft ? 'Drafted' : po.code,
        requestedDate: asDraft ? '-' : today,
      });
      po.activities.push({
        title: asDraft ? 'Draft Updated' : 'Purchase Order Requested',
        actor: 'Admin Admin',
        role: 'Procurement Officer',
        time: ts,
        status: asDraft ? 'Drafted' : null,
        comment: asDraft ? 'Saved PO draft changes.' : form.remark || 'Submitted Purchase Order for DMD approval.',
      });
      persist();
      addToast({
        title: asDraft ? 'PO Draft Saved' : `${po.code} Requested`,
        message: `${po.code} for ${po.chosenVendor} recorded in Purchase Order table.`,
        linkModule: 'po',
        linkId: po.id,
      });
      return po;
    }
  }

  const linkedPa = form.linkedPaId ? getRecord('pa', form.linkedPaId) : null;
  const linkedPr = prSource && prSource !== 'Direct' ? getRecord('pr', prSource) : null;

  const newPo = {
    id: code,
    formNo: asDraft ? 'Drafted' : code,
    code,
    createdDate: today,
    expectedDate: form.deliveryDate || linkedPr?.expectedDt || today,
    deliveryDate: form.deliveryDate || today,
    requestedDate: asDraft ? '-' : today,
    docNum: '',
    postedDt: '',
    sapStatus: 'Blank',
    company: form.company || 'OFL',
    vendorId: form.vendorId,
    vendorType: form.vendorType || 'SAP Vendor',
    chosenVendor: form.vendorName || 'Selected Vendor',
    vendorContact: form.contactPerson || '-',
    phone1: form.phone1 || '-',
    phone2: form.phone2 || '',
    email: form.email || '',
    address: form.address || '',
    vendorRef: form.vendorRef || `VN-${Date.now().toString().slice(-6)}`,
    payToName: form.vendorName || 'Selected Vendor',
    payToAddress: form.payToAddress || form.address || '-',
    shipToLabel: form.shipToLabel || 'Head Office',
    shipToAddress: form.shipToAddress || '-',
    paymentTerm: form.paymentTerm || 'COD',
    srv: isSrv,
    mode: form.mode || 'Item',
    paymentDue: totalPrice,
    subTotalDue,
    discountPct,
    discountAmt,
    vatPct,
    vatAmt,
    totalPrice,
    requester: linkedPa?.requesterName || linkedPr?.requester || 'Chea Sokdara',
    requesterId: linkedPa?.requesterId || linkedPr?.requesterId || '004921',
    requesterRole: linkedPa?.requesterRole || linkedPr?.requesterRole || 'Supervisor, Graphic Design',
    requesterFunc: linkedPa?.requesterFunc || linkedPr?.func || 'MKT',
    requesterPhone: linkedPa?.requesterPhone || linkedPr?.requesterPhone || '098765434',
    prSource,
    chosenPq,
    linkedPaId: form.linkedPaId || null,
    createdBy: state.currentUser?.name || 'Admin Admin',
    status: asDraft ? 'Drafted' : 'Pending',
    claimedBy: null,
    assignedTo: 'Kauv Seth Pisal',
    remark: form.remark || '',
    proManager: proMgr,
    changeHistory: [],
    items,
    activities: [
      {
        title: `Admin Admin ${asDraft ? 'Saved Draft' : 'Created'}`,
        actor: 'Admin Admin',
        role: 'Procurement Officer',
        time: ts,
        status: asDraft ? 'Drafted' : null,
        comment: form.remark || 'Created Purchase Order and submitted for approval.',
      },
    ],
    attachments: [...(form.attachments || [])],
  };

  state.pos.unshift(newPo);
  persist();
  addToast({
    title: asDraft ? 'PO Draft Saved' : `${code} Created`,
    message: `${code} for ${newPo.chosenVendor} recorded in Purchase Order table.`,
    linkModule: 'po',
    linkId: newPo.id,
  });
  return newPo;
}

export function postPOToSAP(poId) {
  const po = state.pos.find((x) => x.id === poId);
  if (!po) return;
  const docNum = `26000${String(Math.floor(100 + Math.random() * 899))}`;
  po.docNum = docNum;
  po.postedDt = todayDate();
  po.sapStatus = 'Posted';
  po.activities.push({
    title: 'Posted to SAP',
    actor: 'Admin Admin',
    role: 'SAP Integration',
    time: nowTimestamp(),
    status: 'Posted',
    comment: `Successfully posted to SAP with Document Number ${docNum}.`,
  });
  persist();
  addToast({
    title: 'Posted to SAP',
    message: `${po.code} posted to SAP (DocNum ${docNum}).`,
    linkModule: 'po',
    linkId: po.id,
  });
}

export function claimPO(poId) {
  const po = state.pos.find((x) => x.id === poId);
  if (!po) return;
  po.claimedBy = 'Admin Admin';
  persist();
  addToast({ title: 'Task Claimed', message: `You claimed ${po.code} for DMD review & approval.`, type: 'info' });
}

export function unclaimPO(poId) {
  const po = state.pos.find((x) => x.id === poId);
  if (!po) return;
  po.claimedBy = null;
  persist();
  notify();
}

export function buildPOChangeEntry(po, origItems, editedItems, title = 'DMD (Approve / Edit PO)') {
  const lines = [];
  let netChange = 0;
  (editedItems || []).forEach((it, idx) => {
    const orig = (origItems || [])[idx];
    if (!orig) return;
    const oldQty = Number(orig.qty || 0);
    const newQty = it._removed ? 0 : Number(it.qty || 0);
    const oldPrice = Number(orig.unitPrice || 0);
    const newPrice = it._removed ? oldPrice : Number(it.unitPrice || 0);
    const oldNet = Number(orig.totalPrice ?? oldQty * oldPrice);
    const newNet = it._removed ? 0 : Number((newQty * newPrice).toFixed(2));
    if (it._removed || newQty !== oldQty || newPrice !== oldPrice) {
      netChange += newNet - oldNet;
      const srcCode = it.source && it.source !== 'Direct' ? it.source : po.prSource && po.prSource !== 'Direct' ? po.prSource : '';
      const srcPR = srcCode ? (state.prs || []).find((p) => p.code === srcCode) : null;
      const srcItem = srcPR ? (srcPR.items || []).find((si) => (si.code && si.code === it.code) || si.name === it.name) : null;
      const openOnSource = srcItem ? Number(srcItem.qty || 0) : null;
      const overQty = openOnSource !== null && newQty > openOnSource ? newQty - openOnSource : 0;
      const overAmount = overQty > 0 ? Number((overQty * newPrice).toFixed(2)) : 0;
      const changeParts = [];
      if (it._removed) {
        changeParts.push(`Removed (Qty ${oldQty})`);
      } else {
        if (newQty !== oldQty) changeParts.push(`Qty ${oldQty} → ${newQty}`);
        if (newPrice !== oldPrice) changeParts.push(`Price $${oldPrice} → $${newPrice}`);
      }
      lines.push({
        code: it.code || '',
        name: it.name || '',
        uom: it.uom || '',
        source: srcCode || 'Direct',
        oldQty,
        newQty,
        oldPrice,
        newPrice,
        orderedQty: newQty,
        openOnSource,
        overQty,
        overAmount,
        reason: it.remark || po.remark || 'PO item adjusted',
        changeText: changeParts.join(', '),
        oldLineNet: oldNet,
        newLineNet: newNet,
      });
    }
  });
  if (!lines.length) return null;
  return {
    title,
    actor: (state.currentUser?.role === 'admin' ? 'admin' : state.currentUser?.name) || 'admin',
    time: nowTimestamp(),
    netChange: Number(netChange.toFixed(2)),
    lines,
  };
}

export function savePODetailEdits(poId, editedItems) {
  const po = state.pos.find((o) => o.id === poId);
  if (!po) return false;
  const entry = buildPOChangeEntry(po, po.items || [], editedItems, 'DMD (Approve / Edit PO)');
  if (!entry) return false;
  const activeItems = (editedItems || [])
    .filter((x) => !x._removed)
    .map((x) => ({
      ...x,
      totalPrice: Number((Number(x.qty || 0) * Number(x.unitPrice || 0)).toFixed(2)),
    }));
  po.items = activeItems;
  const subTotalDue = activeItems.reduce((s, x) => s + Number(x.totalPrice || 0), 0);
  const discountAmt = Number(((subTotalDue * Number(po.discountPct || 0)) / 100).toFixed(2));
  const vatAmt = Number((((subTotalDue - discountAmt) * Number(po.vatPct || 0)) / 100).toFixed(2));
  const totalPrice = Number(Math.max(0, subTotalDue - discountAmt + vatAmt).toFixed(2));
  po.subTotalDue = subTotalDue;
  po.discountAmt = discountAmt;
  po.vatAmt = vatAmt;
  po.totalPrice = totalPrice;
  po.paymentDue = totalPrice;
  po.changeHistory = [...(po.changeHistory || []), entry];
  persist();
  addToast({
    title: `${po.code} Items Updated`,
    message: `Saved ${entry.lines.length} item change(s) to Change History.`,
  });
  return true;
}

export function approvePO(poId, comment, files = [], edits = null) {
  const po = state.pos.find((x) => x.id === poId);
  if (!po) return;
  if (edits && Array.isArray(edits.items)) {
    const activeItems = edits.items.filter((x) => !x._removed).map((x) => ({
      ...x,
      totalPrice: Number((Number(x.qty || 0) * Number(x.unitPrice || 0)).toFixed(2)),
    }));
    po.items = activeItems;
    const subTotalDue = activeItems.reduce((s, x) => s + Number(x.totalPrice || 0), 0);
    const discountAmt = Number(((subTotalDue * Number(po.discountPct || 0)) / 100).toFixed(2));
    const vatAmt = Number((((subTotalDue - discountAmt) * Number(po.vatPct || 0)) / 100).toFixed(2));
    const totalPrice = Number(Math.max(0, subTotalDue - discountAmt + vatAmt).toFixed(2));
    po.subTotalDue = subTotalDue;
    po.discountAmt = discountAmt;
    po.vatAmt = vatAmt;
    po.totalPrice = totalPrice;
    po.paymentDue = totalPrice;
    if (Array.isArray(edits.changeHistory) && edits.changeHistory.length) {
      po.changeHistory = [...(po.changeHistory || []), ...edits.changeHistory];
    }
  }
  po.status = 'Approved';
  po.claimedBy = null;
  const approvedTime = nowTimestamp();
  po.activities.push({
    title: 'DMD (Approve / Edit PO)',
    actor: 'Admin Admin',
    role: 'Approver',
    time: approvedTime,
    status: 'Approved',
    comment: comment || 'Check and Approved',
  });
  if (files.length) po.attachments.push(...files);
  const autoClosed = syncAutoClosePRs(state, { time: approvedTime, actor: 'System', role: 'Auto-Close' });
  persist();
  addToast({
    title: `${po.code} Approved`,
    message: `${po.code} has been approved.`,
    linkModule: 'po',
    linkId: po.id,
  });
  autoClosed.forEach(({ pr, poCodes }) => {
    addToast({
      title: `${pr.code} Auto-Closed`,
      message: `${pr.code} automatically closed — requested quantities fulfilled by ${poCodes.join(', ')}.`,
      linkModule: 'pr',
      linkId: pr.id,
      type: 'info',
    });
  });
}

export function rejectPO(poId, comment, files = []) {
  const po = state.pos.find((x) => x.id === poId);
  if (!po) return;
  po.status = 'Rejected';
  po.claimedBy = null;
  po.activities.push({
    title: 'DMD (Approve / Edit PO)',
    actor: 'Admin Admin',
    role: 'Approver',
    time: nowTimestamp(),
    status: 'Rejected',
    comment: comment || 'Rejected',
  });
  if (files.length) po.attachments.push(...files);
  persist();
  addToast({
    title: `${po.code} Rejected`,
    message: `${po.code} has been rejected.`,
    linkModule: 'po',
    linkId: po.id,
    type: 'info',
  });
}
