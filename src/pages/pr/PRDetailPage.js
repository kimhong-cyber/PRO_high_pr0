import { ASSETS, esc, icon, fmtMoney, format12hTime, stripRichHtml, sanitizeRichHtml } from '../../icons.js';
import { PRO_MANAGERS } from '../../data/seed.js';
import { state, getRecord, hasRecordUnreadActivity } from '../../store.js';
import {
  renderStatusDot,
  renderActivityTimeline,
  renderEmptyState,
  renderItemFlowToggle,
  renderItemDocumentFlowRow,
} from '../../components/shell.js';
import { renderPageHeader } from '../../components/ui/PageHeader.js';
import { renderInfoKVCard, renderDetailTabsBar } from '../../components/ui/DataTable.js';
import { formatRelativeTimeAgo } from './PRListPage.js';

export function renderPRDetailBody(pr, { isDrawer = false } = {}) {
  const subKey = isDrawer ? `drawer:pr:${pr.id}` : `pr:${pr.id}`;
  const activeSub = state.detailSubTab[subKey] || 'form';

  const curRole = state.currentUser?.role || 'admin';
  const curName = state.currentUser?.name || '';
  const isAdmin = curRole === 'admin';
  const canClaim = isAdmin && pr.status === 'Pending' && !pr.claimedBy;
  const isClaimed = isAdmin && pr.status === 'Pending' && Boolean(pr.claimedBy);
  const canAssignOfficer = pr.status === 'Approved' && (curRole === 'manager' || isAdmin);
  const displayCode = pr.status === 'Drafted' ? 'Drafted' : pr.code;
  const ago = formatRelativeTimeAgo(pr.requestedDateTime || pr.requestedDate);

  const actionsHtml = `
    ${canClaim ? `<button class="btn btn-primary" data-action="pr-confirm-claim" data-id="${esc(pr.id)}">${icon.checkCircle(14)} Claim</button>` : ''}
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
  `;

  const metaHtml = `
    <div style="display:flex;align-items:center;gap:6px;font-size:13px;color:var(--color-text-secondary);margin-top:4px;flex-wrap:wrap">
      ${!isDrawer ? icon.calendar(13) : ''}
      <span>Requested Date <strong>${esc(format12hTime(pr.requestedDateTime || pr.requestedDate))}</strong>${ago ? ` <span style="color:var(--color-text-description)">(${esc(ago)})</span>` : ''}</span>
      ${
        curRole === 'officer' || curRole === 'manager'
          ? `<span>· Assigned to <strong>${esc(pr.assignedOfficer || 'Unassigned')}</strong></span>`
          : ''
      }
    </div>
  `;

  const claimBannerHtml = isClaimed
    ? `<div class="claim-banner" style="margin-top:8px"><img src="${ASSETS.avatars?.[curRole] || ASSETS.avatarAdmin}" alt="" /><span>You have claimed this task.</span></div>`
    : '';

  const headerHtml = !isDrawer
    ? renderPageHeader({
        style: 'margin-bottom:16px',
        breadcrumb: [
          { label: 'Procurement', iconHtml: icon.home(14), action: 'go-home' },
          { label: 'Purchase Requisition', action: 'switch-tab', attrs: 'data-mod="pr" data-tab-id="pr-list"' },
          { label: displayCode, isLast: true },
        ],
        titleHtml: `
          <div class="page-title-row">
            <h1 class="page-title">${esc(displayCode)}</h1>
            ${pr.status !== 'Drafted' ? `<button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(pr.code)}" title="Copy PR number">${icon.copy(14)}</button>` : ''}
            ${renderStatusDot(pr.status)}
          </div>`,
        metaHtml,
        extraHtml: claimBannerHtml,
        actionsHtml,
      })
    : `<div style="margin-bottom:14px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div class="page-title-row">
            <h2 style="margin:0;font-size:20px;font-weight:700">
              <span class="cell-link" data-action="drawer-open-full" data-mod="pr" data-id="${esc(pr.id)}" title="Open Detail Page">${esc(displayCode)}</span>
            </h2>
            ${pr.status !== 'Drafted' ? `<button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(pr.code)}" title="Copy">${icon.copy(13)}</button>` : ''}
            ${renderStatusDot(pr.status)}
          </div>
          <div class="page-actions">${actionsHtml}</div>
        </div>
        ${metaHtml}
        ${claimBannerHtml}
      </div>`;

  const requesterCard = renderInfoKVCard({
    rows: [
      { keyHtml: '<strong>Requester</strong>', keyClass: 'info-k-bar', valHtml: `${esc(pr.requester)} ${esc(pr.requesterId)} ${esc(pr.requesterRole)}` },
      { keyHtml: 'Company / Function :', keyClass: 'info-k-muted', valHtml: `${esc(pr.func)}, ${esc(pr.bu)}`, valClass: 'info-v-muted' },
      { keyHtml: 'Expected Date :', valHtml: esc(pr.expectedDt), valClass: 'info-v-muted' },
      { keyHtml: 'Contact :', valHtml: `<a href="tel:${esc(pr.requesterPhone)}">${icon.phone(12)} ${esc(pr.requesterPhone)}</a>` },
    ],
  });

  const rightCard =
    (pr.status === 'Approved' || pr.status === 'Closed') && pr.assignedOfficer
      ? (() => {
          const officerPhones = { 'Duk Sreysros': '092112233', 'Seiha Sao': '093445566', Boroth: '017889900' };
          const officerPhone = officerPhones[pr.assignedOfficer] || '092112233';
          const assignedDate = pr.assignedOfficerDate || pr.taskEndDate || pr.requestedDateTime || '';
          return renderInfoKVCard({
            rows: [
              { keyHtml: '<strong>Procurement Officer</strong>', keyClass: 'info-k-bar', valHtml: esc(pr.assignedOfficer) },
              { keyHtml: 'Assigned date :', valHtml: esc(format12hTime(assignedDate)), valClass: 'info-v-muted' },
              { keyHtml: 'Contact :', valHtml: `<a href="tel:${esc(officerPhone)}">${icon.phone(12)} ${esc(officerPhone)}</a>` },
            ],
          });
        })()
      : pr.status === 'Pending'
      ? renderInfoKVCard({
          rows: [
            {
              keyHtml: '<strong>Sub Function Propose</strong>',
              keyClass: 'info-k-bar',
              valHtml: `Assigned to ${esc(pr.assignedTo)} &nbsp; <span class="status-dot-wrap"><span class="status-dot dot-green"></span><span class="text-status-green">Active</span></span>`,
            },
            { keyHtml: 'Task Started Date', valHtml: esc(format12hTime(pr.taskStartedDate)), valClass: 'info-v-muted' },
            { keyHtml: 'Task End Date', valHtml: esc(format12hTime(pr.taskEndDate)), valClass: 'info-v-muted' },
          ],
        })
      : '';

  const isProcurementSide = curRole === 'manager' || curRole === 'officer' || isAdmin;
  const canManageClose = isProcurementSide && (pr.status === 'Approved' || pr.status === 'Closed');
  const hasAnySpecs = (pr.items || []).some((it) => Array.isArray(it.specRequests) && it.specRequests.length > 0);
  const showItemActionCol = canManageClose || hasAnySpecs;

  const pendingSpecItems = (pr.items || [])
    .map((it, idx) => {
      const pending = (it.specRequests || []).slice().reverse().find((s) => s.status === 'Pending');
      if (pending) return { it, idx, spec: pending, hasPending: true };
      if (it.specOpen && curRole !== 'requester') {
        const latest = (it.specRequests || []).slice().reverse()[0];
        if (latest) return { it, idx, spec: latest, hasPending: false };
      }
      return null;
    })
    .filter(Boolean);
  const specAlertHtml = pendingSpecItems.length
    ? (() => {
        const first = pendingSpecItems[0];
        const isActualRequester = pr.requester === curName;
        const extraCount = pendingSpecItems.length > 1 ? ` (+${pendingSpecItems.length - 1} more)` : '';
        const alertTitle = isActualRequester ? 'Reply to Procurement Officer' : 'Reply to Requester';
        const descText = isActualRequester
          ? `Please reply to the procurement officer to clarify the requested details for <strong>${esc(first.it.name)}</strong>${extraCount}.`
          : first.hasPending
          ? `Awaiting clarification from <strong>${esc(pr.requester || 'Requester')}</strong> for <strong>${esc(first.it.name)}</strong>${extraCount}, or send a follow-up.`
          : `<strong>${esc(pr.requester || 'Requester')}</strong> replied for <strong>${esc(first.it.name)}</strong>${extraCount}. Send a follow-up or end the conversation.`;
        return `
      <div class="ant-alert ant-alert-warning ant-alert-with-description is-clickable" style="background:#ffffff;cursor:pointer" role="button" tabindex="0" data-action="pr-open-spec-modal" data-id="${esc(pr.id)}" data-idx="${first.idx}" title="${isActualRequester ? 'Reply' : 'View'}" aria-label="${isActualRequester ? 'Reply' : 'View'}">
        <span class="ant-alert-icon">${icon.exclamationCircle(18)}</span>
        <div class="ant-alert-content">
          <div class="ant-alert-message">${alertTitle}</div>
          <div class="ant-alert-description" style="color:var(--color-text-description)">${descText}</div>
        </div>
        <span class="ant-alert-action" style="width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;color:var(--color-text-secondary)">
          ${icon.arrowRight(15)}
        </span>
      </div>`;
      })()
    : '';

  const endedSpecItems = (pr.items || [])
    .map((it, idx) => {
      const specs = Array.isArray(it.specRequests) ? it.specRequests : [];
      const isStillOpen = Boolean(it.specOpen) || specs.some((s) => s.status === 'Pending');
      return !isStillOpen && specs.length > 0 ? { it, idx, specs } : null;
    })
    .filter(Boolean);
  const showConversationTab = endedSpecItems.length > 0;
  const resolvedSub = activeSub === 'conversation' && !showConversationTab ? 'form' : activeSub;

  const renderSpecFiles = (files = []) => {
    if (!files.length) return '';
    return `
      <div class="pr-spec-file-list">
        ${files
          .map(
            (f) => `
          <div class="pr-spec-file-row">
            <a href="#" data-action="preview-attachment" data-att-id="${esc(f.id || '')}" data-name="${esc(f.name)}" data-size="${esc(f.size || '')}" data-time="${esc(format12hTime(f.uploadedAt || ''))}">
              ${icon.paperclip(13)} ${esc(f.name)}
            </a>
          </div>`
          )
          .join('')}
      </div>
    `;
  };

  return `
    ${headerHtml}
    ${specAlertHtml}
    <div class="detail-top-grid" style="${!(((pr.status === 'Approved' || pr.status === 'Closed') && pr.assignedOfficer) || pr.status === 'Pending') ? 'grid-template-columns:1fr' : ''}">
      ${requesterCard}
      ${rightCard}
    </div>

    ${renderDetailTabsBar({
      subKey,
      activeSub: resolvedSub,
      tabs: [
        { key: 'form', label: 'Requisition Form', ic: icon.form(14) },
        { key: 'activities', label: 'Activities', ic: icon.unorderedList(14), dot: hasRecordUnreadActivity('pr', pr) },
        { key: 'attachment', label: 'Attachment', ic: icon.paperclip(14) },
        ...(showConversationTab ? [{ key: 'conversation', label: 'Conversation', ic: icon.message(14) }] : []),
      ],
    })}

    ${
      resolvedSub === 'form'
        ? `
      <div class="split-reason-card">
        <div class="split-reason-col">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:8px">Summary</div>
          <div style="color:var(--color-text)">${esc(pr.reason)}</div>
        </div>
        <div class="split-reason-col">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:8px">Requisition Detail</div>
          <div style="display:grid;grid-template-columns:196px 1fr;gap:12px 24px;align-items:start">
            <div style="display:grid;grid-template-columns:160px 24px;gap:10px 8px;align-items:center">
              <span>Budget Code Required</span>
              <span class="srv-check-box ${pr.budgetCodeRequired ? '' : 'is-muted'}">${pr.budgetCodeRequired ? icon.check(10) : ''}</span>
              <span>Service</span>
              <span class="srv-check-box ${pr.srv ? '' : 'is-muted'}" style="${pr.srv ? '' : 'background:#f5f5f5;border:1px solid #d9d9d9'}">${pr.srv ? icon.check(10) : ''}</span>
            </div>
            <div style="display:grid;grid-template-columns:64px 1fr;gap:8px;align-items:baseline;min-width:0">
              <span style="color:var(--color-text-secondary)">Remark</span>
              <span style="color:var(--color-text-description);line-height:20px;word-break:break-word">${esc(pr.remark || 'No remark added')}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="section-card">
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
              ${showItemActionCol ? `<th style="width:84px;text-align:center"></th>` : ''}
            </tr>
          </thead>
          <tbody>
            ${
              pr.items.length === 0
                ? `<tr><td colspan="${showItemActionCol ? 11 : 10}" style="text-align:center;padding:24px;color:var(--color-text-description)">No items added yet.</td></tr>`
                : pr.items
                    .map((it, idx) => {
                      const isRowClosed = Boolean(it.closed) || pr.status === 'Closed';
                      const specs = Array.isArray(it.specRequests) ? it.specRequests : [];
                      const hasPendingSpec = specs.some((s) => s.status === 'Pending');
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
                      showItemActionCol
                        ? `<td style="text-align:center">${
                            isRowClosed
                              ? renderStatusDot('Closed')
                              : canManageClose && pr.status === 'Approved'
                              ? `<button type="button" class="btn-icon-sm btn-text" style="color:var(--color-text-secondary)" data-action="pr-open-item-menu" data-id="${esc(pr.id)}" data-idx="${idx}" title="More options" aria-label="More options">${icon.ellipsis(15)}</button>`
                              : curRole === 'requester' && specs.length > 0
                              ? `<button type="button" class="btn ${hasPendingSpec && pr.requester === curName ? 'btn-primary-outline' : ''}" style="height:26px;padding:0 8px;font-size:12px;white-space:nowrap" data-action="pr-open-spec-modal" data-id="${esc(pr.id)}" data-idx="${idx}">${hasPendingSpec && pr.requester === curName ? 'Reply' : 'View'}</button>`
                              : ''
                          }</td>`
                        : ''
                    }
                  </tr>
                  ${renderItemDocumentFlowRow({ mod: 'pr', rec: pr, item: it, idx, colSpan: showItemActionCol ? 11 : 10 })}`;
                    })
                    .join('')
            }
          </tbody>
        </table>
        <div class="line-table-footer">
          <span></span>
          <div style="display:flex;align-items:center;gap:16px">
            <span style="color:var(--color-text-secondary)">Total Amount</span>
            <strong style="font-size:16px">${fmtMoney(pr.totalAmount, false)}</strong>
          </div>
        </div>
      </div>
    `
        : resolvedSub === 'activities'
        ? renderActivityTimeline(
            (pr.activities || []).filter((a) => a.title !== 'Specification Requested' && a.title !== 'Specification Provided'),
            { highlightLatest: Boolean(state.latestActivityHighlight?.[subKey] || hasRecordUnreadActivity('pr', pr)) }
          )
        : resolvedSub === 'conversation'
        ? `
      <div class="detail-attachment-pane" style="gap:16px">
        ${endedSpecItems
          .map(
            ({ it, idx, specs }) => `
          <div style="display:flex;flex-direction:column;gap:10px">
            <div style="font-size:13px;font-weight:600;color:var(--color-text)">
              #${idx + 1} · ${esc(it.name)} <span style="font-weight:400;color:var(--color-text-description)">· ${esc(String(it.qty))} ${esc(it.uom || 'Unit')}</span>
            </div>
            ${specs
              .map((s) => {
                const reqRoleLabel =
                  s.requestedRole ||
                  (PRO_MANAGERS.some((m) => m.name === s.requestedBy)
                    ? 'Procurement Manager'
                    : s.requestedBy === 'Admin Admin'
                    ? 'Admin'
                    : 'Procurement Officer');
                return `
              <div class="info-card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                  <span style="font-size:13px"><strong>${esc(s.requestedBy || 'Duk Sreysros')}</strong> <span style="color:var(--color-text-description)">· ${esc(reqRoleLabel)}</span></span>
                  <span style="font-size:12px;color:var(--color-text-description)">${esc(format12hTime(s.requestedAt || ''))}</span>
                </div>
                <div class="rich-text-view">${sanitizeRichHtml(s.requestNote || '-')}</div>
                ${renderSpecFiles(s.requestFiles || [])}
                ${
                  s.status === 'Stopped'
                    ? `<div style="padding-top:8px;border-top:1px dashed var(--color-border-secondary);font-size:12px;color:var(--color-text-description)">
                        Conversation ended by <strong>${esc(s.stoppedBy || 'Procurement Officer')}</strong> · ${esc(format12hTime(s.stoppedAt || ''))}
                      </div>`
                    : ''
                }
              </div>
              ${
                s.status === 'Answered'
                  ? `<div class="info-card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px">
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                        <span style="font-size:13px"><strong>${esc(s.answeredBy || pr.requester)}</strong> <span style="color:var(--color-text-description)">· Requester</span></span>
                        <span style="font-size:12px;color:var(--color-text-description)">${esc(format12hTime(s.answeredAt || ''))}</span>
                      </div>
                      <div class="rich-text-view">${sanitizeRichHtml(s.answerNote || '-')}</div>
                      ${renderSpecFiles(s.answerFiles || [])}
                    </div>`
                  : ''
              }`;
              })
              .join('')}
          </div>`
          )
          .join('')}
      </div>
    `
        : `
      <div class="detail-attachment-pane">
        ${
          !pr.attachments || pr.attachments.length === 0
            ? renderEmptyState('No attachments')
            : pr.attachments
                .map(
                  (f) => `
              <div>
                <a href="#" data-action="preview-attachment" data-att-id="${esc(f.id || '')}" data-name="${esc(f.name)}" data-size="${esc(f.size)}" data-time="${esc(format12hTime(f.uploadedAt))}" style="display:inline-flex;align-items:center;gap:6px;font-weight:500">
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

export function renderPRDetailPage(tab) {
  const pr = getRecord('pr', tab.recordId);
  if (!pr) {
    return `<div class="screen-content"><p>Record not found.</p></div>`;
  }
  return `<div class="screen-content">${renderPRDetailBody(pr, { isDrawer: false })}</div>`;
}

export const renderPRDetail = renderPRDetailPage;
