import {
  ASSETS,
  esc,
  icon,
  fmtMoney,
  nowTimestamp,
  format12hTime,
} from '../icons.js';
import {
  COMPANIES,
  FUNCTIONS,
  BUDGET_CODES,
  UOMS,
  ITEM_CATEGORIES,
  PROCUREMENT_CATEGORIES,
  CATALOG_ITEMS,
  PRESERVICE_TEMPLATES,
  PROCUREMENT_OFFICERS,
} from '../data/seed.js';
import { state, getRecord } from '../store.js';
import { renderCodeCell, renderCodeActionsCell, renderRowRightActionsCell, renderStatusDot, renderActivityTimeline, renderSortHeader, renderFilterHeader, renderPagination, renderAntSelect, renderAdvDateRangeTrigger, renderEmptyState, renderItemFlowToggle, renderItemDocumentFlowRow } from '../components/shell.js';

function formatRelativeTimeAgo(dateStr) {
  if (!dateStr || dateStr === '-') return '';
  let norm = String(dateStr).trim();
  const m12 = norm.match(/^(\d{4}-\d{2}-\d{2})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AP]M)$/i);
  if (m12) {
    let h = Number(m12[2]) % 12;
    if (m12[5].toUpperCase() === 'PM') h += 12;
    norm = `${m12[1]}T${String(h).padStart(2, '0')}:${m12[3]}:${m12[4] || '00'}`;
  } else {
    norm = norm.replace(' ', 'T');
  }
  const ts = Date.parse(norm);
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? '' : 's'} ago`;
  const years = Math.floor(days / 365);
  return `${years} year${years === 1 ? '' : 's'} ago`;
}

function getPRStage(pr) {
  if (!pr || pr.status !== 'Approved' || !pr.assignedOfficer) return null;
  const code = pr.code;
  const po = (state.pos || []).find((o) => o.prSource === code && o.status !== 'Rejected');
  if (po) return { mod: 'po', id: po.id, docCode: po.code, label: 'In PO', color: '#0958d9', bg: '#e6f4ff', border: '#91caff' };
  const pa = (state.pas || []).find((a) => a.prSource === code && a.status !== 'Rejected');
  if (pa) return { mod: 'pa', id: pa.id, docCode: pa.code, label: 'In PA', color: '#0958d9', bg: '#e6f4ff', border: '#91caff' };
  const pq = (state.pqs || []).find((q) => q.source === code && q.status !== 'Voided');
  if (pq) return { mod: 'pq', id: pq.id, docCode: pq.quoteNo, label: 'Quoting', color: '#0958d9', bg: '#e6f4ff', border: '#91caff' };
  return null;
}

function renderPRStageBadge(pr) {
  const st = getPRStage(pr);
  if (!st) return '';
  return `<span style="display:inline-flex;align-items:center;height:20px;padding:0 6px;border-radius:4px;font-size:11px;font-weight:600;color:${st.color};background:${st.bg};border:1px solid ${st.border};white-space:nowrap;margin-left:6px">${esc(st.label)}</span>`;
}

function hasUnseenRedDot(pr, curRole, curName) {
  if (!pr || pr.status !== 'Approved' || getPRStage(pr)) return false;
  if (curRole === 'manager') return !pr.assignedOfficer && !pr.managerSeen;
  if (curRole === 'officer') return pr.assignedOfficer === curName && !pr.officerSeen;
  return false;
}

export function getFilteredPRs() {
  const flt = state.listFilter.pr;
  let rows = [...state.prs];

  // Role-based record visibility
  const curRole = state.currentUser?.role || 'admin';
  const curName = state.currentUser?.name || 'Admin Admin';
  // Draft PRs can only be seen by the requester who drafted them
  rows = rows.filter((r) => r.status !== 'Drafted' || r.requester === curName);
  if (flt.myTask && curRole !== 'requester') {
    rows = rows.filter((r) => r.requester === curName);
  } else if (curRole === 'requester') {
    rows = rows.filter((r) => r.requester === curName);
  } else if (curRole === 'officer') {
    rows = rows.filter((r) => r.assignedOfficer === curName && r.status === 'Approved');
  }

  // Status tab
  if (flt.statusTab === 'Draft') rows = rows.filter((r) => r.status === 'Drafted');
  else if (flt.statusTab === 'Pending') rows = rows.filter((r) => r.status === 'Pending');
  else if (flt.statusTab === 'Approved') rows = rows.filter((r) => r.status === 'Approved');
  else if (flt.statusTab === 'Rejected') rows = rows.filter((r) => r.status === 'Rejected');
  else if (flt.statusTab === 'Closed') rows = rows.filter((r) => r.status === 'Closed');
  else if (flt.statusTab === 'Unassigned') rows = rows.filter((r) => r.status === 'Approved' && !r.assignedOfficer);

  // Search
  const q = (flt.search || '').trim().toLowerCase();
  if (q) {
    rows = rows.filter((r) =>
      [r.formNo, r.code, r.requester, r.bu, r.func, r.reason, r.docNum, r.status, r.sapStatus]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }
  if (flt.company) rows = rows.filter((r) => r.bu === flt.company);
  if (flt.officer) {
    rows = rows.filter((r) => r.assignedOfficer === flt.officer);
  }
  const catList = Array.isArray(flt.category) ? flt.category : flt.category ? [flt.category] : [];
  if (catList.length > 0) rows = rows.filter((r) => catList.includes(r.category));
  if (flt.dateFrom) rows = rows.filter((r) => r.requestedDate && r.requestedDate !== '-' && r.requestedDate >= flt.dateFrom);
  if (flt.dateTo) rows = rows.filter((r) => r.requestedDate && r.requestedDate !== '-' && r.requestedDate <= flt.dateTo);

  // Advanced Filter
  const a = flt.adv || {};
  if (a.requester) rows = rows.filter((r) => r.requester === a.requester);
  if (a.company) rows = rows.filter((r) => r.bu === a.company);
  if (a.func) rows = rows.filter((r) => r.func === a.func);
  if (a.mode) rows = rows.filter((r) => r.mode === a.mode);
  if (a.reqDateFrom) rows = rows.filter((r) => r.requestedDate && r.requestedDate !== '-' && r.requestedDate >= a.reqDateFrom);
  if (a.reqDateTo) rows = rows.filter((r) => r.requestedDate && r.requestedDate !== '-' && r.requestedDate <= a.reqDateTo);
  if (a.prStatus) rows = rows.filter((r) => r.status === a.prStatus);

  // Column header filters
  const cf = flt.colFilters || {};
  for (const [k, v] of Object.entries(cf)) {
    if (v) rows = rows.filter((r) => String(r[k] || '') === v);
  }

  // Sort
  if (flt.sortField && flt.sortDir) {
    const dir = flt.sortDir === 'asc' ? 1 : -1;
    rows.sort((x, y) => {
      let vx = x[flt.sortField] ?? '';
      let vy = y[flt.sortField] ?? '';
      if (flt.sortField === 'totalAmount') {
        return (Number(vx || 0) - Number(vy || 0)) * dir;
      }
      if (flt.sortField === 'srv') {
        return ((vx ? 1 : 0) - (vy ? 1 : 0)) * dir;
      }
      return String(vx).localeCompare(String(vy)) * dir;
    });
  } else {
    rows.sort((a, b) => (b.approvedAt || 0) - (a.approvedAt || 0));
  }

  return rows;
}

export function renderPRList() {
  const flt = state.listFilter.pr;
  const curRoleForCount = state.currentUser?.role || 'admin';
  const curNameForCount = state.currentUser?.name || 'Admin Admin';
  const rows = getFilteredPRs();
  const pendingCount = state.prs.filter(
    (r) => r.status === 'Pending' && (curRoleForCount !== 'requester' || r.requester === curNameForCount)
  ).length;
  const pageSize = flt.pageSize || 20;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const curPage = Math.min(Math.max(1, flt.page), totalPages);
  const pageRows = rows.slice((curPage - 1) * pageSize, curPage * pageSize);

  const advActive = Object.values(flt.adv || {}).some(Boolean);
  const colFilterActive = Object.values(flt.colFilters || {}).some(Boolean);
  const activeDrawerId = state.drawer?.kind === 'quickview' && state.drawer.module === 'pr' ? state.drawer.id : null;
  const curRole = state.currentUser?.role || 'admin';
  const curName = state.currentUser?.name || 'Admin Admin';
  const showRequesterCol = curRole !== 'requester';
  const showOfficerCol = curRole !== 'officer';
  const showCategoryCol = true;
  const showStatusCol = curRole !== 'officer';
  const unseenUnassignedCount = state.prs.filter((p) => hasUnseenRedDot(p, 'manager', curName)).length;
  const unassignedCount = state.prs.filter((p) => p.status === 'Approved' && !p.assignedOfficer).length;
  const prCatSelected = Array.isArray(flt.category) ? flt.category.length > 0 : Boolean(flt.category);

  return `
    <div class="screen-content ${flt.expanded ? 'is-expanded' : ''}" id="screen-content-pr">
      <div class="page-header">
        <div>
          <div class="breadcrumb">
            <span class="breadcrumb-item" data-action="go-home">${icon.home(14)} Procurement</span>
            <span>/</span>
            <span class="breadcrumb-item is-last">Purchase Requisition</span>
          </div>
          <h1 class="page-title">Purchase Requisition</h1>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary" data-action="pr-open-create">
            ${icon.plusCircle(16)}
            <span>Create New PR</span>
          </button>
          <button class="btn btn-text btn-icon" data-action="list-reload" data-mod="pr" title="Refresh list">
            ${icon.reload(15)}
          </button>
          <button class="btn btn-text btn-icon ${flt.expanded ? 'is-active' : ''}" data-action="list-toggle-expand" data-mod="pr" title="${flt.expanded ? 'Exit full view' : 'Expand to full view'}">
            ${flt.expanded ? icon.compress(15) : icon.expand(15)}
          </button>
        </div>
      </div>

      <div class="list-sticky-controls" id="sticky-controls">
        <div class="filter-toolbar">
          <div class="search-box">
            <input type="text" placeholder="Search anything related to PR" value="${esc(flt.search)}" data-action="filter-search" data-mod="pr" />
            <span style="color:var(--color-text-description);display:inline-flex">${icon.search(15)}</span>
          </div>
          ${renderAntSelect({
            id: 'pr-flt-company',
            value: flt.company,
            placeholder: 'BU',
            options: [{ value: '', label: 'All BU' }, ...COMPANIES.map((c) => ({ value: c, label: c }))],
            variant: 'outlined',
            onSelectType: 'filter-select',
            payload: { mod: 'pr', key: 'company' },
            style: 'min-width:105px',
          })}
          ${
            state.currentUser?.role === 'admin' || state.currentUser?.role === 'manager'
              ? renderAntSelect({
                  id: 'pr-flt-officer',
                  value: flt.officer || '',
                  placeholder: 'Procurement Officer',
                  options: [
                    { value: '', label: 'All Officers' },
                    ...PROCUREMENT_OFFICERS.map((o) => ({ value: o, label: o })),
                  ],
                  variant: 'outlined',
                  onSelectType: 'filter-select',
                  payload: { mod: 'pr', key: 'officer' },
                  style: 'min-width:145px',
                })
              : ''
          }
          ${renderAntSelect({
            id: 'pr-flt-category',
            value: flt.category || [],
            placeholder: 'All Categories',
            options: [{ value: '', label: 'All Categories' }, ...PROCUREMENT_CATEGORIES.map((c) => ({ value: c.id, label: c.label }))],
            variant: 'outlined',
            multiple: true,
            onSelectType: 'filter-select',
            payload: { mod: 'pr', key: 'category' },
            style: 'min-width:145px',
          })}
          <button class="date-range-trigger ${flt.dateFrom || flt.dateTo ? 'is-active' : ''}" data-action="open-date-range" data-mod="pr">
            <span>${flt.dateFrom || flt.dateTo ? `${flt.dateFrom || '...'} → ${flt.dateTo || '...'}` : 'Requested Date Range'}</span>
            <span style="color:var(--color-text-description);display:inline-flex">${icon.calendar(14)}</span>
          </button>
          <button class="btn adv-filter-btn" data-action="open-adv-filter" data-mod="pr">
            ${icon.filterOutlined(14)}
            <span>Advanced Filter</span>
            ${advActive ? `<span class="adv-filter-dot"></span>` : ''}
          </button>
          ${
            flt.search || flt.company || flt.officer || prCatSelected || flt.dateFrom || flt.dateTo || advActive || colFilterActive
              ? `<button class="btn btn-text" style="color:var(--color-primary)" data-action="clear-filters" data-mod="pr">Clear filters</button>`
              : ''
          }
        </div>

        ${(() => {
          if (curRole === 'officer') return '';
          const prTabs =
            curRole === 'requester'
              ? ['All', 'Draft', 'Pending', 'Approved', 'Rejected', 'Closed']
              : ['All', 'Pending', 'Approved', 'Rejected', 'Closed'];
          return `<div class="status-tabs">
            ${prTabs
              .map(
                (tab) => `
              <button class="status-tab ${flt.statusTab === tab ? 'is-active' : ''}" data-action="status-tab" data-mod="pr" data-tab="${tab}">
                <span>${tab}</span>
                ${tab === 'Pending' && pendingCount > 0 ? `<span class="tab-badge">${pendingCount}</span>` : ''}
              </button>`
              )
              .join('')}
          </div>`;
        })()}

        <div class="table-top-bar">
          ${
            curRole === 'admin' || curRole === 'manager'
              ? `<div class="task-btn-group">
                  <button class="btn adv-filter-btn my-task-btn ${flt.myTask ? 'is-active' : ''}" data-action="toggle-my-task" data-mod="pr">
                    ${icon.form(14)}
                    <span>My Task</span>
                  </button>
                  <button class="btn adv-filter-btn my-task-btn ${flt.statusTab === 'Unassigned' ? 'is-active' : ''}" data-action="status-tab" data-mod="pr" data-tab="${flt.statusTab === 'Unassigned' ? 'All' : 'Unassigned'}">
                    <span>Unassigned</span>
                    ${unassignedCount > 0 ? `<span class="tab-badge">${unassignedCount}</span>` : ''}
                  </button>
                </div>`
              : curRole === 'officer'
              ? `<button class="btn adv-filter-btn my-task-btn ${flt.myTask ? 'is-active' : ''}" data-action="toggle-my-task" data-mod="pr">
                  ${icon.form(14)}
                  <span>My Task</span>
                </button>`
              : '<span></span>'
          }
          ${renderPagination('pr', rows.length, flt)}
        </div>
      </div>

      <div class="table-outer">
        <div class="table-scroll" id="table-scroll-pr">
          <table class="data-table pr-data-table">
            <colgroup>
              <col style="width:152px" />
              ${showRequesterCol ? '<col style="width:152px" />' : ''}
              <col style="width:350px" />
              ${showOfficerCol ? '<col style="width:172px" />' : ''}
              ${showStatusCol ? '<col style="width:116px" />' : ''}
              <col style="width:62px" />
              ${showCategoryCol ? `<col style="width:${Math.min(245, Math.max(105, Math.round(Math.max(8, ...pageRows.map((r) => String(r.category || '-').length)) * 7.8 + 34)))}px" />` : ''}
              <col style="width:128px" />
              <col style="width:136px" />
              <col style="width:124px" />
              <col style="width:62px" />
              <col style="width:126px" />
              <col style="width:96px" />
            </colgroup>
            <thead>
              <tr>
                <th class="col-frozen-2">${renderSortHeader('pr', 'formNo', 'PR #')}</th>
                ${showRequesterCol ? `<th>${renderFilterHeader('pr', 'requester', 'Requester')}</th>` : ''}
                <th>Summary</th>
                ${showOfficerCol ? `<th>${renderFilterHeader('pr', 'assignedOfficer', 'Procurement Officer')}</th>` : ''}
                ${showStatusCol ? `<th>${renderFilterHeader('pr', 'status', 'PR Status')}</th>` : ''}
                <th>BU</th>
                ${showCategoryCol ? `<th>${renderFilterHeader('pr', 'category', 'Category')}</th>` : ''}
                <th>${renderSortHeader('pr', 'totalAmount', 'Total Amount', { align: 'right' })}</th>
                <th>${renderSortHeader('pr', 'requestedDate', 'Requested Date')}</th>
                <th>${renderSortHeader('pr', 'expectedDt', 'Expected Date')}</th>
                <th class="cell-center">${renderSortHeader('pr', 'srv', 'Srv', { align: 'center' })}</th>
                <th>${renderSortHeader('pr', 'sapStatus', 'SAP Status')}</th>
                <th class="col-frozen-right-opt"></th>
              </tr>
            </thead>
            <tbody>
              ${
                pageRows.length === 0
                  ? `<tr><td colspan="${9 + (showRequesterCol ? 1 : 0) + (showOfficerCol ? 1 : 0) + (showCategoryCol ? 1 : 0) + (showStatusCol ? 1 : 0)}" style="padding:0">${renderEmptyState(
                      flt.myTask ? 'No Purchase Requisition create in your task yet.' : 'No Purchase Requisition records match your filter.',
                      {
                        compact: true,
                        actionHtml: flt.myTask
                          ? `<button type="button" class="btn" data-action="new-tab-create" data-mod="pr">${icon.plus(14)}<span>Create New PR</span></button>`
                          : '',
                      }
                    )}</td></tr>`
                  : pageRows
                      .map((r, idx) => {
                        const isSel = activeDrawerId === r.id;
                        const isMenuOpen = state.rowMenu?.module === 'pr' && state.rowMenu?.id === r.id;

                        return `
                          <tr class="${isSel ? 'is-row-selected' : ''}" data-action="table-row-click" data-mod="pr" data-id="${esc(r.id)}">
                            <td class="col-frozen-2">
                              ${renderCodeCell('pr', r.id, r.formNo, { allowCopy: r.status !== 'Drafted' })}
                            </td>
                            ${showRequesterCol ? `<td title="${esc(r.requester)}">${esc(r.requester)}</td>` : ''}
                            <td title="${esc(r.reason || '')}">${esc(r.reason || '-')}</td>
                            ${
                              showOfficerCol
                                ? `<td data-stop-row="true">
                                    ${
                                      r.status === 'Pending' || r.status === 'Rejected' || r.status === 'Drafted'
                                        ? `<span style="color:rgba(0,0,0,0.45)">N/A</span>`
                                        : r.status === 'Approved' && (curRole === 'admin' || curRole === 'manager')
                                        ? r.assignedOfficer
                                          ? `<button type="button" class="btn btn-text" style="padding:0;height:auto;min-height:22px;gap:0;font-size:14px;line-height:22px;display:inline-flex;flex-direction:column;align-items:flex-start;text-align:left;color:var(--color-text)" data-action="pr-open-assign-officer" data-id="${esc(r.id)}" title="Assign Procurement Officer">
                                              <span class="cell-stack"><span class="cell-stack-main">${esc(r.assignedOfficer)}</span><span class="cell-stack-sub">Assigned by ${esc(r.assignedBy || 'Chann Vicheka')}</span></span>
                                            </button>`
                                          : `<button type="button" class="assign-officer-btn" data-action="pr-open-assign-officer" data-id="${esc(r.id)}" title="Assign Procurement Officer">
                                              ${icon.form(12)}
                                              <span>Unassigned</span>
                                            </button>`
                                        : r.assignedOfficer
                                        ? curRole === 'requester'
                                          ? `<span>${esc(r.assignedOfficer)}</span>`
                                          : `<div class="cell-stack"><div class="cell-stack-main">${esc(r.assignedOfficer)}</div><div class="cell-stack-sub">Assigned by ${esc(r.assignedBy || 'Chann Vicheka')}</div></div>`
                                        : `<span style="color:rgba(0,0,0,0.45)">Pending Assignment</span>`
                                    }
                                  </td>`
                                : ''
                            }
                            ${showStatusCol ? `<td>${renderStatusDot(r.status)}</td>` : ''}
                            <td>${esc(r.bu)}</td>
                            ${showCategoryCol ? `<td title="${esc(r.category || '-')}"><strong style="font-weight:600">${esc(r.category || '-')}</strong></td>` : ''}
                            <td class="cell-amount">${fmtMoney(r.totalAmount, true)}</td>
                            <td>${(() => {
                              const ago = formatRelativeTimeAgo(r.requestedDateTime || r.requestedDate);
                              return `<div class="cell-stack"><div class="cell-stack-main">${esc(r.requestedDate)}</div>${ago ? `<div class="cell-stack-sub">${esc(ago)}</div>` : ''}</div>`;
                            })()}</td>
                            <td class="cell-muted">${esc(r.expectedDt)}</td>
                            <td class="cell-center">
                              ${r.srv ? `<span style="color:var(--color-text);font-weight:700;display:inline-flex;align-items:center;justify-content:center">${icon.check(13)}</span>` : ''}
                            </td>
                            <td data-stop-row="true">
                              <div class="sap-cell">
                                ${
                                  r.status === 'Pending' || r.status === 'Drafted' || r.status === 'Rejected'
                                    ? `<span style="color:rgba(0,0,0,0.45)">N/A</span>`
                                    : r.sapStatus === 'Posted'
                                    ? renderStatusDot('Posted', null, { blackText: true })
                                    : r.sapStatus === 'Failed'
                                    ? renderStatusDot('Failed', null, { blackText: true })
                                    : `<span></span><button class="sap-upload-btn" data-action="pr-post-sap" data-id="${esc(r.id)}" title="Post to SAP">${icon.upload(16)}</button>`
                                }
                              </div>
                            </td>
                            <td class="col-frozen-right-opt" data-stop-row="true">
                              ${renderRowRightActionsCell('pr', r.id, { isMenuOpen })}
                            </td>
                          </tr>
                        `;
                      })
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

/* ==================== PR CREATE / EDIT FORM ==================== */
export function ensurePRFormState(tabId, initialData = null) {
  if (!state.forms[tabId]) {
    state.forms[tabId] = initialData
      ? JSON.parse(JSON.stringify(initialData))
      : {
          company: '',
          expectedDate: '',
          budgetCodeRequired: false,
          reason: '',
          remark: '',
          mode: 'Item',
          items: [],
          attachments: [],
          editId: null,
        };
  }
  return state.forms[tabId];
}

export function renderPRCreate(tab) {
  const form = ensurePRFormState(tab.id, tab.initialForm || null);
  const isEdit = Boolean(form.editId);
  const reasonChars = (form.reason || '').length;
  const remarkChars = (form.remark || '').length;
  const totalAmount = (form.items || []).reduce(
    (sum, it) => sum + Number(it.qty || 0) * Number(it.unitPrice || 0),
    0
  );

  const hasAny = Boolean(
    form.company || form.expectedDate || (form.reason || '').trim() || (form.items || []).length
  );
  const isPreService = form.mode === 'Pre-Service';
  const canSubmit = Boolean(
    form.company &&
      form.expectedDate &&
      (form.reason || '').trim().length > 0 &&
      (form.items || []).length > 0 &&
      (!isPreService || form.items.every((it) => Boolean((it.name || '').trim()))) &&
      (!form.budgetCodeRequired || form.items.every((it) => Boolean(it.budgetCode)))
  );

  return `
    <div class="screen-content">
      <div class="page-header create-sticky-header" id="create-sticky-header" style="margin-bottom:16px">
        <div>
          <div class="breadcrumb">
            <span class="breadcrumb-item" data-action="go-home">${icon.home(14)} Procurement</span>
            <span>/</span>
            <span class="breadcrumb-item" data-action="switch-tab" data-mod="pr" data-tab-id="pr-list">Purchase Requisition</span>
            <span>/</span>
            <span class="breadcrumb-item is-last">${isEdit ? `Edit ${esc(form.editId)}` : 'Create New PR'}</span>
          </div>
          <h1 class="page-title">${isEdit ? `Edit Purchase Requisition (${esc(form.editId)})` : 'Create New Purchase Requisition'}</h1>
        </div>
        <div class="page-actions">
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
        </div>
      </div>

      <div class="form-grid-3">
        <div>
          <div class="form-field">
            <label class="form-label"><span class="req">*</span> Company <span style="color:var(--color-text-description)" title="Select requisitioning entity">${icon.infoCircle(13)}</span></label>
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
              <label class="form-label"><span class="req">*</span> Expected Date <span style="color:var(--color-text-description)" title="Expected delivery date">${icon.infoCircle(13)}</span></label>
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
              <label class="form-label"><span class="req">*</span> Budget Code Required <span style="color:var(--color-text-description)" title="Enable if line items require budget code assignment">${icon.infoCircle(13)}</span></label>
              <div style="padding-top:4px">
                <button type="button" class="switch ${form.budgetCodeRequired ? 'is-on' : ''}" data-action="pr-toggle-budget" data-tab-id="${esc(tab.id)}" aria-pressed="${form.budgetCodeRequired}">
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

/* ==================== PR DETAIL & QUICK VIEW ==================== */
export function renderPRDetailBody(pr, { isDrawer = false } = {}) {
  const subKey = isDrawer ? `drawer:pr:${pr.id}` : `pr:${pr.id}`;
  const activeSub = state.detailSubTab[subKey] || 'form';

  const curRole = state.currentUser?.role || 'admin';
  const isAdmin = curRole === 'admin';
  const canClaim = isAdmin && pr.status === 'Pending' && !pr.claimedBy;
  const isClaimed = isAdmin && pr.status === 'Pending' && Boolean(pr.claimedBy);
  const canAssignOfficer = pr.status === 'Approved' && (curRole === 'manager' || isAdmin);

  return `
    ${
      !isDrawer
        ? `<div class="page-header" style="margin-bottom:16px">
            <div>
              <div class="breadcrumb">
                <span class="breadcrumb-item" data-action="go-home">${icon.home(14)} Procurement</span>
                <span>/</span>
                <span class="breadcrumb-item" data-action="switch-tab" data-mod="pr" data-tab-id="pr-list">Purchase Requisition</span>
                <span>/</span>
                <span class="breadcrumb-item is-last">${esc(pr.status === 'Drafted' ? 'Drafted' : pr.code)}</span>
              </div>
              <div class="page-title-row">
                <h1 class="page-title">${esc(pr.status === 'Drafted' ? 'Drafted' : pr.code)}</h1>
                ${pr.status !== 'Drafted' ? `<button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(pr.code)}" title="Copy PR number">${icon.copy(14)}</button>` : ''}
                ${renderStatusDot(pr.status)}
              </div>
              <div style="display:flex;align-items:center;gap:6px;font-size:13px;color:var(--color-text-secondary);margin-top:4px;flex-wrap:wrap">
                ${icon.calendar(13)}
                <span>Requested Date <strong>${esc(format12hTime(pr.requestedDateTime || pr.requestedDate))}</strong>${(() => {
                  const ago = formatRelativeTimeAgo(pr.requestedDateTime || pr.requestedDate);
                  return ago ? ` <span style="color:var(--color-text-description)">(${esc(ago)})</span>` : '';
                })()}</span>
                ${
                  state.currentUser?.role === 'officer' || state.currentUser?.role === 'manager'
                    ? `<span>· Assigned to <strong>${esc(pr.assignedOfficer || 'Unassigned')}</strong></span>`
                    : ''
                }
              </div>
              ${
                isClaimed
                  ? `<div class="claim-banner" style="margin-top:8px"><img src="${ASSETS.avatarAdmin}" alt="" /><span>You have claimed this task.</span></div>`
                  : ''
              }
            </div>
            <div class="page-actions">
              ${
                canClaim
                  ? `<button class="btn btn-primary" data-action="pr-confirm-claim" data-id="${esc(pr.id)}">${icon.checkCircle(14)} Claim</button>`
                  : ''
              }
              ${
                isClaimed
                  ? `<button class="btn btn-text-primary" data-action="pr-confirm-unclaim" data-id="${esc(pr.id)}">${icon.close(12)} Unclaim</button>
                     <button class="btn btn-danger-outline" data-action="pr-open-approval" data-id="${esc(pr.id)}" data-mode="reject">${icon.closeCircle(14)} Reject</button>
                     <button class="btn btn-primary" data-action="pr-open-approval" data-id="${esc(pr.id)}" data-mode="propose">${icon.checkCircle(14)} Propose</button>`
                  : ''
              }
              ${
                canAssignOfficer
                  ? `<button class="btn btn-primary" data-action="pr-open-assign-officer" data-id="${esc(pr.id)}">${icon.user(14)} ${pr.assignedOfficer ? 'Reassign Officer' : 'Assign Officer'}</button>`
                  : ''
              }
              <button class="btn" data-action="row-menu-action" data-menu-act="view-flow" data-mod="pr" data-id="${esc(pr.id)}" title="View Flow" aria-label="View Flow">
                ${icon.partition(14)}<span>View Flow</span>
              </button>
              <button class="btn btn-icon" data-action="open-row-menu" data-mod="pr" data-id="${esc(pr.id)}" title="More actions">
                ${icon.ellipsis(14)}
              </button>
            </div>
          </div>`
        : `<div style="margin-bottom:14px">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
              <div class="page-title-row">
                <h2 style="margin:0;font-size:20px;font-weight:700">
                  <span class="cell-link" data-action="drawer-open-full" data-mod="pr" data-id="${esc(pr.id)}" title="Open Detail Page">${esc(pr.status === 'Drafted' ? 'Drafted' : pr.code)}</span>
                </h2>
                ${pr.status !== 'Drafted' ? `<button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(pr.code)}" title="Copy">${icon.copy(13)}</button>` : ''}
                ${renderStatusDot(pr.status)}
              </div>
              <div class="page-actions">
                ${
                  canClaim
                    ? `<button class="btn btn-primary" data-action="pr-confirm-claim" data-id="${esc(pr.id)}">${icon.checkCircle(14)} Claim</button>`
                    : ''
                }
                ${
                  isClaimed
                    ? `<button class="btn btn-text-primary" data-action="pr-confirm-unclaim" data-id="${esc(pr.id)}">${icon.close(12)} Unclaim</button>
                       <button class="btn btn-danger-outline" data-action="pr-open-approval" data-id="${esc(pr.id)}" data-mode="reject">${icon.closeCircle(14)} Reject</button>
                       <button class="btn btn-primary" data-action="pr-open-approval" data-id="${esc(pr.id)}" data-mode="propose">${icon.checkCircle(14)} Propose</button>`
                    : ''
                }
                ${
                canAssignOfficer
                  ? `<button class="btn btn-primary" data-action="pr-open-assign-officer" data-id="${esc(pr.id)}">${icon.user(14)} ${pr.assignedOfficer ? 'Reassign Officer' : 'Assign Officer'}</button>`
                  : ''
              }
              <button class="btn" data-action="row-menu-action" data-menu-act="view-flow" data-mod="pr" data-id="${esc(pr.id)}" title="View Flow" aria-label="View Flow">
                  ${icon.partition(14)}<span>View Flow</span>
                </button>
                <button class="btn btn-icon" data-action="open-row-menu" data-mod="pr" data-id="${esc(pr.id)}" title="More actions">
                  ${icon.ellipsis(14)}
                </button>
              </div>
            </div>
            <div style="font-size:13px;color:var(--color-text-secondary);margin-top:4px;display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <span>Requested Date <strong>${esc(format12hTime(pr.requestedDateTime || pr.requestedDate))}</strong>${(() => {
                const ago = formatRelativeTimeAgo(pr.requestedDateTime || pr.requestedDate);
                return ago ? ` <span style="color:var(--color-text-description)">(${esc(ago)})</span>` : '';
              })()}</span>
              ${
                state.currentUser?.role === 'officer' || state.currentUser?.role === 'manager'
                  ? `<span>· Assigned to <strong>${esc(pr.assignedOfficer || 'Unassigned')}</strong></span>`
                  : ''
              }
            </div>
            ${
              isClaimed
                ? `<div class="claim-banner" style="margin-top:8px"><img src="${ASSETS.avatarAdmin}" alt="" /><span>You have claimed this task.</span></div>`
                : ''
            }
          </div>`
    }

    <div class="detail-top-grid" style="${!((pr.status === 'Approved' && pr.assignedOfficer) || pr.status === 'Pending') ? 'grid-template-columns:1fr' : ''}">
      <div class="info-card">
        <div class="info-kv-grid">
          <div class="info-k info-k-bar"><strong>Requester</strong></div>
          <div>${esc(pr.requester)} ${esc(pr.requesterId)} ${esc(pr.requesterRole)}</div>

          <div class="info-k info-k-muted">Company / Function :</div>
          <div class="info-v-muted">${esc(pr.func)}, ${esc(pr.bu)}</div>

          <div class="info-k">Expected Date :</div>
          <div class="info-v-muted">${esc(pr.expectedDt)}</div>

          <div class="info-k">Contact :</div>
          <div><a href="tel:${esc(pr.requesterPhone)}">${icon.phone(12)} ${esc(pr.requesterPhone)}</a></div>
        </div>
      </div>

      ${
        pr.status === 'Approved' && pr.assignedOfficer
          ? (() => {
              const officerPhones = {
                'Kong Seyha': '092112233',
                'Dav Lina': '093445566',
                'Um Phanith': '017889900',
              };
              const officerPhone = officerPhones[pr.assignedOfficer] || '092112233';
              const assignedDate = pr.assignedOfficerDate || pr.taskEndDate || pr.requestedDateTime || '';
              return `<div class="info-card">
                <div class="info-kv-grid">
                  <div class="info-k info-k-bar"><strong>Procurement Officer</strong></div>
                  <div>${esc(pr.assignedOfficer)}</div>

                  <div class="info-k">Assigned date :</div>
                  <div class="info-v-muted">${esc(format12hTime(assignedDate))}</div>

                  <div class="info-k">Contact :</div>
                  <div><a href="tel:${esc(officerPhone)}">${icon.phone(12)} ${esc(officerPhone)}</a></div>
                </div>
              </div>`;
            })()
          : pr.status === 'Pending'
          ? `<div class="info-card">
              <div class="info-kv-grid">
                <div class="info-k info-k-bar"><strong>Sub Function Propose</strong></div>
                <div>
                  Assigned to ${esc(pr.assignedTo)} &nbsp;
                  <span class="status-dot-wrap"><span class="status-dot dot-green"></span><span class="text-status-green">Active</span></span>
                </div>

                <div class="info-k">Task Started Date</div>
                <div class="info-v-muted">${esc(format12hTime(pr.taskStartedDate))}</div>

                <div class="info-k">Task End Date</div>
                <div class="info-v-muted">${esc(format12hTime(pr.taskEndDate))}</div>
              </div>
            </div>`
          : ''
      }
    </div>

    <div class="detail-tabs">
      ${[
        { key: 'form', label: 'Requisition Form', ic: icon.form(14) },
        { key: 'activities', label: 'Activities', ic: icon.unorderedList(14) },
        { key: 'attachment', label: 'Attachment', ic: icon.paperclip(14) },
      ]
        .map(
          (t) => `
        <button class="detail-tab ${activeSub === t.key ? 'is-active' : ''}" data-action="set-detail-subtab" data-sub-key="${esc(subKey)}" data-val="${t.key}">
          ${t.ic}<span>${t.label}</span>
        </button>`
        )
        .join('')}
    </div>

    ${
      activeSub === 'form'
        ? `
      <div class="split-reason-card">
        <div class="split-reason-col">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:8px">Summary</div>
          <div style="color:var(--color-text)">${esc(pr.reason)}</div>
        </div>
        <div class="split-reason-col">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:8px">Requisition Detail</div>
          <div style="display:grid;grid-template-columns:160px 28px 80px 1fr;gap:8px;align-items:center">
            <span>Budget Code Required</span>
            <span class="srv-check-box ${pr.budgetCodeRequired ? '' : 'is-muted'}">${pr.budgetCodeRequired ? icon.check(10) : ''}</span>
            <span style="color:var(--color-text-secondary)">Remark</span>
            <span style="color:var(--color-text-description)">${esc(pr.remark || 'No remark added')}</span>

            <span>Service</span>
            <span class="srv-check-box ${pr.srv ? '' : 'is-muted'}" style="${pr.srv ? '' : 'background:#f5f5f5;border:1px solid #d9d9d9'}">${pr.srv ? icon.check(10) : ''}</span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>

      <div class="section-card">
        ${(() => {
          const canManageClose = (curRole === 'manager' || curRole === 'officer' || isAdmin) && (pr.status === 'Approved' || pr.status === 'Closed');
          return `
        <table class="line-table">
          <thead>
            <tr>
              <th style="width:36px"></th>
              <th style="width:40px"></th>
              <th style="width:80px">Company</th>
              <th style="width:140px">${pr.mode === 'Pre-Service' || pr.srv ? 'Service' : 'Item Code'}</th>
              <th>Description</th>
              <th style="width:65px">Qty</th>
              <th style="width:80px">UoM</th>
              <th style="width:105px;text-align:right">Unit Price</th>
              <th style="width:115px">Budget Code</th>
              <th style="width:115px;text-align:right">Total Price</th>
              ${canManageClose ? '<th style="width:84px;text-align:center"></th>' : ''}
            </tr>
          </thead>
          <tbody>
            ${
              pr.items.length === 0
                ? `<tr><td colspan="${canManageClose ? 11 : 10}" style="text-align:center;padding:24px;color:var(--color-text-description)">No items added yet.</td></tr>`
                : pr.items
                    .map((it, idx) => {
                      const isRowClosed = Boolean(it.closed) || pr.status === 'Closed';
                      return `
                  <tr style="${isRowClosed ? 'background:#fafafa;opacity:0.7' : ''}">
                    <td style="text-align:center">${renderItemFlowToggle(`pr:${pr.id}:${idx}`)}</td>
                    <td style="text-align:center">${idx + 1}</td>
                    <td>${esc(it.company || pr.bu)}</td>
                    <td>
                      ${it.code && pr.mode !== 'Pre-Service' ? `<div style="font-size:12px;color:var(--color-text-description)">${esc(it.code)}</div>` : ''}
                      <div style="font-weight:700">${esc(it.name)}</div>
                    </td>
                    <td>${esc(it.description)}</td>
                    <td>${it.qty}</td>
                    <td>${esc(it.uom)}</td>
                    <td style="text-align:right">${fmtMoney(it.unitPrice, false)}</td>
                    <td>${esc(it.budgetCode || '-')}</td>
                    <td style="text-align:right;font-weight:500">${fmtMoney(it.totalPrice, false)}</td>
                    ${
                      canManageClose
                        ? `<td style="text-align:center">${
                            isRowClosed
                              ? renderStatusDot('Closed')
                              : pr.status === 'Approved'
                              ? `<button type="button" class="btn-icon-sm btn-text" style="color:#8c8c8c" data-action="pr-confirm-close-item" data-id="${esc(pr.id)}" data-idx="${idx}" title="Close item row">${icon.closeCircle(15)}</button>`
                              : ''
                          }</td>`
                        : ''
                    }
                  </tr>
                  ${renderItemDocumentFlowRow({ mod: 'pr', rec: pr, item: it, idx, colSpan: canManageClose ? 11 : 10 })}`;
                    })
                    .join('')
            }
          </tbody>
        </table>`;
        })()}
        <div class="line-table-footer">
          <span></span>
          <div style="display:flex;align-items:center;gap:16px">
            <span style="color:var(--color-text-secondary)">Total Amount</span>
            <strong style="font-size:16px">${fmtMoney(pr.totalAmount, false)}</strong>
          </div>
        </div>
      </div>
    `
        : activeSub === 'activities'
        ? renderActivityTimeline(pr.activities)
        : `
      <div class="detail-attachment-pane">
        ${
          !pr.attachments || pr.attachments.length === 0
            ? renderEmptyState('No attachments')
            : pr.attachments
                .map(
                  (f) => `
              <div>
                <a href="#" data-action="preview-attachment" data-name="${esc(f.name)}" data-size="${esc(f.size)}" data-time="${esc(format12hTime(f.uploadedAt))}" style="display:inline-flex;align-items:center;gap:6px;font-weight:500">
                  ${icon.paperclip(14)} ${esc(f.name)}
                </a>
                <div style="font-size:12px;color:var(--color-text-description);margin-top:3px">
                  ${icon.calendar(12)} Uploaded ${esc(format12hTime(f.uploadedAt))}
                </div>
              </div>`
                )
                .join('')
        }
      </div>
    `
    }
  `;
}

