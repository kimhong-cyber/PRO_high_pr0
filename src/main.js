import {
  CATALOG_ITEMS,
  PRESERVICE_TEMPLATES,
  VENDORS,
  SHIP_TO_PRESETS,
} from './data/seed.js';
import { esc, icon, nowTimestamp, fmtMoney } from './icons.js';
import {
  state,
  subscribe,
  notify,
  goModule,
  openTab,
  switchTab,
  closeTab,
  openDetail,
  getRecord,
  addToast,
  dismissToast,
  resetDemoData,
  setCurrentUser,
  markPRManagerSeen,
  markPROfficerSeen,
  assignPROfficer,
  savePRForm,
  postPRToSAP,
  claimPR,
  unclaimPR,
  proposePR,
  rejectPR,
  closePRItem,
  closePR,
  savePQForm,
  selectPQ,
  voidPQ,
  savePAForm,
  claimPA,
  unclaimPA,
  approvePA,
  rejectPA,
  savePOForm,
  postPOToSAP,
  claimPO,
  unclaimPO,
  approvePO,
  rejectPO,
  buildPOChangeEntry,
  savePODetailEdits,
} from './store.js';
import {
  renderTopHeader,
  renderPageTabs,
  renderToasts,
  renderFloatingMenu,
  renderColFilterMenu,
  renderAntSelectDropdown,
  getAntSelectConfig,
  renderDateRangePopover,
  renderAttachmentDrawer,
  renderFlowModal,
  renderDiagramModal,
  renderPdfPreviewModal,
  renderConfirmModal,
  renderRoleSwitcherModal,
  renderPRAssignOfficerModal,
} from './components/shell.js';
import { renderProHome } from './views/home.js';
import {
  renderPRList,
  renderPRCreate,
  renderPRDetail,
  renderPRDetailBody,
  renderPRItemPickerModal,
  renderPRApprovalModal,
  renderPRAdvFilterModal,
  ensurePRFormState,
} from './views/pr.js';
import {
  renderPQList,
  renderPQCreate,
  renderPQDetail,
  renderPQDetailBody,
  renderPQPRPickerModal,
  renderPQSelectModal,
  renderPQAdvFilterModal,
  renderPQAddAddressModal,
  ensurePQFormState,
  getFilteredPQs,
} from './views/pq.js';
import {
  renderPAList,
  renderPACreate,
  renderPADetail,
  renderPADetailBody,
  renderPAVendorModal,
  renderPAVendorColMenu,
  renderPAVendorInfoModal,
  renderPAVendorQuoteModal,
  renderPAApprovalModal,
  renderPAAdvFilterModal,
  ensurePAFormState,
  buildVendorQuotePools,
} from './views/pa.js';
import {
  renderPOList,
  renderPOCreate,
  renderPODetail,
  renderPODetailBody,
  renderPOPickerModal,
  renderPOApprovalModal,
  renderPOAdvFilterModal,
  ensurePOFormState,
} from './views/po.js';

const rootEl = document.getElementById('app');

function renderDrawer() {
  const d = state.drawer;
  if (!d) return '';
  if (d.kind === 'attachment') {
    return renderAttachmentDrawer(d.file);
  }
  if (d.kind === 'quickview') {
    const rec = getRecord(d.module, d.id);
    if (!rec) return '';
    const body =
      d.module === 'pr'
        ? renderPRDetailBody(rec, { isDrawer: true })
        : d.module === 'pq'
        ? renderPQDetailBody(rec, { isDrawer: true })
        : d.module === 'pa'
        ? renderPADetailBody(rec, { isDrawer: true })
        : renderPODetailBody(rec, { isDrawer: true });

    return `
      <div class="drawer-backdrop${d.aboveModal ? ' is-above-modal' : ''}" data-action="close-drawer-backdrop">
        <div class="drawer-panel">
          <div class="drawer-header">
            <strong style="font-size:14px">
              Quick View —
              <span class="cell-link" data-action="drawer-open-full" data-mod="${d.module}" data-id="${esc(rec.id)}" title="Open Detail Page">${esc(rec.status === 'Drafted' ? 'Drafted' : (rec.code || rec.quoteNo || rec.formNo))}</span>
            </strong>
            <button class="btn-icon-sm btn-text" data-action="close-drawer" title="Close drawer">${icon.close(14)}</button>
          </div>
          <div class="drawer-body">${body}</div>
        </div>
      </div>
    `;
  }
  return '';
}

