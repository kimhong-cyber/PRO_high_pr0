import { esc, icon, fmtMoney, format12hTime } from '../../icons.js';
import { state, getRecord, hasRecordUnreadActivity } from '../../store.js';
import {
  renderStatusDot,
  renderActivityTimeline,
  renderEmptyState,
  renderDetailSummaryFooter,
  renderItemFlowToggle,
  renderItemDocumentFlowRow,
} from '../../components/shell.js';
import { renderPageHeader } from '../../components/ui/PageHeader.js';
import { renderDetailTabsBar } from '../../components/ui/DataTable.js';

export function renderPQDetailBody(pq, { isDrawer = false } = {}) {
  const subKey = isDrawer ? `drawer:pq:${pq.id}` : `pq:${pq.id}`;
  const activeSub = state.detailSubTab[subKey] || 'detail';
  const canSelect = pq.status === 'Pending' || pq.status === 'In Progress';
  const orderColor = pq.quoteOrder === '1st Offer' ? 'blue' : 'pink';

  const headerHtml = !isDrawer
    ? renderPageHeader({
        style: 'margin-bottom:16px',
        breadcrumb: [
          { label: 'Procurement', iconHtml: icon.home(14), action: 'go-home' },
          { label: 'Quotation', action: 'switch-tab', attrs: 'data-mod="pq" data-tab-id="pq-list"' },
          { label: pq.quoteNo, isLast: true },
        ],
        titleHtml: `
          <div class="page-title-row">
            <h1 class="page-title">${esc(pq.quoteNo)}</h1>
            ${pq.status !== 'Drafted' ? `<button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(pq.quoteNo)}">${icon.copy(14)}</button>` : ''}
            ${renderStatusDot(pq.status)}
          </div>`,
        metaHtml: `
          <div style="display:flex;align-items:center;gap:14px;font-size:13px;color:var(--color-text-secondary);margin-top:4px;flex-wrap:wrap">
            ${renderStatusDot(pq.quoteOrder, orderColor, { blackText: true })}
            <span>${icon.calendar(13)} Issued Date <strong>${esc(pq.issuedDate)}</strong></span>
            <span>Created by <strong>${esc(pq.createdBy)}</strong></span>
          </div>`,
        actionsHtml: `
          <button class="btn btn-text" data-action="pq-duplicate" data-id="${esc(pq.id)}">${icon.copy(14)} Duplicate</button>
          ${
            canSelect
              ? `<button class="btn" data-action="pq-open-select-modal" data-id="${esc(pq.id)}">${icon.check(13)} Select</button>
                 <button class="btn btn-icon" data-action="pq-confirm-edit" data-id="${esc(pq.id)}" title="Edit Quotation">${icon.form(14)}</button>`
              : ''
          }
          <button class="btn" data-action="row-menu-action" data-menu-act="view-flow" data-mod="pq" data-id="${esc(pq.id)}" title="View Flow" aria-label="View Flow">${icon.partition(14)}<span>View Flow</span></button>
          <button class="btn btn-icon" data-action="open-row-menu" data-mod="pq" data-id="${esc(pq.id)}">${icon.ellipsis(14)}</button>
        `,
      })
    : `<div style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--color-border-secondary)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
          <div class="page-title-row">
            <h2 style="margin:0;font-size:20px;font-weight:700">
              <span class="cell-link" data-action="drawer-open-full" data-mod="pq" data-id="${esc(pq.id)}" title="Open Detail Page">${esc(pq.quoteNo)}</span>
            </h2>
            <button class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(pq.quoteNo)}" title="Copy">${icon.copy(13)}</button>
            ${renderStatusDot(pq.status)}
          </div>
        </div>
        <div style="display:flex;gap:12px;font-size:13px;color:var(--color-text-secondary);margin-top:6px">
          ${renderStatusDot(pq.quoteOrder, orderColor, { blackText: true })}
          <span>Issued ${esc(pq.issuedDate)}</span>
          <span>Created by ${esc(pq.createdBy)}</span>
        </div>
      </div>`;

  return `
    ${headerHtml}

    <div class="detail-top-grid">
      <div class="info-card">
        <div class="info-kv-grid" style="grid-template-columns:minmax(122px, max-content) 1fr">
          <div class="info-k info-k-bar"><strong>Vendor</strong></div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;min-width:0">
            <span style="font-weight:500">${esc(pq.vendorName)}</span>
            ${pq.preVendor ? `<span class="pre-vendor-tag" style="flex-shrink:0">Pre Vendor</span>` : ''}
          </div>
          <div class="info-k">Vendor Contact :</div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">
            <span style="color:var(--color-link)">${esc(pq.vendorContact)}</span>
            <a href="tel:${esc(pq.phone1)}">${icon.phone(12)} ${esc(pq.phone1)}</a>
            ${pq.email ? `<a href="mailto:${esc(pq.email)}">${icon.mail(12)} ${esc(pq.email)}</a>` : ''}
          </div>
          <div class="info-k">Address :</div>
          <div class="info-v-muted">${esc(pq.address || 'N/A')}</div>
          <div class="info-k">Vendor Ref. No :</div>
          <div class="info-v-muted">${esc(pq.vendorRef)}</div>
        </div>
      </div>

      <div class="info-card">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start">
          <div class="info-kv-grid" style="grid-template-columns:minmax(100px, max-content) 1fr">
            <div class="info-k">Required Date</div>
            <div class="info-v-muted">${esc(pq.requiredDate)}</div>
            <div class="info-k">Valid Until</div>
            <div class="info-v-muted">${esc(pq.validUntil)}</div>
            <div class="info-k">Service</div>
            <div>${pq.srv ? `<span class="srv-check-box">${icon.check(10)}</span>` : `<span class="srv-check-box" style="background:#f5f5f5;border:1px solid #d9d9d9"></span>`}</div>
          </div>
          <div class="info-kv-grid" style="grid-template-columns:minmax(128px, max-content) 1fr">
            <div class="info-k">Delivery Lead Time</div>
            <div class="info-v-muted">${esc(pq.leadTime || 'N/A')}</div>
            <div class="info-k">Warranty</div>
            <div class="info-v-muted">${esc(pq.warranty || 'N/A')}</div>
            <div class="info-k">Trade Term</div>
            <div class="info-v-muted">${esc(pq.tradeTerms || 'N/A')}</div>
            <div class="info-k">Specification</div>
            <div class="info-v-muted">${esc(pq.specifications || 'N/A')}</div>
          </div>
        </div>
      </div>
    </div>

    ${renderDetailTabsBar({
      subKey,
      activeSub,
      tabs: [
        { key: 'detail', label: 'Quotation Detail', ic: icon.form(14) },
        { key: 'activities', label: 'Activities', ic: icon.unorderedList(14), dot: hasRecordUnreadActivity('pq', pq) },
        { key: 'attachment', label: 'Attachment', ic: icon.paperclip(14) },
      ],
    })}

    ${
      activeSub === 'detail'
        ? `
      <div class="info-card grid-3-resp" style="margin-bottom:16px">
        <div>
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:6px">Quote Remark</div>
          <div>${esc(pq.quoteRemark || 'No remark wrote')}</div>
        </div>
        <div style="border-left:1px solid var(--color-border-secondary);padding-left:16px">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:6px">Buyer</div>
          <div style="color:var(--color-text-secondary)">${esc(pq.buyerRemark || 'No remark wrote')}</div>
        </div>
        <div style="border-left:1px solid var(--color-border-secondary);padding-left:16px">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:6px">Owner</div>
          <div style="color:var(--color-text-secondary)">${esc(pq.ownerRemark || 'No remark wrote')}</div>
        </div>
      </div>

      <div class="section-card">
        <table class="line-table">
          <thead>
            <tr>
              <th style="width:36px"></th>
              <th style="width:40px"></th>
              <th style="width:75px">Company</th>
              <th style="width:135px">Item Code</th>
              <th>Description</th>
              <th style="width:60px">Qty</th>
              <th style="width:70px">UoM</th>
              <th style="width:105px;text-align:right">Unit Price</th>
              <th style="width:105px">Budget Code</th>
              <th style="width:105px">Source</th>
              <th style="width:105px;text-align:right">Total Price</th>
            </tr>
          </thead>
          <tbody>
            ${pq.items
              .map(
                (it, idx) => `
              <tr>
                <td style="text-align:center">${renderItemFlowToggle(`pq:${pq.id}:${idx}`)}</td>
                <td style="text-align:center">${idx + 1}</td>
                <td>${esc(it.company || pq.company)}</td>
                <td>
                  <div style="font-size:12px;color:var(--color-text-description)">${esc(it.code)}</div>
                  <div style="font-weight:700">${esc(it.name)}</div>
                </td>
                <td>${esc(it.description)}</td>
                <td>${it.qty}</td>
                <td>${esc(it.uom)}</td>
                <td style="text-align:right">${fmtMoney(it.unitPrice, false)}</td>
                <td>${esc(it.budgetCode || '-')}</td>
                <td>${it.source && it.source !== 'Direct' ? `<span class="cell-link" data-action="open-detail-link" data-mod="pr" data-id="${esc(it.source)}">${esc(it.source)}</span>` : 'No-PR'}</td>
                <td style="text-align:right;font-weight:500">${fmtMoney(it.totalPrice, false)}</td>
              </tr>
              ${renderItemDocumentFlowRow({ mod: 'pq', rec: pq, item: it, idx, colSpan: 11 })}`
              )
              .join('')}
          </tbody>
        </table>
        ${renderDetailSummaryFooter({
          subTotal: pq.subTotal,
          discountPct: pq.discountPct,
          discountAmt: pq.discountAmt,
          vatPct: pq.vatPct,
          vatAmt: pq.vatAmt,
          totalDue: pq.amountDue,
        })}
      </div>
    `
        : activeSub === 'activities'
        ? renderActivityTimeline(pq.activities, { highlightLatest: Boolean(state.latestActivityHighlight?.[subKey] || hasRecordUnreadActivity('pq', pq)) })
        : `
      <div class="detail-attachment-pane">
        ${
          !pq.attachments || pq.attachments.length === 0
            ? renderEmptyState('No attachments')
            : pq.attachments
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

export function renderPQDetailPage(tab) {
  const pq = getRecord('pq', tab.recordId);
  if (!pq) return `<div class="screen-content"><p>Quotation not found.</p></div>`;
  return `<div class="screen-content">${renderPQDetailBody(pq, { isDrawer: false })}</div>`;
}

export const renderPQDetail = renderPQDetailPage;
