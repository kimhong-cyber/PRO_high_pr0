import { esc, icon } from '../icons.js';

function buildPRBpmn(rec) {
  const isRejected = rec?.status === 'Rejected';
  const isApproved = rec?.status === 'Approved' || rec?.status === 'Closed';
  const isPending = rec?.status === 'Pending';
  const isSrv = Boolean(rec?.srv);

  return {
    width: 1020,
    height: 490,
    groups: [
      { x: 130, y: 24, w: 430, h: 438, label: 'Originator Function' },
      { x: 588, y: 24, w: 215, h: 438, label: 'Senior Management Approval' },
    ],
    nodes: [
      { id: 'start', type: 'start', x: 36, y: 238, w: 38, h: 38, label: 'Start' },
      {
        id: 'check',
        type: 'task',
        tone: 'orange',
        x: 152,
        y: 222,
        w: 118,
        h: 72,
        label: 'Sub Function Approval Required Check',
        draggable: true,
        active: isPending || isApproved,
      },
      { id: 'gw', type: 'gateway', x: 306, y: 156, w: 42, h: 42, label: 'X' },
      {
        id: 'subFn',
        type: 'task',
        tone: 'blue',
        x: 266,
        y: 356,
        w: 116,
        h: 66,
        label: 'Sub Function Propose',
        draggable: true,
        active: isSrv && isPending,
      },
      {
        id: 'cde',
        type: 'task',
        tone: 'blue',
        x: 416,
        y: 54,
        w: 122,
        h: 68,
        label: 'CDE Manager Propose',
        draggable: true,
      },
      {
        id: 'fleet',
        type: 'task',
        tone: 'blue',
        x: 416,
        y: 152,
        w: 122,
        h: 72,
        label: 'Fleet Repair Maintenance Propose',
        draggable: true,
      },
      {
        id: 'fnMgr',
        type: 'task',
        tone: isPending && !isSrv ? 'active' : 'muted',
        x: 416,
        y: 256,
        w: 122,
        h: 68,
        label: 'Function Manager Propose',
        draggable: true,
        active: isPending && !isSrv,
      },
      {
        id: 'srMgr',
        type: 'task',
        tone: isApproved ? 'active' : 'muted',
        x: 632,
        y: 222,
        w: 126,
        h: 68,
        label: 'Sr Manager, Approval',
        draggable: true,
        active: isApproved,
      },
      { id: 'end', type: 'end', x: 904, y: 238, w: 38, h: 38, label: 'End' },
    ],
    edges: [
      { from: 'start', to: 'check', color: 'green', dashed: true },
      { from: 'check', to: 'gw', color: 'green', label: 'No', dashed: true, fromSide: 'top', toSide: 'left' },
      { from: 'check', to: 'subFn', color: 'green', label: 'Yes', dashed: isSrv, fromSide: 'bottom', toSide: 'left' },
      { from: 'gw', to: 'cde', color: 'green', label: 'Budget Code = TM-XXX' },
      { from: 'gw', to: 'fleet', color: 'green', label: 'Fleet & != TM-XXX' },
      { from: 'gw', to: 'fnMgr', color: 'green', label: 'Budget != TM-XXX', dashed: !isSrv },
      { from: 'subFn', to: 'fnMgr', color: 'green', label: 'Proposed', fromSide: 'right', toSide: 'bottom' },
      { from: 'cde', to: 'srMgr', color: 'green', label: 'Proposed', fromSide: 'right', toSide: 'top' },
      { from: 'fleet', to: 'srMgr', color: 'green', label: 'Proposed', fromSide: 'right', toSide: 'top' },
      { from: 'fnMgr', to: 'srMgr', color: 'green', label: 'Proposed', dashed: isPending || isApproved },
      { from: 'srMgr', to: 'end', color: 'green', label: 'Approved', dashed: isApproved },
      { from: 'cde', to: 'end', color: 'red', label: 'Rejected', dashed: isRejected, fromSide: 'top', toSide: 'top', arcY: -22 },
      { from: 'fleet', to: 'end', color: 'red', label: 'Rejected', dashed: isRejected, fromSide: 'top', toSide: 'top', arcY: -16 },
      { from: 'fnMgr', to: 'end', color: 'red', label: 'Rejected', dashed: isRejected, fromSide: 'bottom', toSide: 'bottom', arcY: 85 },
      { from: 'subFn', to: 'end', color: 'red', label: 'Rejected', dashed: isRejected, fromSide: 'right', toSide: 'bottom', arcY: 20 },
      { from: 'srMgr', to: 'end', color: 'red', label: 'Rejected', dashed: isRejected, fromSide: 'bottom', toSide: 'bottom', arcY: 55 },
    ],
  };
}

