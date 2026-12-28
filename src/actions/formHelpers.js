import { VENDORS, SHIP_TO_PRESETS } from '../data/seed.js';
import { state, openTab, getRecord, addToast } from '../store.js';

export function openPREdit(prId) {
  const pr = getRecord('pr', prId);
  if (!pr) return;
  const tabId = `pr-edit-${pr.id}`;
  openTab('pr', {
    id: tabId,
    type: 'create',
    label: `Edit ${pr.code}`,
    initialForm: {
      company: pr.bu,
      expectedDate: pr.expectedDt,
      budgetCodeRequired: pr.budgetCodeRequired,
      reason: pr.reason,
      remark: pr.remark,
      mode: pr.mode,
      items: JSON.parse(JSON.stringify(pr.items || [])),
      attachments: JSON.parse(JSON.stringify(pr.attachments || [])),
      editId: pr.id,
    },
  });
}

export function openPRDuplicate(prId) {
  const pr = getRecord('pr', prId);
  if (!pr) return;
  const tabId = `pr-dup-${Date.now()}`;
  openTab('pr', {
    id: tabId,
    type: 'create',
    label: 'New PR (Copy)',
    initialForm: {
      company: pr.bu,
      expectedDate: pr.expectedDt,
      budgetCodeRequired: pr.budgetCodeRequired,
      reason: pr.reason,
      remark: pr.remark,
      mode: pr.mode,
      items: JSON.parse(JSON.stringify(pr.items || [])),
      attachments: [],
      editId: null,
    },
  });
}

export function openPQEdit(pqId) {
  const pq = getRecord('pq', pqId);
  if (!pq) return;
  const tabId = `pq-edit-${pq.id}`;
  openTab('pq', {
    id: tabId,
    type: 'create',
    label: `Edit ${pq.quoteNo}`,
    initialForm: {
      vendorType: pq.vendorType,
      vendorId: pq.vendorId,
      vendorName: pq.vendorName,
      contactPerson: pq.vendorContact,
      phone1: pq.phone1,
      phone2: pq.phone2,
      email: pq.email,
      address: pq.address,
      issuedDate: pq.issuedDate,
      requiredDate: pq.requiredDate,
      validUntil: pq.validUntil,
      vendorRef: pq.vendorRef,
      paymentTerms: pq.paymentTerms,
      tradeTerms: pq.tradeTerms,
      warranty: pq.warranty,
      leadTime: pq.leadTime,
      specifications: pq.specifications,
      quoteRemark: pq.quoteRemark,
      source: pq.source || 'Direct',
      parentQuoteId: pq.id,
      quoteGroupId: pq.quoteGroupId || pq.id,
      discountPct: pq.discountPct || '',
      discountAmt: pq.discountAmt || '',
      discountMode: 'pct',
      vatPct: pq.vatPct || '',
      items: JSON.parse(JSON.stringify(pq.items || [])),
      attachments: JSON.parse(JSON.stringify(pq.attachments || [])),
      editId: pq.id,
    },
  });
}

export function openPQDuplicate(pqId) {
  const pq = getRecord('pq', pqId);
  if (!pq) return;
  const tabId = `pq-dup-${Date.now()}`;
  openTab('pq', {
    id: tabId,
    type: 'create',
    label: 'New Quotation',
    initialForm: {
      vendorType: pq.vendorType,
      vendorId: pq.vendorId,
      vendorName: pq.vendorName,
      contactPerson: pq.vendorContact,
      phone1: pq.phone1,
      phone2: pq.phone2,
      email: pq.email,
      address: pq.address,
      issuedDate: pq.issuedDate,
      requiredDate: pq.requiredDate,
      validUntil: pq.validUntil,
      vendorRef: pq.vendorRef + '_NEW',
      paymentTerms: pq.paymentTerms,
      tradeTerms: pq.tradeTerms,
      warranty: pq.warranty,
      leadTime: pq.leadTime,
      specifications: pq.specifications,
      quoteRemark: pq.quoteRemark,
      source: pq.source || 'Direct',
      parentQuoteId: pq.id,
      quoteGroupId: pq.quoteGroupId || pq.id,
      discountPct: pq.discountPct || '',
      discountAmt: pq.discountAmt || '',
      discountMode: 'pct',
      vatPct: pq.vatPct || '',
      items: JSON.parse(JSON.stringify(pq.items || [])),
      attachments: [],
      editId: null,
    },
  });
}

