import { ASSETS, esc, icon, fmtMoney, format12hTime } from '../../icons.js';
import { state, getRecord, hasRecordUnreadActivity } from '../../store.js';
import {
  renderStatusDot,
  renderActivityTimeline,
  renderItemFlowToggle,
  renderItemDocumentFlowRow,
  renderEmptyState,
  renderDetailSummaryFooter,
} from '../../components/shell.js';
import { renderPageHeader } from '../../components/ui/PageHeader.js';
import { renderInfoKVCard, renderDetailTabsBar } from '../../components/ui/DataTable.js';

export function renderPODetailBody(po, { isDrawer = false } = {}) {
  const subKey = isDrawer ? `drawer:po:${po.id}` : `po:${po.id}`;
  const activeSub = state.detailSubTab[subKey] || 'form';
  const isAdmin = (state.currentUser?.role || 'admin') === 'admin';
  const canClaim = po.status === 'Pending' && !po.claimedBy;
  const isClaimed = po.status === 'Pending' && Boolean(po.claimedBy);
  const displayCode = po.status === 'Drafted' ? 'Drafted' : po.code;

  const actionsHtml = `
    ${
      po.status === 'Drafted'
        ? `<button class="btn btn-primary" data-action="po-edit-open" data-id="${esc(po.id)}">${icon.form(14)} Edit & Request</button>`
        : ''
    }
    ${canClaim ? `<button class="btn btn-primary" data-action="po-confirm-claim" data-id="${esc(po.id)}">${icon.checkCircle(14)} Claim</button>` : ''}
    ${
      isClaimed
        ? `<button class="btn btn-text-primary" data-action="po-confirm-unclaim" data-id="${esc(po.id)}">${icon.close(12)} Unclaim</button>
           <button class="btn btn-danger-outline" data-action="po-open-approval" data-id="${esc(po.id)}" data-mode="reject">${icon.closeCircle(14)} Reject</button>
           <button class="btn btn-primary" data-action="po-open-approval" data-id="${esc(po.id)}" data-mode="approve">${icon.checkCircle(14)} Approve</button>`
        : ''
    }
    <button class="btn" data-action="row-menu-action" data-menu-act="view-flow" data-mod="po" data-id="${esc(po.id)}" title="View Flow" aria-label="View Flow">${icon.partition(14)}<span>View Flow</span></button>
    <button class="btn btn-icon" data-action="open-row-menu" data-mod="po" data-id="${esc(po.id)}">${icon.ellipsis(14)}</button>
  `;

  const fullHeaderHtml = !isDrawer
    ? renderPageHeader({
        style: 'margin-bottom:16px',
        breadcrumb: [
          { label: 'Procurement', iconHtml: icon.home(14), action: 'go-home' },
          { label: 'Purchase Order', action: 'switch-tab', attrs: 'data-mod="po" data-tab-id="po-list"' },
          { label: displayCode, isLast: true },
        ],
        titleHtml: `
          <div class="page-title-row">
            <h1 class="page-title">${esc(displayCode)}</h1>
            ${po.status !== 'Drafted' ? `<button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(po.code)}" title="Copy PO number">${icon.copy(14)}</button>` : ''}
            ${renderStatusDot(po.status)}
          </div>`,
        metaHtml: `
          <div style="display:flex;gap:14px;font-size:13px;color:var(--color-text-secondary);margin-top:4px;flex-wrap:wrap">
            <span>${icon.form(12)} Created by <strong>${esc(po.createdBy)}</strong></span>
            <span>${icon.calendar(12)} Created <strong>${esc(po.createdDate)}</strong></span>
          </div>`,
        extraHtml: isClaimed
          ? `<div class="claim-banner" style="margin-top:8px"><img src="${ASSETS.avatars?.[state.currentUser?.role] || ASSETS.avatarAdmin}" alt="" /><span>You have claimed this task.</span></div>`
          : '',
        actionsHtml,
      })
    : `<div style="margin-bottom:12px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
          <div class="page-title-row">
            <h2 style="margin:0;font-size:20px;font-weight:700">
              <span class="cell-link" data-action="drawer-open-full" data-mod="po" data-id="${esc(po.id)}" title="Open Detail Page">${esc(displayCode)}</span>
            </h2>
            ${po.status !== 'Drafted' ? `<button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(po.code)}" title="Copy">${icon.copy(13)}</button>` : ''}
            ${renderStatusDot(po.status)}
          </div>
          <div class="page-actions">${actionsHtml}</div>
        </div>
        ${isClaimed ? `<div class="claim-banner" style="margin-top:8px"><img src="${ASSETS.avatars?.[state.currentUser?.role] || ASSETS.avatarAdmin}" alt="" /><span>You have claimed this task.</span></div>` : ''}
      </div>`;

  const topInfoHtml = `
    <div class="detail-top-grid">
      ${renderInfoKVCard({
        rows: [
          { keyClass: 'info-k-bar', keyHtml: '<strong>Requester</strong>', valHtml: `${esc(po.requester)} ${esc(po.requesterId)} ${esc(po.requesterRole)}` },
          { keyHtml: 'Company / Function :', valClass: 'info-v-muted', valHtml: `${esc(po.requesterFunc)}, ${esc(po.company)}` },
          { keyHtml: 'Expected Date :', valClass: 'info-v-muted', valHtml: esc(po.expectedDate) },
          { keyHtml: 'Contact :', valHtml: `<a href="tel:${esc(po.requesterPhone)}">${icon.phone(12)} ${esc(po.requesterPhone)}</a>` },
        ],
      })}
      ${renderInfoKVCard({
        rows: [
          { keyClass: 'info-k-bar', keyHtml: '<strong>DMD (Approve / Edit PO)</strong>', valHtml: `Assigned to ${esc(po.assignedTo)} &nbsp; <span class="status-dot-wrap"><span class="status-dot dot-green"></span><span class="text-status-green">Active</span></span>` },
          { keyHtml: 'Task Started Date', valClass: 'info-v-muted', valHtml: `${esc(po.expectedDate)} ${format12hTime('10:55:11')}` },
          { keyHtml: 'Task End Date', valClass: 'info-v-muted', valHtml: `${esc(po.expectedDate)} ${format12hTime('10:55:11')}` },
        ],
      })}
    </div>`;

  const tabsHtml = renderDetailTabsBar({
    subKey,
    activeSub,
    tabs: [
      { key: 'form', label: 'Data Form', ic: icon.form(14) },
      { key: 'activities', label: 'Activities', ic: icon.unorderedList(14), dot: hasRecordUnreadActivity('po', po) },
      { key: 'attachment', label: 'Attachment', ic: icon.paperclip(14) },
      {
        key: 'change-history',
        label: (po.changeHistory || []).length ? `Change History (${po.changeHistory.length})` : 'Change History',
        ic: icon.history(14),
        hasDot: (po.changeHistory || []).length > 0,
      },
    ],
  });

  return `
    ${fullHeaderHtml}
    ${topInfoHtml}
    ${tabsHtml}

    ${
      activeSub === 'form'
        ? `
      <div class="info-card po-vendor-grid-3" style="margin-bottom:16px">
        <div class="info-kv-grid" style="grid-template-columns:125px 1fr">
          <div class="info-k info-k-bar"><strong>Vendor</strong></div>
          <div style="display:flex;align-items:center;gap:6px">
            <span>${esc(po.chosenVendor)}</span>
            <button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(po.chosenVendor)}">${icon.copy(12)}</button>
          </div>
          <div class="info-k">Vendor Ref. No :</div>
          <div class="info-v-muted">${esc(po.vendorRef || '-')}</div>
          <div class="info-k">Contact :</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;font-size:12.5px">
            <span style="color:var(--color-link)">${esc(po.vendorContact)}</span>
            <a href="tel:${esc(po.phone1)}">${icon.phone(12)} ${esc(po.phone1)}</a>
            ${po.email ? `<a href="mailto:${esc(po.email)}">${icon.mail(12)} ${esc(po.email)}</a>` : ''}
          </div>
          <div class="info-k">Address :</div>
          <div class="info-v-muted">${esc(po.address || '-')}</div>
          <div class="info-k">Payment Terms :</div>
          <div class="info-v-muted">${esc(po.paymentTerm || 'COD')}</div>
          <div class="info-k">Delivery Date :</div>
          <div class="info-v-muted">${esc(po.deliveryDate || '-')}</div>
        </div>

        <div style="border-left:1px solid var(--color-border-secondary);padding-left:16px;display:flex;flex-direction:column;gap:10px;font-size:13px">
          <div>
            <div class="info-k" style="margin-bottom:2px">Pay To</div>
            <div class="info-v-muted">${esc(po.payToName || po.chosenVendor)}</div>
          </div>
          <div>
            <div class="info-k" style="margin-bottom:2px">Pay to Address</div>
            <div class="info-v-muted">${esc(po.payToAddress || po.address || '-')}</div>
          </div>
          <div>
            <div class="info-k" style="margin-bottom:2px">Ship to</div>
            <div class="info-v-muted">${esc(po.shipToLabel || 'Head Office')}</div>
          </div>
          <div>
            <div class="info-k" style="margin-bottom:2px">Ship to Address</div>
            <div class="info-v-muted">${esc(po.shipToAddress || '-')}</div>
          </div>
        </div>

        <div style="border-left:1px solid var(--color-border-secondary);padding-left:16px">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:8px">PO Remark</div>
          <div style="color:var(--color-text)">${esc(po.remark || 'No remark added')}</div>
        </div>
      </div>

      ${(() => {
        const isEditingDetail = isAdmin && po.status === 'Pending' && state.poDetailEdit?.id === po.id;
        const displayItems = isEditingDetail ? state.poDetailEdit.items : po.items || [];
        const origSub = (po.items || []).reduce((s, x) => s + Number(x.qty || 0) * Number(x.unitPrice || 0), 0);
        const origDisc = Number(((origSub * Number(po.discountPct || 0)) / 100).toFixed(2));
        const origTax = Number((((origSub - origDisc) * Number(po.vatPct || 0)) / 100).toFixed(2));
        const origTotal = Math.max(0, origSub - origDisc + origTax);

        const activeDisplay = displayItems.filter((x) => !x._removed);
        const calcSub = isEditingDetail
          ? activeDisplay.reduce((s, x) => s + Number(x.qty || 0) * Number(x.unitPrice || 0), 0)
          : po.subTotalDue;
        const calcDisc = isEditingDetail ? Number(((calcSub * Number(po.discountPct || 0)) / 100).toFixed(2)) : po.discountAmt;
        const calcVat = isEditingDetail ? Number((((calcSub - calcDisc) * Number(po.vatPct || 0)) / 100).toFixed(2)) : po.vatAmt;
        const calcTotal = isEditingDetail ? Number(Math.max(0, calcSub - calcDisc + calcVat).toFixed(2)) : po.totalPrice;

        const deltaSub = calcSub - origSub;
        const deltaTotal = calcTotal - origTotal;
        const fmtDiff = (d) => (d === 0 ? '' : `${d < 0 ? '-' : '+'}$ ${Math.abs(d).toLocaleString('en-US')}`);
        const detailChanges = [];
        if (isEditingDetail) {
          displayItems.forEach((it, idx) => {
            const orig = (po.items || [])[idx];
            if (it._removed) {
              detailChanges.push(`${it.name} ${orig?.qty || it.qty} ${it.uom} removed`);
            } else if (orig) {
              const parts = [];
              if (Number(it.qty) !== Number(orig.qty)) parts.push(`Qty ${orig.qty} → ${it.qty}`);
              if (Number(it.unitPrice) !== Number(orig.unitPrice)) parts.push(`Price $${orig.unitPrice} → $${it.unitPrice}`);
              if (parts.length) detailChanges.push(`${it.name}: ${parts.join(', ')}`);
            }
          });
        }

        return `
      <div class="section-card">
        ${
          isAdmin && po.status === 'Pending'
            ? `<div style="display:flex;justify-content:flex-end;align-items:center;gap:10px;padding:10px 16px;border-bottom:1px solid var(--color-border-secondary);background:#fafafa">
                ${
                  isEditingDetail
                    ? `<button type="button" class="btn btn-text" data-action="po-detail-cancel-edit">Cancel</button>
                       <button type="button" class="btn btn-text" data-action="po-detail-reset-edit" data-id="${esc(po.id)}">Reset</button>
                       <button type="button" class="btn btn-text-primary" data-action="po-detail-save-edit" data-id="${esc(po.id)}">${icon.check(12)} Save Edit</button>`
                    : `<button type="button" class="btn btn-text" style="color:var(--color-link)" data-action="po-detail-start-edit" data-id="${esc(po.id)}">${icon.form(13)} Edit</button>`
                }
              </div>`
            : ''
        }
        <div class="line-table-scroll">
        <table class="line-table">
          <thead>
            <tr>
              <th style="width:36px"></th>
              <th style="width:40px"></th>
              <th style="width:72px">Company</th>
              <th style="width:105px">Source</th>
              <th style="width:130px">${po.srv ? 'Service' : 'Item Code'}</th>
              <th>Description</th>
              <th style="width:95px">Qty</th>
              <th style="width:65px">UoM</th>
              <th style="width:95px;text-align:right">Unit Price</th>
              <th style="width:90px;text-align:center">Discount (%)</th>
              <th style="width:100px">Budget Code</th>
              <th style="width:100px;text-align:right">Total Price</th>
              <th style="width:110px">Remarks</th>
              ${isEditingDetail ? '<th style="width:40px"></th>' : ''}
            </tr>
          </thead>
          <tbody>
            ${displayItems
              .map((it, idx) => {
                const origQty = Number(it.prQty ?? (po.items || [])[idx]?.qty ?? it.qty);
                const diffQty = Number(it.qty) - origQty;
                const lineTotal = isEditingDetail
                  ? it._removed
                    ? 0
                    : Number((Number(it.qty || 0) * Number(it.unitPrice || 0)).toFixed(2))
                  : it.totalPrice;
                return `
              <tr style="${it._removed ? 'opacity:0.45;background:#fafafa' : ''}">
                <td style="text-align:center">${renderItemFlowToggle(`po:${po.id}:${idx}`)}</td>
                <td style="text-align:center">${idx + 1}</td>
                <td>${esc(it.company || po.company)}</td>
                <td>
                  ${
                    it.source && it.source !== 'Direct'
                      ? `<span class="cell-link" data-action="open-detail-link" data-mod="pr" data-id="${esc(it.source)}">${esc(it.source)}</span>`
                      : `<span style="color:var(--color-text-description)">No-PR</span>`
                  }
                </td>
                <td>${it.code ? `<div style="font-size:12px;color:var(--color-text-description)">${esc(it.code)}</div>` : ''}<strong>${esc(it.name)}</strong></td>
                <td>${esc(it.description)}</td>
                <td>
                  ${
                    isEditingDetail && !it._removed
                      ? `<input class="input" type="number" min="1" style="width:66px;height:28px;font-size:13px" value="${it.qty}" data-action="po-detail-qty" data-idx="${idx}" />
                         ${diffQty !== 0 ? `<div style="font-size:11px;color:#d48806;margin-top:2px">was ${origQty} (${diffQty > 0 ? `${diffQty} exceed` : `${Math.abs(diffQty)} less`})</div>` : ''}`
                      : `<span>${it.qty}</span>`
                  }
                </td>
                <td>${esc(it.uom)}</td>
                <td style="text-align:right">
                  ${
                    isEditingDetail && !it._removed
                      ? `<input class="input" type="number" min="0" step="0.01" style="width:82px;height:28px;font-size:13px;text-align:right" value="${it.unitPrice}" data-action="po-detail-price" data-idx="${idx}" />
                         ${Number(it.unitPrice) !== Number((po.items || [])[idx]?.unitPrice ?? it.unitPrice) ? `<div style="font-size:11px;color:#d48806;margin-top:2px">was $${Number((po.items || [])[idx]?.unitPrice ?? it.unitPrice)}</div>` : ''}`
                      : fmtMoney(it.unitPrice, false)
                  }
                </td>
                <td style="text-align:center">${it.discountPct ? `${it.discountPct}%` : '-'}</td>
                <td>${esc(it.budgetCode || '-')}</td>
                <td style="text-align:right;font-weight:500">${fmtMoney(lineTotal, false)}</td>
                <td>${esc(it.remark || '')}</td>
                ${
                  isEditingDetail
                    ? `<td style="text-align:center">
                        <button type="button" class="btn-icon-sm btn-text" style="color:${it._removed ? 'var(--color-link)' : '#ff4d4f'}" data-action="po-detail-toggle-remove" data-idx="${idx}" title="${it._removed ? 'Restore item' : 'Remove item'}">
                          ${it._removed ? icon.reload(13) : icon.trash(13)}
                        </button>
                      </td>`
                    : ''
                }
              </tr>
              ${renderItemDocumentFlowRow({ mod: 'po', rec: po, item: it, idx, colSpan: isEditingDetail ? 14 : 13 })}`;
              })
              .join('')}
          </tbody>
        </table>
        </div>
        ${
          isEditingDetail
            ? `<div class="po-dmd-summary-grid">
                <div>
                  <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:8px">Change History</div>
                  ${
                    detailChanges.length === 0
                      ? `<div style="font-size:13px;color:var(--color-text-secondary)">Nothing changed in this purchase order.</div>`
                      : `<ul style="margin:0;padding-left:18px;font-size:13px;color:var(--color-text-secondary)">
                          ${detailChanges.map((c) => `<li>${esc(c)}</li>`).join('')}
                        </ul>`
                  }
                </div>
                <div style="background:#fff;border:1px solid var(--color-border-secondary);border-radius:8px;padding:12px 16px;font-size:13px">
                  <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr 1fr;gap:6px;font-weight:700;margin-bottom:8px;text-align:right">
                    <span style="text-align:left"></span>
                    <span>Original</span>
                    <span>Change</span>
                    <span>Final</span>
                  </div>
                  <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr 1fr;gap:6px;padding:4px 0;text-align:right">
                    <span style="text-align:left;color:var(--color-text-secondary)">Sub Total Due</span>
                    <span>${fmtMoney(origSub, false)}</span>
                    <span style="color:${deltaSub <= 0 ? '#52c41a' : '#ff4d4f'}">${esc(fmtDiff(deltaSub))}</span>
                    <span>${fmtMoney(calcSub, false)}</span>
                  </div>
                  <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr 1fr;gap:6px;padding:4px 0;text-align:right;color:var(--color-text-description)">
                    <span style="text-align:left">Discount</span>
                    <span>-${fmtMoney(origDisc, false)}</span>
                    <span></span>
                    <span>-${fmtMoney(calcDisc, false)}</span>
                  </div>
                  <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr 1fr;gap:6px;padding:4px 0;text-align:right;color:var(--color-text-description)">
                    <span style="text-align:left">Tax</span>
                    <span>${fmtMoney(origTax, false)}</span>
                    <span></span>
                    <span>${fmtMoney(calcVat, false)}</span>
                  </div>
                  <div style="border-top:1px dashed var(--color-border-secondary);margin:6px 0"></div>
                  <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr 1fr;gap:6px;padding:4px 0;text-align:right;font-weight:700;font-size:14px">
                    <span style="text-align:left">Total Payment Due</span>
                    <span>${fmtMoney(origTotal, false)}</span>
                    <span style="color:${deltaTotal <= 0 ? '#52c41a' : '#ff4d4f'}">${esc(fmtDiff(deltaTotal))}</span>
                    <span>${fmtMoney(calcTotal, false)}</span>
                  </div>
                </div>
              </div>`
            : renderDetailSummaryFooter({
                subTotal: calcSub,
                discountPct: po.discountPct,
                discountAmt: calcDisc,
                vatPct: po.vatPct,
                vatAmt: calcVat,
                totalDue: calcTotal,
              })
        }
      </div>`;
      })()}
    `
        : activeSub === 'activities'
        ? renderActivityTimeline(po.activities || [], { highlightLatest: Boolean(state.latestActivityHighlight?.[subKey] || hasRecordUnreadActivity('po', po)) })
        : activeSub === 'attachment'
        ? `
      <div class="detail-attachment-pane">
        ${
          !po.attachments || po.attachments.length === 0
            ? renderEmptyState('No attachments')
            : po.attachments
                .map(
                  (f) => `
          <div>
            <a href="#" data-action="preview-attachment" data-att-id="${esc(f.id || '')}" data-name="${esc(f.name)}" data-size="${esc(f.size)}" data-time="${esc(format12hTime(f.uploadedAt))}" style="display:inline-flex;align-items:center;gap:6px;font-weight:500">
              ${icon.paperclip(14)} ${esc(f.name)}
            </a>
            <div style="font-size:12px;color:var(--color-text-description);margin-top:3px">${icon.calendar(12)} Uploaded ${esc(format12hTime(f.uploadedAt))}</div>
          </div>`
                )
                .join('')
        }
      </div>
    `
        : `
      <div style="display:flex;flex-direction:column;gap:14px">
        ${(() => {
          const history = po.changeHistory || [];
          if (history.length === 0) {
            return renderEmptyState('No changes recorded', 'No items or quantities were edited during PO approval.');
          }
          const structured = history.filter((h) => h && typeof h === 'object' && Array.isArray(h.lines));
          const legacyStrings = history.filter((h) => typeof h === 'string');
          const overLines = [];
          structured.forEach((h) => {
            (h.lines || []).forEach((l) => {
              if (Number(l.overQty || 0) > 0) overLines.push(l);
            });
          });
          const totalOverAmt = overLines.reduce((s, l) => s + Number(l.overAmount || 0), 0);

          return `
            ${
              overLines.length > 0
                ? `<div class="section-card" style="padding:14px 16px">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px">
                      <strong style="font-size:13.5px;color:var(--color-text)">${overLines.length} line orders more than its source documents allow</strong>
                      <span style="font-size:13px;color:var(--color-text-secondary)">Over by <strong style="color:#d46b08">${fmtMoney(totalOverAmt, true)}</strong></span>
                    </div>
                    <div class="line-table-scroll">
                      <table class="line-table">
                        <thead>
                          <tr>
                            <th style="width:44px">#</th>
                            <th>Item</th>
                            <th style="width:110px;text-align:right">Ordered</th>
                            <th style="width:130px;text-align:right">Open on source</th>
                            <th style="width:120px">Source</th>
                            <th style="width:95px;text-align:right">Over</th>
                            <th style="width:120px;text-align:right">Over amount</th>
                            <th style="width:180px">Reason</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${overLines
                            .map(
                              (l, idx) => `
                            <tr>
                              <td>${idx + 1}</td>
                              <td>${l.code ? `<span style="color:var(--color-text-description)">${esc(l.code)} · </span>` : ''}${esc(l.name)}</td>
                              <td style="text-align:right">${l.orderedQty} ${esc(l.uom)}</td>
                              <td style="text-align:right">${l.openOnSource} ${esc(l.uom)}</td>
                              <td>${esc(l.source || '-')}</td>
                              <td style="text-align:right;font-weight:600;color:#d46b08">+${l.overQty} ${esc(l.uom)}</td>
                              <td style="text-align:right;font-weight:600;color:#d46b08">+${fmtMoney(l.overAmount, true)}</td>
                              <td>${esc(l.reason || '-')}</td>
                            </tr>`
                            )
                            .join('')}
                        </tbody>
                      </table>
                    </div>
                  </div>`
                : ''
            }
            ${structured
              .map((entry) => {
                const net = Number(entry.netChange || 0);
                const netPrefix = net >= 0 ? '+' : '-';
                const netColor = net >= 0 ? '#d46b08' : '#389e0d';
                return `
                  <div class="section-card" style="padding:14px 16px">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px">
                      <div>
                        <div style="font-weight:700;font-size:13.5px;color:var(--color-text)">${esc(entry.title || 'DMD (Approve / Edit PO)')}</div>
                        <div style="font-size:12px;color:var(--color-text-description);margin-top:2px">${esc(entry.actor || 'admin')} · ${esc(entry.time || '')}</div>
                      </div>
                      <div style="font-size:13px;color:var(--color-text-secondary);white-space:nowrap">
                        Net change <strong style="color:${netColor}">${netPrefix}${fmtMoney(Math.abs(net), true)}</strong>
                      </div>
                    </div>
                    <div class="line-table-scroll">
                      <table class="line-table">
                        <thead>
                          <tr>
                            <th style="width:44px">#</th>
                            <th>Item</th>
                            <th>Change</th>
                            <th style="width:180px;text-align:right">Line net</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${(entry.lines || [])
                            .map(
                              (l, idx) => `
                            <tr>
                              <td>${idx + 1}</td>
                              <td>${l.code ? `${esc(l.code)}-` : ''}${esc(l.name)}</td>
                              <td>${esc(l.changeText)}</td>
                              <td style="text-align:right">${fmtMoney(l.oldLineNet, true)} → ${fmtMoney(l.newLineNet, true)}</td>
                            </tr>`
                            )
                            .join('')}
                        </tbody>
                      </table>
                    </div>
                  </div>
                `;
              })
              .join('')}
            ${
              legacyStrings.length > 0
                ? `<div class="section-card" style="padding:14px 16px">
                    <div style="font-weight:700;font-size:13.5px;margin-bottom:8px">DMD Edit / Change History</div>
                    ${legacyStrings.map((c) => `<div style="font-size:13px;margin-top:4px">• ${esc(c)}</div>`).join('')}
                  </div>`
                : ''
            }
          `;
        })()}
      </div>
    `
    }
  `;
}

export function renderPODetailPage(tab) {
  const po = getRecord('po', tab.recordId);
  if (!po) return `<div class="screen-content"><p>Purchase Order not found.</p></div>`;
  return `<div class="screen-content">${renderPODetailBody(po, { isDrawer: false })}</div>`;
}

export const renderPODetail = renderPODetailPage;
