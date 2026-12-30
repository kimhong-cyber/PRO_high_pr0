import { ASSETS, esc, icon, fmtMoney, format12hTime } from '../icons.js';
import { VENDORS, PROCUREMENT_OFFICERS, PRO_MANAGERS } from '../data/seed.js';
import { state, getRecord } from '../store.js';
import { resolveAttachmentSource } from '../utils/attachments.js';

export function renderCodeActionsCell(mod, id, label, { allowCopy = true, allowQuickView = allowCopy } = {}) {
  if (!allowCopy && !allowQuickView) return '';
  return `
    <span class="code-cell-actions" data-stop-row="true">
      ${
        allowCopy
          ? `<button type="button" class="code-cell-btn" data-action="copy-text" data-text="${esc(label)}" title="Copy ${esc(label)}" aria-label="Copy ${esc(label)}">${icon.copy(16)}</button>`
          : `<span class="code-cell-btn-empty" aria-hidden="true"></span>`
      }
      ${
        allowQuickView
          ? `<button type="button" class="code-cell-btn" data-action="quick-view-row" data-mod="${mod}" data-id="${esc(id)}" title="Quick View" aria-label="Quick View">${icon.eye(16)}</button>`
          : ''
      }
    </span>
  `;
}

export function renderRowRightActionsCell(mod, id, { isMenuOpen = false, compareCheckboxHtml = '' } = {}) {
  if (compareCheckboxHtml) return compareCheckboxHtml;
  return `
    <div class="row-right-actions" data-stop-row="true">
      <button type="button" class="code-cell-btn is-gray" data-action="row-menu-action" data-menu-act="view-flow" data-mod="${mod}" data-id="${esc(id)}" title="View Flow" aria-label="View Flow">${icon.partition(16)}</button>
      <button type="button" class="code-cell-btn is-gray" data-action="row-menu-action" data-menu-act="export-pdf" data-mod="${mod}" data-id="${esc(id)}" title="Export as PDF" aria-label="Export as PDF">${icon.pdf(16)}</button>
      <button type="button" class="row-opt-btn ${isMenuOpen ? 'is-open' : ''}" data-action="open-row-menu" data-mod="${mod}" data-id="${esc(id)}" title="Row options" aria-label="Row options">${icon.ellipsis(16)}</button>
    </div>
  `;
}

export function renderCodeCell(mod, id, label, { allowCopy = true, unread = false } = {}) {
  return `
    <div class="code-cell">
      <span class="row-unread-slot">${unread ? `<span class="row-unread-dot" title="New update"></span>` : ''}</span>
      <span class="cell-link" data-action="open-detail-link" data-mod="${mod}" data-id="${esc(id)}">${esc(label)}</span>
      ${renderCodeActionsCell(mod, id, label, { allowCopy })}
    </div>
  `;
}

export function renderVendorCell(vendorName) {
  const v = VENDORS.find((x) => x.name === vendorName);
  const sapCode = v && v.type !== 'Pre Vendor' && v.sapCode ? v.sapCode : '';
  return `
    <div class="cell-stack">
      <div class="cell-stack-main cell-ellipsis" title="${esc(vendorName)}">${esc(vendorName)}</div>
      ${sapCode ? `<div class="cell-stack-sub">${esc(sapCode)}</div>` : ''}
    </div>
  `;
}

export function renderStatusDot(status, customColor = null, { blackText = false } = {}) {
  let cls = 'dot-blue';
  let txtCls = 'text-status-blue';
  const s = String(status || '').toLowerCase();
  if (customColor === 'pink' || s.includes('2nd') || s.includes('3rd') || s.includes('4th')) {
    cls = 'dot-pink';
    txtCls = '';
  } else if (customColor === 'green' || s === 'approved' || s === 'selected' || s === 'posted' || s === 'completed' || s === 'po issued') {
    cls = 'dot-green';
    txtCls = 'text-status-green';
  } else if (customColor === 'orange' || s === 'closed' || s === 'waiting for requester') {
    cls = 'dot-orange';
    txtCls = 'text-status-orange';
  } else if (s === 'rejected' || s === 'failed') {
    cls = 'dot-red';
    txtCls = 'text-status-red';
  } else if (customColor === 'gray' || s === 'drafted' || s === 'draft' || s === 'voided' || s === 'not started' || s === 'waiting for pr approval' || s === 'pr closed' || s === 'pr rejected') {
    cls = 'dot-gray';
    txtCls = 'text-status-gray';
  }
  if (blackText) txtCls = '';
  return `<span class="status-dot-wrap"><span class="status-dot ${cls}"></span><span class="${txtCls}">${esc(status)}</span></span>`;
}