function buildPOBpmn(rec) {
  const amt = Number(rec?.paymentDue || rec?.totalPrice || 0);
  const isApproved = rec?.status === 'Approved';
  const isRejected = rec?.status === 'Rejected';
  const tier = amt <= 500 ? 't1' : amt <= 30000 ? 't2' : 't3';

  return {
    width: 1320,
    height: 460,
    groups: [
      { x: 16, y: 20, w: 120, h: 416, label: 'Pro Officer' },
      { x: 152, y: 20, w: 184, h: 416, label: 'Procurement Review' },
      { x: 352, y: 20, w: 620, h: 416, label: 'Management Approval' },
      { x: 988, y: 20, w: 236, h: 416, label: 'Finance Review' },
    ],
    nodes: [
      { id: 'start', type: 'start', x: 56, y: 190, w: 38, h: 38, label: `Create PO, ${rec?.company || 'OFL'}` },
      { id: 'proUnit', type: 'task', tone: 'muted', x: 180, y: 176, w: 128, h: 66, label: 'PRO Unit Manager (Review)', draggable: true, active: true },
      { id: 'gwTier', type: 'gateway', x: 374, y: 188, w: 42, h: 42, label: 'X' },
      { id: 'pm1', type: 'task', tone: tier === 't1' ? 'active' : 'muted', x: 470, y: 54, w: 126, h: 64, label: 'PRO Manager (Approve)', draggable: true },
      { id: 'pm2', type: 'task', tone: tier === 't2' ? 'active' : 'blue', x: 470, y: 176, w: 126, h: 64, label: 'PRO Manager (Review)', draggable: true },
      { id: 'sm2', type: 'task', tone: 'blue', x: 642, y: 176, w: 130, h: 64, label: 'SM. Function (Approve / Edit PO)', draggable: true },
      { id: 'gwUpd', type: 'gateway', x: 814, y: 188, w: 42, h: 42, label: 'X' },
      { id: 'pm3', type: 'task', tone: tier === 't3' ? 'active' : 'blue', x: 470, y: 312, w: 126, h: 64, label: 'PRO Manager (Review)', draggable: true },
      { id: 'sm3', type: 'task', tone: 'blue', x: 642, y: 312, w: 130, h: 64, label: 'SM. Function (Consent / Edit PO)', draggable: true },
      { id: 'dmd', type: 'task', tone: 'blue', x: 804, y: 312, w: 132, h: 64, label: 'DMD (Approve / Edit PO)', draggable: true },
      { id: 'gwDone', type: 'gateway', x: 916, y: 188, w: 42, h: 42, label: 'X' },
      { id: 'gwVendor', type: 'gateway', x: 1004, y: 188, w: 42, h: 42, label: 'X' },
      { id: 'finance', type: 'task', tone: 'muted', x: 1082, y: 176, w: 122, h: 64, label: 'Finance (Review)', draggable: true },
      { id: 'revise', type: 'task', tone: 'blue', x: 1082, y: 312, w: 122, h: 64, label: 'Buyer, Revise Vendor', draggable: true },
      { id: 'end', type: 'end', x: 1254, y: 190, w: 38, h: 38, label: 'END' },
    ],
    edges: [
      { from: 'start', to: 'proUnit', color: 'green', dashed: true },
      { from: 'proUnit', to: 'gwTier', color: 'green', label: 'Reviewed', dashed: true },
      { from: 'gwTier', to: 'pm1', color: 'green', label: '<= USD 500', dashed: tier === 't1' },
      { from: 'gwTier', to: 'pm2', color: 'green', label: '<= USD 30,000', dashed: tier === 't2' },
      { from: 'gwTier', to: 'pm3', color: 'green', label: '> USD 30,000', dashed: tier === 't3' },
      { from: 'pm1', to: 'gwDone', color: 'green', label: 'Approved', dashed: tier === 't1' && isApproved, fromSide: 'right', toSide: 'top' },
      { from: 'pm2', to: 'sm2', color: 'green', label: 'Reviewed', dashed: tier === 't2' },
      { from: 'sm2', to: 'gwUpd', color: 'green', label: 'Approved', dashed: tier === 't2' },
      { from: 'gwUpd', to: 'gwDone', color: 'green', label: 'No', dashed: tier === 't2' && isApproved },
      { from: 'gwUpd', to: 'dmd', color: 'green', label: 'Yes', fromSide: 'bottom', toSide: 'top' },
      { from: 'pm3', to: 'sm3', color: 'green', label: 'Reviewed', dashed: tier === 't3' },
      { from: 'sm3', to: 'dmd', color: 'green', label: 'Consented', dashed: tier === 't3' },
      { from: 'dmd', to: 'gwDone', color: 'green', label: 'Approved', dashed: tier === 't3' && isApproved, fromSide: 'right', toSide: 'bottom' },
      { from: 'gwDone', to: 'gwVendor', color: 'green', dashed: isApproved },
      { from: 'gwVendor', to: 'finance', color: 'green', label: 'Yes' },
      { from: 'gwVendor', to: 'end', color: 'green', label: 'No', dashed: isApproved, fromSide: 'top', toSide: 'top', arcY: -108 },
      { from: 'finance', to: 'end', color: 'green', label: 'Approved' },
      { from: 'finance', to: 'revise', color: 'green', label: 'Sent Back', fromSide: 'bottom', toSide: 'top' },
      { from: 'revise', to: 'finance', color: 'green', label: 'Resubmitted', fromSide: 'top', toSide: 'bottom' },
      { from: 'proUnit', to: 'end', color: 'red', label: 'Rejected', dashed: isRejected, fromSide: 'bottom', toSide: 'bottom', arcY: 165 },
      { from: 'pm1', to: 'end', color: 'red', label: 'Rejected', dashed: isRejected, fromSide: 'top', toSide: 'top', arcY: -22 },
      { from: 'pm2', to: 'end', color: 'red', label: 'Rejected', dashed: isRejected, fromSide: 'top', toSide: 'top', arcY: -110 },
      { from: 'sm2', to: 'end', color: 'red', label: 'Rejected', dashed: isRejected, fromSide: 'top', toSide: 'top', arcY: -110 },
      { from: 'pm3', to: 'end', color: 'red', label: 'Rejected', dashed: isRejected, fromSide: 'bottom', toSide: 'bottom', arcY: 42 },
      { from: 'dmd', to: 'end', color: 'red', label: 'Rejected', dashed: isRejected, fromSide: 'bottom', toSide: 'bottom', arcY: 42 },
      { from: 'finance', to: 'end', color: 'red', label: 'Rejected', dashed: isRejected, fromSide: 'bottom', toSide: 'bottom', arcY: 28 },
    ],
  };
}

