import { esc, icon, fmtMoney } from '../../icons.js';
import { COMPANIES, PROCUREMENT_CATEGORIES, PROCUREMENT_OFFICERS, PRO_MANAGERS } from '../../data/seed.js';
import { state, hasRecordUnreadUpdate } from '../../store.js';
import { getPRSourcingInfo } from '../../utils/prSourcing.js';
import {
  renderCodeCell,
  renderRowRightActionsCell,
  renderStatusDot,
  renderSortHeader,
  renderFilterHeader,
  renderAntSelect,
  renderEmptyState,
} from '../../components/shell.js';
import { renderPageHeader } from '../../components/ui/PageHeader.js';
import { renderStickyListControls, renderStatusTabs, renderTableTopBar, renderDataTable, renderSearchBox, compareByCodeSequence, renderScopeRadioGroup, renderResetFiltersBtn } from '../../components/ui/DataTable.js';

export function formatRelativeTimeAgo(dateStr) {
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

export function isPRUnstartedForOfficer(pr) {
  if (!pr || pr.status !== 'Approved' || !pr.assignedOfficer) return false;
  const hasPq = (state.pqs || []).some(
    (q) =>
      q.status !== 'Voided' &&
      (q.source === pr.code || q.sourcePr === pr.code || (q.items || []).some((it) => it.source === pr.code))
  );
  if (hasPq) return false;
  const hasPa = (state.pas || []).some(
    (a) => a.prSource === pr.code || (a.summaryItems || []).some((it) => it.source === pr.code)
  );
  if (hasPa) return false;
  const hasPo = (state.pos || []).some(
    (o) => o.prSource === pr.code || (o.items || []).some((it) => it.source === pr.code)
  );
  return !hasPo;
}

export function getFilteredPRs() {
  const flt = state.listFilter.pr;
  let rows = [...state.prs];

  const curRole = state.currentUser?.role || 'admin';
  const curName = state.currentUser?.name || 'Admin Admin';
  rows = rows.filter((r) => r.status !== 'Drafted' || r.requester === curName);
  if (flt.myTask && curRole !== 'requester') {
    rows = rows.filter((r) => r.requester === curName);
  } else if (curRole === 'requester') {
    rows = rows.filter((r) => r.requester === curName);
  } else if (curRole === 'officer') {
    rows = flt.assignedToMe
      ? rows.filter((r) => r.assignedOfficer === curName && isPRUnstartedForOfficer(r))
      : rows.filter((r) => r.assignedOfficer === curName || r.requester === curName);
  }

  if (flt.statusTab === 'Draft') rows = rows.filter((r) => r.status === 'Drafted');
  else if (flt.statusTab === 'Pending') rows = rows.filter((r) => r.status === 'Pending');
  else if (flt.statusTab === 'Approved') rows = rows.filter((r) => r.status === 'Approved');
  else if (flt.statusTab === 'Rejected') rows = rows.filter((r) => r.status === 'Rejected');
  else if (flt.statusTab === 'Closed') rows = rows.filter((r) => r.status === 'Closed');
  if (flt.unassignedOnly || flt.statusTab === 'Unassigned') rows = rows.filter((r) => r.status === 'Approved' && !r.assignedOfficer);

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
  if (flt.officer) rows = rows.filter((r) => r.assignedOfficer === flt.officer);
  const catList = Array.isArray(flt.category) ? flt.category : flt.category ? [flt.category] : [];
  if (catList.length > 0) rows = rows.filter((r) => catList.includes(r.category));
  if (flt.dateFrom) rows = rows.filter((r) => r.requestedDate && r.requestedDate !== '-' && r.requestedDate >= flt.dateFrom);
  if (flt.dateTo) rows = rows.filter((r) => r.requestedDate && r.requestedDate !== '-' && r.requestedDate <= flt.dateTo);

  const a = flt.adv || {};
  if (a.requester) rows = rows.filter((r) => r.requester === a.requester);
  if (a.company) rows = rows.filter((r) => r.bu === a.company);
  if (a.officer) {
    rows = a.officer === 'Not Assigned' ? rows.filter((r) => !r.assignedOfficer) : rows.filter((r) => r.assignedOfficer === a.officer);
  }
  if (a.category) rows = rows.filter((r) => r.category === a.category);
  if (a.mode) rows = rows.filter((r) => r.mode === a.mode);
  if (a.reqDateFrom) rows = rows.filter((r) => r.requestedDate && r.requestedDate !== '-' && r.requestedDate >= a.reqDateFrom);
  if (a.reqDateTo) rows = rows.filter((r) => r.requestedDate && r.requestedDate !== '-' && r.requestedDate <= a.reqDateTo);
  if (a.expDateFrom) rows = rows.filter((r) => r.expectedDt && r.expectedDt !== '-' && r.expectedDt >= a.expDateFrom);
  if (a.expDateTo) rows = rows.filter((r) => r.expectedDt && r.expectedDt !== '-' && r.expectedDt <= a.expDateTo);
  if (a.prStatus) rows = rows.filter((r) => r.status === a.prStatus);
  if (a.sourcingStatus) rows = rows.filter((r) => getPRSourcingInfo(r).label === a.sourcingStatus);
  if (a.sapStatus) {
    rows =
      a.sapStatus === 'Not Posted'
        ? rows.filter((r) => r.status === 'Pending' || r.status === 'Drafted' || r.status === 'Rejected' || !r.sapStatus || r.sapStatus === 'N/A' || r.sapStatus === 'Not Posted')
        : rows.filter((r) => r.status !== 'Pending' && r.status !== 'Drafted' && r.status !== 'Rejected' && r.sapStatus === a.sapStatus);
  }

  const cf = flt.colFilters || {};
  for (const [k, v] of Object.entries(cf)) {
    if (v) {
      rows =
        k === 'sourcingStatus'
          ? rows.filter((r) => getPRSourcingInfo(r).label === v)
          : rows.filter((r) => String(r[k] || '') === v);
    }
  }

  if (flt.sortField && flt.sortDir) {
    const dir = flt.sortDir === 'asc' ? 1 : -1;
    rows.sort((x, y) => {
      const vx = x[flt.sortField] ?? '';
      const vy = y[flt.sortField] ?? '';
      if (flt.sortField === 'formNo') return compareByCodeSequence(x, y, 'formNo') * dir;
      if (flt.sortField === 'totalAmount') return (Number(vx || 0) - Number(vy || 0)) * dir;
      if (flt.sortField === 'srv') return ((vx ? 1 : 0) - (vy ? 1 : 0)) * dir;
      return String(vx).localeCompare(String(vy)) * dir;
    });
  } else {
    rows.sort((a, b) => (b.approvedAt || 0) - (a.approvedAt || 0));
  }

  return rows;
}

export function renderPRListPage() {
  const flt = state.listFilter.pr;
  const curRole = state.currentUser?.role || 'admin';
  const curName = state.currentUser?.name || 'Admin Admin';
  const rows = getFilteredPRs();
  const pendingCount =
    flt.unassignedOnly || flt.assignedToMe
      ? 0
      : state.prs.filter(
          (r) =>
            r.status === 'Pending' &&
            (flt.myTask && curRole !== 'requester'
              ? r.requester === curName
              : curRole === 'requester'
              ? r.requester === curName
              : curRole === 'officer'
              ? r.assignedOfficer === curName || r.requester === curName
              : true)
        ).length;
  const pageSize = flt.pageSize || 20;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const curPage = Math.min(Math.max(1, flt.page), totalPages);
  const pageRows = rows.slice((curPage - 1) * pageSize, curPage * pageSize);

  const advActive = Object.values(flt.adv || {}).some(Boolean);
  const colFilterActive = Object.values(flt.colFilters || {}).some(Boolean);
  const activeDrawerId = state.drawer?.kind === 'quickview' && state.drawer.module === 'pr' ? state.drawer.id : null;
  const showRequesterCol = true;
  const showOfficerCol = true;
  const showCategoryCol = true;
  const showStatusCol = true;
  const showSourcingCol = true;
  const unassignedCount = state.prs.filter((p) => p.status === 'Approved' && !p.assignedOfficer).length;
  const assignedToMeCount =
    curRole === 'officer'
      ? state.prs.filter((p) => p.assignedOfficer === curName && isPRUnstartedForOfficer(p)).length
      : 0;
  const prCatSelected = Array.isArray(flt.category) ? flt.category.length > 0 : Boolean(flt.category);

  const prTabs =
    flt.unassignedOnly || flt.assignedToMe
      ? []
      : curRole === 'requester' || curRole === 'officer'
      ? ['All', 'Draft', 'Pending', 'Approved', 'Rejected', 'Closed']
      : ['All', 'Pending', 'Approved', 'Rejected', 'Closed'];

  const headerHtml = renderPageHeader({
    breadcrumb: [
      { label: 'Procurement', iconHtml: icon.home(14), action: 'go-home' },
      { label: 'Purchase Requisition', isLast: true },
    ],
    titleHtml: `<h1 class="page-title">Purchase Requisition</h1>`,
    actionsHtml: `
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
    `,
  });

  const prScopeValue = flt.myTask
    ? 'myTask'
    : flt.assignedToMe
    ? 'assignedToMe'
    : flt.unassignedOnly
    ? 'unassigned'
    : '';
  const prScopeHtml =
    curRole === 'admin' || curRole === 'manager'
      ? renderScopeRadioGroup({
          mod: 'pr',
          value: prScopeValue,
          options: [
            { value: '', label: 'All' },
            { value: 'myTask', label: 'My Task', iconHtml: icon.form(14) },
            { value: 'unassigned', label: 'Unassigned', badge: unassignedCount },
          ],
        })
      : curRole === 'officer'
      ? renderScopeRadioGroup({
          mod: 'pr',
          value: prScopeValue,
          options: [
            { value: '', label: 'All' },
            { value: 'myTask', label: 'My Task', iconHtml: icon.form(14) },
            { value: 'assignedToMe', label: 'Assigned to Me', iconHtml: icon.user(14), badge: assignedToMeCount },
          ],
        })
      : '';

  const stickyControlsHtml = renderStickyListControls({
    searchHtml: renderSearchBox({ placeholder: 'Search anything related to PR', value: flt.search, mod: 'pr' }),
    controlsHtml: `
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
        curRole === 'admin' || curRole === 'manager'
          ? renderAntSelect({
              id: 'pr-flt-officer',
              value: flt.officer || '',
              placeholder: 'Procurement Officer',
              options: [{ value: '', label: 'All Officers' }, ...PROCUREMENT_OFFICERS.map((o) => ({ value: o, label: o }))],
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
      </button>`,
    clearHtml:
      flt.search || flt.company || flt.officer || prCatSelected || flt.dateFrom || flt.dateTo || advActive || colFilterActive
        ? renderResetFiltersBtn('pr')
        : '',
    taskControlsHtml: prScopeHtml,
    tableTopBarHtml: renderTableTopBar({
      mod: 'pr',
      totalItems: rows.length,
      flt,
      leftHtml: prTabs.length
        ? renderStatusTabs({ mod: 'pr', tabs: prTabs, activeTab: flt.statusTab, counts: { Pending: pendingCount } })
        : '<span></span>',
    }),
  });

  const colgroupHtml = `
    <colgroup>
      <col style="width:152px" />
      ${showRequesterCol ? '<col style="width:152px" />' : ''}
      <col style="width:350px" />
      ${showOfficerCol ? '<col style="width:172px" />' : ''}
      ${showStatusCol ? '<col style="width:116px" />' : ''}
      ${showSourcingCol ? '<col style="width:186px" />' : ''}
      <col style="width:62px" />
      ${showCategoryCol ? `<col style="width:${Math.min(245, Math.max(105, Math.round(Math.max(8, ...pageRows.map((r) => String(r.category || '-').length)) * 7.8 + 34)))}px" />` : ''}
      <col style="width:128px" />
      <col style="width:136px" />
      <col style="width:124px" />
      <col style="width:62px" />
      <col style="width:126px" />
      <col style="width:96px" />
    </colgroup>`;

  const headHtml = `
    <tr>
      <th class="col-frozen-2">${renderSortHeader('pr', 'formNo', 'PR #')}</th>
      ${showRequesterCol ? `<th>${renderFilterHeader('pr', 'requester', 'Requester')}</th>` : ''}
      <th>Summary</th>
      ${showOfficerCol ? `<th>${renderFilterHeader('pr', 'assignedOfficer', 'Procurement Officer')}</th>` : ''}
      ${showStatusCol ? `<th>${renderFilterHeader('pr', 'status', 'PR Status')}</th>` : ''}
      ${showSourcingCol ? `<th>${renderFilterHeader('pr', 'sourcingStatus', 'Sourcing Status')}</th>` : ''}
      <th>BU</th>
      ${showCategoryCol ? `<th>${renderFilterHeader('pr', 'category', 'Category')}</th>` : ''}
      <th>${renderSortHeader('pr', 'totalAmount', 'Total Amount', { align: 'right' })}</th>
      <th>${renderSortHeader('pr', 'requestedDate', 'Requested Date')}</th>
      <th>${renderSortHeader('pr', 'expectedDt', 'Expected Date')}</th>
      <th class="cell-center">${renderSortHeader('pr', 'srv', 'Srv', { align: 'center' })}</th>
      <th>${renderSortHeader('pr', 'sapStatus', 'SAP Status')}</th>
      <th class="col-frozen-right-opt"></th>
    </tr>`;

  const bodyHtml =
    pageRows.length === 0
      ? `<tr><td colspan="${9 + (showRequesterCol ? 1 : 0) + (showOfficerCol ? 1 : 0) + (showCategoryCol ? 1 : 0) + (showStatusCol ? 1 : 0) + (showSourcingCol ? 1 : 0)}" style="padding:0">${renderEmptyState(
          flt.myTask ? 'No Purchase Requisition create in your task yet.' : 'No Purchase Requisition records match your filter.',
          {
            compact: true,
            actionHtml: flt.myTask
              ? `<button type="button" class="btn" data-action="new-tab-create" data-mod="pr">${icon.plus(14)}<span>Create New PR</span></button>`
              : '',
          }
        )}</td></tr>`
      : pageRows
          .map((r) => {
            const isSel = activeDrawerId === r.id;
            const isMenuOpen = state.rowMenu?.module === 'pr' && state.rowMenu?.id === r.id;
            const hasUnread = hasRecordUnreadUpdate('pr', r);
            return `
              <tr class="${isSel ? 'is-row-selected' : ''}" data-action="table-row-click" data-mod="pr" data-id="${esc(r.id)}">
                <td class="col-frozen-2">${renderCodeCell('pr', r.id, r.formNo, { allowCopy: r.status !== 'Drafted', unread: hasUnread })}</td>
                ${showRequesterCol ? `<td title="${esc(r.requester)}">${esc(r.requester)}</td>` : ''}
                <td class="cell-muted" title="${esc(r.reason || '')}">${esc(r.reason || '-')}</td>
                ${
                  showOfficerCol
                    ? `<td data-stop-row="true">
                        ${
                          r.status === 'Pending' || r.status === 'Rejected' || r.status === 'Drafted'
                            ? `<span style="color:rgba(0,0,0,0.45)">Not Assigned</span>`
                            : r.status === 'Approved' && (curRole === 'admin' || curRole === 'manager')
                            ? r.assignedOfficer
                              ? `<button type="button" class="btn btn-text" style="padding:0;height:auto;min-height:22px;gap:0;font-size:14px;line-height:22px;display:inline-flex;flex-direction:column;align-items:flex-start;text-align:left;color:var(--color-text)" data-action="pr-open-assign-officer" data-id="${esc(r.id)}" title="Assign Procurement Officer">
                                  <span class="cell-stack"><span class="cell-stack-main">${esc(r.assignedOfficer)}</span><span class="cell-stack-sub">Assigned by ${esc(r.assignedBy || PRO_MANAGERS[0].name)}</span></span>
                                </button>`
                              : `<button type="button" class="assign-officer-btn" data-action="pr-open-assign-officer" data-id="${esc(r.id)}" title="Assign Procurement Officer">
                                  ${icon.form(12)}
                                  <span>Unassigned</span>
                                </button>`
                            : r.assignedOfficer
                            ? curRole === 'requester'
                              ? `<span>${esc(r.assignedOfficer)}</span>`
                              : `<div class="cell-stack"><div class="cell-stack-main">${esc(r.assignedOfficer)}</div><div class="cell-stack-sub">Assigned by ${esc(r.assignedBy || PRO_MANAGERS[0].name)}</div></div>`
                            : `<span style="color:rgba(0,0,0,0.45)">Pending Assignment</span>`
                        }
                      </td>`
                    : ''
                }
                ${showStatusCol ? `<td>${renderStatusDot(r.status)}</td>` : ''}
                ${
                  showSourcingCol
                    ? `<td>${(() => {
                        const info = getPRSourcingInfo(r);
                        if (info.muted) return `<span class="status-dot-wrap"><span class="status-dot dot-gray"></span><span class="text-status-gray">${esc(info.label)}</span></span>`;
                        return renderStatusDot(info.label, info.dotColor, { blackText: true });
                      })()}</td>`
                    : ''
                }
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
                        ? `<span class="status-dot-wrap"><span class="status-dot dot-gray"></span><span class="text-status-gray">Not Posted</span></span>`
                        : r.sapStatus === 'Posted'
                        ? renderStatusDot('Posted', null, { blackText: true })
                        : r.sapStatus === 'Failed'
                        ? renderStatusDot('Failed', null, { blackText: true })
                        : `<span></span><button class="sap-upload-btn" data-action="pr-post-sap" data-id="${esc(r.id)}" title="Post to SAP">${icon.upload(16)}</button>`
                    }
                  </div>
                </td>
                <td class="col-frozen-right-opt" data-stop-row="true">${renderRowRightActionsCell('pr', r.id, { isMenuOpen })}</td>
              </tr>`;
          })
          .join('');

  return `
    <div class="screen-content ${flt.expanded ? 'is-expanded' : ''}" id="screen-content-pr">
      ${headerHtml}
      ${stickyControlsHtml}
      ${renderDataTable({ mod: 'pr', tableClass: 'data-table pr-data-table', colgroupHtml, headHtml, bodyHtml })}
    </div>
  `;
}

export const renderPRList = renderPRListPage;
