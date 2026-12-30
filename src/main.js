import { esc, icon } from './icons.js';
import { state, subscribe, notify, getRecord, triggerViewLoading } from './store.js';
import { applyRouteToState, syncUrlFromState } from './router.js';
import {
  renderListSkeletonPage,
  renderDetailSkeletonPage,
  renderFormSkeletonPage,
  renderDrawerSkeletonBody,
} from './components/ui/Skeleton.js';
import {
  renderTopHeader,
  renderPageTabs,
  renderToasts,
  renderFloatingMenu,
  renderColFilterMenu,
  renderAntSelectDropdown,
  renderDateRangePopover,
  renderAttachmentDrawer,
  renderFlowModal,
  renderDiagramModal,
  renderPdfPreviewModal,
  renderConfirmModal,
  renderRoleSwitcherModal,
  renderPRAssignOfficerModal,
} from './components/shell.js';
import { renderHomePage } from './pages/HomePage.js';
import { renderPRListPage } from './pages/pr/PRListPage.js';
import { renderPRFormPage } from './pages/pr/PRFormPage.js';
import { renderPRDetailPage, renderPRDetailBody } from './pages/pr/PRDetailPage.js';
import { renderPRItemPickerModal, renderPRApprovalModal, renderPRAdvFilterModal, renderPRItemSpecDrawer } from './pages/pr/PRModals.js';
import { renderPQListPage } from './pages/pq/PQListPage.js';
import { renderPQFormPage } from './pages/pq/PQFormPage.js';
import { renderPQDetailPage, renderPQDetailBody } from './pages/pq/PQDetailPage.js';
import { renderPQPRPickerModal, renderPQSelectModal, renderPQAdvFilterModal, renderPQAddAddressModal } from './pages/pq/PQModals.js';
import { renderPAListPage } from './pages/pa/PAListPage.js';
import { renderPAFormPage } from './pages/pa/PAFormPage.js';
import { renderPADetailPage, renderPADetailBody } from './pages/pa/PADetailPage.js';
import {
  renderPAVendorModal,
  renderPAVendorColMenu,
  renderPAVendorInfoModal,
  renderPAVendorQuoteModal,
  renderPAApprovalModal,
  renderPAAdvFilterModal,
} from './pages/pa/PAModals.js';
import { renderPOListPage } from './pages/po/POListPage.js';
import { renderPOFormPage } from './pages/po/POFormPage.js';
import { renderPODetailPage, renderPODetailBody } from './pages/po/PODetailPage.js';
import { renderPOPickerModal, renderPOApprovalModal, renderPOAdvFilterModal } from './pages/po/POModals.js';
import { handleGlobalAction } from './actions/globalActions.js';
import { handlePRAction } from './actions/prActions.js';
import { handlePQAction } from './actions/pqActions.js';
import { handlePAAction } from './actions/paActions.js';
import { handlePOAction } from './actions/poActions.js';
import { bindInputAndChangeHandlers } from './actions/inputHandlers.js';

const rootEl = document.getElementById('app');

