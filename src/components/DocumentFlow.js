import { esc, icon, fmtMoney } from '../icons.js';
import { state } from '../store.js';
import { renderStatusDot } from './Modals.js';

export function renderItemFlowToggle(flowKey) {
  const isOpen = Boolean(state.expandedItemRows?.[flowKey]);
  return `<button type="button" data-action="toggle-item-row-flow" data-flow-key="${esc(flowKey)}" title="${isOpen ? 'Collapse document flow' : 'Expand document flow'}" style="width:18px;height:18px;border:1px solid ${isOpen ? '#91caff' : '#d9d9d9'};border-radius:4px;display:inline-flex;align-items:center;justify-content:center;background:#fff;color:${isOpen ? '#1677ff' : '#8c8c8c'};cursor:pointer;font-size:13px;line-height:1;padding:0">${isOpen ? '−' : '+'}</button>`;
}

export function renderItemDocumentFlowRow({ mod, rec, item, idx, colSpan }) {
  const flowKey = `${mod}:${rec.id}:${idx}`;
  if (!state.expandedItemRows?.[flowKey]) return '';

  const prCode =
    mod === 'pr'
      ? rec.code
      : item.source && item.source !== 'Direct'
      ? item.source
      : rec.prSource && rec.prSource !== 'Direct'
      ? rec.prSource
      : rec.source && rec.source !== 'Direct'
      ? rec.source
      : null;
  const pr = mod === 'pr' ? rec : prCode ? state.prs.find((p) => p.code === prCode) : null;

  const matchesItem = (x) => {
    if (!x) return false;
    if (item.code && x.code && item.code === x.code) return true;
    return String(x.name || '').trim().toLowerCase() === String(item.name || '').trim().toLowerCase();
  };

  const prItem = pr ? (pr.items || []).find(matchesItem) || (pr.items || [])[idx] || (pr.items || [])[0] : null;
  const requestedQty = Number(prItem?.qty || item.prQty || item.qty || 0);
  const estUnitPrice = Number(prItem?.unitPrice ?? item.unitPrice ?? 0);
  const itemUom = prItem?.uom || item.uom || 'Unit';

  let purchasedQty = 0;
  let awaitingQty = 0;
  const linkedPosForItem = [];
  if (pr) {
    state.pos.forEach((po) => {
      if (po.status === 'Drafted' || po.status === 'Rejected') return;
      const poHasPr = po.prSource === pr.code || (po.items || []).some((oi) => oi.source === pr.code);
      if (!poHasPr) return;
      const matchedPoItems = (po.items || []).filter((oi) => (!oi.source || oi.source === pr.code) && matchesItem(oi));
      if (!matchedPoItems.length) return;
      const qtySum = matchedPoItems.reduce((s, oi) => s + Number(oi.qty || 0), 0);
      const amtSum = matchedPoItems.reduce((s, oi) => s + Number(oi.totalPrice ?? (Number(oi.qty || 0) * Number(oi.unitPrice || 0))), 0);
      if (po.status === 'Approved' || po.status === 'Issued' || po.status === 'Closed') purchasedQty += qtySum;
      else awaitingQty += qtySum;
      linkedPosForItem.push({ po, qtySum, amtSum });
    });
  }
  const stillOpenQty = Math.max(0, requestedQty - purchasedQty - awaitingQty);
  const purchasedPct = requestedQty > 0 ? Math.min(100, Math.round((purchasedQty / requestedQty) * 100)) : 0;
  const awaitingPct = requestedQty > 0 ? Math.min(100 - purchasedPct, Math.round((awaitingQty / requestedQty) * 100)) : 0;

  const curUnitPrice = Number(item.unitPrice || 0);
  const curAmount = Number(item.totalPrice ?? (Number(item.qty || 0) * curUnitPrice));

  let varianceBadge = '';
  let arrowLabel = '';
  if (pr && estUnitPrice > 0 && (mod === 'pq' || mod === 'po') && curUnitPrice !== estUnitPrice) {
    const isBelow = curUnitPrice < estUnitPrice;
    const pct = Math.round(Math.abs(((estUnitPrice - curUnitPrice) / estUnitPrice) * 100));
    if (pct > 0) {
      varianceBadge = isBelow
        ? `<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:#f6ffed;border:1px solid #b7eb8f;color:#389e0d;font-size:11.5px;font-weight:500">● ${pct}% below the PR estimate of ${fmtMoney(estUnitPrice, true)}</span>`
        : `<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:#fff2f0;border:1px solid #ffccc7;color:#cf1322;font-size:11.5px;font-weight:500">● ${pct}% above the PR estimate of ${fmtMoney(estUnitPrice, true)}</span>`;
      arrowLabel = isBelow
        ? `<div style="font-size:11px;font-weight:600;color:#52c41a;margin-bottom:2px">↓ ${pct}%</div>`
        : `<div style="font-size:11px;font-weight:600;color:#ff4d4f;margin-bottom:2px">↑ ${pct}%</div>`;
    }
  }

  const prCardHtml = pr
    ? `<div style="min-width:255px;max-width:280px;background:#fff;border:1px solid ${mod === 'pr' ? '#d4b106' : '#e8e8e8'};border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:8px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
          <span style="font-size:11px;font-weight:600;letter-spacing:0.04em;color:${mod === 'pr' ? '#b49900' : '#8c8c8c'}">${mod === 'pr' ? 'THIS REQUISITION' : 'REQUISITION'}</span>
          ${pr.docNum ? `<span style="font-size:11px;color:#8c8c8c;display:inline-flex;align-items:center;gap:4px">SAP ${esc(pr.docNum)} <button type="button" class="btn-icon-sm btn-text" data-action="copy-text" data-text="${esc(pr.docNum)}" title="Copy SAP Doc">${icon.copy(11)}</button></span>` : ''}
        </div>
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <span class="cell-link" style="font-weight:700;font-size:13.5px;display:inline-flex;align-items:center;gap:4px" data-action="open-detail-link" data-mod="pr" data-id="${esc(pr.id)}">${esc(pr.code)} ${icon.exportTab(11)}</span>
            <button type="button" class="btn-text" style="font-size:12px;color:#1677ff;display:inline-flex;align-items:center;gap:4px;padding:0;border:none;background:none;cursor:pointer" data-action="row-menu-action" data-menu-act="view-flow" data-mod="pr" data-id="${esc(pr.id)}">${icon.partition(12)} Flow</button>
          </div>
          <div style="font-size:11.5px;color:#8c8c8c;margin-top:2px">Requested by ${esc(pr.requester)} · ${esc(pr.requestedDate)}</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr auto;row-gap:4px;font-size:12.5px;margin-top:2px">
          <span style="color:#8c8c8c">Estimated</span>
          <strong style="color:#262626">${fmtMoney(estUnitPrice, true)}</strong>
          <span style="color:#8c8c8c">Requested</span>
          <strong style="color:#262626">${requestedQty} ${esc(itemUom)}</strong>
        </div>
        <div style="margin-top:2px">
          <div style="height:6px;border-radius:999px;background:#f0f0f0;overflow:hidden;display:flex">
            ${purchasedPct > 0 ? `<div style="width:${purchasedPct}%;background:#52c41a"></div>` : ''}
            ${awaitingPct > 0 ? `<div style="width:${awaitingPct}%;background:#1677ff"></div>` : ''}
          </div>
          <div style="display:flex;flex-direction:column;gap:3px;margin-top:6px;font-size:11.5px;color:#595959">
            ${
              requestedQty > 0 && purchasedQty >= requestedQty
                ? `<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:7px;height:7px;border-radius:2px;background:#52c41a;display:inline-block"></span>All ${purchasedQty} purchased</span>`
                : `
                  ${purchasedQty > 0 ? `<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:7px;height:7px;border-radius:2px;background:#52c41a;display:inline-block"></span>${purchasedQty} purchased</span>` : ''}
                  ${awaitingQty > 0 ? `<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:7px;height:7px;border-radius:2px;background:#1677ff;display:inline-block"></span>${awaitingQty} on a PO awaiting approval</span>` : ''}
                  ${stillOpenQty > 0 ? `<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:7px;height:7px;border-radius:2px;background:#bfbfbf;display:inline-block"></span>${stillOpenQty} still open</span>` : ''}
                `
            }
          </div>
        </div>
      </div>`
    : '';

  let targetCardHtml = '';
  if (mod === 'pq') {
    targetCardHtml = `
      <div style="min-width:195px;background:#fff;border:1px solid #d4b106;border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:8px">
        <span style="font-size:11px;font-weight:600;letter-spacing:0.04em;color:#b49900">THIS QUOTATION</span>
        <div style="display:grid;grid-template-columns:1fr auto;row-gap:6px;font-size:12.5px">
          <span style="color:#8c8c8c">Quoted</span>
          <strong style="color:#262626">${fmtMoney(curUnitPrice, true)}</strong>
          <span style="color:#8c8c8c">Qty</span>
          <strong style="color:#262626">${Number(item.qty || 0)} ${esc(item.uom || itemUom)}</strong>
          <span style="color:#8c8c8c">Amount</span>
          <strong style="color:#262626">${fmtMoney(curAmount, true)}</strong>
        </div>
      </div>`;
  } else if (mod === 'po') {
    targetCardHtml = `
      <div style="min-width:195px;background:#fff;border:1px solid #d4b106;border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:8px">
        <span style="font-size:11px;font-weight:600;letter-spacing:0.04em;color:#b49900">THIS PO</span>
        <div style="display:grid;grid-template-columns:1fr auto;row-gap:6px;font-size:12.5px">
          <span style="color:#8c8c8c">On this PO</span>
          <strong style="color:#262626">${fmtMoney(curAmount, true)}</strong>
          <span style="color:#8c8c8c">Qty</span>
          <strong style="color:#262626">${Number(item.qty || 0)} ${esc(item.uom || itemUom)}</strong>
        </div>
      </div>`;
  } else if (mod === 'pr') {
    if (linkedPosForItem.length > 0) {
      targetCardHtml = linkedPosForItem
        .map(
          ({ po, qtySum, amtSum }) => `
        <div style="min-width:205px;background:#fff;border:1px solid #e8e8e8;border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <span style="font-size:11px;font-weight:600;letter-spacing:0.04em;color:#8c8c8c">PURCHASE ORDER</span>
            ${renderStatusDot(po.status)}
          </div>
          <span class="cell-link" style="font-weight:700;font-size:13px;display:inline-flex;align-items:center;gap:4px" data-action="open-detail-link" data-mod="po" data-id="${esc(po.id)}">${esc(po.code)} ${icon.exportTab(11)}</span>
          <div style="display:grid;grid-template-columns:1fr auto;row-gap:4px;font-size:12.5px">
            <span style="color:#8c8c8c">Amount</span>
            <strong style="color:#262626">${fmtMoney(amtSum, true)}</strong>
            <span style="color:#8c8c8c">Qty</span>
            <strong style="color:#262626">${qtySum} ${esc(itemUom)}</strong>
          </div>
        </div>`
        )
        .join('');
    } else {
      targetCardHtml = `
        <div style="min-width:205px;background:#fff;border:1px dashed #d9d9d9;border-radius:8px;padding:12px 14px;display:flex;align-items:center;justify-content:center;color:#8c8c8c;font-size:12.5px">
          No PO issued for this item yet
        </div>`;
    }
  }

  return `
    <tr>
      <td colspan="${colSpan}" style="background:#fafafa;padding:14px 20px;border-bottom:1px solid #f0f0f0">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap">
          <strong style="font-size:13px;color:#262626">Document flow</strong>
          ${varianceBadge}
        </div>
        <div style="display:flex;align-items:stretch;gap:14px;flex-wrap:wrap">
          ${prCardHtml}
          ${
            prCardHtml && targetCardHtml
              ? `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;color:#8c8c8c;padding:0 2px">${arrowLabel}<span style="font-size:16px">→</span></div>`
              : ''
          }
          ${targetCardHtml}
        </div>
      </td>
    </tr>
  `;
}