function buildPABpmn(rec) {
  const amt = Number(rec?.totalPrice || 0);
  const isApproved = rec?.status === 'Approved';
  const isRejected = rec?.status === 'Rejected';
  const tier = amt <= 10000 ? 't1' : amt <= 30000 ? 't2' : 't3';

  return {
    width: 1360,
    height: 450,
    groups: [
      { x: 16, y: 20, w: 112, h: 406, label: 'Pro Officer' },
      { x: 142, y: 20, w: 560, h: 406, label: 'Pre-Approval Review' },
      { x: 760, y: 20, w: 520, h: 215, label: 'Standard Approval' },
      { x: 760, y: 248, w: 520, h: 178, label: 'Executive Approval' },
    ],
    nodes: [
      { id: 'start', type: 'start', x: 52, y: 178, w: 38, h: 38, label: `Create PA, ${rec?.company || 'OFL'}` },
      { id: 'proUnit', type: 'task', tone: 'purple', x: 158, y: 164, w: 114, h: 64, label: 'PRO Unit Manager (Review)', draggable: true, active: true },
      { id: 'fnMgr', type: 'task', tone: 'blue', x: 294, y: 164, w: 118, h: 64, label: 'Manager Function (Review)', draggable: true },
      { id: 'proMgr', type: 'task', tone: 'blue', x: 434, y: 164, w: 114, h: 64, label: 'PRO Manager (Review)', draggable: true },
      { id: 'finMgr', type: 'task', tone: 'blue', x: 570, y: 164, w: 114, h: 64, label: 'Manager, Finance (Review)', draggable: true },
      { id: 'gwTier', type: 'gateway', x: 708, y: 176, w: 42, h: 42, label: 'X' },
      // Tier 1 <= 10k
      { id: 'dmbo1', type: 'task', tone: tier === 't1' ? 'active' : 'blue', x: 782, y: 54, w: 106, h: 58, label: 'DMBO (Review)', draggable: true },
      { id: 'mbo1', type: 'task', tone: tier === 't1' ? 'active' : 'blue', x: 912, y: 54, w: 106, h: 58, label: 'MBO (Approve)', draggable: true },
      // Tier 2 <= 30k
      { id: 'dmbo2', type: 'task', tone: tier === 't2' ? 'active' : 'blue', x: 782, y: 154, w: 106, h: 58, label: 'DMBO (Review)', draggable: true },
      { id: 'mbo2', type: 'task', tone: tier === 't2' ? 'active' : 'blue', x: 912, y: 154, w: 106, h: 58, label: 'MBO (Approve)', draggable: true },
      { id: 'smf2', type: 'task', tone: 'blue', x: 1042, y: 154, w: 106, h: 58, label: 'SM, Finance (Consent)', draggable: true },
      { id: 'dmd2', type: 'task', tone: 'blue', x: 1164, y: 154, w: 102, h: 58, label: 'DMD (Inform)', draggable: true },
      // Tier 3 > 30k
      { id: 'dmbo3', type: 'task', tone: tier === 't3' ? 'active' : 'blue', x: 782, y: 318, w: 106, h: 58, label: 'DMBO (Review)', draggable: true },
      { id: 'mbo3', type: 'task', tone: tier === 't3' ? 'active' : 'blue', x: 912, y: 318, w: 106, h: 58, label: 'MBO (Review)', draggable: true },
      { id: 'smf3', type: 'task', tone: 'blue', x: 1042, y: 318, w: 106, h: 58, label: 'SM, Finance (Consent)', draggable: true },
      { id: 'dmd3', type: 'task', tone: 'blue', x: 1164, y: 318, w: 102, h: 58, label: 'DMD (Approve)', draggable: true },
      { id: 'end', type: 'end', x: 1304, y: 164, w: 38, h: 38, label: 'END' },
    ],
    edges: [
      { from: 'start', to: 'proUnit', color: 'green', dashed: true },
      { from: 'proUnit', to: 'fnMgr', color: 'green', label: 'Reviewed', dashed: true },
      { from: 'fnMgr', to: 'proMgr', color: 'green', label: 'Reviewed', dashed: true },
      { from: 'proMgr', to: 'finMgr', color: 'green', label: 'Reviewed', dashed: true },
      { from: 'finMgr', to: 'gwTier', color: 'green', label: 'Reviewed', dashed: true },
      { from: 'gwTier', to: 'dmbo1', color: 'green', label: '<= USD 10,000', dashed: tier === 't1' },
      { from: 'gwTier', to: 'dmbo2', color: 'green', label: '<= USD 30,000', dashed: tier === 't2' },
      { from: 'gwTier', to: 'dmbo3', color: 'green', label: '> USD 30,000', dashed: tier === 't3' },
      { from: 'dmbo1', to: 'mbo1', color: 'green', label: 'Reviewed', dashed: tier === 't1' },
      { from: 'mbo1', to: 'end', color: 'green', label: 'Approved', dashed: tier === 't1' && isApproved },
      { from: 'dmbo2', to: 'mbo2', color: 'green', label: 'Reviewed', dashed: tier === 't2' },
      { from: 'mbo2', to: 'smf2', color: 'green', label: 'Approved', dashed: tier === 't2' },
      { from: 'smf2', to: 'dmd2', color: 'green', label: 'Consented', dashed: tier === 't2' },
      { from: 'dmd2', to: 'end', color: 'green', label: 'Informed', dashed: tier === 't2' && isApproved },
      { from: 'dmbo3', to: 'mbo3', color: 'green', label: 'Reviewed', dashed: tier === 't3' },
      { from: 'mbo3', to: 'smf3', color: 'green', label: 'Reviewed', dashed: tier === 't3' },
      { from: 'smf3', to: 'dmd3', color: 'green', label: 'Consented', dashed: tier === 't3' },
      { from: 'dmd3', to: 'end', color: 'green', label: 'Approved', dashed: tier === 't3' && isApproved },
      { from: 'proUnit', to: 'end', color: 'red', label: 'Rejected', dashed: isRejected, fromSide: 'bottom', toSide: 'bottom', arcY: 170 },
      { from: 'finMgr', to: 'end', color: 'red', label: 'Rejected', dashed: isRejected, fromSide: 'bottom', toSide: 'bottom', arcY: 170 },
      { from: 'mbo1', to: 'end', color: 'red', label: 'Rejected', dashed: isRejected, fromSide: 'top', toSide: 'top', arcY: -22 },
      { from: 'dmd3', to: 'end', color: 'red', label: 'Rejected', dashed: isRejected, fromSide: 'bottom', toSide: 'bottom', arcY: 22 },
    ],
  };
}