export function renderPRDetail(tab) {
  const pr = getRecord('pr', tab.recordId);
  if (!pr) {
    return `<div class="screen-content"><p>Record not found.</p></div>`;
  }
  return `<div class="screen-content">${renderPRDetailBody(pr, { isDrawer: false })}</div>`;
}

/* ==================== PR MODALS ==================== */
export function renderPRItemPickerModal(modal) {
  const tabId = modal.tabId;
  const form = ensurePRFormState(tabId);
  const picker = modal.picker;

  const isPreServiceMode = form.mode === 'Pre-Service';
  const sourceList = isPreServiceMode
    ? PRESERVICE_TEMPLATES
    : CATALOG_ITEMS.filter((it) => (picker.kind === 'Service' ? it.kind === 'Service' : it.kind === 'Item'));

  const activeCatObj = ITEM_CATEGORIES.find((c) => c.id === picker.category);
  const subCats = !isPreServiceMode && activeCatObj?.subCategories ? activeCatObj.subCategories : [];
  const q = (picker.search || '').trim().toLowerCase();
  const filtered = sourceList.filter((it) => {
    if (!isPreServiceMode && picker.category && picker.category !== 'Items' && it.category !== picker.category) {
      return false;
    }
    if (!isPreServiceMode && picker.subCategory && it.subCategory !== picker.subCategory) {
      return false;
    }
    if (q && !`${it.name} ${it.code} ${it.category} ${it.subCategory || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });

  // Group by category
  const groups = {};
  for (const it of filtered) {
    if (!groups[it.category]) groups[it.category] = [];
    groups[it.category].push(it);
  }

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:1000px">
        <div class="modal-header">
          <h3 class="modal-title">${isPreServiceMode ? 'Select Pre-Service (Not Recorded in SAP)' : 'Select Item'}</h3>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body">
          <div class="picker-modal-body">
            <div class="picker-left">
              <div class="picker-left-top">
                ${
                  !isPreServiceMode
                    ? `<div class="segmented" style="align-self:flex-start">
                        <button type="button" class="segmented-btn ${picker.kind === 'Item' ? 'is-active' : ''}" data-action="picker-set-kind" data-kind="Item">Item</button>
                        <button type="button" class="segmented-btn ${picker.kind === 'Service' ? 'is-active' : ''}" data-action="picker-set-kind" data-kind="Service">Service</button>
                      </div>`
                    : `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                        <span style="font-size:13px;color:var(--color-text-secondary)">Choose a Pre-Service template or add a custom service line:</span>
                        <button type="button" class="btn btn-primary-outline" style="height:28px;font-size:13px" data-action="picker-add-custom-preservice">+ Add Custom Pre-Service</button>
                      </div>`
                }
                <div style="display:flex;align-items:center;gap:8px;width:100%">
                  <div class="search-box" style="flex:1;background:#fff;border-color:var(--color-border)">
                    <span style="color:var(--color-text-description);margin-right:6px;display:inline-flex">${icon.search(14)}</span>
                    <input type="text" placeholder="Search items or Service" value="${esc(picker.search)}" data-action="picker-search" />
                  </div>
                  ${
                    subCats.length > 1
                      ? renderAntSelect({
                          id: 'pr-picker-subcat',
                          value: picker.subCategory || '',
                          placeholder: 'All Sub-Categories',
                          options: [{ value: '', label: 'All Sub-Categories' }, ...subCats.map((s) => ({ value: s, label: s }))],
                          variant: 'outlined',
                          onSelectType: 'picker-set-subcat',
                          payload: {},
                          style: 'min-width:170px',
                        })
                      : ''
                  }
                </div>
              </div>

              <div class="picker-left-split" style="${isPreServiceMode ? 'grid-template-columns:1fr' : ''}">
                ${
                  !isPreServiceMode
                    ? `<div class="picker-cats" data-scroll-key="pr-picker-cats">
                        ${ITEM_CATEGORIES.map(
                          (cat) => `
                          <button type="button" class="picker-cat-item ${picker.category === cat.id ? 'is-active' : ''}" data-action="picker-set-cat" data-cat="${esc(cat.id)}">
                            ${picker.category === cat.id ? `<span>${icon.check(11)}</span>` : ''}
                            <span>${esc(cat.label)}</span>
                          </button>`
                        ).join('')}
                      </div>`
                    : ''
                }
                <div class="picker-list" data-scroll-key="pr-picker-list">
                  ${
                    Object.keys(groups).length === 0
                      ? `<div style="padding:32px;text-align:center;color:var(--color-text-description)">No matching items found.</div>`
                      : Object.entries(groups)
                          .map(
                            ([cat, list]) => `
                        <div class="picker-group-hdr">${esc(cat)}</div>
                        ${list
                          .map(
                            (it) => `
                          <div class="picker-item-row" data-action="picker-add-item" data-code="${esc(it.code)}">
                            <div style="flex:1;min-width:0">
                              <div style="font-weight:700">${esc(it.name)}</div>
                              <div style="display:flex;gap:18px;font-size:12px;color:var(--color-text-description);margin-top:2px">
                                <span>${esc(it.code)}</span>
                                <span>Last Purchase Price <strong style="color:var(--color-text)">${fmtMoney(it.price, false)}</strong></span>
                                <span>UoM <strong style="color:var(--color-text)">${esc(it.uom)}</strong></span>
                              </div>
                              ${
                                it.desc || it.description
                                  ? `<div style="font-size:11px;color:var(--color-text-description);text-transform:uppercase;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(it.desc || it.description)}</div>`
                                  : ''
                              }
                            </div>
                            <button type="button" class="btn-icon-sm btn-text" style="color:var(--color-primary)" data-action="picker-add-item" data-code="${esc(it.code)}" title="Add item">
                              ${icon.plusCircle(18)}
                            </button>
                          </div>`
                          )
                          .join('')}`
                          )
                          .join('')
                  }
                </div>
              </div>
            </div>

            <div class="picker-right">
              <div style="font-weight:700;font-size:15px;margin-bottom:10px">Added Item (${picker.selected.length})</div>
              <div style="flex:1;overflow-y:auto" data-scroll-key="pr-picker-right">
                ${
                  picker.selected.length === 0
                    ? `<div style="padding:40px 12px;text-align:center;color:var(--color-text-description);font-size:13px">Select items or click + to add them to this requisition.</div>`
                    : picker.selected
                        .map(
                          (it, idx) => `
                      <div class="added-item-pill">
                        <span style="color:var(--color-text-description)">${icon.grip(14)}</span>
                        <div style="flex:1;min-width:0">
                          <div style="font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(it.name)}</div>
                          <div style="font-size:12px;color:var(--color-text-description)">${esc(it.code)}</div>
                        </div>
                        <div class="qty-stepper">
                          <input type="number" min="1" value="${it.qty}" data-action="picker-sel-qty" data-idx="${idx}" />
                        </div>
                        <button type="button" class="btn-icon-sm btn-text" data-action="picker-remove-sel" data-idx="${idx}">${icon.close(11)}</button>
                      </div>`
                        )
                        .join('')
                }
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-primary" data-action="picker-commit-pr">Added to PR</button>
        </div>
      </div>
    </div>
  `;
}

export function renderPRApprovalModal(modal) {
  const pr = getRecord('pr', modal.id);
  if (!pr) return '';
  const isReject = modal.mode === 'reject';

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:576px">
        <div class="modal-header">
          <h3 class="modal-title">${isReject ? `${esc(pr.code)} Approval` : `Propose ${esc(pr.code)}`}</h3>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body">
          <div class="segmented" style="margin-bottom:14px">
            <button type="button" class="segmented-btn ${modal.tab === 'approval' ? 'is-active' : ''}" data-action="approval-modal-tab" data-tab="approval">Approval</button>
            <button type="button" class="segmented-btn ${modal.tab === 'activities' ? 'is-active' : ''}" data-action="approval-modal-tab" data-tab="activities">Activities</button>
          </div>

          ${
            modal.tab === 'approval'
              ? `<div class="info-card" style="margin-bottom:14px">
                  <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:6px">Summary</div>
                  <div>${esc(pr.reason)}</div>
                </div>`
              : `<div style="max-height:240px;overflow-y:auto;margin-bottom:14px">
                  ${pr.activities
                    .map(
                      (act) => `
                    <div class="activity-card">
                      ${act.status ? `<div style="margin-bottom:4px">${renderStatusDot(act.status)}</div>` : ''}
                      <div class="activity-title">${esc(act.title)}</div>
                      <div class="activity-meta">
                        <span>${esc(act.actor)} - ${esc(act.role)}</span>
                        <span>${icon.calendar(12)} ${esc(act.time)}</span>
                      </div>
                      <div class="activity-comment">${icon.arrowRightCircle(14)} <span>${esc(act.comment)}</span></div>
                    </div>`
                    )
                    .join('')}
                </div>`
          }

          <div class="form-field" style="margin-bottom:0">
            <label class="form-label"><span class="req">*</span> Approval Comment</label>
            <textarea class="textarea" style="min-height:110px" maxlength="500" placeholder="${isReject ? 'Provide rejection reason...' : 'Check and Approved'}" data-action="approval-modal-comment">${esc(modal.comment || '')}</textarea>
            <div class="field-meta"><span>${(modal.comment || '').length}/500</span></div>
          </div>
        </div>
        <div class="modal-footer" style="justify-content:space-between">
          <div>
            <input type="file" id="approval-modal-file" style="display:none" multiple data-action="approval-modal-files" />
            <button type="button" class="btn" style="border-style:dashed" data-action="trigger-file-input" data-input-id="approval-modal-file">
              ${icon.upload(14)} Add File ${modal.files?.length ? `(${modal.files.length})` : ''}
            </button>
          </div>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn" data-action="close-modal">Cancel</button>
            <button type="button" class="btn ${isReject ? 'btn-danger' : 'btn-primary'}" data-action="pr-submit-approval">${isReject ? 'Reject' : 'Propose'}</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderPRAdvFilterModal(advMenu) {
  const draft = advMenu.draft;
  const requesters = [...new Set(state.prs.map((p) => p.requester))].sort();
  const width = 480;
  const left = Math.max(12, Math.min(window.innerWidth - width - 16, advMenu.x));
  const top = Math.max(40, Math.min(window.innerHeight - 420, advMenu.y));

  return `
    <div class="adv-filter-popover" id="adv-filter-popover" style="top:${top}px;left:${left}px;width:${width}px">
      <div class="modal-header">
        <div>
          <h3 class="modal-title">Advanced Filter</h3>
          <p class="modal-subtitle">Select and find the exact PR</p>
        </div>
        <button class="btn-icon-sm btn-text" data-action="close-adv-filter">${icon.close(14)}</button>
      </div>
      <div class="modal-body">
        <div class="adv-box">
          <span style="color:var(--color-text-description)">Find that PR where the</span>
          <div class="adv-group-select">
            ${renderAntSelect({
              id: 'adv-pr-requester',
              value: draft.requester,
              placeholder: 'Requester name',
              options: [{ value: '', label: 'All Requesters' }, ...requesters.map((r) => ({ value: r, label: r }))],
              variant: 'borderless',
              height: 30,
              onSelectType: 'adv-draft-field',
              payload: { key: 'requester' },
              style: 'min-width:138px',
            })}
            ${renderAntSelect({
              id: 'adv-pr-company',
              value: draft.company,
              placeholder: 'Company',
              options: [{ value: '', label: 'All BU' }, ...COMPANIES.map((c) => ({ value: c, label: c }))],
              variant: 'borderless',
              height: 30,
              onSelectType: 'adv-draft-field',
              payload: { key: 'company' },
              style: 'min-width:98px',
            })}
            ${renderAntSelect({
              id: 'adv-pr-func',
              value: draft.func,
              placeholder: 'Function',
              options: [{ value: '', label: 'All Functions' }, ...FUNCTIONS.map((f) => ({ value: f, label: f }))],
              variant: 'borderless',
              height: 30,
              onSelectType: 'adv-draft-field',
              payload: { key: 'func' },
              style: 'min-width:96px',
            })}
          </div>
          <span style="color:var(--color-text-description)">requested</span>
          ${renderAntSelect({
            id: 'adv-pr-mode',
            value: draft.mode,
            placeholder: 'Items / Pre Service',
            options: [
              { value: '', label: 'All Types' },
              { value: 'Item', label: 'Items' },
              { value: 'Pre-Service', label: 'Pre Service' },
            ],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'mode' },
            style: 'min-width:155px',
          })}
        </div>

        <div style="font-size:12px;color:var(--color-text-description);margin-bottom:10px">Only add any of the following if you can</div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
          <span style="color:var(--color-text-description)">PR requested date</span>
          ${renderAdvDateRangeTrigger({
            mod: 'pr',
            from: draft.reqDateFrom || '',
            to: draft.reqDateTo || '',
            fromKey: 'reqDateFrom',
            toKey: 'reqDateTo',
          })}
          <span style="color:var(--color-text-description)">its status is</span>
          ${renderAntSelect({
            id: 'adv-pr-status',
            value: draft.prStatus,
            placeholder: 'PR status',
            options: [{ value: '', label: 'All Statuses' }, ...['Pending', 'Drafted', 'Approved', 'Rejected', 'Closed'].map((s) => ({ value: s, label: s }))],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'prStatus' },
            style: 'min-width:112px',
          })}
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-text" data-action="adv-filter-reset" data-mod="pr">Reset</button>
        <button type="button" class="btn btn-primary" data-action="adv-filter-apply" data-mod="pr">Find</button>
      </div>
    </div>
  `;
}