export function renderToasts() {
  if (!state.toasts.length) return '';
  return `
    <div class="toast-stack">
      ${state.toasts
        .map(
          (t) => `
        <div class="toast-card ${t.type === 'error' ? 'is-error' : t.type === 'info' ? 'is-info' : ''}">
          <span style="color:${t.type === 'error' ? '#ff4d4f' : t.type === 'info' ? '#1677ff' : '#52c41a'};margin-top:2px;flex-shrink:0">
            ${icon.checkCircle(20)}
          </span>
          <div style="flex:1;min-width:0">
            <div style="font-weight:700;font-size:15px;line-height:22px;color:var(--color-text)">${esc(t.title)}</div>
            <div style="font-size:13.5px;line-height:20px;color:var(--color-text-secondary);margin-top:2px">
              ${
                t.linkModule && t.linkId
                  ? `<a href="#" data-action="toast-open-detail" data-mod="${t.linkModule}" data-id="${esc(t.linkId)}">${esc(t.linkId)}</a> ${esc(t.message.replace(t.linkId, '').trim())}`
                  : esc(t.message)
              }
            </div>
          </div>
          <button class="btn-icon-sm btn-text" data-action="dismiss-toast" data-id="${esc(t.id)}">${icon.close(12)}</button>
        </div>`
        )
        .join('')}
    </div>
  `;
}