export function computeBpmnEdgeSvg(nodesMap, edge) {
  const a = nodesMap.get(edge.from);
  const b = nodesMap.get(edge.to);
  if (!a || !b) return '';

  const port = (n, side) => {
    if (side === 'top') return { x: n.x + n.w / 2, y: n.y };
    if (side === 'bottom') return { x: n.x + n.w / 2, y: n.y + n.h };
    if (side === 'left') return { x: n.x, y: n.y + n.h / 2 };
    return { x: n.x + n.w, y: n.y + n.h / 2 };
  };

  const fSide = edge.fromSide || 'right';
  const tSide = edge.toSide || 'left';
  const p1 = port(a, fSide);
  const p2 = port(b, tSide);

  let d = '';
  let lx = (p1.x + p2.x) / 2;
  let ly = (p1.y + p2.y) / 2 - 6;

  if (edge.arcY) {
    const railY = (edge.arcY < 0 ? Math.min(p1.y, p2.y) : Math.max(p1.y, p2.y)) + edge.arcY;
    d = `M ${p1.x} ${p1.y} L ${p1.x} ${railY} L ${p2.x} ${railY} L ${p2.x} ${p2.y}`;
    lx = (p1.x + p2.x) / 2;
    ly = railY - 5;
  } else if (fSide === 'right' && tSide === 'left') {
    const midX = p1.x + (p2.x - p1.x) * 0.48;
    d = Math.abs(p1.y - p2.y) < 3 ? `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}` : `M ${p1.x} ${p1.y} L ${midX} ${p1.y} L ${midX} ${p2.y} L ${p2.x} ${p2.y}`;
    lx = (p1.x + p2.x) / 2;
    ly = Math.abs(p1.y - p2.y) < 3 ? p1.y - 6 : p2.y - 6;
  } else {
    const midY = (p1.y + p2.y) / 2;
    d = fSide === 'top' || fSide === 'bottom' ? `M ${p1.x} ${p1.y} L ${p1.x} ${p2.y} L ${p2.x} ${p2.y}` : `M ${p1.x} ${p1.y} L ${p2.x} ${p1.y} L ${p2.x} ${p2.y}`;
    if (Math.abs(p1.x - p2.x) < 20) {
      d = `M ${p1.x} ${p1.y} L ${p1.x} ${midY} L ${p2.x} ${midY} L ${p2.x} ${p2.y}`;
    }
    lx = (p1.x + p2.x) / 2;
    ly = (p1.y + p2.y) / 2 - 5;
  }

  const stroke = edge.color === 'red' ? '#ef4444' : edge.color === 'blue' ? '#1677ff' : '#16a34a';
  const marker = edge.color === 'red' ? 'url(#bpmn-arrow-red)' : edge.color === 'blue' ? 'url(#bpmn-arrow-blue)' : 'url(#bpmn-arrow-green)';

  return `
    <g class="bpmn-edge-group">
      <path d="${d}" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round" marker-end="${marker}" class="bpmn-edge" ${edge.dashed ? 'stroke-dasharray="6 4"' : ''} />
      ${edge.label ? `<text x="${lx}" y="${ly}" text-anchor="middle" fill="${stroke}" font-size="10.5" font-weight="500" class="bpmn-edge-label">${esc(edge.label)}</text>` : ''}
    </g>
  `;
}