export function openPOEdit(poId) {
  const po = getRecord('po', poId);
  if (!po) return;
  const tabId = `po-edit-${po.id}`;
  openTab('po', {
    id: tabId,
    type: 'create',
    label: `Edit ${po.code}`,
    initialForm: {
      company: po.company || 'OFL',
      vendorType: po.vendorType || 'SAP Vendor',
      vendorId: po.vendorId || '',
      vendorName: po.chosenVendor || '',
      vendorRef: po.vendorRef || '',
      contactPerson: po.vendorContact || '',
      phone1: po.phone1 || '',
      phone2: po.phone2 || '',
      email: po.email || '',
      address: po.address || '',
      payToPreset: '',
      payToAddress: po.payToAddress || '',
      shipToPreset: '',
      shipToLabel: po.shipToLabel || 'Head Office',
      shipToAddress: po.shipToAddress || '',
      deliveryDate: po.deliveryDate || '',
      paymentTerm: po.paymentTerm || 'COD',
      mode: po.mode || 'Item',
      items: JSON.parse(JSON.stringify(po.items || [])),
      discountPct: po.discountPct || '',
      discountAmt: po.discountAmt || '',
      discountMode: 'pct',
      vatPct: po.vatPct || '',
      remark: po.remark || '',
      proManagerName: po.proManager?.name || '',
      linkedPaId: po.linkedPaId || null,
      prSource: po.prSource || '',
      chosenPq: po.chosenPq || '',
      attachments: JSON.parse(JSON.stringify(po.attachments || [])),
      editId: po.id,
    },
  });
}

export function openPQFromPR(prId) {
  const pr = getRecord('pr', prId);
  if (!pr) return;
  const tabId = `pq-from-${pr.id}-${Date.now()}`;
  openTab('pq', {
    id: tabId,
    type: 'create',
    label: 'New Quotation',
    initialForm: {
      vendorType: 'SAP Vendor',
      vendorId: '',
      vendorName: '',
      contactPerson: '',
      phone1: '',
      phone2: '',
      email: '',
      address: '',
      issuedDate: '',
      requiredDate: pr.expectedDt || '',
      validUntil: '',
      vendorRef: '',
      paymentTerms: '',
      tradeTerms: '',
      warranty: '',
      leadTime: '',
      specifications: '',
      quoteRemark: pr.remark || '',
      discountPct: '',
      discountAmt: '',
      discountMode: 'pct',
      vatPct: '',
      company: pr.bu || 'OFL',
      srv: pr.mode === 'Pre-Service' || Boolean(pr.srv),
      items: (pr.items || []).map((it, idx) => ({
        id: `pqi-pr-${Date.now()}-${idx}`,
        company: it.company || pr.bu || 'OFL',
        code: it.code || '',
        name: it.name,
        description: it.description || '',
        qty: it.qty || 1,
        uom: it.uom || 'Unit',
        unitPrice: it.unitPrice || 0,
        budgetCode: it.budgetCode || 'IT-CCP01',
        source: pr.code,
        totalPrice: Number(it.qty || 1) * Number(it.unitPrice || 0),
      })),
      attachments: [],
      editId: null,
    },
  });
}