export function renderDetailSummaryFooter({ subTotal = 0, discountPct = 0, discountAmt = 0, vatPct = 0, vatAmt = null, totalDue = 0 }) {
  const discVal = discountAmt || Number(((Number(subTotal || 0) * Number(discountPct || 0)) / 100).toFixed(2));
  const taxVal = vatAmt !== null && vatAmt !== undefined ? vatAmt : Number((((Number(subTotal || 0) - discVal) * Number(vatPct || 0)) / 100).toFixed(2));
  const fmtApprox = (v) =>
    Number(v || 0) === 0
      ? '$ 0.00'
      : `$ ${Number(v).toLocaleString('en-US', { minimumFractionDigits: Number(v) % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;

  return `
    <div class="line-table-footer" style="justify-content:flex-end;padding:16px 20px">
      <div style="width:280px;display:flex;flex-direction:column;gap:8px;font-size:13px">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span style="color:var(--color-text-secondary)">Sub Total Due</span>
          <strong style="font-size:15px">${fmtMoney(subTotal, false)}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;color:var(--color-text-description)">
          <span>Discount</span>
          <span>${Number(discountPct || 0)}% &nbsp; ≈ &nbsp; ${esc(fmtApprox(discVal))}</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;color:var(--color-text-description)">
          <span>Tax</span>
          <span>${Number(vatPct || 0)}% &nbsp; ≈ &nbsp; ${esc(fmtApprox(taxVal))}</span>
        </div>
        <div style="border-top:1px dashed var(--color-border-secondary);margin:2px 0"></div>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span style="font-size:14px;color:var(--color-text-secondary)">Total Payment Due</span>
          <strong style="font-size:16px">${fmtMoney(totalDue, false)}</strong>
        </div>
      </div>
    </div>
  `;
}

export function renderEmptyState(text = 'No attachments', secondArg = {}) {
  const opts = typeof secondArg === 'string' ? { subtitle: secondArg } : secondArg || {};
  const { subtitle = '', actionHtml = '', compact = false, boldTitle = false } = opts;
  const inner = `
    <div class="ant-empty" style="${compact ? 'padding:32px 16px' : ''}">
      <div class="ant-empty-image">
        <svg width="64" height="41" viewBox="0 0 64 41" xmlns="http://www.w3.org/2000/svg">
          <g transform="translate(0 1)" fill="none" fill-rule="evenodd">
            <ellipse fill="#F5F5F5" cx="32" cy="33" rx="32" ry="7"/>
            <g fill-rule="nonzero" stroke="#D9D9D9">
              <path d="M55 12.76L44.854 1.258C44.367.474 43.656 0 42.907 0H21.093c-.749 0-1.46.474-1.947 1.257L9 12.761V22h46v-9.24z"/>
              <path d="M41.613 15.931c0-1.605.994-2.93 2.227-2.931H55v18.137C55 33.26 53.68 35 52.05 35h-40.1C10.32 35 9 33.259 9 31.137V13h11.16c1.233 0 2.227 1.323 2.227 2.928v.022c0 1.605 1.005 2.901 2.237 2.901h14.752c1.232 0 2.237-1.308 2.237-2.913v-.007z" fill="#FAFAFA"/>
            </g>
          </g>
        </svg>
      </div>
      <div class="ant-empty-description" style="${boldTitle ? 'font-weight:600;color:var(--color-text)' : ''}">${esc(text)}</div>
      ${subtitle ? `<div style="font-size:12.5px;color:var(--color-text-description);margin-top:4px">${esc(subtitle)}</div>` : ''}
      ${actionHtml ? `<div style="margin-top:14px">${actionHtml}</div>` : ''}
    </div>
  `;
  return compact ? inner : `<div class="detail-empty-card">${inner}</div>`;
}

export function renderAttachmentDrawer(file) {
  const { src, mimeType } = resolveAttachmentSource(file);
  const isImage = mimeType.startsWith('image/');
  const isPdf = mimeType === 'application/pdf';
  const isText = Boolean(file?.textContent);

  let viewerHtml = '';
  if (src && isImage) {
    viewerHtml = `
      <div class="attach-preview-stage">
        <img src="${esc(src)}" alt="${esc(file.name)}" class="attach-preview-image" />
      </div>`;
  } else if (src && isPdf) {
    viewerHtml = `<iframe src="${esc(src)}#view=FitH" title="${esc(file.name)}" class="attach-preview-frame"></iframe>`;
  } else if (isText) {
    viewerHtml = `
      <div class="attach-preview-doc">
        <pre class="attach-preview-text">${esc(file.textContent)}</pre>
      </div>`;
  } else if (src) {
    viewerHtml = `
      <div class="attach-preview-doc" style="text-align:center">
        <div style="font-size:16px;font-weight:700;margin-bottom:8px">${esc(file.name)}</div>
        <div style="font-size:13px;color:var(--color-text-description);margin-bottom:18px">${esc(file.size || '')}</div>
        <a href="${esc(src)}" download="${esc(file.name)}" class="btn btn-primary">Download Attachment</a>
      </div>`;
  } else {
    viewerHtml = `
      <div class="attach-preview-doc">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #b49900;padding-bottom:14px;margin-bottom:20px">
          <div>
            <div style="font-size:18px;font-weight:700;color:#b49900">IES Procurement Document</div>
            <div style="font-size:12px;color:var(--color-text-description)">${esc(file.name)}${file.size ? ` • ${esc(file.size)}` : ''}</div>
          </div>
          <span style="font-size:12px;color:var(--color-text-description)">Uploaded ${esc(format12hTime(file.uploadedAt || '2026-11-10 12:34:29'))}</span>
        </div>
        <p style="color:var(--color-text-secondary);line-height:24px">
          This sample attachment represents a pre-seeded supporting document (<strong>${esc(file.name)}</strong>) attached to the procurement record. Upload a file to preview live PDF, image, or text content directly here.
        </p>
      </div>`;
  }

  return `
    <div class="drawer-backdrop">
      <div class="drawer-panel">
        <div class="drawer-header">
          <div style="min-width:0;display:flex;align-items:center;gap:10px">
            <strong style="font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(file.name)}</strong>
            ${file.size ? `<span style="font-size:12px;color:var(--color-text-description);white-space:nowrap">${esc(file.size)}</span>` : ''}
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
            ${
              src
                ? `<a href="${esc(src)}" target="_blank" rel="noopener" class="btn" style="height:28px;padding:0 10px;font-size:12px">Open</a>
                   <a href="${esc(src)}" download="${esc(file.name)}" class="btn" style="height:28px;padding:0 10px;font-size:12px">Download</a>`
                : ''
            }
            <button class="btn-icon-sm btn-text" data-action="close-drawer">${icon.close(14)}</button>
          </div>
        </div>
        <div class="drawer-body attach-drawer-body">
          ${viewerHtml}
        </div>
      </div>
    </div>
  `;
}

export function renderPdfPreviewModal(mod, rec) {
  const title =
    mod === 'pr'
      ? `Purchase Requisition ${rec.code}`
      : mod === 'pq'
      ? `Quotation ${rec.quoteNo}`
      : mod === 'pa'
      ? `Purchase Approval ${rec.code}`
      : `Purchase Order ${rec.code}`;
  const items = mod === 'pa' ? rec.summaryItems : rec.items;
  const total = mod === 'pr' ? rec.totalAmount : mod === 'pq' ? rec.amountDue : rec.totalPrice;

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:780px">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">Export as PDF — ${esc(title)}</h3>
            <p class="modal-subtitle">Formatted printable summary</p>
          </div>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body" style="background:#f5f5f5">
          <div style="background:#fff;padding:28px;border-radius:8px;border:1px solid #f0f0f0">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #b49900;padding-bottom:12px;margin-bottom:16px">
              <div>
                <div style="font-size:20px;font-weight:700">${esc(title)}</div>
                <div style="font-size:13px;color:var(--color-text-secondary)">Status: ${esc(rec.status)} • Company: ${esc(rec.bu || rec.company)}</div>
              </div>
              <div style="text-align:right;font-size:13px">
                <div><strong>IES Procurement</strong></div>
                <div>Date: ${esc(rec.requestedDate || rec.issuedDate || rec.createDate)}</div>
              </div>
            </div>
            <table class="line-table" style="margin-bottom:16px">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Code</th>
                  <th>Description</th>
                  <th>Qty</th>
                  <th>UoM</th>
                  <th style="text-align:right">Unit Price</th>
                  <th style="text-align:right">Total</th>
                </tr>
              </thead>
              <tbody>
                ${(items || [])
                  .map(
                    (it, idx) => `
                  <tr>
                    <td>${idx + 1}</td>
                    <td>${esc(it.code)}<br/><small>${esc(it.name)}</small></td>
                    <td>${esc(it.description)}</td>
                    <td>${it.qty}</td>
                    <td>${esc(it.uom)}</td>
                    <td style="text-align:right">${fmtMoney(it.unitPrice)}</td>
                    <td style="text-align:right">${fmtMoney(it.totalPrice)}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
            <div style="text-align:right;font-size:16px;font-weight:700">
              Total Amount: ${fmtMoney(total)}
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn" data-action="close-modal">Close</button>
          <button class="btn btn-primary" data-action="trigger-print">${icon.pdf(14)} Print / Save PDF</button>
        </div>
      </div>
    </div>
  `;
}

export function renderConfirmModal(modal) {
  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:416px">
        <div style="padding:24px 24px 16px 24px;display:flex;gap:14px;align-items:flex-start">
          <span style="color:#faad14;flex-shrink:0;margin-top:2px">${icon.exclamationCircle(22)}</span>
          <div style="flex:1">
            <div style="font-size:16px;font-weight:700;line-height:24px;margin-bottom:6px">${esc(modal.title)}</div>
            <div style="font-size:14px;line-height:22px;color:var(--color-text-secondary)">${esc(modal.body)}</div>
          </div>
        </div>
        <div style="padding:0 24px 20px 24px;display:flex;justify-content:flex-end;gap:8px">
          <button class="btn" data-action="close-modal">Cancel</button>
          <button class="btn ${modal.danger ? 'btn-danger' : 'btn-primary'}" data-action="confirm-modal-ok">${esc(modal.okText || 'Confirm')}</button>
        </div>
      </div>
    </div>
  `;
}

