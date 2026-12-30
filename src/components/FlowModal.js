import { esc, icon, format12hTime } from '../icons.js';
import { renderBpmnDiagramModal } from './bpmn-diagram.js';
import { VENDORS } from '../data/seed.js';
import { state } from '../store.js';
import { renderStatusDot } from './Modals.js';

function renderRequesterPRStepsModal(pr, linkedPQs, linkedPA, linkedPO, titlePrefix = 'View Flow') {
  const prStatus = pr?.status || 'Pending';
  const hasOfficer = Boolean(pr?.assignedOfficer);
  const isPrApproved = prStatus === 'Approved' || prStatus === 'Closed';
  const hasPendingSpec = (pr?.items || []).some((it) => (it.specRequests || []).some((s) => s.status === 'Pending'));
  const isManuallyClosed = prStatus === 'Closed' && !linkedPO && !(pr?.items || []).some((it) => Boolean(it.autoClosedByPO));

  const withTime = (d, actTime) => {
    const raw = d || actTime || '';
    if (!raw || raw === '-') return '';
    if (/\d{1,2}:\d{2}/.test(raw)) return format12hTime(raw);
    const tMatch = String(actTime || '').match(/\b\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?\b/i);
    return format12hTime(`${raw} ${tMatch ? tMatch[0] : '10:55 AM'}`);
  };

  const prDate = prStatus === 'Drafted' ? '' : withTime(pr?.requestedDateTime || pr?.requestedDate, pr?.activities?.[0]?.time);
  const officerDate = hasOfficer ? withTime(pr?.assignedOfficerDate, '09:35 AM') : '';
  const pqRec = linkedPQs.length > 0 ? linkedPQs[linkedPQs.length - 1] || linkedPQs[0] : null;
  const pqDate = pqRec ? withTime(pqRec.issuedDate, pqRec.activities?.[0]?.time) : '';
  const paDate = linkedPA ? withTime(linkedPA.createDate, linkedPA.activities?.[0]?.time) : '';
  const poDate = linkedPO ? withTime(linkedPO.createdDate, linkedPO.activities?.[0]?.time) : '';

  const step1 =
    prStatus === 'Rejected'
      ? { status: 'error', title: 'Purchase Requisition', desc: 'Rejected', date: prDate }
      : prStatus === 'Drafted'
      ? { status: 'process', title: 'Purchase Requisition', desc: 'Draft', date: '' }
      : prStatus === 'Pending'
      ? { status: 'process', title: 'Purchase Requisition', desc: 'Waiting for Approval', date: prDate }
      : isManuallyClosed
      ? { status: 'error', title: 'Purchase Requisition', desc: 'PR Closed', date: prDate }
      : { status: 'finish', title: 'Purchase Requisition', desc: 'Approved', date: prDate };

  const step2 =
    prStatus === 'Rejected'
      ? { status: 'wait', title: 'Officer Assignment', desc: 'Not started', date: '' }
      : isManuallyClosed
      ? hasOfficer
        ? { status: 'finish', title: 'Officer Assignment', desc: pr.assignedOfficer, date: officerDate }
        : { status: 'wait', title: 'Officer Assignment', desc: 'Not started', date: '' }
      : !isPrApproved
      ? { status: 'wait', title: 'Officer Assignment', desc: 'Waiting for PR approval', date: '' }
      : !hasOfficer
      ? { status: 'process', title: 'Officer Assignment', desc: 'Pending Assignment', date: '' }
      : { status: 'finish', title: 'Officer Assignment', desc: pr.assignedOfficer, date: officerDate };

  const step3 =
    isManuallyClosed
      ? { status: 'wait', title: 'Quotation', desc: 'Not started', date: '' }
      : hasPendingSpec && !linkedPA && !linkedPO
      ? { status: 'process', title: 'Quotation', desc: 'Waiting for Requester', date: pqDate }
      : linkedPA || linkedPO
      ? { status: 'finish', title: 'Quotation', desc: 'Completed', date: pqDate || paDate || poDate }
      : isPrApproved && hasOfficer
      ? { status: 'process', title: 'Quotation', desc: linkedPqs.length > 0 ? 'Quoting' : 'Prepare to Quote', date: pqDate }
      : { status: 'wait', title: 'Quotation', desc: 'Not started', date: '' };

  const step4 = linkedPA
    ? linkedPA.status === 'Rejected'
      ? { status: 'error', title: 'Purchase Approval', desc: 'Rejected', date: paDate }
      : linkedPA.status === 'Approved'
      ? { status: 'finish', title: 'Purchase Approval', desc: 'Approved', date: paDate }
      : { status: 'process', title: 'Purchase Approval', desc: 'In Approval', date: paDate }
    : linkedPO
    ? { status: 'finish', title: 'Purchase Approval', desc: 'Approved', date: poDate }
    : { status: 'wait', title: 'Purchase Approval', desc: 'Not started', date: '' };

  const step5 = linkedPO
    ? linkedPO.status === 'Rejected'
      ? { status: 'error', title: 'Purchase Order', desc: 'Rejected', date: poDate }
      : linkedPO.status === 'Approved' || linkedPO.status === 'Issued' || linkedPO.status === 'Closed'
      ? { status: 'finish', title: 'Purchase Order', desc: 'PO Issued', date: poDate }
      : { status: 'process', title: 'Purchase Order', desc: 'PO in Progress', date: poDate }
    : { status: 'wait', title: 'Purchase Order', desc: 'Not started', date: '' };

  const steps = [step1, step2, step3, step4, step5];

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:1180px;max-width:95vw">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">${esc(titlePrefix)} — ${esc(pr.code || pr.formNo)}</h3>
            <p class="modal-subtitle">Current procurement progress for your purchase requisition</p>
          </div>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body" style="padding:28px 24px">
          <div class="ant-steps">
            ${steps
              .map((st, idx) => {
                const iconInner =
                  st.status === 'finish'
                    ? icon.check(13)
                    : st.status === 'error'
                    ? icon.close(12)
                    : idx + 1;
                return `
                  <div class="ant-steps-item ant-steps-item-${st.status}">
                    <div class="ant-steps-item-container">
                      <div class="ant-steps-item-icon">${iconInner}</div>
                      <div class="ant-steps-item-content">
                        <div class="ant-steps-item-title-row">
                          <span class="ant-steps-item-title">${esc(st.title)}</span>
                        </div>
                        <div class="ant-steps-item-description">
                          ${
                            st.status === 'wait' || (st.status === 'finish' && idx === 1)
                              ? esc(st.desc)
                              : renderStatusDot(st.desc)
                          }
                        </div>
                        ${st.date ? `<div class="ant-steps-item-subtitle" style="margin-top:2px">${esc(format12hTime(st.date))}</div>` : ''}
                      </div>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" data-action="close-modal">Close</button>
        </div>
      </div>
    </div>
  `;
}

function renderUnifiedFlowModal(mod, rec, titlePrefix = 'Flow Progress') {
  const canNavigateFlow = (state.currentUser?.role || 'admin') !== 'requester';
  let prCode = null;
  if (mod === 'pr') prCode = rec.code;
  else if (mod === 'pq') prCode = rec.source && rec.source !== 'Direct' ? rec.source : null;
  else prCode = rec.prSource && rec.prSource !== 'Direct' ? rec.prSource : null;

  const linkedPR = prCode ? state.prs.find((p) => p.code === prCode) : null;
  const prUnstarted = mod === 'pr' && Boolean(linkedPR && (!linkedPR.assignedOfficer || (linkedPR.status !== 'Approved' && linkedPR.status !== 'Closed')));
  const rawLinkedPQs = prUnstarted
    ? []
    : prCode
    ? state.pqs.filter(
        (q) =>
          q.status !== 'Voided' &&
          (q.source === prCode || q.sourcePr === prCode || (q.items || []).some((it) => it.source === prCode))
      )
    : mod === 'pq'
    ? state.pqs.filter((q) => (q.quoteGroupId || q.id) === (rec.quoteGroupId || rec.id))
    : [];
  const linkedPA = prUnstarted
    ? null
    : prCode
    ? state.pas.find(
        (a) => a.status !== 'Rejected' && (a.prSource === prCode || (a.summaryItems || []).some((it) => it.source === prCode))
      ) || state.pas.find((a) => a.prSource === prCode || (a.summaryItems || []).some((it) => it.source === prCode))
    : mod === 'pa'
    ? rec
    : mod === 'po' && rec.paSource
    ? state.pas.find((a) => a.code === rec.paSource)
    : null;
  const linkedPO = prUnstarted
    ? null
    : mod === 'po'
    ? rec
    : mod === 'pq' && !linkedPA
    ? state.pos.find((o) => o.chosenPq === rec.quoteNo || o.chosenPq === rec.id) || null
    : prCode
    ? state.pos.find(
        (o) => o.status !== 'Rejected' && (o.prSource === prCode || (o.items || []).some((it) => it.source === prCode))
      ) || state.pos.find((o) => o.prSource === prCode || (o.items || []).some((it) => it.source === prCode))
    : linkedPA
    ? state.pos.find((o) => o.paSource === linkedPA.code)
    : null;
  const linkedPQs =
    !linkedPA && mod === 'po' && linkedPO?.chosenPq
      ? rawLinkedPQs.filter((q) => q.quoteNo === linkedPO.chosenPq || q.id === linkedPO.chosenPq)
      : !linkedPA && mod === 'pq'
      ? rawLinkedPQs.filter((q) => q.id === rec.id || q.quoteNo === rec.quoteNo)
      : rawLinkedPQs;

  if ((state.currentUser?.role || 'admin') === 'requester' && mod === 'pr') {
    return renderRequesterPRStepsModal(linkedPR || rec, linkedPQs, linkedPA, linkedPO, titlePrefix);
  }

  const selectedPq = linkedPQs.find((q) => q.status === 'Selected') || null;
  const paPq = linkedPA?.chosenPq ? linkedPQs.find((q) => q.id === linkedPA.chosenPq || q.quoteNo === linkedPA.chosenPq) : null;
  const poPq = linkedPO?.chosenPq ? linkedPQs.find((q) => q.id === linkedPO.chosenPq || q.quoteNo === linkedPO.chosenPq) : null;
  const hasDecision = Boolean(
    selectedPq ||
      paPq ||
      poPq ||
      (linkedPA && linkedPA.status !== 'Drafted' && linkedPA.status !== 'Rejected') ||
      linkedPO
  );
  const winningPq =
    poPq ||
    paPq ||
    selectedPq ||
    (hasDecision && linkedPQs.length
      ? linkedPQs.find((q) => q.quoteOrder && q.quoteOrder !== '1st Offer') || linkedPQs[0]
      : null);
  const winningPqId = winningPq ? winningPq.quoteNo || winningPq.id : '';
  const winningVendor =
    winningPq?.vendorName ||
    (linkedPO?.chosenVendor && linkedPQs.some((q) => q.vendorName === linkedPO.chosenVendor) ? linkedPO.chosenVendor : '') ||
    (linkedPA?.chosenVendor && linkedPQs.some((q) => q.vendorName === linkedPA.chosenVendor) ? linkedPA.chosenVendor : '');

  const vendorMap = new Map();
  linkedPQs.forEach((q) => {
    const k = q.vendorName || 'Vendor';
    if (!vendorMap.has(k)) {
      const vInfo = VENDORS.find((v) => v.name === k);
      vendorMap.set(k, {
        vendorName: k,
        vendorCode: vInfo?.sapCode || (q.preVendor ? 'Pre Vendor' : q.vendorId || ''),
        pqs: [],
      });
    }
    vendorMap.get(k).pqs.push(q);
  });
  const orderRank = (o) => {
    const m = String(o || '').match(/(\d+)/);
    return m ? Number(m[1]) : 99;
  };
  const vendorGroups = [...vendorMap.values()].map((vg) => ({
    ...vg,
    pqs: vg.pqs.slice().sort((a, b) => orderRank(a.quoteOrder) - orderRank(b.quoteOrder)),
  }));
  const totalPqRows = Math.max(1, linkedPQs.length);
  const pqRowH = 76;
  const H = Math.max(240, totalPqRows * pqRowH + 40);

  const prX = 32;
  const prW = 152;
  const prH = 44;
  const prY = H / 2 - prH / 2;

  const vX = prX + prW + 64;
  const vW = 196;
  const vH = 58;

  const pqX = vX + vW + 64;
  const pqW = 172;
  const pqH = 58;

  const hasVendorPqs = vendorGroups.length > 0;
  const paX = hasVendorPqs ? pqX + pqW + 64 : prX + prW + 80;
  const paW = 156;
  const paH = 44;
  const paY = H / 2 - paH / 2;

  const poX = linkedPA ? paX + paW + 64 : hasVendorPqs ? pqX + pqW + 64 : prX + prW + 80;
  const poW = 196;
  const poLines = linkedPO ? 1 + (linkedPO.chosenVendor ? 1 : 0) + (linkedPO.chosenPq ? 1 : 0) : 1;
  const poH = poLines >= 3 ? 78 : poLines === 2 ? 60 : 44;
  const poY = H / 2 - poH / 2;

  const totalW = linkedPO
    ? poX + poW + 32
    : linkedPA
    ? paX + paW + 32
    : linkedPQs.length > 0
    ? pqX + pqW + 32
    : prX + prW + 32;

  const edges = [];
  const ports = [];
  const edgeDefs = [];
  const vendorNodes = [];
  const pqNodes = [];

  const bezier = (fromId, toId, x1, y1, x2, y2, active) => {
    const dx = (x2 - x1) * 0.5;
    edgeDefs.push({ from: fromId, to: toId, active: Boolean(active) });
    edges.push(
      `<path d="M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}" fill="none" stroke="${active ? '#1677ff' : 'rgba(0,0,0,0.25)'}" stroke-width="${active ? '2' : '1.2'}" ${active ? 'class="flow-dash-anim" stroke-dasharray="5 4"' : ''} />`
    );
    ports.push(`<circle cx="${x1}" cy="${y1}" r="2.5" fill="#262626" />`);
    ports.push(`<circle cx="${x2}" cy="${y2}" r="2.5" fill="#262626" />`);
  };

  let curPqIdx = 0;
  vendorGroups.forEach((vg, vIdx) => {
    const vId = `v-${vIdx}`;
    const startIdx = curPqIdx;
    const endIdx = curPqIdx + vg.pqs.length - 1;
    const firstCenterY = 20 + startIdx * pqRowH + pqH / 2;
    const lastCenterY = 20 + endIdx * pqRowH + pqH / 2;
    const vCenterY = (firstCenterY + lastCenterY) / 2;
    const vY = vCenterY - vH / 2;
    const isWinVendor = winningVendor && vg.vendorName === winningVendor;

    vendorNodes.push({ ...vg, flowId: vId, x: vX, y: vY, w: vW, h: vH });
    bezier('pr', vId, prX + prW, H / 2, vX, vCenterY, isWinVendor);

    vg.pqs.forEach((q) => {
      const pqId = `pq-${q.id}`;
      const qCenterY = 20 + curPqIdx * pqRowH + pqH / 2;
      const qY = qCenterY - pqH / 2;
      const isWinPq = winningPqId && (q.id === winningPqId || q.quoteNo === winningPqId);
      const orderSub = String(q.quoteOrder || '1st Offer').replace(/Offer/i, 'quotation');
      pqNodes.push({ q, flowId: pqId, orderSub, x: pqX, y: qY, w: pqW, h: pqH });
      bezier(vId, pqId, vX + vW, vCenterY, pqX, qCenterY, isWinPq);
      if (linkedPA) {
        bezier(pqId, 'pa', pqX + pqW, qCenterY, paX, H / 2, isWinPq);
      } else if (linkedPO && (isWinPq || (!winningPqId && linkedPQs.length === 1))) {
        bezier(pqId, 'po', pqX + pqW, qCenterY, poX, H / 2, true);
      }
      curPqIdx++;
    });
  });

  if (linkedPA && linkedPO) {
    bezier('pa', 'po', paX + paW, H / 2, poX, H / 2, true);
  } else if (!hasVendorPqs && !linkedPA && linkedPO) {
    bezier('pr', 'po', prX + prW, H / 2, poX, H / 2, true);
  }

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:1160px;max-width:95vw">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">${esc(titlePrefix)} — ${esc(rec.code || rec.quoteNo || rec.formNo)}</h3>
            <p class="modal-subtitle">End-to-end linkage across Purchase Requisition → Quotation → Purchase Approval → Purchase Order</p>
          </div>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body">
          <div class="flow-graph-scroll">
            <div class="flow-graph-stage" data-flow-w="${totalW}" data-flow-h="${H}" style="width:${totalW}px;height:${H}px">
              <div class="flow-graph-canvas" style="width:${totalW}px;height:${H}px">
                <script type="application/json" class="flow-edges-json">${JSON.stringify(edgeDefs)}</script>
                <svg class="flow-svg" width="${totalW}" height="${H}" style="position:absolute;inset:0;pointer-events:none">
                  ${edges.join('')}
                  ${ports.join('')}
                </svg>
                <div class="flow-node flow-node-pr is-draggable ${canNavigateFlow && linkedPR ? 'is-clickable' : ''}" data-flow-id="pr" ${canNavigateFlow && linkedPR ? `data-action="flow-open-detail" data-mod="pr" data-id="${esc(linkedPR.id)}" title="Open ${esc(linkedPR.code)}"` : ''} style="left:${prX}px;top:${prY}px;width:${prW}px;height:${prH}px">
                  <div class="flow-node-title">${esc(linkedPR ? linkedPR.code : 'No-PR')}</div>
                </div>
                ${vendorNodes
                  .map(
                    (v) => `
                  <div class="flow-node flow-node-vendor is-draggable" data-flow-id="${esc(v.flowId)}" style="left:${v.x}px;top:${v.y}px;width:${v.w}px;height:${v.h}px" title="${esc(v.vendorName)}">
                    <div class="flow-node-title" style="display:flex;align-items:center;gap:5px;font-weight:500;max-width:100%">
                      <svg width="13" height="13" viewBox="0 0 1024 1024" fill="currentColor" style="flex-shrink:0"><path d="M882 272.1V144c0-17.7-14.3-32-32-32H174c-17.7 0-32 14.3-32 32v128.1c-16.7 1-30 14.9-30 31.9v131.7a177 177 0 0 0 14.4 70.4c4.3 10.2 9.6 19.8 15.6 28.9v345c0 17.7 14.3 32 32 32h676c17.7 0 32-14.3 32-32V535a175 175 0 0 0 15.6-28.9c9.5-22.3 14.4-46 14.4-70.4V304c0-17-13.3-30.9-30-31.9zM212 184h600v88H212v-88zm596 656H216V596.2c26.2 14 55.8 21.8 86.8 21.8 48.2 0 92.2-19.3 124.2-50.6 32 31.3 76 50.6 124.2 50.6 48.2 0 92.2-19.3 124.2-50.6 32 31.3 76 50.6 124.2 50.6 3.1 0 6.2-.1 9.2-.3V840z"/></svg>
                      <span class="flow-node-ellipsis">${esc(v.vendorName)}</span>
                    </div>
                    <div class="flow-node-sub">${esc(v.vendorCode)}</div>
                  </div>`
                  )
                  .join('')}
                ${pqNodes
                  .map(
                    (p) => `
                  <div class="flow-node flow-node-box is-draggable ${canNavigateFlow ? 'is-clickable' : ''}" data-flow-id="${esc(p.flowId)}" ${canNavigateFlow ? `data-action="flow-open-detail" data-mod="pq" data-id="${esc(p.q.id)}" title="Open ${esc(p.q.quoteNo)}"` : ''} style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px">
                    <div class="flow-node-title" style="font-weight:500">${esc(p.q.quoteNo)}</div>
                    <div class="flow-node-sub">${esc(p.orderSub)}</div>
                  </div>`
                  )
                  .join('')}
                ${
                  linkedPA
                    ? `<div class="flow-node flow-node-box is-draggable ${canNavigateFlow ? 'is-clickable' : ''}" data-flow-id="pa" ${canNavigateFlow ? `data-action="flow-open-detail" data-mod="pa" data-id="${esc(linkedPA.id)}" title="Open ${esc(linkedPA.code)}"` : ''} style="left:${paX}px;top:${paY}px;width:${paW}px;height:${paH}px">
                        <div class="flow-node-title" style="font-weight:500">${esc(linkedPA.code)}</div>
                      </div>`
                    : ''
                }
                ${
                  linkedPO
                    ? `<div class="flow-node flow-node-box is-draggable ${canNavigateFlow ? 'is-clickable' : ''}" data-flow-id="po" ${canNavigateFlow ? `data-action="flow-open-detail" data-mod="po" data-id="${esc(linkedPO.id)}" title="Open ${esc(linkedPO.code)}"` : ''} style="left:${poX}px;top:${poY}px;width:${poW}px;height:${poH}px">
                        <div class="flow-node-title" style="font-weight:500">${esc(linkedPO.code)}</div>
                        ${linkedPO.chosenVendor ? `<div class="flow-node-sub flow-node-ellipsis" title="${esc(linkedPO.chosenVendor)}">${esc(linkedPO.chosenVendor)}</div>` : ''}
                        ${linkedPO.chosenPq ? `<div class="flow-node-sub">from ${esc(linkedPO.chosenPq)}</div>` : ''}
                      </div>`
                    : ''
                }
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" data-action="close-modal">Close</button>
        </div>
      </div>
    </div>
  `;
}

export function renderFlowModal(mod, rec) {
  return renderUnifiedFlowModal(mod, rec, 'View Flow');
}

export function renderDiagramModal(mod, rec) {
  return renderBpmnDiagramModal(mod, rec);
}