function renderCustomPreServiceModal(modal) {
  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:480px">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">Add Custom Pre-Service</h3>
            <p class="modal-subtitle">Pre-Service items are not recorded in SAP</p>
          </div>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body">
          <div class="form-field">
            <label class="form-label"><span class="req">*</span> Service Name</label>
            <input class="input" id="cps-name" placeholder="e.g. Custom Office Network Installation" />
          </div>
          <div class="form-field">
            <label class="form-label">Description</label>
            <input class="input" id="cps-desc" placeholder="Scope of service work..." />
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div class="form-field" style="margin-bottom:0">
              <label class="form-label"><span class="req">*</span> Qty</label>
              <input class="input" id="cps-qty" type="number" min="1" value="1" />
            </div>
            <div class="form-field" style="margin-bottom:0">
              <label class="form-label"><span class="req">*</span> Est. Unit Price ($)</label>
              <input class="input" id="cps-price" type="number" min="0" step="0.01" value="500" />
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" data-action="close-modal">Cancel</button>
          <button type="button" class="btn btn-primary" data-action="commit-custom-preservice" data-tab-id="${esc(modal.tabId)}">Add to Pre-Service</button>
        </div>
      </div>
    </div>
  `;
}

function renderAdvFilterPopover() {
  const adv = state.advFilterMenu;
  if (!adv) return '';
  if (adv.mod === 'pr') return renderPRAdvFilterModal(adv);
  if (adv.mod === 'pq') return renderPQAdvFilterModal(adv);
  if (adv.mod === 'pa') return renderPAAdvFilterModal(adv);
  if (adv.mod === 'po') return renderPOAdvFilterModal(adv);
  return '';
}

function renderActiveModal() {
  const html = renderActiveModalInner();
  const halfDrawerTypes = ['pr-item-picker', 'pq-pr-picker', 'po-picker'];
  const drawerTypes = [...halfDrawerTypes, 'pa-vendor-modal'];
  if (html && drawerTypes.includes(state.modal?.type)) {
    const cls = halfDrawerTypes.includes(state.modal?.type)
      ? 'modal-backdrop is-drawer is-half-drawer'
      : 'modal-backdrop is-drawer';
    return html.replace('class="modal-backdrop"', `class="${cls}"`);
  }
  return html;
}

function renderActiveModalInner() {
  const m = state.modal;
  if (!m) return '';
  if (m.type === 'pr-item-picker') return renderPRItemPickerModal(m);
  if (m.type === 'pr-custom-preservice') return renderCustomPreServiceModal(m);
  if (m.type === 'pr-approval') return renderPRApprovalModal(m);
  if (m.type === 'pq-pr-picker') return renderPQPRPickerModal(m);
  if (m.type === 'pq-select') return renderPQSelectModal(m);
  if (m.type === 'pq-add-address') return renderPQAddAddressModal(m);
  if (m.type === 'pa-vendor-modal') return renderPAVendorModal(m);
  if (m.type === 'pa-vendor-info') return renderPAVendorInfoModal(m);
  if (m.type === 'pa-vendor-quote') return renderPAVendorQuoteModal(m);
  if (m.type === 'pa-approval') return renderPAApprovalModal(m);
  if (m.type === 'po-picker') return renderPOPickerModal(m);
  if (m.type === 'po-approval') return renderPOApprovalModal(m);
  if (m.type === 'confirm') return renderConfirmModal(m);
  if (m.type === 'role-switcher') return renderRoleSwitcherModal();
  if (m.type === 'pr-assign-officer') return renderPRAssignOfficerModal(m);
  if (m.type === 'flow') return renderFlowModal(m.mod, getRecord(m.mod, m.id));
  if (m.type === 'diagram') return renderDiagramModal(m.mod, getRecord(m.mod, m.id));
  if (m.type === 'pdf') return renderPdfPreviewModal(m.mod, getRecord(m.mod, m.id));
  return '';
}

function renderActiveModule() {
  if (state.module === 'home') return renderProHome();

  const mod = state.module;
  const tabs = state.tabs[mod];
  const activeTab = tabs.find((t) => t.id === state.activeTab[mod]) || tabs[0];

  let bodyHtml = '';
  if (mod === 'pr') {
    if (activeTab.type === 'list') bodyHtml = renderPRList();
    else if (activeTab.type === 'create') bodyHtml = renderPRCreate(activeTab);
    else if (activeTab.type === 'detail') bodyHtml = renderPRDetail(activeTab);
  } else if (mod === 'pq') {
    if (activeTab.type === 'list') bodyHtml = renderPQList();
    else if (activeTab.type === 'create') bodyHtml = renderPQCreate(activeTab);
    else if (activeTab.type === 'detail') bodyHtml = renderPQDetail(activeTab);
  } else if (mod === 'pa') {
    if (activeTab.type === 'list') bodyHtml = renderPAList();
    else if (activeTab.type === 'create') bodyHtml = renderPACreate(activeTab);
    else if (activeTab.type === 'detail') bodyHtml = renderPADetail(activeTab);
  } else if (mod === 'po') {
    if (activeTab.type === 'list') bodyHtml = renderPOList();
    else if (activeTab.type === 'create') bodyHtml = renderPOCreate(activeTab);
    else if (activeTab.type === 'detail') bodyHtml = renderPODetail(activeTab);
  }

  return `${renderPageTabs(mod)}${bodyHtml}`;
}

let lastModalType = null;
let lastDrawerKind = null;
let lastAdvMod = null;
let lastDrOpen = false;

function render() {
  // Capture focus + scroll state before re-rendering
  const winScrollX = window.scrollX;
  const winScrollY = window.scrollY;
  const active = document.activeElement;
  const focusSelector =
    active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')
      ? {
          id: active.id || null,
          action: active.getAttribute?.('data-action') || null,
          tabId: active.getAttribute?.('data-tab-id') || null,
          field: active.getAttribute?.('data-field') || null,
          idx: active.getAttribute?.('data-idx') ?? null,
          mod: active.getAttribute?.('data-mod') || null,
          key: active.getAttribute?.('data-key') || null,
          selStart: active.type === 'number' ? null : active.selectionStart,
          selEnd: active.type === 'number' ? null : active.selectionEnd,
          isNumber: active.type === 'number',
        }
      : null;

  const scrollers = {};
  document.querySelectorAll('.table-scroll, .screen-content.is-expanded').forEach((el) => {
    if (el.id) scrollers[el.id] = { left: el.scrollLeft, top: el.scrollTop };
  });
  const keyScrollers = {};
  document.querySelectorAll('[data-scroll-key]').forEach((el) => {
    keyScrollers[el.getAttribute('data-scroll-key')] = { left: el.scrollLeft, top: el.scrollTop };
  });
  const lineScrollers = [];
  document.querySelectorAll('.line-table-scroll').forEach((el, i) => {
    lineScrollers[i] = { left: el.scrollLeft, top: el.scrollTop };
  });

  const curModalType = state.modal?.type || null;
  const curDrawerKind = state.drawer?.kind || null;
  const curAdvMod = state.advFilterMenu?.mod || null;
  const curDrOpen = Boolean(state.dateRangeMenu);
  const shellFlags = [
    curModalType && curModalType !== lastModalType ? 'is-modal-entering' : '',
    curDrawerKind && curDrawerKind !== lastDrawerKind ? 'is-drawer-entering' : '',
    curAdvMod && curAdvMod !== lastAdvMod ? 'is-adv-entering' : '',
    curDrOpen && !lastDrOpen ? 'is-dr-entering' : '',
  ]
    .filter(Boolean)
    .join(' ');
  lastModalType = curModalType;
  lastDrawerKind = curDrawerKind;
  lastAdvMod = curAdvMod;
  lastDrOpen = curDrOpen;

  rootEl.innerHTML = `
    <div class="app-shell ${shellFlags}">
      ${renderTopHeader()}
      ${renderActiveModule()}
      ${renderFloatingMenu()}
      ${renderColFilterMenu()}
      ${renderAdvFilterPopover()}
      ${renderDateRangePopover()}
      ${renderAntSelectDropdown()}
      ${renderPAVendorColMenu()}
      ${renderDrawer()}
      ${renderActiveModal()}
      ${renderToasts()}
      <button type="button" class="scroll-top-btn" id="scroll-top-btn" data-action="scroll-to-top" title="Back to top" aria-label="Back to top">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>
      </button>
    </div>
  `;

  document.querySelectorAll('[data-scroll-key]').forEach((el) => {
    const saved = keyScrollers[el.getAttribute('data-scroll-key')];
    if (saved) {
      el.scrollLeft = saved.left;
      el.scrollTop = saved.top;
    }
  });

  // Restore table-scroll & update frozen column shadows
  document.querySelectorAll('.table-scroll').forEach((el) => {
    if (el.id && scrollers[el.id]) {
      el.scrollLeft = scrollers[el.id].left;
      el.scrollTop = scrollers[el.id].top;
    }
    const isSelfScroll = true;
    const getScrollX = () => el.scrollLeft;
    const getMaxX = () => el.scrollWidth - el.clientWidth;

    let maxScroll = getMaxX();
    let wasScrolledX = null;
    let wasCanRight = null;
    const syncShadow = () => {
      const sxVal = getScrollX();
      const sx = sxVal > 0;
      if (sx !== wasScrolledX) {
        wasScrolledX = sx;
        el.classList.toggle('is-scrolled-x', sx);
      }
      const cr = maxScroll > 1 && sxVal < maxScroll - 1;
      if (cr !== wasCanRight) {
        wasCanRight = cr;
        el.classList.toggle('can-scroll-right', cr);
      }
    };
    syncShadow();
    const scrollTarget = isSelfScroll ? el : expScreen || window;
    scrollTarget.addEventListener('scroll', syncShadow, { passive: true });
    window.addEventListener('resize', () => {
      maxScroll = getMaxX();
      syncShadow();
    }, { passive: true });
  });

  // Restore scroll & wire sticky shadow inside expanded full-view white frame
  const expScreen = document.querySelector('.screen-content.is-expanded');
  if (expScreen) {
    if (expScreen.id && scrollers[expScreen.id]) {
      expScreen.scrollLeft = scrollers[expScreen.id].left;
      expScreen.scrollTop = scrollers[expScreen.id].top;
    }
    const syncExpSticky = () => {
      const sticky = document.getElementById('sticky-controls');
      if (sticky) {
        if (expScreen.scrollTop > 60) sticky.classList.add('is-stuck');
        else sticky.classList.remove('is-stuck');
      }
    };
    syncExpSticky();
    expScreen.addEventListener('scroll', syncExpSticky, { passive: true });
  }

  document.querySelectorAll('.line-table-scroll').forEach((el, i) => {
    if (lineScrollers[i]) {
      el.scrollLeft = lineScrollers[i].left;
      el.scrollTop = lineScrollers[i].top;
    }
  });

  // Restore window scroll before syncing sticky bars & focus
  window.scrollTo(winScrollX, winScrollY);

  // Sync sticky bars, flow graph scale & back-to-top button after re-render
  initStickyTableHeaders();
  syncWindowScrollUI();
  syncFlowGraphScale();

  // Restore focus seamlessly while typing
  if (focusSelector) {
    let nextEl = null;
    if (focusSelector.id) {
      nextEl = document.getElementById(focusSelector.id);
    } else if (focusSelector.action) {
      let q = `[data-action="${focusSelector.action}"]`;
      if (focusSelector.tabId) q += `[data-tab-id="${focusSelector.tabId}"]`;
      if (focusSelector.field) q += `[data-field="${focusSelector.field}"]`;
      if (focusSelector.idx !== null && focusSelector.idx !== undefined) q += `[data-idx="${focusSelector.idx}"]`;
      if (focusSelector.mod) q += `[data-mod="${focusSelector.mod}"]`;
      if (focusSelector.key) q += `[data-key="${focusSelector.key}"]`;
      nextEl = rootEl.querySelector(q);
    }
    if (nextEl && (nextEl.tagName === 'INPUT' || nextEl.tagName === 'TEXTAREA')) {
      nextEl.focus({ preventScroll: true });
      if (focusSelector.isNumber) {
        const val = nextEl.value;
        nextEl.value = '';
        nextEl.value = val;
      } else if (typeof focusSelector.selStart === 'number' && nextEl.setSelectionRange) {
        try {
          nextEl.setSelectionRange(focusSelector.selStart, focusSelector.selEnd);
        } catch (_) {}
      }
    }
  }
}

function syncFlowGraphScale() {
  const scrollEl = document.querySelector('.flow-graph-scroll');
  const stageEl = scrollEl?.querySelector('.flow-graph-stage');
  const canvasEl = stageEl?.querySelector('.flow-graph-canvas');
  if (!scrollEl || !stageEl || !canvasEl) return;
  const rawW = Number(stageEl.dataset.flowW) || canvasEl.offsetWidth || 0;
  const rawH = Number(stageEl.dataset.flowH) || canvasEl.offsetHeight || 0;
  if (!rawW || !rawH) return;
  const style = window.getComputedStyle(scrollEl);
  const padX = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
  const availW = Math.max(0, scrollEl.clientWidth - padX);
  const scale = availW > 0 && rawW > availW ? Math.max(0.55, availW / rawW) : 1;
  stageEl.style.width = `${Math.round(rawW * scale)}px`;
  stageEl.style.height = `${Math.round(rawH * scale)}px`;
  canvasEl.style.transform = scale < 1 ? `scale(${scale})` : '';
}

subscribe(render);
window.addEventListener('resize', syncFlowGraphScale);

function syncFloatingTableHeaders() {
  const sticky = document.getElementById('sticky-controls');
  const isExpanded = Boolean(document.querySelector('.screen-content.is-expanded'));
  const pageTabsBar = document.querySelector('.page-tabs-bar');
  const tabsH = !isExpanded && pageTabsBar ? pageTabsBar.offsetHeight : 0;
  const baseTop = isExpanded ? 0 : 35 + tabsH;
  if (sticky) {
    sticky.style.top = `${baseTop}px`;
  }
  const headTop = sticky ? baseTop + sticky.offsetHeight : baseTop;
  document.documentElement.style.setProperty('--sticky-head-top', `${headTop}px`);

  document.querySelectorAll('.table-outer').forEach((outer) => {
    const floatEl = outer.querySelector(':scope > .table-sticky-float');
    const scrollEl = outer.querySelector(':scope > .table-scroll');
    if (!floatEl || !scrollEl) return;
    if (floatEl.scrollLeft !== scrollEl.scrollLeft) {
      floatEl.scrollLeft = scrollEl.scrollLeft;
    }
    floatEl.classList.toggle('is-scrolled-x', scrollEl.classList.contains('is-scrolled-x'));
    floatEl.classList.toggle('can-scroll-right', scrollEl.classList.contains('can-scroll-right'));
  });
}

function initStickyTableHeaders() {
  const sticky = document.getElementById('sticky-controls');
  const isExpanded = Boolean(document.querySelector('.screen-content.is-expanded'));
  const pageTabsBar = document.querySelector('.page-tabs-bar');
  const tabsH = !isExpanded && pageTabsBar ? pageTabsBar.offsetHeight : 0;
  const baseTop = isExpanded ? 0 : 35 + tabsH;
  if (sticky) {
    sticky.style.top = `${baseTop}px`;
  }
  const headTop = sticky ? baseTop + sticky.offsetHeight : baseTop;
  document.documentElement.style.setProperty('--sticky-head-top', `${headTop}px`);

  document.querySelectorAll('.table-outer').forEach((outer) => {
    if (outer.closest('.pq-compare-shell')) return;
    outer.querySelectorAll(':scope > .table-sticky-float').forEach((n) => n.remove());
    const scrollEl = outer.querySelector(':scope > .table-scroll');
    const table = scrollEl?.querySelector('.data-table');
    const realThead = table?.querySelector('thead');
    if (!scrollEl || !table || !realThead) return;

    const floatEl = document.createElement('div');
    floatEl.className = 'table-sticky-float';
    const cloneTable = document.createElement('table');
    cloneTable.className = table.className;
    cloneTable.style.width = `${table.offsetWidth}px`;
    cloneTable.style.minWidth = `${table.offsetWidth}px`;

    const colgroup = document.createElement('colgroup');
    realThead.querySelectorAll('tr:first-child > th').forEach((th) => {
      const col = document.createElement('col');
      col.style.width = `${th.getBoundingClientRect().width}px`;
      colgroup.appendChild(col);
    });
    cloneTable.appendChild(colgroup);
    cloneTable.appendChild(realThead.cloneNode(true));
    floatEl.appendChild(cloneTable);
    outer.insertBefore(floatEl, scrollEl);
    const floatH = floatEl.offsetHeight || realThead.offsetHeight || 0;
    if (floatH > 0) {
      floatEl.style.marginBottom = `-${floatH}px`;
    }

    let activeDriver = null;
    let clearDriverTimer = 0;
    const syncScrollX = (source, target, name) => {
      if (activeDriver && activeDriver !== name) return;
      activeDriver = name;
      clearTimeout(clearDriverTimer);
      clearDriverTimer = setTimeout(() => {
        activeDriver = null;
      }, 60);
      if (target.scrollLeft !== source.scrollLeft) {
        target.scrollLeft = source.scrollLeft;
      }
    };
    let lastSx = null;
    let lastCr = null;
    scrollEl.addEventListener('scroll', () => {
      syncScrollX(scrollEl, floatEl, 'body');
      const sx = scrollEl.classList.contains('is-scrolled-x');
      const cr = scrollEl.classList.contains('can-scroll-right');
      if (sx !== lastSx) {
        lastSx = sx;
        floatEl.classList.toggle('is-scrolled-x', sx);
      }
      if (cr !== lastCr) {
        lastCr = cr;
        floatEl.classList.toggle('can-scroll-right', cr);
      }
    }, { passive: true });
    floatEl.addEventListener('scroll', () => {
      syncScrollX(floatEl, scrollEl, 'head');
    }, { passive: true });
  });

  const expScreen = document.querySelector('.screen-content.is-expanded');
  if (expScreen && !expScreen.dataset.floatHdrBound) {
    expScreen.dataset.floatHdrBound = '1';
    expScreen.addEventListener('scroll', syncFloatingTableHeaders, { passive: true });
  }
  syncFloatingTableHeaders();
}

let _lastStuck = null;
let _lastTopVisible = null;
function syncWindowScrollUI() {
  syncFloatingTableHeaders();
  const y = window.scrollY;
  const isStuck = y > 90;
  if (isStuck !== _lastStuck) {
    _lastStuck = isStuck;
    const sticky = document.getElementById('sticky-controls');
    if (sticky) sticky.classList.toggle('is-stuck', isStuck);
  }
  const topVisible = y > 240;
  if (topVisible !== _lastTopVisible) {
    _lastTopVisible = topVisible;
    const scrollTopBtn = document.getElementById('scroll-top-btn');
    if (scrollTopBtn) scrollTopBtn.classList.toggle('is-visible', topVisible);
  }
}

// Global sticky shadow on window scroll
window.addEventListener('scroll', syncWindowScrollUI, { passive: true });
window.addEventListener('resize', syncFloatingTableHeaders, { passive: true });

// Close popovers / drawers on outside click
document.addEventListener('click', (e) => {
  let changed = false;
  if (state.rowMenu && !e.target.closest('#row-floating-menu') && !e.target.closest('[data-action="open-row-menu"]')) {
    state.rowMenu = null;
    e._menuDismissed = true;
    changed = true;
  }
  if (state.colFilterMenu && !e.target.closest('#col-filter-menu') && !e.target.closest('[data-action="open-col-filter"]')) {
    state.colFilterMenu = null;
    changed = true;
  }
  if (
    state.advFilterMenu &&
    !e.target.closest('#adv-filter-popover') &&
    !e.target.closest('[data-action="open-adv-filter"]') &&
    !e.target.closest('#ant-select-dropdown') &&
    !e.target.closest('#date-range-popover') &&
    !e.target.closest('[data-action="open-adv-date-range"]')
  ) {
    state.advFilterMenu = null;
    changed = true;
  }
  if (
    state.dateRangeMenu &&
    !e.target.closest('#date-range-popover') &&
    !e.target.closest('[data-action="open-date-range"]') &&
    !e.target.closest('[data-action="pq-picker-open-date-range"]') &&
    !e.target.closest('[data-action="open-adv-date-range"]') &&
    !e.target.closest('[data-action="open-form-date-picker"]')
  ) {
    state.dateRangeMenu = null;
    changed = true;
  }
  if (state.selectMenu && !e.target.closest('#ant-select-dropdown') && !e.target.closest('[data-action="open-ant-select"]')) {
    state.selectMenu = null;
    changed = true;
  }
  if (state.vendorColMenu && !e.target.closest('#vendor-col-menu') && !e.target.closest('[data-action="pa-open-vendor-menu"]')) {
    state.vendorColMenu = null;
    e._menuDismissed = true;
    changed = true;
  }
  if (
    state.drawer &&
    !e.target.closest('.drawer-panel') &&
    !e.target.closest('[data-action="open-detail-link"]') &&
    !e.target.closest('[data-menu-act="quick-view"]') &&
    !e.target.closest('[data-action="preview-attachment"]') &&
    !e.target.closest('.modal-backdrop') &&
    !e.target.closest('.toast-stack')
  ) {
    state.drawer = null;
    e._drawerDismissed = true;
    changed = true;
  }
  if (changed) notify();
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (state.modal) state.modal = null;
  else if (state.selectMenu) state.selectMenu = null;
  else if (state.dateRangeMenu) state.dateRangeMenu = null;
  else if (state.advFilterMenu) state.advFilterMenu = null;
  else if (state.colFilterMenu) state.colFilterMenu = null;
  else if (state.rowMenu) state.rowMenu = null;
  else if (state.vendorColMenu) state.vendorColMenu = null;
  else if (state.drawer) state.drawer = null;
  else if (state.listFilter[state.module]?.expanded) {
    state.listFilter[state.module].expanded = false;
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  }
  else return;
  notify();
});

document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && state.listFilter[state.module]?.expanded) {
    state.listFilter[state.module].expanded = false;
    notify();
  }
});

// Helper to create duplicate / edit form payloads
function openPREdit(prId) {
  const pr = getRecord('pr', prId);
  if (!pr) return;
  const tabId = `pr-edit-${pr.id}`;
  openTab('pr', {
    id: tabId,
    type: 'create',
    label: `Edit ${pr.code}`,
    initialForm: {
      company: pr.bu,
      expectedDate: pr.expectedDt,
      budgetCodeRequired: pr.budgetCodeRequired,
      reason: pr.reason,
      remark: pr.remark,
      mode: pr.mode,
      items: JSON.parse(JSON.stringify(pr.items || [])),
      attachments: JSON.parse(JSON.stringify(pr.attachments || [])),
      editId: pr.id,
    },
  });
}

function openPRDuplicate(prId) {
  const pr = getRecord('pr', prId);
  if (!pr) return;
  const tabId = `pr-dup-${Date.now()}`;
  openTab('pr', {
    id: tabId,
    type: 'create',
    label: 'New PR (Copy)',
    initialForm: {
      company: pr.bu,
      expectedDate: pr.expectedDt,
      budgetCodeRequired: pr.budgetCodeRequired,
      reason: pr.reason,
      remark: pr.remark,
      mode: pr.mode,
      items: JSON.parse(JSON.stringify(pr.items || [])),
      attachments: [],
      editId: null,
    },
  });
}

function openPQEdit(pqId) {
  const pq = getRecord('pq', pqId);
  if (!pq) return;
  const tabId = `pq-edit-${pq.id}`;
  openTab('pq', {
    id: tabId,
    type: 'create',
    label: `Edit ${pq.quoteNo}`,
    initialForm: {
      vendorType: pq.vendorType,
      vendorId: pq.vendorId,
      vendorName: pq.vendorName,
      contactPerson: pq.vendorContact,
      phone1: pq.phone1,
      phone2: pq.phone2,
      email: pq.email,
      address: pq.address,
      issuedDate: pq.issuedDate,
      requiredDate: pq.requiredDate,
      validUntil: pq.validUntil,
      vendorRef: pq.vendorRef,
      paymentTerms: pq.paymentTerms,
      tradeTerms: pq.tradeTerms,
      warranty: pq.warranty,
      leadTime: pq.leadTime,
      specifications: pq.specifications,
      quoteRemark: pq.quoteRemark,
      source: pq.source || 'Direct',
      parentQuoteId: pq.id,
      quoteGroupId: pq.quoteGroupId || pq.id,
      discountPct: pq.discountPct || '',
      discountAmt: pq.discountAmt || '',
      discountMode: 'pct',
      vatPct: pq.vatPct || '',
      items: JSON.parse(JSON.stringify(pq.items || [])),
      attachments: JSON.parse(JSON.stringify(pq.attachments || [])),
      editId: pq.id,
    },
  });
}

function openPQDuplicate(pqId) {
  const pq = getRecord('pq', pqId);
  if (!pq) return;
  const tabId = `pq-dup-${Date.now()}`;
  openTab('pq', {
    id: tabId,
    type: 'create',
    label: 'New Quotation',
    initialForm: {
      vendorType: pq.vendorType,
      vendorId: pq.vendorId,
      vendorName: pq.vendorName,
      contactPerson: pq.vendorContact,
      phone1: pq.phone1,
      phone2: pq.phone2,
      email: pq.email,
      address: pq.address,
      issuedDate: pq.issuedDate,
      requiredDate: pq.requiredDate,
      validUntil: pq.validUntil,
      vendorRef: pq.vendorRef + '_NEW',
      paymentTerms: pq.paymentTerms,
      tradeTerms: pq.tradeTerms,
      warranty: pq.warranty,
      leadTime: pq.leadTime,
      specifications: pq.specifications,
      quoteRemark: pq.quoteRemark,
      source: pq.source || 'Direct',
      parentQuoteId: pq.id,
      quoteGroupId: pq.quoteGroupId || pq.id,
      discountPct: pq.discountPct || '',
      discountAmt: pq.discountAmt || '',
      discountMode: 'pct',
      vatPct: pq.vatPct || '',
      items: JSON.parse(JSON.stringify(pq.items || [])),
      attachments: [],
      editId: null,
    },
  });
}

function openPOEdit(poId) {
  const po = getRecord('po', poId);
  if (!po) return;
  const tabId = `po-edit-${po.id}`;
  openTab('po', {
    id: tabId,
    type: 'create',
    label: `Edit ${po.code}`,
    initialForm: {
      company: po.company || 'OFL',
      vendorType: po.vendorType || 'SAP Vendor',
      vendorId: po.vendorId || '',
      vendorName: po.chosenVendor || '',
      vendorRef: po.vendorRef || '',
      contactPerson: po.vendorContact || '',
      phone1: po.phone1 || '',
      phone2: po.phone2 || '',
      email: po.email || '',
      address: po.address || '',
      payToPreset: '',
      payToAddress: po.payToAddress || '',
      shipToPreset: '',
      shipToLabel: po.shipToLabel || 'Head Office',
      shipToAddress: po.shipToAddress || '',
      deliveryDate: po.deliveryDate || '',
      paymentTerm: po.paymentTerm || 'COD',
      mode: po.mode || 'Item',
      items: JSON.parse(JSON.stringify(po.items || [])),
      discountPct: po.discountPct || '',
      discountAmt: po.discountAmt || '',
      discountMode: 'pct',
      vatPct: po.vatPct || '',
      remark: po.remark || '',
      proManagerName: po.proManager?.name || '',
      linkedPaId: po.linkedPaId || null,
      prSource: po.prSource || '',
      chosenPq: po.chosenPq || '',
      attachments: JSON.parse(JSON.stringify(po.attachments || [])),
      editId: po.id,
    },
  });
}

function openPQFromPR(prId) {
  const pr = getRecord('pr', prId);
  if (!pr) return;
  const tabId = `pq-from-${pr.id}-${Date.now()}`;
  openTab('pq', {
    id: tabId,
    type: 'create',
    label: 'New Quotation',
    initialForm: {
      vendorType: 'SAP Vendor',
      vendorId: '',
      vendorName: '',
      contactPerson: '',
      phone1: '',
      phone2: '',
      email: '',
      address: '',
      issuedDate: '',
      requiredDate: pr.expectedDt || '',
      validUntil: '',
      vendorRef: '',
      paymentTerms: '',
      tradeTerms: '',
      warranty: '',
      leadTime: '',
      specifications: '',
      quoteRemark: pr.remark || '',
      discountPct: '',
      discountAmt: '',
      discountMode: 'pct',
      vatPct: '',
      company: pr.bu || 'OFL',
      srv: pr.mode === 'Pre-Service' || Boolean(pr.srv),
      items: (pr.items || []).map((it, idx) => ({
        id: `pqi-pr-${Date.now()}-${idx}`,
        company: it.company || pr.bu || 'OFL',
        code: it.code || '',
        name: it.name,
        description: it.description || '',
        qty: it.qty || 1,
        uom: it.uom || 'Unit',
        unitPrice: it.unitPrice || 0,
        budgetCode: it.budgetCode || 'IT-CCP01',
        source: pr.code,
        totalPrice: Number(it.qty || 1) * Number(it.unitPrice || 0),
      })),
      attachments: [],
      editId: null,
    },
  });
}

function openPOFromSource(mod, id) {
  const rec = getRecord(mod, id);
  if (!rec) return;
  const tabId = `po-from-${mod}-${id}-${Date.now()}`;

  if (mod === 'pr') {
    openTab('po', {
      id: tabId,
      type: 'create',
      label: 'New PO',
      initialForm: {
        company: rec.bu || 'OFL',
        vendorType: 'SAP Vendor',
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
        deliveryDate: rec.expectedDt || '',
        paymentTerm: 'COD',
        mode: rec.mode === 'Pre-Service' || rec.srv ? 'Pre-Service' : 'Item',
        items: (rec.items || []).map((it) => ({
          company: it.company || rec.bu || 'OFL',
          source: rec.code,
          code: it.code || '',
          name: it.name,
          description: it.description || '',
          qty: it.qty || 1,
          prQty: it.qty || 1,
          uom: it.uom || 'Unit',
          chosenPq: '-',
          chosenVendor: '',
          unitPrice: it.unitPrice || 0,
          budgetCode: it.budgetCode || 'IT-CCP01',
          totalPrice: Number(it.qty || 1) * Number(it.unitPrice || 0),
        })),
        discountPct: '',
        discountAmt: '',
        discountMode: 'pct',
        vatPct: '',
        remark: '',
        proManagerName: '',
        linkedPaId: null,
        prSource: rec.code,
        chosenPq: '-',
        attachments: [],
        editId: null,
      },
    });
  } else if (mod === 'pq') {
    const v = VENDORS.find((x) => x.id === rec.vendorId || x.name === rec.vendorName);
    openTab('po', {
      id: tabId,
      type: 'create',
      label: 'New PO',
      initialForm: {
        company: rec.company || 'OFL',
        vendorType: rec.vendorType || v?.type || 'SAP Vendor',
        vendorId: rec.vendorId || v?.id || '',
        vendorName: rec.vendorName || '',
        vendorRef: rec.vendorRef || '',
        contactPerson: rec.vendorContact || v?.contact || '',
        phone1: rec.phone1 || v?.phone1 || '',
        phone2: rec.phone2 || v?.phone2 || '',
        email: rec.email || v?.email || '',
        address: rec.address || v?.address || '',
        payToPreset: 'vendor',
        payToAddress: rec.address || v?.address || '',
        shipToPreset: SHIP_TO_PRESETS[0].id,
        shipToLabel: SHIP_TO_PRESETS[0].label,
        shipToAddress: SHIP_TO_PRESETS[0].address,
        deliveryDate: rec.requiredDate || '',
        paymentTerm: rec.paymentTerms || 'COD',
        mode: rec.srv ? 'Pre-Service' : 'Item',
        items: (rec.items || []).map((it) => ({
          company: it.company || rec.company || 'OFL',
          source: it.source || rec.source || 'Direct',
          code: it.code || '',
          name: it.name,
          description: it.description || '',
          qty: it.qty || 1,
          prQty: it.qty || 1,
          uom: it.uom || 'Unit',
          chosenPq: rec.quoteNo,
          chosenVendor: rec.vendorName,
          unitPrice: it.unitPrice || 0,
          budgetCode: it.budgetCode || 'IT-CCP01',
          totalPrice: Number(it.qty || 1) * Number(it.unitPrice || 0),
        })),
        discountPct: rec.discountPct ? String(rec.discountPct) : '',
        discountAmt: rec.discountAmt ? String(rec.discountAmt) : '',
        discountMode: 'pct',
        vatPct: rec.vatPct ? String(rec.vatPct) : '',
        remark: '',
        proManagerName: '',
        linkedPaId: null,
        prSource: rec.source || 'Direct',
        chosenPq: rec.quoteNo,
        attachments: [],
        editId: null,
      },
    });
  } else if (mod === 'pa') {
    const v = VENDORS.find((x) => x.name === rec.chosenVendor);
    openTab('po', {
      id: tabId,
      type: 'create',
      label: 'New PO',
      initialForm: {
        company: rec.company || 'OFL',
        vendorType: v?.type || 'SAP Vendor',
        vendorId: v?.id || '',
        vendorName: rec.chosenVendor || '',
        vendorRef: '',
        contactPerson: v?.contact || '',
        phone1: v?.phone1 || '',
        phone2: v?.phone2 || '',
        email: v?.email || '',
        address: v?.address || '',
        payToPreset: v?.address ? 'vendor' : '',
        payToAddress: v?.address || '',
        shipToPreset: SHIP_TO_PRESETS[0].id,
        shipToLabel: SHIP_TO_PRESETS[0].label,
        shipToAddress: SHIP_TO_PRESETS[0].address,
        deliveryDate: rec.expectedDate || '',
        paymentTerm: v?.paymentTerms || 'COD',
        mode: rec.mode === 'Pre-Service' || rec.srv ? 'Pre-Service' : 'Item',
        items: (rec.summaryItems || []).map((it) => ({
          company: it.company || rec.company || 'OFL',
          source: it.source || rec.prSource || 'Direct',
          code: it.code || '',
          name: it.name,
          description: it.description || '',
          qty: it.qty || 1,
          prQty: it.qty || 1,
          uom: it.uom || 'Unit',
          chosenPq: it.chosenPq || rec.chosenPq || '-',
          chosenVendor: it.chosenVendor || rec.chosenVendor || '',
          unitPrice: it.unitPrice || 0,
          budgetCode: it.budgetCode || 'IT-CCP01',
          totalPrice: Number(it.qty || 1) * Number(it.unitPrice || 0),
        })),
        discountPct: rec.discountPct ? String(rec.discountPct) : '',
        discountAmt: rec.discountAmt ? String(rec.discountAmt) : '',
        discountMode: 'pct',
        vatPct: rec.vatPct !== undefined ? String(rec.vatPct) : '10',
        remark: '',
        proManagerName: rec.proManager?.name || '',
        linkedPaId: rec.id,
        prSource: rec.prSource || 'Direct',
        chosenPq: rec.chosenPq || '-',
        attachments: [],
        editId: null,
      },
    });
  }
}

/* ==================== GLOBAL CLICK DELEGATION ==================== */
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) return;

  const act = target.getAttribute('data-action');

  // Prevent row click if clicking inside a button/link cell with data-stop-row
  if (act === 'table-row-click' && e.target.closest('[data-stop-row="true"]')) {
    return;
  }

  switch (act) {
    case 'go-home':
      state.drawer = null;
      goModule('home');
      break;

    case 'scroll-to-top':
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;

    case 'nav-placeholder': {
      const label = target.getAttribute('data-label');
      addToast({ title: `${label} Module`, message: 'This prototype focuses on PRO (PR, PQ, PA, PO).', type: 'info' });
      break;
    }

    case 'open-user-menu':
      state.modal = { type: 'role-switcher' };
      notify();
      break;

    case 'switch-user-role': {
      const role = target.getAttribute('data-role') || 'admin';
      const name = target.getAttribute('data-name') || 'Admin Admin';
      const label = target.getAttribute('data-label') || name;
      setCurrentUser({ role, name, label });
      state.modal = null;
      notify();
      break;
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
      break;

    case 'enter-module': {
      const mod = target.getAttribute('data-mod');
      goModule(mod);
      break;
    }

    case 'switch-tab': {
      const mod = target.getAttribute('data-mod');
      const tabId = target.getAttribute('data-tab-id');
      switchTab(mod, tabId);
      break;
    }

    case 'close-tab': {
      e.stopPropagation();
      const mod = target.getAttribute('data-mod');
      const tabId = target.getAttribute('data-tab-id');
      closeTab(mod, tabId);
      break;
    }

    case 'new-tab-create': {
      const mod = target.getAttribute('data-mod');
      const id = `${mod}-new-${Date.now()}`;
      const label = mod === 'pr' ? 'New PR' : mod === 'pq' ? 'New Quotation' : mod === 'pa' ? 'New PA' : 'New PO';
      openTab(mod, { id, type: 'create', label });
      break;
    }

    case 'toggle-my-task': {
      const mod = target.getAttribute('data-mod');
      if (state.listFilter[mod]) {
        const nextVal = !state.listFilter[mod].myTask;
        state.listFilter[mod].myTask = nextVal;
        if (mod === 'pr' && nextVal && state.listFilter[mod].statusTab === 'Unassigned') {
          state.listFilter[mod].statusTab = 'All';
        }
        state.listFilter[mod].page = 1;
        notify();
      }
      break;
    }

    case 'pr-open-assign-officer': {
      e.stopPropagation();
      const id = target.getAttribute('data-id');
      const pr = getRecord('pr', id);
      if (!pr || pr.status !== 'Approved') break;
      state.modal = { type: 'pr-assign-officer', id, selectedOfficer: pr.assignedOfficer || '', search: '' };
      notify();
      break;
    }

    case 'pr-pick-assign-officer': {
      if (state.modal?.type === 'pr-assign-officer') {
        state.modal.selectedOfficer = target.getAttribute('data-officer') || target.value;
        notify();
      }
      break;
    }

    case 'pr-submit-assign-officer': {
      if (state.modal?.type === 'pr-assign-officer') {
        const id = target.getAttribute('data-id');
        assignPROfficer(id, state.modal.selectedOfficer || 'Kong Seyha');
        state.modal = null;
        notify();
      }
      break;
    }

    case 'pr-open-create':
      openTab('pr', { id: `pr-new-${Date.now()}`, type: 'create', label: 'New PR' });
      break;

    case 'pq-open-create':
      openTab('pq', { id: `pq-new-${Date.now()}`, type: 'create', label: 'New Quotation' });
      break;

    case 'pa-open-create':
      openTab('pa', { id: `pa-new-${Date.now()}`, type: 'create', label: 'New PA' });
      break;

    case 'po-open-create':
      openTab('po', { id: `po-new-${Date.now()}`, type: 'create', label: 'New PO' });
      break;

    case 'list-reload': {
      const mod = target.getAttribute('data-mod');
      addToast({ title: 'Refreshed', message: `${mod.toUpperCase()} list synchronized.`, type: 'info' });
      break;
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
      break;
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
      break;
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
      break;
    }

    case 'pg-set': {
      const mod = target.getAttribute('data-mod');
      const p = Number(target.getAttribute('data-page'));
      if (p >= 1) {
        state.listFilter[mod].page = p;
        notify();
      }
      break;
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
      Object.keys(flt.adv).forEach((k) => (flt.adv[k] = ''));
      flt.colFilters = {};
      flt.page = 1;
      notify();
      break;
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
      break;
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
      break;
    }

    case 'pq-picker-open-date-range': {
      e.stopPropagation();
      const picker = state.modal?.picker;
      if (!picker) break;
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
      break;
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
      break;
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
      break;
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
      break;
    }

    case 'dr-cal-nav': {
      e.stopPropagation();
      if (!state.dateRangeMenu) break;
      const delta = Number(target.getAttribute('data-delta') || 0);
      const next = new Date(state.dateRangeMenu.calYear, state.dateRangeMenu.calMonth + delta, 1);
      state.dateRangeMenu.calYear = next.getFullYear();
      state.dateRangeMenu.calMonth = next.getMonth();
      notify();
      break;
    }

    case 'dr-cal-pick': {
      e.stopPropagation();
      const drm = state.dateRangeMenu;
      if (!drm) break;
      const d = target.getAttribute('data-date');
      if (drm.single && drm.scope === 'form') {
        const form = drm.mod === 'pq' ? ensurePQFormState(drm.tabId) : drm.mod === 'po' ? ensurePOFormState(drm.tabId) : ensurePRFormState(drm.tabId);
        form[drm.field] = d;
        state.dateRangeMenu = null;
        notify();
        break;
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
      break;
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
      break;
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
      break;
    }

    case 'open-ant-select': {
      e.stopPropagation();
      const id = target.getAttribute('data-select-id');
      const cfg = getAntSelectConfig(id);
      if (!cfg) break;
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
      break;
    }

    case 'pick-pq-source-pr': {
      e.stopPropagation();
      state.listFilter.pq.source = 'PR';
      state.listFilter.pq.sourcePrSearch = target.getAttribute('data-pr') || '';
      state.listFilter.pq.page = 1;
      state.selectMenu = null;
      notify();
      break;
    }

    case 'pq-source-pr-back': {
      e.stopPropagation();
      if (state.selectMenu) {
        state.selectMenu.mode = null;
        notify();
      }
      break;
    }

    case 'pick-ant-select': {
      e.stopPropagation();
      const sm = state.selectMenu;
      if (!sm) break;
      const val = target.getAttribute('data-opt-value') ?? '';
      const p = sm.payload || {};
      switch (sm.onSelectType) {
        case 'filter-select':
          if (sm.multiple) {
            const curArr = Array.isArray(state.listFilter[p.mod][p.key]) ? [...state.listFilter[p.mod][p.key]] : [];
            if (val === '') {
              state.listFilter[p.mod][p.key] = [];
              state.listFilter[p.mod].page = 1;
              state.selectMenu = null;
              notify();
              return;
            }
            const next = curArr.includes(val) ? curArr.filter((x) => x !== val) : [...curArr, val];
            state.listFilter[p.mod][p.key] = next;
            state.listFilter[p.mod].page = 1;
            state.selectMenu = { ...sm, value: next };
            notify();
            return;
          }
          state.listFilter[p.mod][p.key] = val;
          state.listFilter[p.mod].page = 1;
          if (p.mod === 'pq' && p.key === 'source') {
            if (val === 'PR') {
              state.selectMenu = { ...sm, mode: 'pr-search', prSearch: state.listFilter.pq.sourcePrSearch || '' };
              notify();
              return;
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
                return;
              }
              const next = curArr.includes(val) ? curArr.filter((x) => x !== val) : [...curArr, val];
              state.modal.picker[p.key] = next;
              state.selectMenu = { ...sm, value: next };
              notify();
              return;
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
      break;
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
      break;
    }

    case 'close-adv-filter':
      state.advFilterMenu = null;
      notify();
      break;

    case 'adv-filter-reset': {
      const mod = target.getAttribute('data-mod');
      Object.keys(state.listFilter[mod].adv).forEach((k) => (state.listFilter[mod].adv[k] = ''));
      state.listFilter[mod].page = 1;
      state.advFilterMenu = null;
      state.dateRangeMenu = null;
      state.selectMenu = null;
      notify();
      break;
    }

    case 'adv-filter-apply': {
      const mod = target.getAttribute('data-mod');
      state.listFilter[mod].adv = { ...(state.advFilterMenu?.draft || {}) };
      state.listFilter[mod].page = 1;
      state.advFilterMenu = null;
      state.dateRangeMenu = null;
      state.selectMenu = null;
      notify();
      break;
    }

function togglePQCompareRow(pqId) {
  const pq = getRecord('pq', pqId);
  if (!pq || pq.status !== 'Pending') {
    if (pq && pq.status !== 'Pending') {
      addToast({ title: 'Pending Only', message: 'Only Pending quotations can be selected for Quote Compare.', type: 'info' });
    }
    return;
  }
  if (!state.pqCompareMode) state.pqCompareMode = { active: true, vendors: [] };
  const vendors = state.pqCompareMode.vendors;
  const vKey = pq.vendorId || pq.vendorName;
  const existing = vendors.find((v) => v.vendorKey === vKey);

  if (existing) {
    if (existing.firstPqId === pq.id) {
      existing.firstPqId = null;
      if (!existing.lastPqId) vendors.splice(vendors.indexOf(existing), 1);
      return;
    }
    if (existing.lastPqId === pq.id) {
      existing.lastPqId = null;
      if (!existing.firstPqId) vendors.splice(vendors.indexOf(existing), 1);
      return;
    }
    if (pq.quoteOrder === '1st Offer' && !existing.firstPqId) {
      existing.firstPqId = pq.id;
    } else if (pq.quoteOrder !== '1st Offer' && !existing.lastPqId) {
      existing.lastPqId = pq.id;
    } else if (!existing.firstPqId) {
      existing.firstPqId = pq.id;
    } else {
      existing.lastPqId = pq.id;
    }
  } else {
    if (vendors.length >= 3) {
      addToast({ title: 'Maximum 3 Vendors', message: 'You can compare up to 3 vendors at a time.', type: 'info' });
      return;
    }
    vendors.push({
      vendorKey: vKey,
      vendorId: pq.vendorId || vKey,
      vendorName: pq.vendorName,
      company: pq.company || 'OFL',
      firstPqId: pq.quoteOrder === '1st Offer' ? pq.id : null,
      lastPqId: pq.quoteOrder !== '1st Offer' ? pq.id : null,
    });
  }
}

/* ---------- Table Row & Quick View Behavior ---------- */
    case 'table-row-click': {
      if (e._drawerDismissed || e._menuDismissed) break;
      const mod = target.getAttribute('data-mod');
      const id = target.getAttribute('data-id');
      if (mod === 'pr') {
        markPRManagerSeen(id);
        markPROfficerSeen(id);
      }
      if (mod === 'pq' && state.pqCompareMode?.active) {
        togglePQCompareRow(id);
        notify();
        break;
      }
      if (state.drawer?.kind === 'quickview' && state.drawer.module === mod) {
        // Quick view is already open: update drawer immediately to clicked row!
        state.drawer = { kind: 'quickview', module: mod, id };
        notify();
      } else {
        openDetail(mod, id);
      }
      break;
    }

    case 'open-detail-link': {
      e.preventDefault();
      e.stopPropagation();
      const mod = target.getAttribute('data-mod');
      const id = target.getAttribute('data-id');
      if (mod === 'pr') {
        markPRManagerSeen(id);
        markPROfficerSeen(id);
      }
      if (state.drawer?.kind === 'quickview' && state.drawer.module === mod) {
        state.drawer = { kind: 'quickview', module: mod, id };
        notify();
      } else {
        state.drawer = null;
        openDetail(mod, id);
      }
      break;
    }

    case 'flow-open-detail': {
      e.preventDefault();
      e.stopPropagation();
      if ((state.currentUser?.role || 'admin') === 'requester') break;
      const mod = target.getAttribute('data-mod');
      const id = target.getAttribute('data-id');
      if (!mod || !id) break;
      if (mod === 'pr') {
        markPRManagerSeen(id);
        markPROfficerSeen(id);
      }
      state.drawer = { kind: 'quickview', module: mod, id, aboveModal: true };
      notify();
      break;
    }

    case 'drawer-open-full': {
      const mod = target.getAttribute('data-mod');
      const id = target.getAttribute('data-id');
      state.drawer = null;
      openDetail(mod, id);
      break;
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
      break;
    }

    case 'row-menu-action': {
      const mAct = target.getAttribute('data-menu-act');
      const mod = target.getAttribute('data-mod');
      const id = target.getAttribute('data-id');
      state.rowMenu = null;
      const rec = getRecord(mod, id);
      if (!rec) break;

      if (mAct === 'quick-view') {
        if (mod === 'pr') {
        markPRManagerSeen(id);
        markPROfficerSeen(id);
      }
        state.drawer = { kind: 'quickview', module: mod, id };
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
        if (mod === 'pr') {
        markPRManagerSeen(id);
        markPROfficerSeen(id);
      }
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
      break;
    }

    case 'close-drawer':
      state.drawer = null;
      notify();
      break;

    case 'close-drawer-backdrop':
      if (e.target === target) {
        state.drawer = null;
        notify();
      }
      break;

    case 'close-modal':
      state.modal = null;
      notify();
      break;

    case 'close-modal-backdrop':
      if (e.target === target) {
        state.modal = null;
        notify();
      }
      break;

    case 'confirm-modal-ok': {
      const fn = state.modal?.onOk;
      state.modal = null;
      if (fn) fn();
      notify();
      break;
    }

    case 'dismiss-toast':
      dismissToast(target.getAttribute('data-id'));
      break;

    case 'toast-open-detail': {
      e.preventDefault();
      openDetail(target.getAttribute('data-mod'), target.getAttribute('data-id'));
      break;
    }

    case 'copy-text': {
      e.stopPropagation();
      const txt = target.getAttribute('data-text');
      navigator.clipboard?.writeText(txt).catch(() => {});
      addToast({ title: 'Copied', message: `${txt} copied to clipboard.`, type: 'info' });
      break;
    }

    case 'quick-view-row': {
      e.stopPropagation();
      const mod = target.getAttribute('data-mod');
      const id = target.getAttribute('data-id');
      if (mod === 'pr') {
        markPRManagerSeen(id);
        markPROfficerSeen(id);
      }
      state.rowMenu = null;
      state.drawer = { kind: 'quickview', module: mod, id };
      notify();
      break;
    }

    case 'set-detail-subtab':
      state.detailSubTab[target.getAttribute('data-sub-key')] = target.getAttribute('data-val');
      notify();
      break;

    case 'toggle-item-row-flow': {
      const key = target.getAttribute('data-flow-key');
      if (!key) break;
      state.expandedItemRows[key] = !state.expandedItemRows[key];
      notify();
      break;
    }

    case 'preview-attachment':
      e.preventDefault();
      state.drawer = {
        kind: 'attachment',
        file: {
          name: target.getAttribute('data-name'),
          size: target.getAttribute('data-size'),
          uploadedAt: target.getAttribute('data-time'),
        },
      };
      notify();
      break;

    case 'trigger-file-input':
      document.getElementById(target.getAttribute('data-input-id'))?.click();
      break;

    case 'trigger-print':
      window.print();
      break;

    /* ---------- PR Actions ---------- */
    case 'pr-post-sap': {
      e.stopPropagation();
      postPRToSAP(target.getAttribute('data-id'));
      break;
    }

    case 'pr-set-company': {
      const form = ensurePRFormState(target.getAttribute('data-tab-id'));
      form.company = target.getAttribute('data-company');
      form.items.forEach((it) => (it.company = form.company));
      notify();
      break;
    }

    case 'pr-toggle-budget': {
      const form = ensurePRFormState(target.getAttribute('data-tab-id'));
      form.budgetCodeRequired = !form.budgetCodeRequired;
      notify();
      break;
    }

    case 'pr-switch-mode': {
      const tabId = target.getAttribute('data-tab-id');
      const nextMode = target.getAttribute('data-mode');
      const form = ensurePRFormState(tabId);
      if (form.mode === nextMode) break;
      const applyMode = () => {
        form.mode = nextMode;
        form.items =
          nextMode === 'Pre-Service'
            ? [
                {
                  id: `li-ps-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                  company: form.company || '',
                  code: '',
                  name: '',
                  description: '',
                  qty: 1,
                  uom: 'Service',
                  unitPrice: 0,
                  budgetCode: '',
                },
              ]
            : [];
      };
      if (form.items.length > 0) {
        state.modal = {
          type: 'confirm',
          title: `Switch From ${form.mode} to ${nextMode === 'Item' ? 'Item' : 'Pre-Service'}?`,
          body: `Once you switch from ${form.mode.toLowerCase()} to ${nextMode.toLowerCase()}, all the added item here will be lost.`,
          okText: 'Switch',
          onOk: applyMode,
        };
        notify();
      } else {
        applyMode();
        notify();
      }
      break;
    }

    case 'pr-add-preservice-row': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePRFormState(tabId);
      form.items.push({
        id: `li-ps-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        company: form.company || '',
        code: '',
        name: '',
        description: '',
        qty: 1,
        uom: 'Service',
        unitPrice: 0,
        budgetCode: '',
      });
      notify();
      break;
    }

    case 'pr-open-item-picker': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePRFormState(tabId);
      state.modal = {
        type: 'pr-item-picker',
        tabId,
        picker: {
          kind: 'Item',
          category: 'IT Infrastructure & Software',
          subCategory: '',
          search: '',
          selected: form.items.map((it) => ({ ...it })),
        },
      };
      notify();
      break;
    }

    case 'picker-set-kind':
      state.modal.picker.kind = target.getAttribute('data-kind');
      if (state.modal.picker.kind === 'Service') state.modal.picker.category = 'Services';
      else state.modal.picker.category = 'IT Infrastructure & Software';
      state.modal.picker.subCategory = '';
      notify();
      break;

    case 'picker-set-cat':
      state.modal.picker.category = target.getAttribute('data-cat');
      state.modal.picker.subCategory = '';
      notify();
      break;

    case 'picker-toggle-item': {
      const code = target.getAttribute('data-code');
      const existingIdx = state.modal.picker.selected.findIndex((x) => x.code === code);
      if (existingIdx !== -1) {
        state.modal.picker.selected = state.modal.picker.selected.filter((x) => x.code !== code);
      } else {
        const item = [...CATALOG_ITEMS, ...PRESERVICE_TEMPLATES].find((x) => x.code === code);
        if (!item) break;
        state.modal.picker.selected.push({
          id: `li-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          code: item.code,
          name: item.name,
          description: '',
          qty: 1,
          uom: item.uom,
          unitPrice: item.price,
          budgetCode: item.defaultBudget || 'IT-CCP01',
        });
      }
      notify();
      break;
    }

    case 'picker-add-item': {
      e.stopPropagation();
      const code = target.getAttribute('data-code');
      const item = [...CATALOG_ITEMS, ...PRESERVICE_TEMPLATES].find((x) => x.code === code);
      if (!item) break;
      state.modal.picker.selected.push({
        id: `li-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        code: item.code,
        name: item.name,
        description: '',
        qty: 1,
        uom: item.uom,
        unitPrice: item.price,
        budgetCode: item.defaultBudget || 'IT-CCP01',
      });
      notify();
      break;
    }

    case 'picker-add-custom-preservice':
      state.modal = { type: 'pr-custom-preservice', tabId: state.modal.tabId };
      notify();
      break;

    case 'commit-custom-preservice': {
      const tabId = target.getAttribute('data-tab-id');
      const name = (document.getElementById('cps-name')?.value || '').trim();
      const desc = (document.getElementById('cps-desc')?.value || '').trim();
      const qty = Math.max(1, Number(document.getElementById('cps-qty')?.value || 1));
      const price = Math.max(0, Number(document.getElementById('cps-price')?.value || 0));
      if (!name) {
        addToast({ title: 'Service Name Required', message: 'Please enter a Pre-Service name.', type: 'error' });
        break;
      }
      const form = ensurePRFormState(tabId);
      form.items.push({
        id: `li-ps-${Date.now()}`,
        company: form.company || 'OFL',
        code: `PRE-${String(form.items.length + 1).padStart(3, '0')}`,
        name,
        description: desc || name,
        qty,
        uom: 'Service',
        unitPrice: price,
        budgetCode: 'MKT-004',
      });
      state.modal = null;
      notify();
      break;
    }

    case 'picker-remove-sel': {
      const idx = Number(target.getAttribute('data-idx'));
      state.modal.picker.selected.splice(idx, 1);
      notify();
      break;
    }

    case 'picker-commit-pr': {
      const form = ensurePRFormState(state.modal.tabId);
      form.items = state.modal.picker.selected.map((it) => ({
        ...it,
        company: it.company || form.company || 'OFL',
      }));
      state.modal = null;
      notify();
      break;
    }

    case 'pr-item-qty-step': {
      const form = ensurePRFormState(target.getAttribute('data-tab-id'));
      const idx = Number(target.getAttribute('data-idx'));
      const delta = Number(target.getAttribute('data-delta'));
      form.items[idx].qty = Math.max(1, Number(form.items[idx].qty || 1) + delta);
      notify();
      break;
    }

    case 'pr-remove-item': {
      const form = ensurePRFormState(target.getAttribute('data-tab-id'));
      form.items.splice(Number(target.getAttribute('data-idx')), 1);
      notify();
      break;
    }

    case 'pr-clear-items': {
      const form = ensurePRFormState(target.getAttribute('data-tab-id'));
      form.items = [];
      notify();
      break;
    }

    case 'pr-remove-att': {
      const form = ensurePRFormState(target.getAttribute('data-tab-id'));
      form.attachments.splice(Number(target.getAttribute('data-idx')), 1);
      notify();
      break;
    }

    case 'pr-cancel-form':
      closeTab('pr', target.getAttribute('data-tab-id'));
      break;

    case 'pr-save-draft': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePRFormState(tabId);
      const saved = savePRForm(form, true, form.editId);
      closeTab('pr', tabId);
      openDetail('pr', saved.id);
      break;
    }

    case 'pr-submit-form': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePRFormState(tabId);
      const saved = savePRForm(form, false, form.editId);
      closeTab('pr', tabId);
      openDetail('pr', saved.id);
      break;
    }

    case 'pr-export-pdf':
      state.modal = { type: 'pdf', mod: 'pr', id: target.getAttribute('data-id') };
      notify();
      break;

    case 'pr-confirm-claim': {
      const id = target.getAttribute('data-id');
      const pr = getRecord('pr', id);
      state.modal = {
        type: 'confirm',
        title: `Claim ${pr.code}?`,
        body: 'You can unclaim this later, even though you already claimed it.',
        okText: 'Claim',
        onOk: () => claimPR(id),
      };
      notify();
      break;
    }

    case 'pr-confirm-unclaim': {
      const id = target.getAttribute('data-id');
      const pr = getRecord('pr', id);
      state.modal = {
        type: 'confirm',
        title: `Unclaim ${pr.code}?`,
        body: 'You can claim it again later on.',
        okText: 'Unclaim',
        onOk: () => unclaimPR(id),
      };
      notify();
      break;
    }

    case 'pr-confirm-close-item': {
      const id = target.getAttribute('data-id');
      const idx = Number(target.getAttribute('data-idx'));
      const pr = getRecord('pr', id);
      const it = pr?.items?.[idx];
      if (!pr || !it || it.closed || pr.status !== 'Approved') break;
      const openCount = pr.items.filter((x) => !x.closed).length;
      state.modal = {
        type: 'confirm',
        title: `Close item "${it.name}"?`,
        body: `Confirm closing row #${idx + 1} (${it.name}) in ${pr.code}? Items can be closed when the actual purchased amount is under the requested amount.${openCount === 1 ? ' Since this is the last open item, closing it will also close the PR.' : ''}`,
        okText: 'Close Item',
        danger: true,
        onOk: () => closePRItem(id, idx),
      };
      notify();
      break;
    }

    case 'pr-open-approval':
      state.modal = {
        type: 'pr-approval',
        id: target.getAttribute('data-id'),
        mode: target.getAttribute('data-mode'),
        tab: 'approval',
        comment: '',
        files: [],
      };
      notify();
      break;

    case 'approval-modal-tab':
      state.modal.tab = target.getAttribute('data-tab');
      notify();
      break;

    case 'pr-submit-approval': {
      const m = state.modal;
      if (!(m.comment || '').trim()) {
        addToast({ title: 'Comment Required', message: 'Please enter an Approval Comment.', type: 'error' });
        break;
      }
      if (m.mode === 'reject') rejectPR(m.id, m.comment, m.files);
      else proposePR(m.id, m.comment, m.files);
      state.modal = null;
      notify();
      break;
    }

    /* ---------- PQ Actions ---------- */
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
      break;
    }

    case 'pq-set-vat-radio': {
      const form = ensurePQFormState(target.getAttribute('data-tab-id'));
      const val = target.value || 'No';
      form.hasVat = val;
      if (val === 'Yes' && !form.vatPct) form.vatPct = '10';
      if (val === 'No') form.vatPct = '';
      notify();
      break;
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
      break;
    }

    case 'pq-add-address-toggle-dir': {
      if (state.modal?.draft) {
        state.modal.draft.showDirections = state.modal.draft.showDirections === false;
        notify();
      }
      break;
    }

    case 'pq-submit-add-address': {
      if (!state.modal || state.modal.type !== 'pq-add-address') break;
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
      break;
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
      break;
    }

    case 'pq-picker-kind':
      state.modal.picker.kind = target.getAttribute('data-kind');
      notify();
      break;

    case 'pq-picker-set-cat':
      state.modal.picker.category = target.getAttribute('data-cat');
      state.modal.picker.subCategory = '';
      notify();
      break;

    case 'pq-picker-select-pr':
      state.modal.picker.activePrId = target.getAttribute('data-id');
      notify();
      break;

    case 'pq-picker-quickview': {
      const mod = target.getAttribute('data-mod');
      const id = target.getAttribute('data-id');
      if (!mod || !id) break;
      if (mod === 'pr') {
        markPRManagerSeen(id);
        markPROfficerSeen(id);
      }
      state.drawer = { kind: 'quickview', module: mod, id, aboveModal: true };
      notify();
      break;
    }

    case 'pq-picker-select-all-pr': {
      const pr = getRecord('pr', target.getAttribute('data-pr-id'));
      if (!pr) break;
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
      break;
    }

    case 'pq-picker-toggle-pr-item': {
      const pr = getRecord('pr', target.getAttribute('data-pr-id'));
      const itemId = target.getAttribute('data-item-id');
      const it = pr?.items.find((x) => x.id === itemId);
      if (!pr || !it) break;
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
      break;
    }

    case 'pq-picker-toggle-direct': {
      const code = target.getAttribute('data-code');
      const hasDirect = state.modal.picker.selected.some((s) => s.source === 'Direct' && s.code === code);
      if (hasDirect) {
        state.modal.picker.selected = state.modal.picker.selected.filter((s) => !(s.source === 'Direct' && s.code === code));
      } else {
        const it = CATALOG_ITEMS.find((x) => x.code === code);
        if (!it) break;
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
      break;
    }

    case 'pq-picker-add-direct': {
      e.stopPropagation();
      const it = CATALOG_ITEMS.find((x) => x.code === target.getAttribute('data-code'));
      if (!it) break;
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
      break;
    }

    case 'pq-picker-remove-src': {
      const src = target.getAttribute('data-src');
      state.modal.picker.selected = state.modal.picker.selected.filter((s) => s.source !== src);
      notify();
      break;
    }

    case 'pq-picker-remove-item': {
      const key = target.getAttribute('data-key');
      state.modal.picker.selected = state.modal.picker.selected.filter((s) => s._key !== key);
      notify();
      break;
    }

    case 'pq-picker-commit': {
      const form = ensurePQFormState(state.modal.tabId);
      form.items.push(...state.modal.picker.selected.map(({ _key, ...rest }) => ({ ...rest })));
      state.modal = null;
      notify();
      break;
    }

    case 'pq-remove-item': {
      const form = ensurePQFormState(target.getAttribute('data-tab-id'));
      form.items.splice(Number(target.getAttribute('data-idx')), 1);
      notify();
      break;
    }

    case 'pq-clear-items': {
      const form = ensurePQFormState(target.getAttribute('data-tab-id'));
      form.items = [];
      notify();
      break;
    }

    case 'pq-remove-att': {
      const form = ensurePQFormState(target.getAttribute('data-tab-id'));
      form.attachments.splice(Number(target.getAttribute('data-idx')), 1);
      notify();
      break;
    }

    case 'pq-cancel-form':
      closeTab('pq', target.getAttribute('data-tab-id'));
      break;

    case 'pq-reset-form': {
      const tabId = target.getAttribute('data-tab-id');
      delete state.forms[tabId];
      notify();
      break;
    }

    case 'pq-submit-form': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePQFormState(tabId);
      const saved = savePQForm(form, form.editId);
      closeTab('pq', tabId);
      openDetail('pq', saved.id);
      break;
    }

    case 'pq-export-pdf':
      state.modal = { type: 'pdf', mod: 'pq', id: target.getAttribute('data-id') };
      notify();
      break;

    case 'pq-duplicate':
      openPQDuplicate(target.getAttribute('data-id'));
      break;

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
      break;
    }

    case 'pq-open-select-modal':
      state.modal = { type: 'pq-select', id: target.getAttribute('data-id'), comment: '' };
      notify();
      break;

    case 'pq-submit-select': {
      if (!(state.modal.comment || '').trim()) {
        addToast({ title: 'Comment Required', message: 'Please provide a reason for selecting this quotation.', type: 'error' });
        break;
      }
      selectPQ(state.modal.id, state.modal.comment);
      state.modal = null;
      notify();
      break;
    }

    case 'pq-toggle-group': {
      const groupKey = target.getAttribute('data-group');
      if (!groupKey) break;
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
          break;
        }
        state.pqCollapsedGroups[groupKey] = true;
      }
      notify();
      break;
    }

    case 'pq-group-create-pa': {
      state.pqCompareMode = { active: true, vendors: [] };
      notify();
      break;
    }

    case 'pq-compare-toggle-row':
      togglePQCompareRow(target.getAttribute('data-id'));
      notify();
      break;

    case 'pq-compare-clear':
      if (state.pqCompareMode) {
        state.pqCompareMode.vendors = [];
        notify();
      }
      break;

    case 'pq-compare-remove-vendor':
      if (state.pqCompareMode) {
        state.pqCompareMode.vendors.splice(Number(target.getAttribute('data-vidx')), 1);
        notify();
      }
      break;

    case 'pq-compare-clear-slot': {
      if (!state.pqCompareMode) break;
      const vIdx = Number(target.getAttribute('data-vidx'));
      const slot = target.getAttribute('data-slot');
      const v = state.pqCompareMode.vendors[vIdx];
      if (!v) break;
      if (slot === 'first') v.firstPqId = null;
      else v.lastPqId = null;
      if (!v.firstPqId && !v.lastPqId) state.pqCompareMode.vendors.splice(vIdx, 1);
      notify();
      break;
    }

    case 'pq-compare-swap-slots': {
      if (!state.pqCompareMode) break;
      const v = state.pqCompareMode.vendors[Number(target.getAttribute('data-vidx'))];
      if (v) {
        const tmp = v.firstPqId;
        v.firstPqId = v.lastPqId;
        v.lastPqId = tmp;
        notify();
      }
      break;
    }

    case 'pq-compare-cancel':
      state.pqCompareMode = null;
      notify();
      break;

    case 'pq-compare-create-pa': {
      const cmp = state.pqCompareMode;
      if (!cmp || cmp.vendors.length < 2 || cmp.vendors.length > 3) break;
      if (!cmp.vendors.every((v) => v.firstPqId && v.lastPqId)) break;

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
      const items = baseItems.map((it, idx) => ({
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

      // Align vendor prices length to items length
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
      break;
    }

    /* ---------- PA Actions ---------- */
    case 'pa-toggle-vendor': {
      e.stopPropagation();
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      const vid = target.getAttribute('data-vid');
      const idx = form.selectedVendorIds.indexOf(vid);
      if (idx !== -1) form.selectedVendorIds.splice(idx, 1);
      else {
        if (form.selectedVendorIds.length >= 3) {
          addToast({ title: 'Maximum 3 Vendors', message: 'You can select up to 3 vendors for comparison.', type: 'info' });
          break;
        }
        form.selectedVendorIds.push(vid);
      }
      notify();
      break;
    }

    case 'pa-toggle-sel-detail': {
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      const vid = target.getAttribute('data-vid');
      if (!form.expandedSelectedIds) form.expandedSelectedIds = {};
      const isCurrentlyExpanded = form.expandedSelectedIds[vid] !== false;
      form.expandedSelectedIds[vid] = !isCurrentlyExpanded;
      notify();
      break;
    }

    case 'pa-set-sel-offer': {
      e.stopPropagation();
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      const vid = target.getAttribute('data-vid');
      const val = target.getAttribute('data-val');
      if (!form.selectedOfferTab) form.selectedOfferTab = {};
      form.selectedOfferTab[vid] = val;
      notify();
      break;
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
      break;
    }

    case 'pa-remove-comp-vendor': {
      const tabId = target.getAttribute('data-tab-id');
      const vidx = Number(target.getAttribute('data-vidx'));
      const form = ensurePAFormState(tabId);
      if (form.compVendors.length <= 2) {
        addToast({ title: 'Vendor Required', message: 'At least 2 vendors are required for comparison.', type: 'info' });
        break;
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
      break;
    }

    case 'pa-back-to-vendors': {
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      form.step = 'select-vendors';
      notify();
      break;
    }

    case 'pa-comp-tab': {
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      form.compTab = target.getAttribute('data-val');
      notify();
      break;
    }

    case 'pa-set-mode': {
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      form.mode = target.getAttribute('data-mode');
      notify();
      break;
    }

    case 'pa-award-cell': {
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      const idx = Number(target.getAttribute('data-idx'));
      const vidx = Number(target.getAttribute('data-vidx'));
      const offer = target.getAttribute('data-offer');
      form.items[idx].awardedVendorIdx = vidx;
      form.items[idx].awardedOffer = offer;
      notify();
      break;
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
      break;
    }

    case 'pa-unselect-all': {
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      form.items.forEach((it) => {
        it.awardedVendorIdx = -1;
      });
      notify();
      break;
    }

    case 'pa-open-add-vendor':
      state.modal = { type: 'pa-vendor-modal', mode: 'add', tabId: target.getAttribute('data-tab-id'), selectedIds: [] };
      notify();
      break;

    case 'pa-open-change-vendor':
      state.modal = {
        type: 'pa-vendor-modal',
        mode: 'change',
        tabId: target.getAttribute('data-tab-id'),
        vidx: Number(target.getAttribute('data-vidx')),
      };
      notify();
      break;

    case 'pa-modal-pick-vendor': {
      const form = ensurePAFormState(state.modal.tabId);
      const vid = target.getAttribute('data-vid');
      const v = buildVendorQuotePools().find((x) => x.vendorId === vid);
      if (!v) break;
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
            break;
          }
          state.modal.selectedIds.push(vid);
        }
      }
      notify();
      break;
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
      break;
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
      break;
    }

    case 'pa-vendor-menu-act': {
      const vm = state.vendorColMenu;
      if (!vm) break;
      const act = target.getAttribute('data-act');
      const form = ensurePAFormState(vm.tabId);
      const vidx = vm.vidx;
      state.vendorColMenu = null;

      if (act === 'info') {
        state.modal = { type: 'pa-vendor-info', tabId: vm.tabId, vidx, offer: vm.offer };
      } else if (act === 'switch-pos') {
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
      } else if (act === 'change-quote') {
        state.modal = { type: 'pa-vendor-quote', tabId: vm.tabId, vidx, offer: vm.offer };
      } else if (act === 'change') {
        state.modal = { type: 'pa-vendor-modal', mode: 'change', tabId: vm.tabId, vidx };
      } else if (act === 'remove') {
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
      break;
    }

    case 'pa-pick-vendor-quote': {
      const m = state.modal;
      if (!m || m.type !== 'pa-vendor-quote') break;
      const form = ensurePAFormState(m.tabId);
      const v = (form.compVendors || [])[m.vidx];
      const pq = getRecord('pq', target.getAttribute('data-pq-id'));
      if (!v || !pq || pq.quoteNo === v.firstPq || pq.quoteNo === v.lastPq) break;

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
      break;
    }

    case 'pa-toggle-logistics': {
      const form = ensurePAFormState(target.getAttribute('data-tab-id'));
      const field = target.getAttribute('data-field');
      form[field] = !form[field];
      notify();
      break;
    }

    case 'pa-cancel-form':
      closeTab('pa', target.getAttribute('data-tab-id'));
      break;

    case 'pa-save-draft': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePAFormState(tabId);
      const saved = savePAForm(form, true);
      closeTab('pa', tabId);
      openDetail('pa', saved.id);
      break;
    }

    case 'pa-submit-form': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePAFormState(tabId);
      const saved = savePAForm(form, false);
      closeTab('pa', tabId);
      openDetail('pa', saved.id);
      break;
    }

    case 'pa-export-pdf':
      state.modal = { type: 'pdf', mod: 'pa', id: target.getAttribute('data-id') };
      notify();
      break;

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
      break;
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
      break;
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
      break;

    case 'pa-submit-approval': {
      const m = state.modal;
      if (!(m.comment || '').trim()) {
        addToast({ title: 'Comment Required', message: 'Please enter an Approval Comment.', type: 'error' });
        break;
      }
      if (m.mode === 'reject') rejectPA(m.id, m.comment, m.files);
      else approvePA(m.id, m.comment, m.files);
      state.modal = null;
      notify();
      break;
    }

    /* ---------- PO Actions ---------- */
    case 'po-post-sap': {
      e.stopPropagation();
      postPOToSAP(target.getAttribute('data-id'));
      break;
    }

    case 'po-set-company': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      form.company = target.getAttribute('data-company');
      notify();
      break;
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
      break;
    }

    case 'po-set-vat-radio': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      const val = target.value || 'No';
      form.hasVat = val;
      if (val === 'Yes' && !form.vatPct) form.vatPct = '10';
      if (val === 'No') form.vatPct = '';
      notify();
      break;
    }

    case 'po-set-mode': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      const nextMode = target.getAttribute('data-mode');
      if (form.mode === nextMode) break;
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
      break;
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
      break;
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
      break;
    }

    case 'po-picker-tab':
      if (state.modal?.picker) {
        state.modal.picker.mode = target.getAttribute('data-mode');
        notify();
      }
      break;

    case 'po-picker-preservice':
      if (state.modal?.picker) {
        state.modal.picker.preServiceOnly = target.checked ?? !state.modal.picker.preServiceOnly;
        notify();
      }
      break;

    case 'po-picker-prevendor':
      if (state.modal?.picker) {
        state.modal.picker.preVendorOnly = target.checked ?? !state.modal.picker.preVendorOnly;
        notify();
      }
      break;

    case 'po-picker-select-pa':
      if (state.modal?.picker) {
        state.modal.picker.activePaId = target.getAttribute('data-id');
        notify();
      }
      break;

    case 'po-picker-select-pr':
      if (state.modal?.picker) {
        state.modal.picker.activePrId = target.getAttribute('data-id');
        notify();
      }
      break;

    case 'po-picker-select-pq':
      if (state.modal?.picker) {
        state.modal.picker.activePqId = target.getAttribute('data-id');
        notify();
      }
      break;

    case 'po-picker-toggle-all-pa': {
      const picker = state.modal?.picker;
      const pa = getRecord('pa', target.getAttribute('data-id'));
      if (!picker || !pa) break;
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
        const items = (pa.summaryItems || []).map((it, idx) => ({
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
        picker.selected = items;
      }
      notify();
      break;
    }

    case 'po-picker-toggle-all-pr': {
      const picker = state.modal?.picker;
      const pr = getRecord('pr', target.getAttribute('data-id'));
      if (!picker || !pr) break;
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
      break;
    }

    case 'po-picker-toggle-all-pq': {
      const picker = state.modal?.picker;
      const pq = getRecord('pq', target.getAttribute('data-id'));
      if (!picker || !pq) break;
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
      break;
    }

    case 'po-picker-toggle-item': {
      const picker = state.modal?.picker;
      if (!picker) break;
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
      break;
    }

    case 'po-picker-clear-all':
      if (state.modal?.picker) {
        state.modal.picker.selected = [];
        state.modal.picker.paId = '';
        state.modal.picker.pqId = '';
        notify();
      }
      break;

    case 'po-picker-remove-one':
      if (state.modal?.picker) {
        state.modal.picker.selected.splice(Number(target.getAttribute('data-idx')), 1);
        notify();
      }
      break;

    case 'po-picker-commit': {
      const m = state.modal;
      if (!m?.picker) break;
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
      break;
    }

    case 'po-unlink-pa': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      form.linkedPaId = null;
      notify();
      break;
    }

    case 'po-clear-items': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      form.items = [];
      form.linkedPaId = null;
      notify();
      break;
    }

    case 'po-remove-item': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      form.items.splice(Number(target.getAttribute('data-idx')), 1);
      notify();
      break;
    }

    case 'po-set-manager': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      form.proManagerName = target.getAttribute('data-name');
      notify();
      break;
    }

    case 'po-remove-attach': {
      const form = ensurePOFormState(target.getAttribute('data-tab-id'));
      form.attachments.splice(Number(target.getAttribute('data-idx')), 1);
      notify();
      break;
    }

    case 'po-cancel-form':
      closeTab('po', target.getAttribute('data-tab-id'));
      break;

    case 'po-submit-form': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePOFormState(tabId);
      const saved = savePOForm(form, false, form.editId);
      closeTab('po', tabId);
      openDetail('po', saved.id);
      break;
    }

    case 'po-edit-open':
      openPOEdit(target.getAttribute('data-id'));
      break;

    case 'po-export-pdf':
      state.modal = { type: 'pdf', mod: 'po', id: target.getAttribute('data-id') };
      notify();
      break;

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
      break;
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
      break;
    }

    case 'po-detail-start-edit': {
      const id = target.getAttribute('data-id');
      const po = getRecord('po', id);
      if (!po || po.status !== 'Pending') break;
      state.poDetailEdit = {
        id,
        items: JSON.parse(JSON.stringify(po.items || [])),
      };
      notify();
      break;
    }

    case 'po-detail-cancel-edit':
      state.poDetailEdit = null;
      notify();
      break;

    case 'po-detail-reset-edit': {
      const id = target.getAttribute('data-id');
      const po = getRecord('po', id);
      if (po && state.poDetailEdit?.id === id) {
        state.poDetailEdit.items = JSON.parse(JSON.stringify(po.items || []));
        notify();
      }
      break;
    }

    case 'po-detail-save-edit': {
      const id = target.getAttribute('data-id');
      if (state.poDetailEdit && state.poDetailEdit.id === id) {
        savePODetailEdits(id, state.poDetailEdit.items);
        state.poDetailEdit = null;
        notify();
      }
      break;
    }

    case 'po-detail-toggle-remove': {
      const idx = Number(target.getAttribute('data-idx'));
      if (state.poDetailEdit?.items?.[idx]) {
        state.poDetailEdit.items[idx]._removed = !state.poDetailEdit.items[idx]._removed;
        notify();
      }
      break;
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
      break;
    }

    case 'po-dmd-start-edit':
      if (state.modal) {
        state.modal.editing = true;
        notify();
      }
      break;

    case 'po-dmd-cancel-edit':
      if (state.modal) {
        const po = getRecord('po', state.modal.id);
        state.modal.editItems = JSON.parse(JSON.stringify(state.modal.savedEdits || po?.items || []));
        state.modal.editing = false;
        notify();
      }
      break;

    case 'po-dmd-reset-edit':
      if (state.modal) {
        const po = getRecord('po', state.modal.id);
        state.modal.editItems = JSON.parse(JSON.stringify(po?.items || []));
        state.modal.savedEdits = null;
        notify();
      }
      break;

    case 'po-dmd-save-edit':
      if (state.modal) {
        state.modal.savedEdits = JSON.parse(JSON.stringify(state.modal.editItems || []));
        state.modal.editing = false;
        notify();
      }
      break;

    case 'po-dmd-toggle-remove':
      if (state.modal?.editItems) {
        const it = state.modal.editItems[Number(target.getAttribute('data-idx'))];
        if (it) {
          it._removed = !it._removed;
          notify();
        }
      }
      break;

    case 'po-submit-approval': {
      const m = state.modal;
      if (!(m.comment || '').trim()) {
        addToast({ title: 'Comment Required', message: 'Please enter an Approval Comment.', type: 'error' });
        break;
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
      break;
    }
  }
});