function getActivityTimelineColor(status) {
  switch (status) {
    case 'Approved':
    case 'Selected':
    case 'Confirmed':
      return '#52c41a';
    case 'Rejected':
    case 'Voided':
    case 'Cancelled':
      return '#ff4d4f';
    case 'Pending':
    case 'In Progress':
    case 'Drafted':
      return '#1677ff';
    default:
      return 'rgba(0, 0, 0, 0.25)';
  }
}

export function renderActivityTimeline(activities, { highlightLatest = false } = {}) {
  if (!activities || activities.length === 0) return renderEmptyState('No activities');
  return `<ul class="ant-timeline">
    ${activities
      .map((act, idx) => {
        const isLast = idx === activities.length - 1;
        const isLatestUnread = highlightLatest && isLast;
        const dotColor = getActivityTimelineColor(act.status);
        const commentText = act.comment || '-';
        return `
          <li class="ant-timeline-item${isLast ? ' ant-timeline-item-last' : ''}${isLatestUnread ? ' is-latest-unread' : ''}">
            ${!isLast ? '<div class="ant-timeline-item-tail"></div>' : ''}
            <div class="ant-timeline-item-head" style="border-color:${dotColor};color:${dotColor}"></div>
            <div class="ant-timeline-item-content">
              <span class="activity-row-title" style="display:inline-flex;align-items:center"><span class="row-unread-slot">${isLatestUnread ? `<span class="row-unread-dot" title="Latest update"></span>` : ''}</span><span>${esc(act.title)}</span></span>
              <span class="activity-row-meta">${icon.calendar(13)} <span>${esc(format12hTime(act.time || ''))}</span></span>
              <span class="activity-row-meta activity-row-actor">${icon.user(13)} <span>By: <strong class="activity-row-actor-name">${esc(act.actor || '')}</strong></span></span>
              <span class="activity-row-comment">${icon.form(13)} <span class="activity-row-comment-text">${esc(commentText)}</span></span>
            </div>
          </li>`;
      })
      .join('')}
  </ul>`;
}