export function openPOFromSource(mod, id) {
  const rec = getRecord(mod, id);
  if (!rec) return;
  const tabId = `po-from-${mod}-${id}-${Date.now()}`;

  if (mod === 'pr') {
    openTab('po', {
      id: tabId,
      type: 'create',
      label: 'New PO',
      initialForm: {
        company: rec.bu || 'OFL',
        vendorType: 'SAP Vendor',
        vendorId: '',
        vendorName: '',
        vendorRef: '',
        contactPerson: '',
        phone1: '',
        phone2: '',
        email: '',
        address: '',
        payToPreset: '',
        payToAddress: '',
        shipToPreset: SHIP_TO_PRESETS[0].id,
        shipToLabel: SHIP_TO_PRESETS[0].label,
        shipToAddress: SHIP_TO_PRESETS[0].address,
        deliveryDate: rec.expectedDt || '',
        paymentTerm: 'COD',
        mode: rec.mode === 'Pre-Service' || rec.srv ? 'Pre-Service' : 'Item',
        items: (rec.items || []).map((it) => ({
          company: it.company || rec.bu || 'OFL',
          source: rec.code,
          code: it.code || '',
          name: it.name,
          description: it.description || '',
          qty: it.qty || 1,
          prQty: it.qty || 1,
          uom: it.uom || 'Unit',
          chosenPq: '-',
          chosenVendor: '',
          unitPrice: it.unitPrice || 0,
          budgetCode: it.budgetCode || 'IT-CCP01',
          totalPrice: Number(it.qty || 1) * Number(it.unitPrice || 0),
        })),
        discountPct: '',
        discountAmt: '',
        discountMode: 'pct',
        vatPct: '',
        remark: '',
        proManagerName: '',
        linkedPaId: null,
        prSource: rec.code,
        chosenPq: '-',
        attachments: [],
        editId: null,
      },
    });
  } else if (mod === 'pq') {
    const v = VENDORS.find((x) => x.id === rec.vendorId || x.name === rec.vendorName);
    openTab('po', {
      id: tabId,
      type: 'create',
      label: 'New PO',
      initialForm: {
        company: rec.company || 'OFL',
        vendorType: rec.vendorType || v?.type || 'SAP Vendor',
        vendorId: rec.vendorId || v?.id || '',
        vendorName: rec.vendorName || '',
        vendorRef: rec.vendorRef || '',
        contactPerson: rec.vendorContact || v?.contact || '',
        phone1: rec.phone1 || v?.phone1 || '',
        phone2: rec.phone2 || v?.phone2 || '',
        email: rec.email || v?.email || '',
        address: rec.address || v?.address || '',
        payToPreset: 'vendor',
        payToAddress: rec.address || v?.address || '',
        shipToPreset: SHIP_TO_PRESETS[0].id,
        shipToLabel: SHIP_TO_PRESETS[0].label,
        shipToAddress: SHIP_TO_PRESETS[0].address,
        deliveryDate: rec.requiredDate || '',
        paymentTerm: rec.paymentTerms || 'COD',
        mode: rec.srv ? 'Pre-Service' : 'Item',
        items: (rec.items || []).map((it) => ({
          company: it.company || rec.company || 'OFL',
          source: it.source || rec.source || 'Direct',
          code: it.code || '',
          name: it.name,
          description: it.description || '',
          qty: it.qty || 1,
          prQty: it.qty || 1,
          uom: it.uom || 'Unit',
          chosenPq: rec.quoteNo,
          chosenVendor: rec.vendorName,
          unitPrice: it.unitPrice || 0,
          budgetCode: it.budgetCode || 'IT-CCP01',
          totalPrice: Number(it.qty || 1) * Number(it.unitPrice || 0),
        })),
        discountPct: rec.discountPct ? String(rec.discountPct) : '',
        discountAmt: rec.discountAmt ? String(rec.discountAmt) : '',
        discountMode: 'pct',
        vatPct: rec.vatPct ? String(rec.vatPct) : '',
        remark: '',
        proManagerName: '',
        linkedPaId: null,
        prSource: rec.source || 'Direct',
        chosenPq: rec.quoteNo,
        attachments: [],
        editId: null,
      },
    });
  } else if (mod === 'pa') {
    const v = VENDORS.find((x) => x.name === rec.chosenVendor);
    openTab('po', {
      id: tabId,
      type: 'create',
      label: 'New PO',
      initialForm: {
        company: rec.company || 'OFL',
        vendorType: v?.type || 'SAP Vendor',
        vendorId: v?.id || '',
        vendorName: rec.chosenVendor || '',
        vendorRef: '',
        contactPerson: v?.contact || '',
        phone1: v?.phone1 || '',
        phone2: v?.phone2 || '',
        email: v?.email || '',
        address: v?.address || '',
        payToPreset: v?.address ? 'vendor' : '',
        payToAddress: v?.address || '',
        shipToPreset: SHIP_TO_PRESETS[0].id,
        shipToLabel: SHIP_TO_PRESETS[0].label,
        shipToAddress: SHIP_TO_PRESETS[0].address,
        deliveryDate: rec.expectedDate || '',
        paymentTerm: v?.paymentTerms || 'COD',
        mode: rec.mode === 'Pre-Service' || rec.srv ? 'Pre-Service' : 'Item',
        items: (rec.summaryItems || []).map((it) => ({
          company: it.company || rec.company || 'OFL',
          source: it.source || rec.prSource || 'Direct',
          code: it.code || '',
          name: it.name,
          description: it.description || '',
          qty: it.qty || 1,
          prQty: it.qty || 1,
          uom: it.uom || 'Unit',
          chosenPq: it.chosenPq || rec.chosenPq || '-',
          chosenVendor: it.chosenVendor || rec.chosenVendor || '',
          unitPrice: it.unitPrice || 0,
          budgetCode: it.budgetCode || 'IT-CCP01',
          totalPrice: Number(it.qty || 1) * Number(it.unitPrice || 0),
        })),
        discountPct: rec.discountPct ? String(rec.discountPct) : '',
        discountAmt: rec.discountAmt ? String(rec.discountAmt) : '',
        discountMode: 'pct',
        vatPct: rec.vatPct !== undefined ? String(rec.vatPct) : '10',
        remark: '',
        proManagerName: rec.proManager?.name || '',
        linkedPaId: rec.id,
        prSource: rec.prSource || 'Direct',
        chosenPq: rec.chosenPq || '-',
        attachments: [],
        editId: null,
      },
    });
  }
}