/* ==================== IN-PLACE INPUT SYNC (NO FULL RE-RENDER ON KEYSTROKE) ==================== */
function syncPRCreateUI(tabId, changedEl) {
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

function syncPQCreateUI(tabId) {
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

function syncPOCreateUI(tabId) {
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

function syncPACreateUI(tabId) {
  const form = ensurePAFormState(tabId);
  const canSubmit = Boolean((form.justification || '').trim() && form.proManagerName && form.items.length > 0);
  const submitBtn = document.querySelector(`[data-action="pa-submit-form"][data-tab-id="${tabId}"]`);
  if (submitBtn) submitBtn.disabled = !canSubmit;
}

function syncRowTotalCell(el, total) {
  const row = el.closest('tr');
  if (!row) return;
  const cells = row.querySelectorAll('td');
  // Total price cell is the last or second-to-last cell containing '$'
  for (let i = cells.length - 1; i >= 0; i--) {
    if (cells[i].querySelector('button, input')) continue;
    if (cells[i].textContent.includes('$')) {
      cells[i].textContent = fmtMoney(total, false);
      break;
    }
  }
}

/* ==================== INPUT / CHANGE DELEGATION ==================== */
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
      form.attachments.push({
        name: f.name,
        size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
        uploadedAt: ts,
      });
    });
    notify();
  } else if (act === 'approval-modal-files') {
    const ts = nowTimestamp();
    state.modal.files = Array.from(el.files || []).map((f) => ({
      name: f.name,
      size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
      uploadedAt: ts,
    }));
    notify();
  }
});