export function renderBpmnDiagramModal(mod, rec) {
  const cfg = mod === 'pr' ? buildPRBpmn(rec) : mod === 'po' ? buildPOBpmn(rec) : buildPABpmn(rec);
  const nodesMap = new Map(cfg.nodes.map((n) => [n.id, n]));
  const modTitle = mod === 'pr' ? 'PR Workflow Diagram' : mod === 'pq' ? 'Quotation Workflow Diagram' : mod === 'pa' ? 'PA Workflow Diagram' : 'PO Workflow Diagram';

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:1240px;max-width:96vw">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">${esc(modTitle)} — ${esc(rec.code || rec.quoteNo || rec.formNo)}</h3>
            <p class="modal-subtitle">Drag any task rectangle to reposition; dashed paths animate the active flow</p>
          </div>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body">
          <div class="flow-graph-scroll">
            <div class="flow-graph-stage" data-flow-w="${cfg.width}" data-flow-h="${cfg.height}" style="width:${cfg.width}px;height:${cfg.height}px">
              <div class="flow-graph-canvas bpmn-canvas" style="width:${cfg.width}px;height:${cfg.height}px">
                <script type="application/json" class="bpmn-edges-json">${JSON.stringify(cfg.edges)}</script>
                ${cfg.groups
                  .map(
                    (g) => `
                  <div class="bpmn-group" style="left:${g.x}px;top:${g.y}px;width:${g.w}px;height:${g.h}px">
                    <span class="bpmn-group-label">${esc(g.label)}</span>
                  </div>`
                  )
                  .join('')}
                <svg class="bpmn-svg" width="${cfg.width}" height="${cfg.height}" style="position:absolute;inset:0;pointer-events:none;z-index:2">
                  <defs>
                    <marker id="bpmn-arrow-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#16a34a" /></marker>
                    <marker id="bpmn-arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" /></marker>
                    <marker id="bpmn-arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#1677ff" /></marker>
                  </defs>
                  <g class="bpmn-edges-layer">
                    ${cfg.edges.map((e) => computeBpmnEdgeSvg(nodesMap, e)).join('')}
                  </g>
                </svg>
                ${cfg.nodes
                  .map((n) => {
                    if (n.type === 'start' || n.type === 'end') {
                      return `
                        <div class="bpmn-node bpmn-event is-${n.type}" data-node-id="${esc(n.id)}" data-w="${n.w}" data-h="${n.h}" style="left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px">
                          <span class="bpmn-event-label">${esc(n.label)}</span>
                        </div>`;
                    }
                    if (n.type === 'gateway') {
                      return `
                        <div class="bpmn-node bpmn-gateway" data-node-id="${esc(n.id)}" data-w="${n.w}" data-h="${n.h}" style="left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px">
                          <span class="bpmn-gateway-x">X</span>
                        </div>`;
                    }
                    return `
                      <div class="bpmn-node bpmn-task tone-${n.tone || 'blue'} ${n.active ? 'is-active' : ''}" data-node-id="${esc(n.id)}" data-w="${n.w}" data-h="${n.h}" style="left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px">
                        <span class="bpmn-task-icon">${icon.user(12)}</span>
                        <span class="bpmn-task-text">${esc(n.label)}</span>
                      </div>`;
                  })
                  .join('')}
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