export function renderRoleSwitcherModal() {
  const cur = state.currentUser || { role: 'admin', name: 'Admin Admin', label: 'Admin Admin' };
  const roles = [
    { role: 'admin', name: 'Admin Admin', label: 'Admin Admin', desc: 'Can see everything and perform all actions across PR, Quotation, PA, and PO.' },
    { role: 'requester', name: 'Heng Dara', label: 'Requester', desc: 'Can only see Purchase Requisition. PR table shows only PRs requested by this requester.' },
    { role: 'officer', name: PROCUREMENT_OFFICERS[0], label: 'Procurement Officer', desc: 'Works on Approved PRs assigned by the Procurement Manager.' },
    { role: 'manager', name: PRO_MANAGERS[0].name, label: 'Procurement Manager', desc: 'Sees everything (PR, Quotation, PA, PO) and can assign Procurement Officers to PRs.' },
  ];
  return `
    <div class="modal-backdrop">
      <div class="modal-card" style="width:520px">
        <div class="modal-header">
          <span>Switch Prototype Role</span>
          <button class="modal-close" data-action="close-modal">${icon.close(16)}</button>
        </div>
        <div class="modal-body" style="padding:16px 20px;display:flex;flex-direction:column;gap:10px">
          ${roles
            .map((r) => {
              const isActive = cur.role === r.role;
              const avatarSrc = ASSETS.avatars?.[r.role] || ASSETS.avatarAdmin;
              return `
                <div style="border:1px solid ${isActive ? 'var(--color-primary)' : 'var(--color-border-secondary)'};background:${isActive ? 'var(--color-primary-bg)' : '#ffffff'};border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:6px">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:12px">
                    <div style="display:flex;align-items:center;gap:10px;min-width:0">
                      <img src="${esc(avatarSrc)}" alt="${esc(r.label)}" class="role-avatar-img" />
                      <div style="min-width:0">
                        <strong style="font-size:14px;display:block;line-height:1.25">${esc(r.label)}</strong>
                        ${r.name !== r.label ? `<span style="font-size:12px;color:var(--color-text-description)">${esc(r.name)}</span>` : ''}
                      </div>
                    </div>
                    <button type="button" class="btn ${isActive ? 'btn-primary' : 'btn-default'}" style="height:28px;padding:0 12px;font-size:13px;flex-shrink:0" data-action="switch-user-role" data-role="${r.role}" data-name="${esc(r.name)}" data-label="${esc(r.label)}">
                      ${isActive ? 'Active' : 'Select'}
                    </button>
                  </div>
                  <div style="font-size:12.5px;color:var(--color-text-secondary)">${esc(r.desc)}</div>
                </div>`;
            })
            .join('')}
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-default" data-action="close-modal">Close</button>
        </div>
      </div>
    </div>
  `;
}

