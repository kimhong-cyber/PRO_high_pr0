import { state } from '../store.js';

/**
 * Computes the live Sourcing Status and current workflow stage for a PR row
 * by inspecting pending specification requests and linked PQ / PA / PO documents.
 */
export function getPRSourcingInfo(pr) {
  if (!pr || pr.status === 'Drafted') {
    return { label: 'Drafted', stage: '', dotColor: 'gray', muted: true };
  }

  if (pr.status === 'Rejected') {
    return { label: 'PR Rejected', stage: '', dotColor: 'gray', muted: true };
  }

  if (pr.status === 'Pending') {
    return { label: 'Waiting for Approval', stage: 'Awaiting Function Manager', dotColor: 'gray', muted: true };
  }

  const linkedPqs = (state.pqs || []).filter(
    (q) =>
      q.status !== 'Voided' &&
      (q.source === pr.code || q.sourcePr === pr.code || (q.items || []).some((it) => it.source === pr.code))
  );
  const linkedPas = (state.pas || []).filter(
    (a) => a.status !== 'Rejected' && (a.prSource === pr.code || (a.summaryItems || []).some((it) => it.source === pr.code))
  );
  const linkedPos = (state.pos || []).filter(
    (o) => o.status !== 'Rejected' && (o.prSource === pr.code || (o.items || []).some((it) => it.source === pr.code))
  );
  const issuedPos = linkedPos.filter((o) => o.status === 'Approved' || o.status === 'Issued' || o.status === 'Closed');

  if (pr.status === 'Closed') {
    const autoClosed = (pr.items || []).some((it) => Boolean(it.autoClosedByPO));
    if (autoClosed || issuedPos.length > 0) {
      const poText = issuedPos.length ? issuedPos.map((o) => o.code).join(', ') : 'PO Issued';
      return { label: 'PO Issued', stage: poText, dotColor: 'green', muted: false };
    }
    return { label: 'PR Closed', stage: 'Closed manually', dotColor: 'gray', muted: true };
  }

  const hasPendingSpec = (pr.items || []).some((it) => Boolean(it.specOpen) || (it.specRequests || []).some((s) => s.status === 'Pending'));
  if (hasPendingSpec) {
    return { label: 'Waiting for Requester', stage: 'Specification requested', dotColor: 'orange', muted: false };
  }

  if (linkedPos.length > 0) {
    const po = issuedPos[0] || linkedPos[0];
    const isIssued = issuedPos.length > 0;
    const stageText = isIssued ? `PO Issued · ${po.code}` : `PO ${po.status} · ${po.code}`;
    return { label: isIssued ? 'PO Issued' : 'PO in Progress', stage: stageText, dotColor: isIssued ? 'green' : 'blue', muted: false };
  }

  if (linkedPas.length > 0) {
    const pa = linkedPas[0];
    return { label: 'PA in Progress', stage: `PA ${pa.status} · ${pa.code}`, dotColor: 'blue', muted: false };
  }

  if (linkedPqs.length > 0) {
    const latestPq = linkedPqs[0];
    const activePqs = linkedPqs.filter((q) => q.status !== 'Rejected');
    const stageText =
      activePqs.length > 0
        ? `${linkedPqs.length} Quotation${linkedPqs.length > 1 ? 's' : ''} · ${activePqs[0].status}`
        : `Quotation ${latestPq.status}`;
    return { label: 'Quoting', stage: stageText, dotColor: 'blue', muted: false };
  }

  if (!pr.assignedOfficer) {
    return { label: 'Pending Assignment', stage: 'Pending Officer Assignment', dotColor: 'blue', muted: false };
  }

  return { label: 'Prepare to Quote', stage: 'Ready for Quotation', dotColor: 'blue', muted: false };
}