// Truncated table cell hover tooltip
(function initTruncatedCellTooltip() {
  const tip = document.createElement('div');
  tip.className = 'ant-cell-tooltip';
  document.body.appendChild(tip);

  let activeTarget = null;
  const hideTip = () => {
    tip.style.display = 'none';
    if (activeTarget && activeTarget.dataset.origTitle !== undefined) {
      activeTarget.setAttribute('title', activeTarget.dataset.origTitle);
      delete activeTarget.dataset.origTitle;
    }
    activeTarget = null;
  };

  document.addEventListener('mouseover', (e) => {
    const td = e.target.closest?.('.data-table tbody td, .line-table tbody td');
    if (!td || td.classList.contains('col-frozen-2') || td.classList.contains('col-frozen-right-opt')) {
      if (activeTarget) hideTip();
      return;
    }
    const candidates = [td, ...td.querySelectorAll('.cell-ellipsis, .cell-stack-main, .cell-stack-sub')];
    const truncEl = candidates.find((el) => el.scrollWidth > el.clientWidth + 1);
    if (!truncEl) {
      if (activeTarget) hideTip();
      return;
    }
    const fullText = (truncEl.getAttribute('title') || td.getAttribute('title') || truncEl.textContent || '').trim();
    if (!fullText) {
      if (activeTarget) hideTip();
      return;
    }
    if (activeTarget && activeTarget !== td) hideTip();
    if (td.hasAttribute('title')) {
      td.dataset.origTitle = td.getAttribute('title');
      td.removeAttribute('title');
    }
    activeTarget = td;
    tip.textContent = fullText;
    tip.style.display = 'block';
    const rect = td.getBoundingClientRect();
    const tipRect = tip.getBoundingClientRect();
    const left = Math.max(8, Math.min(window.innerWidth - tipRect.width - 8, rect.left + Math.min(24, rect.width / 4)));
    const top = rect.top - tipRect.height - 6 >= 8 ? rect.top - tipRect.height - 6 : rect.bottom + 6;
    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(top)}px`;
  });

  document.addEventListener('mouseout', (e) => {
    if (activeTarget && (!e.relatedTarget || !activeTarget.contains(e.relatedTarget))) {
      hideTip();
    }
  });
  window.addEventListener('scroll', hideTip, { passive: true, capture: true });
})();

// Draggable nodes & live bezier edges in View Flow modal
(function initFlowNodeDrag() {
  let drag = null;
  let suppressClickUntil = 0;

  document.addEventListener('pointerdown', (e) => {
    const node = e.target.closest?.('.flow-node.is-draggable');
    if (!node) return;
    const canvas = node.closest('.flow-graph-canvas');
    const svg = canvas?.querySelector('.flow-svg');
    if (!canvas || !svg) return;
    e.preventDefault();
    const tr = window.getComputedStyle(canvas).transform;
    let scale = 1;
    if (tr && tr !== 'none') {
      const m = tr.match(/matrix\(([^,]+)/);
      if (m) scale = parseFloat(m[1]) || 1;
    }
    drag = {
      node,
      canvas,
      svg,
      scale,
      startX: e.clientX,
      startY: e.clientY,
      origX: parseFloat(node.style.left) || 0,
      origY: parseFloat(node.style.top) || 0,
      moved: false,
      edges: JSON.parse(canvas.querySelector('.flow-edges-json')?.textContent || '[]'),
    };
    node.classList.add('is-dragging');
  });

  document.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
    if (dist >= 4) drag.moved = true;
    const dx = (e.clientX - drag.startX) / drag.scale;
    const dy = (e.clientY - drag.startY) / drag.scale;
    const nx = Math.max(4, Math.min(drag.canvas.offsetWidth - drag.node.offsetWidth - 4, drag.origX + dx));
    const ny = Math.max(4, Math.min(drag.canvas.offsetHeight - drag.node.offsetHeight - 4, drag.origY + dy));
    drag.node.style.left = `${Math.round(nx)}px`;
    drag.node.style.top = `${Math.round(ny)}px`;

    const rects = new Map();
    drag.canvas.querySelectorAll('.flow-node[data-flow-id]').forEach((el) => {
      rects.set(el.dataset.flowId, {
        x: parseFloat(el.style.left) || 0,
        y: parseFloat(el.style.top) || 0,
        w: el.offsetWidth,
        h: el.offsetHeight,
      });
    });

    const edgeHtml = [];
    const portHtml = [];
    drag.edges.forEach((ed) => {
      const a = rects.get(ed.from);
      const b = rects.get(ed.to);
      if (!a || !b) return;
      const x1 = a.x + a.w;
      const y1 = a.y + a.h / 2;
      const x2 = b.x;
      const y2 = b.y + b.h / 2;
      const mx = (x2 - x1) * 0.5;
      edgeHtml.push(
        `<path d="M ${x1} ${y1} C ${x1 + mx} ${y1}, ${x2 - mx} ${y2}, ${x2} ${y2}" fill="none" stroke="${ed.active ? '#1677ff' : 'rgba(0,0,0,0.25)'}" stroke-width="${ed.active ? '2' : '1.2'}" ${ed.active ? 'class="flow-dash-anim" stroke-dasharray="5 4"' : ''} />`
      );
      portHtml.push(`<circle cx="${x1}" cy="${y1}" r="2.5" fill="#262626" />`);
      portHtml.push(`<circle cx="${x2}" cy="${y2}" r="2.5" fill="#262626" />`);
    });
    drag.svg.innerHTML = `${edgeHtml.join('')}${portHtml.join('')}`;
  });

  document.addEventListener('pointerup', () => {
    if (drag) {
      if (drag.moved) suppressClickUntil = Date.now() + 250;
      drag.node.classList.remove('is-dragging');
      drag = null;
    }
  });

  document.addEventListener(
    'click',
    (e) => {
      if (Date.now() < suppressClickUntil && e.target.closest?.('.flow-node')) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true
  );
})();

// Initial render
render();