export function togglePQCompareRow(pqId) {
  const pq = getRecord('pq', pqId);
  if (!pq || pq.status !== 'Pending') {
    if (pq && pq.status !== 'Pending') {
      addToast({ title: 'Pending Only', message: 'Only Pending quotations can be selected for Quote Compare.', type: 'info' });
    }
    return;
  }
  if (!state.pqCompareMode) state.pqCompareMode = { active: true, vendors: [] };
  const vendors = state.pqCompareMode.vendors;
  const vKey = pq.vendorId || pq.vendorName;
  const existing = vendors.find((v) => v.vendorKey === vKey);

  if (existing) {
    if (existing.firstPqId === pq.id) {
      existing.firstPqId = null;
      if (!existing.lastPqId) vendors.splice(vendors.indexOf(existing), 1);
      return;
    }
    if (existing.lastPqId === pq.id) {
      existing.lastPqId = null;
      if (!existing.firstPqId) vendors.splice(vendors.indexOf(existing), 1);
      return;
    }
    if (pq.quoteOrder === '1st Offer' && !existing.firstPqId) {
      existing.firstPqId = pq.id;
    } else if (pq.quoteOrder !== '1st Offer' && !existing.lastPqId) {
      existing.lastPqId = pq.id;
    } else if (!existing.firstPqId) {
      existing.firstPqId = pq.id;
    } else {
      existing.lastPqId = pq.id;
    }
  } else {
    if (vendors.length >= 3) {
      addToast({ title: 'Maximum 3 Vendors', message: 'You can compare up to 3 vendors at a time.', type: 'info' });
      return;
    }
    vendors.push({
      vendorKey: vKey,
      vendorId: pq.vendorId || vKey,
      vendorName: pq.vendorName,
      company: pq.company || 'OFL',
      firstPqId: pq.quoteOrder === '1st Offer' ? pq.id : null,
      lastPqId: pq.quoteOrder !== '1st Offer' ? pq.id : null,
    });
  }
}
