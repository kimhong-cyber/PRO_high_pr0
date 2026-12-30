import { ASSETS, esc, icon, fmtMoney, fmtMoneyTight, format12hTime } from '../../icons.js';
import { state, getRecord, hasRecordUnreadActivity } from '../../store.js';
import { renderStatusDot, renderActivityTimeline, renderEmptyState, renderDetailSummaryFooter } from '../../components/shell.js';
import { renderPageHeader } from '../../components/ui/PageHeader.js';
import { renderInfoKVCard, renderDetailTabsBar } from '../../components/ui/DataTable.js';

export function renderPADetailBody(pa, { isDrawer = false } = {}) {
  const subKey = isDrawer ? `drawer:pa:${pa.id}` : `pa:${pa.id}`;
  const activeSub = state.detailSubTab[subKey] || 'summary';
  const canApprovePA = state.currentUser?.role !== 'officer';
  const canClaim = canApprovePA && pa.status === 'Pending' && !pa.claimedBy;
  const isClaimed = canApprovePA && pa.status === 'Pending' && Boolean(pa.claimedBy);
  const displayCode = pa.status === 'Drafted' ? 'Drafted' : pa.code;

  const actionsHtml = `
    ${canClaim ? `<button class="btn btn-primary" data-action="pa-confirm-claim" data-id="${esc(pa.id)}">${icon.checkCircle(14)} Claim</button>` : ''}
    ${
      isClaimed
        ? `<button class="btn btn-text-primary" data-action="pa-confirm-unclaim" data-id="${esc(pa.id)}">${icon.close(12)} Unclaim</button>
           <button class="btn btn-danger-outline" data-action="pa-open-approval" data-id="${esc(pa.id)}" data-mode="reject">${icon.closeCircle(14)} Reject</button>
           <button class="btn btn-primary" data-action="pa-open-approval" data-id="${esc(pa.id)}" data-mode="approve">${icon.checkCircle(14)} Reviewed</button>`
        : ''
    }
    <button class="btn" data-action="row-menu-action" data-menu-act="view-flow" data-mod="pa" data-id="${esc(pa.id)}" title="View Flow" aria-label="View Flow">${icon.partition(14)}<span>View Flow</span></button>
    <button class="btn btn-icon" data-action="open-row-menu" data-mod="pa" data-id="${esc(pa.id)}">${icon.ellipsis(14)}</button>
  `;

  const fullHeaderHtml = !isDrawer
    ? renderPageHeader({
        style: 'margin-bottom:16px',
        breadcrumb: [
          { label: 'Procurement', iconHtml: icon.home(14), action: 'go-home' },
          { label: 'Purchase Approval', action: 'switch-tab', attrs: 'data-mod="pa" data-tab-id="pa-list"' },
          { label: displayCode, isLast: true },
        ],
        titleHtml: `
          <div class="page-title-row">
            <h1 class="page-title">${esc(displayCode)}</h1>
            ${pa.status !== 'Drafted' ? `<button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(pa.code)}">${icon.copy(14)}</button>` : ''}
            ${renderStatusDot(pa.status)}
          </div>`,
        metaHtml: `
          <div style="display:flex;gap:14px;font-size:13px;color:var(--color-text-secondary);margin-top:4px">
            <span>Created by <strong>${esc(pa.createdBy)}</strong></span>
            <span>${icon.calendar(13)} Created <strong>${esc(pa.createDate)}</strong></span>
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
              <span class="cell-link" data-action="drawer-open-full" data-mod="pa" data-id="${esc(pa.id)}" title="Open Detail Page">${esc(displayCode)}</span>
            </h2>
            ${pa.status !== 'Drafted' ? `<button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(pa.code)}" title="Copy">${icon.copy(13)}</button>` : ''}
            ${renderStatusDot(pa.status)}
          </div>
          <div class="page-actions">${actionsHtml}</div>
        </div>
        ${isClaimed ? `<div class="claim-banner" style="margin-top:8px"><img src="${ASSETS.avatars?.[state.currentUser?.role] || ASSETS.avatarAdmin}" alt="" /><span>You have claimed this task.</span></div>` : ''}
      </div>`;

  const topInfoHtml = `
    <div class="detail-top-grid">
      ${renderInfoKVCard({
        rows: [
          { keyClass: 'info-k-bar', keyHtml: '<strong>Requester</strong>', valHtml: `${esc(pa.requesterName)} ${esc(pa.requesterId)} ${esc(pa.requesterRole)}` },
          { keyHtml: 'Company / Function :', valClass: 'info-v-muted', valHtml: `${esc(pa.requesterFunc)}, ${esc(pa.company)}` },
          { keyHtml: 'Expected Date :', valClass: 'info-v-muted', valHtml: esc(pa.expectedDate) },
          { keyHtml: 'Contact :', valHtml: `<a href="tel:${esc(pa.requesterPhone)}">${icon.phone(12)} ${esc(pa.requesterPhone)}</a>` },
        ],
      })}
      ${renderInfoKVCard({
        rows: [
          { keyClass: 'info-k-bar', keyHtml: '<strong>Sub Function Propose</strong>', valHtml: `Assigned to ${esc(pa.assignedTo)} &nbsp; <span class="status-dot-wrap"><span class="status-dot dot-green"></span><span class="text-status-green">Active</span></span>` },
          { keyHtml: 'Task Started Date', valClass: 'info-v-muted', valHtml: `${esc(pa.expectedDate)} ${format12hTime('10:55:11')}` },
          { keyHtml: 'Task End Date', valClass: 'info-v-muted', valHtml: `${esc(pa.expectedDate)} ${format12hTime('10:55:11')}` },
        ],
      })}
    </div>`;

  const tabsHtml = renderDetailTabsBar({
    subKey,
    activeSub,
    tabs: [
      { key: 'summary', label: 'Summary', ic: icon.form(14) },
      { key: 'comparison', label: 'Comparison Detail', ic: icon.product(14) },
      { key: 'activities', label: 'Activities', ic: icon.unorderedList(14), dot: hasRecordUnreadActivity('pa', pa) },
      { key: 'attachment', label: 'Attachment', ic: icon.paperclip(14) },
    ],
  });

  return `
    ${fullHeaderHtml}
    ${topInfoHtml}
    ${tabsHtml}

    ${
      activeSub === 'summary'
        ? `
      <div class="split-reason-card">
        <div class="split-reason-col">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:6px">Remark and Justification</div>
          <div>${esc(pa.justification)}</div>
        </div>
        <div class="split-reason-col">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:6px">PRO Unit Manager</div>
          <div>${esc(pa.proManager?.name)} - ${esc(pa.proManager?.code)}</div>
        </div>
      </div>

      <div class="section-card">
        <table class="line-table">
          <thead>
            <tr>
              <th style="width:40px"></th>
              <th style="width:72px">Company</th>
              <th style="width:105px">Source</th>
              <th style="width:130px">Item Code</th>
              <th>Description</th>
              <th style="width:55px">Qty</th>
              <th style="width:65px">UoM</th>
              <th style="width:140px">Chosen Vendor</th>
              <th style="width:95px;text-align:right">Unit Price</th>
              <th style="width:100px">Budget Code</th>
              <th style="width:100px;text-align:right">Total Price</th>
            </tr>
          </thead>
          <tbody>
            ${pa.summaryItems
              .map(
                (it, idx) => `
              <tr>
                <td style="text-align:center">${idx + 1}</td>
                <td>${esc(it.company)}</td>
                <td><span class="cell-link" data-action="open-detail-link" data-mod="pr" data-id="${esc(it.source)}">${esc(it.source)}</span></td>
                <td><div style="font-size:12px;color:var(--color-text-description)">${esc(it.code)}</div><strong>${esc(it.name)}</strong></td>
                <td>${esc(it.description)}</td>
                <td>${it.qty}</td>
                <td>${esc(it.uom)}</td>
                <td>
                  <div class="cell-link" data-action="open-detail-link" data-mod="pq" data-id="${esc(it.chosenPq)}">${esc(it.chosenPq)}</div>
                  <div>${esc(it.chosenVendor)}</div>
                </td>
                <td style="text-align:right">${fmtMoney(it.unitPrice, false)}</td>
                <td>${esc(it.budgetCode || '-')}</td>
                <td style="text-align:right;font-weight:500">${fmtMoney(it.totalPrice, false)}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
        ${renderDetailSummaryFooter({
          subTotal: pa.subTotalDue,
          discountPct: pa.discountPct,
          discountAmt: pa.discountAmt,
          vatPct: pa.vatPct,
          totalDue: pa.totalPrice,
        })}
      </div>
    `
        : activeSub === 'comparison'
        ? (() => {
            const cVendors = pa.compVendors || [];
            const calcD = (v, offer) => {
              const prices = offer === 'first' ? v.firstPrices || [] : v.lastPrices || [];
              const sub = (pa.summaryItems || []).reduce((s, it, idx) => s + Number(prices[idx] ?? it.unitPrice ?? 0) * Number(it.qty || 1), 0);
              const disc = v.discountType === 'amount' ? Number(v.discountVal || 0) : v.discountType === 'pct' ? (sub * Number(v.discountVal || 0)) / 100 : 0;
              const vat = ((sub - disc) * Number(v.vatPct || 0)) / 100;
              const total = Math.max(0, sub - disc + vat);
              return { sub, disc, vat, total };
            };
            const totPrev = (pa.summaryItems || []).reduce((s, it) => s + Number(it.previousPrice || it.unitPrice || 0) * Number(it.qty || 1), 0);
            const totSave = (pa.summaryItems || []).reduce((s, it) => s + (Number(it.previousPrice || it.unitPrice || 0) - Number(it.unitPrice || 0)) * Number(it.qty || 1), 0);
            const totPct = totPrev > 0 ? Math.abs((totSave / totPrev) * 100).toFixed(2) : '0.00';
            return `
      <div class="compare-table-wrap" data-scroll-key="pa-compare-detail">
        <table class="compare-table">
          <thead>
            <tr>
              <th rowspan="2" style="width:36px"></th>
              <th rowspan="2" style="width:72px">Company</th>
              <th rowspan="2" style="width:120px">Item Code</th>
              <th rowspan="2" style="min-width:190px">Description</th>
              <th rowspan="2" style="width:48px">Qty</th>
              <th rowspan="2" style="width:55px">UoM</th>
              <th rowspan="2" style="min-width:88px">Previous Price</th>
              <th rowspan="2" style="min-width:88px">Target Price</th>
              <th colspan="${cVendors.length}" class="hdr-first-offer">First Offer Unit Price</th>
              <th colspan="${cVendors.length}" class="hdr-last-offer">Last Offer Unit Price</th>
              <th rowspan="2" style="min-width:130px">Cost Saving / Unit</th>
              <th rowspan="2" style="min-width:110px">Remark</th>
            </tr>
            <tr>
              ${cVendors.map((v, vi) => `<th style="text-align:left" class="${(pa.summaryItems || []).some((it) => (it.awardedVendorIdx ?? 1) === vi && it.awardedOffer === 'first') ? 'col-awarded' : ''}"><div style="font-size:11px;color:var(--color-text-description);font-weight:400">${esc(v.firstPq)}</div><span class="cell-link" style="font-size:12.5px">${esc(v.vendorName)}</span></th>`).join('')}
              ${cVendors.map((v, vi) => `<th style="text-align:left" class="${(pa.summaryItems || []).some((it) => (it.awardedVendorIdx ?? 1) === vi && (it.awardedOffer || 'last') === 'last') ? 'col-awarded' : ''}"><div style="font-size:11px;color:var(--color-text-description);font-weight:400">${esc(v.lastPq)}</div><span class="cell-link" style="font-size:12.5px">${esc(v.vendorName)}</span></th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${(pa.summaryItems || [])
              .map((it, idx) => {
                const awVi = it.awardedVendorIdx ?? 1;
                const awOff = it.awardedOffer || 'last';
                const awSav = Number(it.previousPrice || it.unitPrice || 0) - Number(it.unitPrice || 0);
                const awPct = it.previousPrice ? Math.abs((awSav / it.previousPrice) * 100).toFixed(2) : '0.00';
                return `
              <tr>
                <td style="text-align:center">${idx + 1}</td>
                <td>${esc(it.company || pa.company)}</td>
                <td>${esc(it.code)}<br/><strong>${esc(it.name)}</strong></td>
                <td>${esc(it.description)}</td>
                <td>${it.qty}</td>
                <td>${esc(it.uom || 'Unit')}</td>
                <td>${fmtMoneyTight(it.previousPrice || it.unitPrice)}</td>
                <td>${fmtMoneyTight(it.targetPrice || it.unitPrice)}</td>
                ${cVendors.map((v, vi) => {
                  const isAw = vi === awVi && awOff === 'first';
                  return `<td class="${isAw ? 'col-awarded' : ''}">${fmtMoneyTight(v.firstPrices?.[idx] ?? it.unitPrice)} ${isAw ? '✓' : ''}</td>`;
                }).join('')}
                ${cVendors.map((v, vi) => {
                  const isAw = vi === awVi && awOff === 'last';
                  return `<td class="${isAw ? 'col-awarded' : ''}">${fmtMoneyTight(v.lastPrices?.[idx] ?? it.unitPrice)} ${isAw ? '✓' : ''}</td>`;
                }).join('')}
                <td>
                  <div style="font-size:12px;color:var(--color-text-secondary)">Cost of Saving</div>
                  <div><strong>${fmtMoneyTight(Math.abs(awSav))}</strong> <span style="color:${awSav >= 0 ? '#52c41a' : '#ff4d4f'};font-size:12px">${awSav >= 0 ? '↓' : '↑'} ${awPct}%</span></div>
                </td>
                <td>${esc(it.remark || '')}</td>
              </tr>`;
              })
              .join('')}
            <tr>
              <td colspan="8" style="text-align:right;font-weight:500">Sub Total</td>
              ${cVendors.map((v) => `<td>${fmtMoneyTight(calcD(v, 'first').sub)}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${fmtMoneyTight(calcD(v, 'last').sub)}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td colspan="8" style="text-align:right;font-weight:500">Discount</td>
              ${cVendors.map((v) => { const d = calcD(v, 'first').disc; return `<td><span style="color:var(--color-text-description)">${d > 0 ? `- ${fmtMoneyTight(d)}` : 'No Discount'}</span></td>`; }).join('')}
              ${cVendors.map((v, vi) => { const d = calcD(v, 'last').disc; return `<td class="${vi === 1 ? 'col-awarded' : ''}"><span style="color:var(--color-text-description)">${d > 0 ? `- ${fmtMoneyTight(d)}` : 'No Discount'}</span></td>`; }).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td colspan="8" style="text-align:right;font-weight:500">VAT</td>
              ${cVendors.map((v) => `<td>${v.vatPct ? `${v.vatPct}% <span style="color:var(--color-text-description)">≈ ${fmtMoneyTight(calcD(v, 'first').vat)}</span>` : `<span style="color:var(--color-text-description)">No VAT</span>`}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${v.vatPct ? `${v.vatPct}% <span style="color:var(--color-text-description)">≈ ${fmtMoneyTight(calcD(v, 'last').vat)}</span>` : `<span style="color:var(--color-text-description)">No VAT</span>`}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td colspan="8" style="text-align:right;font-weight:700">Total</td>
              ${cVendors.map((v) => `<td><strong>${fmtMoneyTight(calcD(v, 'first').total)}</strong></td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}"><strong>${fmtMoneyTight(calcD(v, 'last').total)}</strong></td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td colspan="8" style="text-align:right;font-weight:700">Total Awarded Amount</td>
              <td colspan="${cVendors.length * 2}" style="font-weight:700">${fmtMoneyTight(pa.totalPrice)}</td>
              <td colspan="2"></td>
            </tr>
            <tr>
              <td colspan="7" rowspan="3" style="text-align:center;font-weight:700">Estimated Logistics Fee</td>
              <td style="text-align:right">Freight</td>
              ${cVendors.map((v) => `<td>${v.firstFreight ? fmtMoneyTight(v.firstFreight) : ''}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${v.lastFreight ? fmtMoneyTight(v.lastFreight) : ''}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td style="text-align:right">Clearance Agent</td>
              ${cVendors.map((v) => `<td>${v.firstClearance ? fmtMoneyTight(v.firstClearance) : ''}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${v.lastClearance ? fmtMoneyTight(v.lastClearance) : ''}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td style="text-align:right;font-weight:700">Est. Awarded Logistics Fee</td>
              ${cVendors.map((v) => `<td>${(Number(v.firstFreight || 0) + Number(v.firstClearance || 0)) ? fmtMoneyTight(Number(v.firstFreight || 0) + Number(v.firstClearance || 0)) : ''}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${(Number(v.lastFreight || 0) + Number(v.lastClearance || 0)) ? fmtMoneyTight(Number(v.lastFreight || 0) + Number(v.lastClearance || 0)) : ''}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr style="background:#fafbe8">
              <td colspan="8" style="text-align:right;font-weight:700;font-size:15px">Total Price</td>
              <td colspan="${cVendors.length * 2}" style="font-weight:700;font-size:15px">${fmtMoneyTight(pa.totalPrice)}</td>
              <td colspan="2">
                <div style="font-size:12px;color:var(--color-text-description)">Total Cost Saving</div>
                <strong>${fmtMoneyTight(Math.abs(totSave))}</strong>
                <span style="color:${totSave >= 0 ? '#52c41a' : '#ff4d4f'};font-size:12px"> ${totSave >= 0 ? '↓' : '↑'} ${totPct}%</span>
              </td>
            </tr>
            <tr>
              <td colspan="7" rowspan="4" style="text-align:center;font-weight:700">Non-Price Criteria</td>
              <td style="text-align:right">Delivery Lead Time</td>
              ${cVendors.map((v) => `<td>${esc(v.leadTime || '-')}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${esc(v.leadTime || '-')}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td style="text-align:right">Payment Term</td>
              ${cVendors.map((v) => `<td>${esc(v.paymentTerm || '-')}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${esc(v.paymentTerm || '-')}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td style="text-align:right">Warranty</td>
              ${cVendors.map((v) => `<td>${esc(v.warranty || '-')}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${esc(v.warranty || '-')}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
            <tr>
              <td style="text-align:right">Trade Term</td>
              ${cVendors.map((v) => `<td>${esc(v.tradeTerm || '-')}</td>`).join('')}
              ${cVendors.map((v, vi) => `<td class="${vi === 1 ? 'col-awarded' : ''}">${esc(v.tradeTerm || '-')}</td>`).join('')}
              <td colspan="2"></td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
          })()
        : activeSub === 'activities'
        ? renderActivityTimeline(pa.activities, { highlightLatest: Boolean(state.latestActivityHighlight?.[subKey] || hasRecordUnreadActivity('pa', pa)) })
        : `
      <div class="detail-attachment-pane">
        ${
          !pa.attachments || pa.attachments.length === 0
            ? renderEmptyState('No attachments')
            : pa.attachments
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
    }
  `;
}

export function renderPADetailPage(tab) {
  const pa = getRecord('pa', tab.recordId);
  if (!pa) return `<div class="screen-content"><p>Purchase Approval not found.</p></div>`;
  return `<div class="screen-content">${renderPADetailBody(pa, { isDrawer: false })}</div>`;
}

export const renderPADetail = renderPADetailPage;