export function renderPRAssignOfficerModal(m) {
  const pr = getRecord('pr', m.id);
  if (!pr) return '';
  const officers = PROCUREMENT_OFFICERS;
  const q = (m.search || '').trim().toLowerCase();
  const filtered = q ? officers.filter((off) => off.toLowerCase().includes(q)) : officers;
  const selected = m.selectedOfficer ?? pr.assignedOfficer ?? '';
  return `
    <div class="modal-backdrop">
      <div class="modal-card" style="width:440px">
        <div class="modal-header">
          <span>Assign Procurement Officer — ${esc(pr.code)}</span>
          <button class="modal-close" data-action="close-modal">${icon.close(16)}</button>
        </div>
        <div class="modal-body" style="padding:16px 20px">
          <div style="font-size:13px;color:var(--color-text-secondary);margin-bottom:12px">
            Requester: <strong>${esc(pr.requester)}</strong> · BU: <strong>${esc(pr.bu)}</strong>
          </div>
          <div class="form-field" style="margin-bottom:0">
            <label class="form-label"><span class="req">*</span> Procurement Officer</label>
            <div class="search-box" style="width:100%;margin-bottom:10px">
              <input type="text" placeholder="Search procurement officer..." value="${esc(m.search || '')}" data-action="pr-assign-officer-search" />
              <span style="color:var(--color-text-description);display:inline-flex">${icon.search(14)}</span>
            </div>
            <div style="border:1px solid var(--color-border-secondary);border-radius:8px;max-height:220px;overflow-y:auto;background:#ffffff">
              ${
                filtered.length === 0
                  ? `<div style="padding:20px 12px;text-align:center;color:var(--color-text-description);font-size:13px">No matching procurement officer</div>`
                  : filtered
                      .map((off, idx) => {
                        const isSel = selected === off;
                        return `
                        <button type="button"
                          class="menu-item"
                          style="width:100%;padding:10px 12px;border-radius:0;border-bottom:${idx < filtered.length - 1 ? '1px solid var(--color-border-secondary)' : 'none'};justify-content:space-between;background:${isSel ? 'var(--color-primary-bg)' : '#ffffff'}"
                          data-action="pr-pick-assign-officer"
                          data-officer="${esc(off)}">
                          <span style="display:inline-flex;align-items:center;gap:10px">
                            <span style="width:26px;height:26px;border-radius:50%;background:${isSel ? 'var(--color-primary)' : 'var(--color-fill-tertiary)'};color:${isSel ? '#ffffff' : 'var(--color-text-secondary)'};display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">${icon.user(13)}</span>
                            <span style="text-align:left">
                              <span style="display:block;font-size:14px;font-weight:${isSel ? '600' : '500'};color:var(--color-text)">${esc(off)}</span>
                              <span style="display:block;font-size:12px;color:var(--color-text-description)">Procurement Officer</span>
                            </span>
                          </span>
                          ${isSel ? `<span style="color:var(--color-primary);display:inline-flex">${icon.check(13)}</span>` : ''}
                        </button>`;
                      })
                      .join('')
              }
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-default" data-action="close-modal">Cancel</button>
          <button type="button" class="btn btn-primary" ${!selected ? 'disabled' : ''} data-action="pr-submit-assign-officer" data-id="${esc(pr.id)}">Assign</button>
        </div>
      </div>
    </div>
  `;
}

export function renderPagination(mod, totalItems, flt) {
  const pageSize = flt.pageSize || 20;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const cur = Math.min(Math.max(1, flt.page), totalPages);

  const pages = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (cur > 3) pages.push('...');
    for (let i = Math.max(2, cur - 1); i <= Math.min(totalPages - 1, cur + 1); i++) pages.push(i);
    if (cur < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  const start = totalItems === 0 ? 0 : (cur - 1) * pageSize + 1;
  const end = Math.min(totalItems, cur * pageSize);

  return `
    <div class="pagination-bar">
      <span class="pagination-total">${start}-${end} of ${totalItems} items</span>
      <button class="pg-btn" ${cur <= 1 ? 'disabled' : ''} data-action="pg-set" data-mod="${mod}" data-page="${cur - 1}" aria-label="Previous page">${icon.left(12)}</button>
      ${pages
        .map((p) =>
          p === '...'
            ? `<span class="pg-btn" style="cursor:default">•••</span>`
            : `<button class="pg-btn ${p === cur ? 'is-active' : ''}" data-action="pg-set" data-mod="${mod}" data-page="${p}">${p}</button>`
        )
        .join('')}
      <button class="pg-btn" ${cur >= totalPages ? 'disabled' : ''} data-action="pg-set" data-mod="${mod}" data-page="${cur + 1}" aria-label="Next page">${icon.right(12)}</button>
      ${
        renderPaginationSizeSelect
          ? renderPaginationSizeSelect(mod, pageSize)
          : ''
      }
    </div>
  `;
}

// Late-bound by Menus.js to avoid circular import order issues with renderAntSelect
let renderPaginationSizeSelect = null;
export function registerPaginationSizeRenderer(fn) {
  renderPaginationSizeSelect = fn;
}