function renderDrawer(settling = false) {
  const d = state.drawer;
  if (!d) return '';
  if (d.kind === 'attachment') {
    return renderAttachmentDrawer(d.file);
  }
  if (d.kind === 'pr-item-spec') {
    return renderPRItemSpecDrawer(d);
  }
  if (d.kind === 'quickview') {
    const rec = getRecord(d.module, d.id);
    if (!rec) return '';
    const isDrawerLoading =
      state.loadingDrawer && state.loadingDrawer.module === d.module && state.loadingDrawer.id === d.id;
    const body = isDrawerLoading
      ? renderDrawerSkeletonBody()
      : d.module === 'pr'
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
          <div class="drawer-body${settling && !isDrawerLoading ? ' is-drawer-settling' : ''}">${body}</div>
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

const MODULE_PAGES = {
  pr: { list: renderPRListPage, create: renderPRFormPage, detail: renderPRDetailPage },
  pq: { list: renderPQListPage, create: renderPQFormPage, detail: renderPQDetailPage },
  pa: { list: renderPAListPage, create: renderPAFormPage, detail: renderPADetailPage },
  po: { list: renderPOListPage, create: renderPOFormPage, detail: renderPODetailPage },
};

function renderActiveModule(settling = false) {
  if (state.module === 'home') return renderHomePage();

  const mod = state.module;
  const tabs = state.tabs[mod];
  const activeTab = tabs.find((t) => t.id === state.activeTab[mod]) || tabs[0];
  const lv = state.loadingView;

  let bodyHtml = '';
  if (lv && lv.mod === mod && lv.tabId === activeTab?.id) {
    if (lv.kind === 'create') bodyHtml = renderFormSkeletonPage(mod);
    else if (lv.kind === 'detail') bodyHtml = renderDetailSkeletonPage(mod);
    else bodyHtml = renderListSkeletonPage(mod);
  } else {
    const pageRenderers = MODULE_PAGES[mod];
    const renderer = pageRenderers?.[activeTab?.type];
    bodyHtml = renderer ? renderer(activeTab) : '';
    if (settling && bodyHtml) {
      bodyHtml = bodyHtml.replace('class="screen-content', 'class="screen-content is-view-settling');
    }
  }

  return `${renderPageTabs(mod)}${bodyHtml}`;
}

function getCurrentRouteKey() {
  const mod = state.module || 'home';
  const tabId = mod === 'home' ? '' : (state.activeTab?.[mod] || '');
  const tabs = mod === 'home' ? [] : (state.tabs?.[mod] || []);
  const tab = tabs.find((t) => t.id === tabId);
  return `${mod}|${tabId}|${tab?.type || ''}|${tab?.recordId || ''}`;
}

let lastModalType = null;
let lastDrawerKind = null;
let lastAdvMod = null;
let lastDrOpen = false;
let lastSyncedRouteKey = null;
let lastWasViewLoading = false;
let lastWasDrawerLoading = false;

function render() {
  const curRouteKey = getCurrentRouteKey();
  if (lastSyncedRouteKey !== null && curRouteKey !== lastSyncedRouteKey) {
    lastSyncedRouteKey = curRouteKey;
    syncUrlFromState();
  }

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
  document.querySelectorAll('.table-scroll, .screen-content.is-expanded, #ant-select-dropdown').forEach((el) => {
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

  const isViewSettling = lastWasViewLoading && !state.loadingView;
  const isDrawerSettling = lastWasDrawerLoading && !state.loadingDrawer;
  lastWasViewLoading = Boolean(state.loadingView);
  lastWasDrawerLoading = Boolean(state.loadingDrawer);

  rootEl.innerHTML = `
    <div class="app-shell ${shellFlags}">
      ${renderTopHeader()}
      ${renderActiveModule(isViewSettling)}
      ${renderFloatingMenu()}
      ${renderColFilterMenu()}
      ${renderAdvFilterPopover()}
      ${renderDateRangePopover()}
      ${renderAntSelectDropdown()}
      ${renderPAVendorColMenu()}
      ${renderDrawer(isDrawerSettling)}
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

  const savedSelectDrop = document.getElementById('ant-select-dropdown');
  if (savedSelectDrop && scrollers['ant-select-dropdown']) {
    savedSelectDrop.scrollLeft = scrollers['ant-select-dropdown'].left;
    savedSelectDrop.scrollTop = scrollers['ant-select-dropdown'].top;
  }

  document.querySelectorAll('.table-scroll').forEach((el) => {
    if (el.id && scrollers[el.id]) {
      el.scrollLeft = scrollers[el.id].left;
      el.scrollTop = scrollers[el.id].top;
    }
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
    el.addEventListener('scroll', syncShadow, { passive: true });
    window.addEventListener(
      'resize',
      () => {
        maxScroll = getMaxX();
        syncShadow();
      },
      { passive: true }
    );
  });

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

  window.scrollTo(winScrollX, winScrollY);
  initStickyTableHeaders();
  syncWindowScrollUI();
  syncFlowGraphScale();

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

function syncFloatingTableHeaders() {
  const sticky = document.getElementById('sticky-controls');
  const isExpanded = Boolean(document.querySelector('.screen-content.is-expanded'));
  const pageTabsBar = document.querySelector('.page-tabs-bar');
  const tabsH = !isExpanded && pageTabsBar ? pageTabsBar.offsetHeight : 0;
  const baseTop = isExpanded ? 0 : 35 + tabsH;
  if (sticky) sticky.style.top = `${baseTop}px`;
  const headTop = sticky ? baseTop + sticky.offsetHeight : baseTop;
  document.documentElement.style.setProperty('--sticky-head-top', `${headTop}px`);

  document.querySelectorAll('.table-outer').forEach((outer) => {
    const floatEl = outer.querySelector(':scope > .table-sticky-float');
    const scrollEl = outer.querySelector(':scope > .table-scroll');
    if (!floatEl || !scrollEl) return;
    if (floatEl.scrollLeft !== scrollEl.scrollLeft) floatEl.scrollLeft = scrollEl.scrollLeft;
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
  if (sticky) sticky.style.top = `${baseTop}px`;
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
    if (floatH > 0) floatEl.style.marginBottom = `-${floatH}px`;

    let activeDriver = null;
    let clearDriverTimer = 0;
    const syncScrollX = (source, target, name) => {
      if (activeDriver && activeDriver !== name) return;
      activeDriver = name;
      clearTimeout(clearDriverTimer);
      clearDriverTimer = setTimeout(() => {
        activeDriver = null;
      }, 60);
      if (target.scrollLeft !== source.scrollLeft) target.scrollLeft = source.scrollLeft;
    };
    let lastSx = null;
    let lastCr = null;
    scrollEl.addEventListener(
      'scroll',
      () => {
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
      },
      { passive: true }
    );
    floatEl.addEventListener(
      'scroll',
      () => {
        syncScrollX(floatEl, scrollEl, 'head');
      },
      { passive: true }
    );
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

function initTruncatedCellTooltip() {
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
    const td = e.target.closest?.('.data-table tbody td, .line-table tbody td, .activity-row-title, .activity-row-comment-text');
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
    if (activeTarget && (!e.relatedTarget || !activeTarget.contains(e.relatedTarget))) hideTip();
  });
  window.addEventListener('scroll', hideTip, { passive: true, capture: true });
}

function initInfoTooltips() {
  const tip = document.createElement('div');
  tip.className = 'ant-info-tooltip is-top';
  tip.setAttribute('role', 'tooltip');
  document.body.appendChild(tip);

  let activeAnchor = null;
  const hideTip = () => {
    tip.style.display = 'none';
    activeAnchor = null;
  };
  const showTip = (iconEl, hoverRegion) => {
    const text = (iconEl.getAttribute('data-tooltip') || '').trim();
    if (!text) return;
    activeAnchor = hoverRegion;
    tip.textContent = text;
    tip.classList.remove('is-top', 'is-bottom');
    tip.classList.add('is-top');
    tip.style.display = 'block';

    const rect = iconEl.getBoundingClientRect();
    const tipRect = tip.getBoundingClientRect();
    const left = Math.max(8, Math.min(window.innerWidth - tipRect.width - 8, rect.left + rect.width / 2 - tipRect.width / 2));
    let top = rect.top - tipRect.height - 8;
    if (top < 8) {
      top = rect.bottom + 8;
      tip.classList.remove('is-top');
      tip.classList.add('is-bottom');
    }
    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(top)}px`;
  };

  document.addEventListener('mouseover', (e) => {
    const directIcon = e.target.closest?.('[data-tooltip]');
    const labelWithTip = !directIcon ? e.target.closest?.('.form-label')?.querySelector?.('[data-tooltip]') : null;
    const iconEl = directIcon || labelWithTip;
    if (!iconEl) {
      if (activeAnchor) hideTip();
      return;
    }
    const region = directIcon || e.target.closest('.form-label');
    if (activeAnchor !== region) showTip(iconEl, region);
  });

  document.addEventListener('mouseout', (e) => {
    if (activeAnchor && (!e.relatedTarget || !activeAnchor.contains(e.relatedTarget))) {
      hideTip();
    }
  });

  document.addEventListener('focusin', (e) => {
    const iconEl = e.target.closest?.('[data-tooltip]');
    if (iconEl) showTip(iconEl, iconEl);
  });
  document.addEventListener('focusout', () => hideTip());
  window.addEventListener('scroll', hideTip, { passive: true, capture: true });
}

function initFlowNodeDrag() {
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
}

// Keep rich-text selection intact when clicking toolbar buttons
document.addEventListener('mousedown', (e) => {
  if (e.target.closest('.rich-editor-btn, .rich-editor-ant-select, .rich-editor-menu .ant-select-option, .rich-editor-swatch')) {
    e.preventDefault();
  }
});

// Global UI & click event delegation
document.addEventListener('click', (e) => {
  if (!e.target.closest('.rich-editor-dropdown')) {
    document.querySelectorAll('.rich-editor-dropdown.is-open').forEach((d) => d.classList.remove('is-open'));
  }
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

  const target = e.target.closest('[data-action]');
  if (!target) {
    if (changed) notify();
    return;
  }
  const act = target.getAttribute('data-action');
  if (act === 'table-row-click' && e.target.closest('[data-stop-row="true"]')) {
    if (changed) notify();
    return;
  }

  const handled =
    handleGlobalAction(act, target, e) ||
    handlePRAction(act, target, e) ||
    handlePQAction(act, target, e) ||
    handlePAAction(act, target, e) ||
    handlePOAction(act, target, e);

  if (changed && (!handled || e._drawerDismissed || e._menuDismissed)) {
    notify();
  }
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
  } else return;
  notify();
});

document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && state.listFilter[state.module]?.expanded) {
    state.listFilter[state.module].expanded = false;
    notify();
  }
});

// Wire subscriptions, scroll/resize listeners, input handlers & SPA router
subscribe(render);
window.addEventListener('scroll', syncWindowScrollUI, { passive: true });
window.addEventListener('resize', () => {
  syncFloatingTableHeaders();
  syncFlowGraphScale();
}, { passive: true });
window.addEventListener('popstate', () => {
  applyRouteToState(window.location.pathname);
  lastSyncedRouteKey = getCurrentRouteKey();
  render();
});

bindInputAndChangeHandlers();
initTruncatedCellTooltip();
initInfoTooltips();
initFlowNodeDrag();

applyRouteToState(window.location.pathname);
syncUrlFromState({ replace: true });
lastSyncedRouteKey = getCurrentRouteKey();
if (state.module !== 'home') {
  const initTabs = state.tabs[state.module] || [];
  const initTab = initTabs.find((t) => t.id === state.activeTab[state.module]) || initTabs[0];
  if (initTab) triggerViewLoading(state.module, initTab.id, initTab.type, 150);
}
render();
