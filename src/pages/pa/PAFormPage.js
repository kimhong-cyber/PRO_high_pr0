import { ASSETS, esc, icon, fmtMoney, fmtMoneyTight } from '../../icons.js';
import { COMPANIES, VENDORS, PRO_MANAGERS } from '../../data/seed.js';
import { state } from '../../store.js';
import { renderStatusDot, renderAntSelect } from '../../components/shell.js';
import { renderPageHeader } from '../../components/ui/PageHeader.js';

export function buildVendorQuotePools() {
  const pqsByVendor = {};
  for (const q of state.pqs) {
    if (q.status === 'Voided') continue;
    if (!pqsByVendor[q.vendorName]) pqsByVendor[q.vendorName] = [];
    pqsByVendor[q.vendorName].push(q);
  }

  const byVendor = {};
  const ensureDefaultItems = (company = 'OFL', amount = 1200) => [
    {
      company,
      code: 'FI04000001',
      name: 'Laptop',
      description: 'Standard Workstation',
      qty: 1,
      uom: 'Unit',
      unitPrice: amount,
      totalPrice: amount,
      source: 'Direct',
    },
  ];

  const allVendorNames = [...new Set([...VENDORS.map((v) => v.name), ...Object.keys(pqsByVendor)])];

  for (const vendorName of allVendorNames) {
    const vMeta = VENDORS.find((v) => v.name === vendorName);
    const qs = pqsByVendor[vendorName] || [];
    const orderRank = (o) => {
      const m = String(o || '').match(/(\d+)/);
      return m ? Number(m[1]) : 99;
    };
    const firstQ = qs.find((q) => q.quoteOrder === '1st Offer') || qs[0] || null;
    const sameSourceOthers = firstQ
      ? qs
          .filter((q) => q.id !== firstQ.id && q.source === firstQ.source)
          .sort((a, b) => orderRank(a.quoteOrder) - orderRank(b.quoteOrder))
      : [];
    const fallbackOthers = firstQ
      ? qs
          .filter((q) => q.id !== firstQ.id)
          .sort((a, b) => orderRank(a.quoteOrder) - orderRank(b.quoteOrder))
      : [];
    const candidates = sameSourceOthers.length > 0 ? sameSourceOthers : fallbackOthers;
    const firstAmt = Number(firstQ?.amountDue || 0);
    const lowerCandidates = candidates.filter((q) => Number(q.amountDue || 0) < firstAmt);
    const chosenLast =
      lowerCandidates.length > 0
        ? lowerCandidates[lowerCandidates.length - 1]
        : candidates.length > 0
        ? candidates[candidates.length - 1]
        : firstQ;
    const sameSourceLast = sameSourceOthers.length > 0 ? chosenLast : null;
    const lastQ = chosenLast;

    const company = firstQ?.company || 'OFL';
    const rawFirstItems =
      firstQ?.items && firstQ.items.length
        ? firstQ.items.map((it) => ({ ...it, source: it.source || firstQ.source || 'Direct' }))
        : ensureDefaultItems(company, 620);

    let lastItems;
    let lastAmount;
    if (sameSourceLast && sameSourceLast.items?.length === rawFirstItems.length) {
      lastItems = rawFirstItems.map((it, idx) => {
        const match = sameSourceLast.items[idx];
        const up = Number(match?.unitPrice ?? it.unitPrice ?? 0);
        const qty = Number(it.qty || 1);
        return {
          ...it,
          unitPrice: up,
          totalPrice: Number((up * qty).toFixed(2)),
        };
      });
      lastAmount = sameSourceLast.amountDue;
    } else {
      lastItems = rawFirstItems.map((it) => {
        const up = Math.max(1, Number((Number(it.unitPrice || 0) * 0.92).toFixed(2)));
        const qty = Number(it.qty || 1);
        return {
          ...it,
          unitPrice: up,
          totalPrice: Number((up * qty).toFixed(2)),
        };
      });
      const sub = lastItems.reduce((s, x) => s + Number(x.totalPrice || 0), 0);
      const disc = lastQ?.discountPct ? (sub * Number(lastQ.discountPct)) / 100 : 0;
      const vat = lastQ?.vatPct ? ((sub - disc) * Number(lastQ.vatPct)) / 100 : 0;
      lastAmount = Number(Math.max(0, sub - disc + vat).toFixed(2));
    }

    const firstAmount = firstQ?.amountDue ?? rawFirstItems.reduce((s, x) => s + Number(x.totalPrice || 0), 0);
    const refQ = lastQ || firstQ;

    byVendor[vendorName] = {
      vendorId: vMeta?.id || firstQ?.vendorId || `V-${vendorName}`,
      vendorName,
      preVendor: vMeta ? vMeta.type === 'Pre Vendor' : Boolean(firstQ?.preVendor),
      company,
      srv: Boolean(firstQ?.srv),
      firstPq: firstQ?.quoteNo || 'PQ-000227',
      firstOrder: firstQ?.quoteOrder || '1st Offer',
      firstAmount,
      lastPq: (sameSourceLast || lastQ)?.quoteNo || firstQ?.quoteNo || 'PQ-000228',
      lastOrder: (sameSourceLast || lastQ)?.quoteOrder || lastQ?.quoteOrder || '2nd Offer',
      lastAmount,
      leadTime: refQ?.leadTime || vMeta?.leadTime || '2-3 days',
      paymentTerm: refQ?.paymentTerms || vMeta?.paymentTerms || '14 days',
      warranty: refQ?.warranty || vMeta?.warranty || '1 Year',
      tradeTerm: refQ?.tradeTerms || 'DDP',
      specification: refQ?.specifications || 'Meets specification',
      attachments: firstQ?.attachments?.length ? firstQ.attachments : refQ?.attachments || [],
      firstPrices: rawFirstItems.map((x) => x.unitPrice),
      lastPrices: lastItems.map((x) => x.unitPrice),
      firstItems: rawFirstItems,
      lastItems,
      discountType: refQ?.discountPct ? 'pct' : 'none',
      discountVal: refQ?.discountPct || 0,
      vatPct: refQ?.vatPct || 10,
    };
  }

  return Object.values(byVendor);
}

export function ensurePAFormState(tabId, initialData = null) {
  if (!state.forms[tabId]) {
    state.forms[tabId] = initialData
      ? JSON.parse(JSON.stringify(initialData))
      : {
          step: 'select-vendors', // 'select-vendors' | 'compare'
          search: '',
          filterVendor: '',
          filterCompany: '',
          filterPreVendor: false,
          selectedVendorIds: [],
          expandedSelectedIds: {},
          selectedOfferTab: {},
          compTab: 'table', // 'table' | 'attachments'
          mode: 'Item',
          compVendors: [],
          items: [],
          freightFee: 0,
          clearanceFee: 0,
          showFreightInput: false,
          showClearanceInput: false,
          justification: '',
          proManagerName: '',
          attachments: [],
        };
  }
  return state.forms[tabId];
}

export function renderPAFormPage(tab) {
  const form = ensurePAFormState(tab.id, tab.initialForm || null);
  const pools = buildVendorQuotePools();

  if (form.step === 'select-vendors') {
    const q = (form.search || '').trim().toLowerCase();
    const filtered = pools.filter((v) => {
      if (form.filterVendor && v.vendorName !== form.filterVendor) return false;
      if (form.filterCompany && v.company !== form.filterCompany) return false;
      if (form.filterPreVendor && !v.preVendor) return false;
      if (q && !`${v.vendorName} ${v.firstPq} ${v.lastPq} ${v.company}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const selectedVendors = form.selectedVendorIds
      .map((vid) => pools.find((v) => v.vendorId === vid))
      .filter(Boolean);

    const headerHtml = renderPageHeader({
      isSticky: true,
      id: 'create-sticky-header',
      style: 'margin-bottom:16px',
      breadcrumb: [
        { label: 'Procurement', iconHtml: icon.home(14), action: 'go-home' },
        { label: 'Purchase Approval', action: 'switch-tab', attrs: 'data-mod="pa" data-tab-id="pa-list"' },
        { label: 'Create New Purchase Approval', isLast: true },
      ],
      titleHtml: `<h1 class="page-title">Create New Purchase Approval</h1>`,
      actionsHtml: `
        <span class="create-sticky-meta">${selectedVendors.length} / 3 vendors selected</span>
        <button class="btn btn-text-primary" data-action="pa-cancel-form" data-tab-id="${esc(tab.id)}">Cancel</button>
        <button class="btn btn-primary" ${selectedVendors.length === 0 ? 'disabled' : ''} data-action="pa-start-comparing" data-tab-id="${esc(tab.id)}">Start Comparing</button>
      `,
    });

    return `
      <div class="screen-content">
        ${headerHtml}

        <div class="pa-vendor-shell">
          <div class="pa-vendor-main">
            <div style="padding:0 24px;margin-bottom:24px">
              <h3 style="margin:0 0 4px 0;font-size:16px;font-weight:700;line-height:24px">Select Your Vendors To Start Quote Comparison</h3>
              <p style="margin:0;font-size:14px;line-height:22px;color:var(--color-text-description)">Select up to 3 vendors to start the comparison</p>
            </div>

            <div style="padding:0 24px;margin-bottom:12px">
              <div class="search-box" style="width:100%;height:40px;border-radius:8px;background:#fff;border-color:var(--color-border)">
                <span style="color:var(--color-text-description);margin-right:8px;display:inline-flex">${icon.search(15)}</span>
                <input type="text" placeholder="Search PQ code, PR form no, PR doc no, item name, item description, item code." value="${esc(form.search)}" data-action="pa-vendor-search" data-tab-id="${esc(tab.id)}" />
              </div>
            </div>

            <div style="padding:0 24px;display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px">
              <span style="font-size:14px;color:var(--color-text-label, rgba(0,0,0,0.65))">Recent Quotation</span>
              <div style="display:flex;align-items:center;gap:8px">
                ${renderAntSelect({
                  id: `pa-vendor-name-${tab.id}`,
                  value: form.filterVendor || '',
                  placeholder: 'Vendor',
                  variant: 'borderless',
                  height: 32,
                  options: [{ value: '', label: 'All Vendors' }, ...pools.map((v) => ({ value: v.vendorName, label: v.vendorName }))],
                  onSelectType: 'pa-vendor-filter-vendor',
                  payload: { tabId: tab.id },
                })}
                ${renderAntSelect({
                  id: `pa-vendor-company-${tab.id}`,
                  value: form.filterCompany || '',
                  placeholder: 'All Company',
                  variant: 'borderless',
                  height: 32,
                  options: [{ value: '', label: 'All Company' }, ...COMPANIES.map((c) => ({ value: c, label: c }))],
                  onSelectType: 'pa-vendor-filter-company',
                  payload: { tabId: tab.id },
                })}
                <label style="display:inline-flex;align-items:center;gap:8px;font-size:14px;cursor:pointer;padding-left:4px">
                  <input type="checkbox" ${form.filterPreVendor ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--color-primary)" data-action="pa-vendor-filter-prevendor" data-tab-id="${esc(tab.id)}" />
                  <span>Pre Vendor</span>
                </label>
              </div>
            </div>

            <div style="border-top:1px solid var(--color-border-secondary);padding:16px 24px;flex:1">
              ${
                filtered.length === 0
                  ? `<div style="padding:48px 16px;text-align:center;color:var(--color-text-description);font-size:14px">No matching vendors found.</div>`
                  : `<div class="vendor-select-grid">
                      ${filtered
                        .map((v) => {
                          const isSel = form.selectedVendorIds.includes(v.vendorId);
                          return `
                            <div class="vendor-pick-card ${isSel ? 'is-selected' : ''}" data-action="pa-toggle-vendor" data-tab-id="${esc(tab.id)}" data-vid="${esc(v.vendorId)}">
                              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                                <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1">
                                  <span class="srv-check-box" style="flex-shrink:0;${isSel ? '' : 'background:#fff;border:1px solid #d9d9d9'}">${isSel ? icon.check(10) : ''}</span>
                                  <div style="font-weight:700;font-size:14px;line-height:22px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(v.vendorName)}</div>
                                </div>
                                ${v.preVendor ? `<span class="pre-vendor-tag">Pre Vendor</span>` : ''}
                              </div>
                              <div style="display:flex;align-items:center;gap:16px;padding-left:28px;margin-top:4px;font-size:12px;line-height:20px;color:var(--color-text-label, rgba(0,0,0,0.65))">
                                <span style="display:inline-flex;align-items:center;gap:4px">${icon.product(14)} ${esc(v.company)}</span>
                                ${v.srv ? `<span>Pre-Service</span>` : ''}
                              </div>
                              <div class="offer-split-box">
                                <div>
                                  <div style="font-size:12px;line-height:20px;color:var(--color-text)">${esc(v.firstPq)}</div>
                                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:2px">
                                    ${renderStatusDot(v.firstOrder || '1st Offer', 'blue', { blackText: true })}
                                    <span style="font-size:14px;font-weight:400;color:var(--color-text)">${fmtMoneyTight(v.firstAmount)}</span>
                                  </div>
                                </div>
                                <div style="border-left:1px dashed var(--color-border-secondary);padding-left:8px">
                                  <div style="font-size:12px;line-height:20px;color:var(--color-text)">${esc(v.lastPq)}</div>
                                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:2px">
                                    ${renderStatusDot(v.lastOrder || '2nd Offer', 'pink', { blackText: true })}
                                    <span style="font-size:14px;font-weight:400;color:var(--color-text)">${fmtMoneyTight(v.lastAmount)}</span>
                                  </div>
                                </div>
                              </div>
                            </div>`;
                        })
                        .join('')}
                    </div>`
              }
            </div>
          </div>

          <div class="pa-vendor-side">
            <h3 style="margin:0 0 12px 0;font-size:14px;font-weight:700;line-height:22px">Selected for Quote Compare</h3>
            ${
              selectedVendors.length === 0
                ? `<div style="padding:36px 12px;text-align:center;color:var(--color-text-description);font-size:13px;border:1px dashed var(--color-border-secondary);border-radius:8px">Select up to 3 vendors on the left to compare quotations.</div>`
                : selectedVendors
                    .map((v) => {
                      const isExpanded = form.expandedSelectedIds?.[v.vendorId] !== false;
                      const offerTab = form.selectedOfferTab?.[v.vendorId] || 'first';
                      const offerPq = offerTab === 'last' ? v.lastPq : v.firstPq;
                      const rawItems = offerTab === 'last' ? v.lastItems : v.firstItems;
                      const offerItems =
                        rawItems && rawItems.length
                          ? rawItems
                          : [
                              {
                                code: 'FI04000001',
                                name: 'Laptop',
                                qty: 1,
                                uom: 'Unit',
                                unitPrice: offerTab === 'last' ? v.lastAmount : v.firstAmount,
                                totalPrice: offerTab === 'last' ? v.lastAmount : v.firstAmount,
                                source: 'Direct',
                              },
                            ];
                      return `
                  <div class="pa-selected-card">
                    <div class="pa-selected-pill" data-action="pa-toggle-sel-detail" data-tab-id="${esc(tab.id)}" data-vid="${esc(v.vendorId)}">
                      <div style="display:flex;align-items:center;gap:12px;min-width:0">
                        <span style="color:var(--color-text-description);display:inline-flex">${icon.grip(12)}</span>
                        <div style="display:flex;align-items:center;gap:8px;min-width:0">
                          <button type="button" class="btn-icon-sm btn-text" style="color:#ff4d4f;width:16px;height:16px" data-action="pa-toggle-vendor" data-tab-id="${esc(tab.id)}" data-vid="${esc(v.vendorId)}" title="Remove vendor">${icon.minusCircle(12)}</button>
                          <span style="font-size:14px;color:var(--color-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(v.vendorName)}</span>
                        </div>
                      </div>
                      <span style="color:var(--color-text-description);display:inline-flex">${isExpanded ? icon.up(11) : icon.down(11)}</span>
                    </div>
                    ${
                      isExpanded
                        ? `<div class="pa-selected-body">
                            <div class="segmented" style="display:grid;grid-template-columns:1fr 1fr;width:100%;margin-bottom:10px">
                              <button type="button" class="segmented-btn ${offerTab === 'first' ? 'is-active' : ''}" data-action="pa-set-sel-offer" data-tab-id="${esc(tab.id)}" data-vid="${esc(v.vendorId)}" data-val="first">1st Offer</button>
                              <button type="button" class="segmented-btn ${offerTab === 'last' ? 'is-active' : ''}" data-action="pa-set-sel-offer" data-tab-id="${esc(tab.id)}" data-vid="${esc(v.vendorId)}" data-val="last">Last Offer</button>
                            </div>
                            <div>
                              ${offerItems
                                .map(
                                  (it) => `
                                <div class="pa-selected-item-row">
                                  <div style="min-width:0;flex:1">
                                    <div style="font-size:13px;line-height:20px">
                                      <strong>${esc(it.name)}</strong>
                                      <span style="color:var(--color-text-secondary);margin-left:6px">× ${it.qty} ${esc(it.uom)}</span>
                                    </div>
                                    <div style="font-size:12px;line-height:18px;display:flex;align-items:center;gap:8px">
                                      <span style="color:var(--color-text-description)">${esc(it.code)}</span>
                                      ${
                                        it.source && it.source !== 'Direct'
                                          ? `<span class="cell-link" data-action="open-detail-link" data-mod="pr" data-id="${esc(it.source)}">${esc(it.source)}</span>`
                                          : `<span style="color:var(--color-text-description)">No-PR</span>`
                                      }
                                    </div>
                                  </div>
                                  <span style="font-size:13px;font-weight:400;color:var(--color-text);white-space:nowrap">${fmtMoney(it.totalPrice ?? Number(it.qty || 1) * Number(it.unitPrice || 0), false)}</span>
                                </div>`
                                )
                                .join('')}
                            </div>
                            <div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--color-border-secondary);display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--color-text-description)">
                              <span>Quote: <span class="cell-link" data-action="open-detail-link" data-mod="pq" data-id="${esc(offerPq)}">${esc(offerPq)}</span></span>
                              <span>Total ${fmtMoneyTight(offerTab === 'last' ? v.lastAmount : v.firstAmount)}</span>
                            </div>
                          </div>`
                        : ''
                    }
                  </div>`;
                    })
                    .join('')
            }
          </div>
        </div>
      </div>
    `;
  }

  // Step 2: Comparison Table
  const vendors = form.compVendors;
  const canSubmit = Boolean((form.justification || '').trim() && form.proManagerName && form.items.length > 0);

  const calcTotals = (v, offer) => {
    const prices = offer === 'first' ? v.firstPrices : v.lastPrices;
    const sub = form.items.reduce((s, it, idx) => s + Number(prices[idx] || 0) * Number(it.qty || 1), 0);
    const disc = v.discountType === 'amount' ? Number(v.discountVal || 0) : v.discountType === 'pct' ? (sub * Number(v.discountVal || 0)) / 100 : 0;
    const vat = ((sub - disc) * Number(v.vatPct || 0)) / 100;
    const total = Math.max(0, sub - disc + vat);
    return { sub, disc, vat, total };
  };

  const awardedSub = form.items.reduce((s, it, idx) => {
    const v = it.awardedVendorIdx >= 0 ? vendors[it.awardedVendorIdx] : null;
    if (!v) return s;
    const p = it.awardedOffer === 'first' ? v.firstPrices[idx] : v.lastPrices[idx];
    return s + Number(p || 0) * Number(it.qty || 1);
  }, 0);
  const totalSavings = form.items.reduce((s, it, idx) => {
    const v = it.awardedVendorIdx >= 0 ? vendors[it.awardedVendorIdx] : null;
    if (!v) return s;
    const p = it.awardedOffer === 'first' ? v.firstPrices[idx] : v.lastPrices[idx];
    return s + (Number(it.previousPrice || 0) - Number(p || 0)) * Number(it.qty || 1);
  }, 0);
  const awardedOfferKeys = new Set(
    form.items.filter((it) => it.awardedVendorIdx >= 0).map((it) => `${it.awardedVendorIdx}:${it.awardedOffer}`)
  );
  const estLogistics = [...awardedOfferKeys].reduce((sum, key) => {
    const [viStr, offer] = key.split(':');
    const v = vendors[Number(viStr)];
    if (!v) return sum;
    const f = offer === 'first' ? Number(v.firstFreight || 0) : Number(v.lastFreight || 0);
    const c = offer === 'first' ? Number(v.firstClearance || 0) : Number(v.lastClearance || 0);
    return sum + f + c;
  }, 0);
  const grandTotal = awardedSub + estLogistics;

  const step2HeaderHtml = renderPageHeader({
    isSticky: true,
    id: 'create-sticky-header',
    style: 'margin-bottom:16px',
    breadcrumb: [
      { label: 'Procurement', iconHtml: icon.home(14), action: 'go-home' },
      { label: 'Purchase Approval', action: 'switch-tab', attrs: 'data-mod="pa" data-tab-id="pa-list"' },
      { label: 'Create New Purchase Approval', isLast: true },
    ],
    titleHtml: `<h1 class="page-title">Create New Purchase Approval</h1>`,
    actionsHtml: `
      <button class="btn btn-text-primary" data-action="pa-cancel-form" data-tab-id="${esc(tab.id)}">Cancel</button>
      <button class="btn btn-primary-outline" data-action="pa-save-draft" data-tab-id="${esc(tab.id)}">${icon.check(13)} Save as Draft</button>
      <button class="btn btn-primary" ${!canSubmit ? 'disabled' : ''} data-action="pa-submit-form" data-tab-id="${esc(tab.id)}">${icon.check(13)} Submit</button>
    `,
  });

  return `
    <div class="screen-content pa-create-step2">
      ${step2HeaderHtml}

      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;flex-wrap:wrap">
        <div class="segmented" style="${vendors.length > 0 ? 'opacity:0.55;cursor:not-allowed' : ''}">
          <button type="button" class="segmented-btn ${form.mode === 'Item' ? 'is-active' : ''}" ${vendors.length > 0 ? 'disabled style="cursor:not-allowed"' : ''} data-action="pa-set-mode" data-tab-id="${esc(tab.id)}" data-mode="Item">Item</button>
          <button type="button" class="segmented-btn ${form.mode === 'Pre-Service' ? 'is-active' : ''}" ${vendors.length > 0 ? 'disabled style="cursor:not-allowed"' : ''} data-action="pa-set-mode" data-tab-id="${esc(tab.id)}" data-mode="Pre-Service">Pre Service</button>
        </div>
        <div style="display:flex;align-items:center;gap:10px">
          ${
            vendors.length < 3
              ? `<button type="button" class="btn btn-text" data-action="pa-open-add-vendor" data-tab-id="${esc(tab.id)}">${icon.plus(13)} Add Third Vendor</button>`
              : `<button type="button" class="btn btn-text" disabled>${icon.plus(13)} Add Third Vendor</button>`
          }
          <button type="button" class="btn btn-text" data-action="pa-unselect-all" data-tab-id="${esc(tab.id)}">${icon.reload(13)} Unselect All</button>
        </div>
      </div>

      <div class="compare-table-wrap" data-scroll-key="pa-compare-create">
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
                <th rowspan="2" style="min-width:110px">Target Price</th>
                <th colspan="${vendors.length}" class="hdr-first-offer">First Offer Unit Price</th>
                <th colspan="${vendors.length}" class="hdr-last-offer">Last Offer Unit Price</th>
                <th rowspan="2" style="min-width:136px">Cost Saving / Unit</th>
                <th rowspan="2" style="min-width:140px">Remark</th>
              </tr>
              <tr>
                ${vendors
                  .map(
                    (v, vi) => `
                  <th style="min-width:136px;text-align:left" class="${form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first') ? 'col-awarded' : ''}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                      <div style="min-width:0;text-align:left">
                        <div style="font-size:11px;color:var(--color-text-description);font-weight:400;line-height:15px">${esc(v.firstPq)}</div>
                        <span class="cell-link" style="font-size:12.5px;display:inline-block;text-align:left;line-height:17px" data-action="pa-open-vendor-menu" data-tab-id="${esc(tab.id)}" data-vidx="${vi}" data-offer="first">${esc(v.vendorName)}</span>
                      </div>
                      <input type="checkbox" ${form.items.length > 0 && form.items.every((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first') ? 'checked' : ''} style="accent-color:var(--color-primary);flex-shrink:0" data-action="pa-award-col" data-tab-id="${esc(tab.id)}" data-vidx="${vi}" data-offer="first" />
                    </div>
                    ${v.preVendor ? `<div style="margin-top:4px"><span class="pre-vendor-tag" style="font-size:10px;padding:1px 6px">Pre Vendor</span></div>` : ''}
                  </th>`
                  )
                  .join('')}
                ${vendors
                  .map(
                    (v, vi) => `
                  <th style="min-width:136px;text-align:left" class="${form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last') ? 'col-awarded' : ''}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                      <div style="min-width:0;text-align:left">
                        <div style="font-size:11px;color:var(--color-text-description);font-weight:400;line-height:15px">${esc(v.lastPq)}</div>
                        <span class="cell-link" style="font-size:12.5px;display:inline-block;text-align:left;line-height:17px" data-action="pa-open-vendor-menu" data-tab-id="${esc(tab.id)}" data-vidx="${vi}" data-offer="last">${esc(v.vendorName)}</span>
                      </div>
                      <input type="checkbox" ${form.items.length > 0 && form.items.every((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last') ? 'checked' : ''} style="accent-color:var(--color-primary);flex-shrink:0" data-action="pa-award-col" data-tab-id="${esc(tab.id)}" data-vidx="${vi}" data-offer="last" />
                    </div>
                    ${v.preVendor ? `<div style="margin-top:4px"><span class="pre-vendor-tag" style="font-size:10px;padding:1px 6px">Pre Vendor</span></div>` : ''}
                  </th>`
                  )
                  .join('')}
              </tr>
            </thead>
            <tbody>
              ${form.items
                .map((it, idx) => {
                  const awV = it.awardedVendorIdx >= 0 ? vendors[it.awardedVendorIdx] : null;
                  const awPrice = awV ? (it.awardedOffer === 'first' ? awV.firstPrices[idx] : awV.lastPrices[idx]) : 0;
                  const saving = awV ? Number(it.previousPrice || 0) - Number(awPrice || 0) : 0;
                  const pct = awV && it.previousPrice ? ((saving / it.previousPrice) * 100).toFixed(2) : '0.00';

                  return `
                    <tr>
                      <td style="text-align:center">${idx + 1}</td>
                      <td>${esc(it.company)}</td>
                      <td><div style="font-size:11px;color:var(--color-text-description)">${esc(it.code)}</div><strong>${esc(it.name)}</strong></td>
                      <td>${esc(it.description)}</td>
                      <td>${it.qty}</td>
                      <td>${esc(it.uom)}</td>
                      <td>${fmtMoneyTight(it.previousPrice)}</td>
                      <td><input class="input" type="number" style="min-width:86px;height:26px;font-size:12.5px;padding:2px 6px" value="${it.targetPrice}" data-action="pa-item-field" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-field="targetPrice" /></td>
                      ${vendors
                        .map((v, vi) => {
                          const isAwarded = it.awardedVendorIdx === vi && it.awardedOffer === 'first';
                          return `
                          <td class="${isAwarded ? 'col-awarded' : ''}">
                            <div style="display:flex;justify-content:space-between;align-items:center">
                              <span>${fmtMoneyTight(v.firstPrices[idx] ?? 0)}</span>
                              <input type="checkbox" ${isAwarded ? 'checked' : ''} style="accent-color:var(--color-primary)" data-action="pa-award-cell" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-vidx="${vi}" data-offer="first" />
                            </div>
                          </td>`;
                        })
                        .join('')}
                      ${vendors
                        .map((v, vi) => {
                          const isAwarded = it.awardedVendorIdx === vi && it.awardedOffer === 'last';
                          return `
                          <td class="${isAwarded ? 'col-awarded' : ''}">
                            <div style="display:flex;justify-content:space-between;align-items:center">
                              <span>${fmtMoneyTight(v.lastPrices[idx] ?? 0)}</span>
                              <input type="checkbox" ${isAwarded ? 'checked' : ''} style="accent-color:var(--color-primary)" data-action="pa-award-cell" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-vidx="${vi}" data-offer="last" />
                            </div>
                          </td>`;
                        })
                        .join('')}
                      <td>
                        <div style="font-size:12px;color:var(--color-text-secondary)">Cost of Saving</div>
                        <div><strong>${fmtMoneyTight(Math.abs(saving))}</strong> <span style="color:${saving >= 0 ? '#52c41a' : '#ff4d4f'};font-size:12px">${saving >= 0 ? '↓' : '↑'} ${Math.abs(Number(pct))}%</span></div>
                      </td>
                      <td><input class="input" style="min-width:115px;height:26px;font-size:12.5px;padding:2px 8px" placeholder="Remark" value="${esc(it.remark || '')}" data-action="pa-item-field" data-tab-id="${esc(tab.id)}" data-idx="${idx}" data-field="remark" /></td>
                    </tr>`;
                })
                .join('')}

              <tr>
                <td colspan="8" style="text-align:right;font-weight:500">Sub Total</td>
                ${vendors.map((v, vi) => `<td class="${form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first') ? 'col-awarded' : ''}">${fmtMoneyTight(calcTotals(v, 'first').sub)}</td>`).join('')}
                ${vendors.map((v, vi) => `<td class="${form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last') ? 'col-awarded' : ''}">${fmtMoneyTight(calcTotals(v, 'last').sub)}</td>`).join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td colspan="8" style="text-align:right;font-weight:500">Discount</td>
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first');
                    const d = calcTotals(v, 'first').disc;
                    return `<td class="${aw ? 'col-awarded' : ''}"><span style="color:var(--color-text-description)">${d > 0 ? `- ${fmtMoneyTight(d)}` : 'No Discount'}</span></td>`;
                  })
                  .join('')}
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last');
                    const d = calcTotals(v, 'last').disc;
                    return `<td class="${aw ? 'col-awarded' : ''}"><span style="color:var(--color-text-description)">${d > 0 ? `- ${fmtMoneyTight(d)}` : 'No Discount'}</span></td>`;
                  })
                  .join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td colspan="8" style="text-align:right;font-weight:500">VAT</td>
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first');
                    const vatVal = calcTotals(v, 'first').vat;
                    return `<td class="${aw ? 'col-awarded' : ''}">${v.vatPct ? `<div>${v.vatPct}%</div><div style="font-size:11px;color:var(--color-text-description)">≈ $ ${vatVal.toLocaleString('en-US', { maximumFractionDigits: 2 })}</div>` : `<span style="color:var(--color-text-description)">No VAT</span>`}</td>`;
                  })
                  .join('')}
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last');
                    const vatVal = calcTotals(v, 'last').vat;
                    return `<td class="${aw ? 'col-awarded' : ''}">${v.vatPct ? `<div>${v.vatPct}%</div><div style="font-size:11px;color:var(--color-text-description)">≈ $ ${vatVal.toLocaleString('en-US', { maximumFractionDigits: 2 })}</div>` : `<span style="color:var(--color-text-description)">No VAT</span>`}</td>`;
                  })
                  .join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td colspan="8" style="text-align:right;font-weight:700">Total</td>
                ${vendors.map((v, vi) => `<td class="${form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first') ? 'col-awarded' : ''}"><strong>${fmtMoneyTight(calcTotals(v, 'first').total)}</strong></td>`).join('')}
                ${vendors.map((v, vi) => `<td class="${form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last') ? 'col-awarded' : ''}"><strong>${fmtMoneyTight(calcTotals(v, 'last').total)}</strong></td>`).join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td colspan="8" style="text-align:right;font-weight:700">Total Awarded Amount</td>
                <td colspan="${vendors.length * 2}" style="font-weight:700">${fmtMoneyTight(awardedSub)}</td>
                <td colspan="2"></td>
              </tr>
              <tr>
                <td colspan="7" rowspan="3" style="text-align:center;font-weight:700">Estimated Logistics Fee</td>
                <td style="text-align:right">
                  <span style="display:inline-flex;align-items:center;gap:6px">
                    <span>Freight</span>
                    <button type="button" class="btn-icon-sm btn-text" style="color:var(--color-text-description);width:18px;height:18px" data-action="pa-toggle-logistics" data-tab-id="${esc(tab.id)}" data-field="showFreightInput" title="${form.showFreightInput ? 'Hide Freight input' : 'Add Freight fee'}">
                      ${form.showFreightInput ? icon.minusCircle(13) : icon.plusSquare(13)}
                    </button>
                  </span>
                </td>
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first');
                    return `<td class="${aw ? 'col-awarded' : ''}">
                      ${
                        form.showFreightInput
                          ? `<input class="input" type="number" min="0" style="width:100%;height:26px;font-size:12.5px" placeholder="$ 0" value="${v.firstFreight || ''}" data-action="pa-vendor-logistics" data-tab-id="${esc(tab.id)}" data-idx="${vi}" data-field="firstFreight" />`
                          : `<span style="color:var(--color-text-description)">${v.firstFreight ? fmtMoneyTight(v.firstFreight) : ''}</span>`
                      }
                    </td>`;
                  })
                  .join('')}
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last');
                    return `<td class="${aw ? 'col-awarded' : ''}">
                      ${
                        form.showFreightInput
                          ? `<input class="input" type="number" min="0" style="width:100%;height:26px;font-size:12.5px" placeholder="$ 0" value="${v.lastFreight || ''}" data-action="pa-vendor-logistics" data-tab-id="${esc(tab.id)}" data-idx="${vi}" data-field="lastFreight" />`
                          : `<span style="color:var(--color-text-description)">${v.lastFreight ? fmtMoneyTight(v.lastFreight) : ''}</span>`
                      }
                    </td>`;
                  })
                  .join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td style="text-align:right">
                  <span style="display:inline-flex;align-items:center;gap:6px">
                    <span>Clearance Agent</span>
                    <button type="button" class="btn-icon-sm btn-text" style="color:var(--color-text-description);width:18px;height:18px" data-action="pa-toggle-logistics" data-tab-id="${esc(tab.id)}" data-field="showClearanceInput" title="${form.showClearanceInput ? 'Hide Clearance Agent input' : 'Add Clearance Agent fee'}">
                      ${form.showClearanceInput ? icon.minusCircle(13) : icon.plusSquare(13)}
                    </button>
                  </span>
                </td>
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first');
                    return `<td class="${aw ? 'col-awarded' : ''}">
                      ${
                        form.showClearanceInput
                          ? `<input class="input" type="number" min="0" style="width:100%;height:26px;font-size:12.5px" placeholder="$ 0" value="${v.firstClearance || ''}" data-action="pa-vendor-logistics" data-tab-id="${esc(tab.id)}" data-idx="${vi}" data-field="firstClearance" />`
                          : `<span style="color:var(--color-text-description)">${v.firstClearance ? fmtMoneyTight(v.firstClearance) : ''}</span>`
                      }
                    </td>`;
                  })
                  .join('')}
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last');
                    return `<td class="${aw ? 'col-awarded' : ''}">
                      ${
                        form.showClearanceInput
                          ? `<input class="input" type="number" min="0" style="width:100%;height:26px;font-size:12.5px" placeholder="$ 0" value="${v.lastClearance || ''}" data-action="pa-vendor-logistics" data-tab-id="${esc(tab.id)}" data-idx="${vi}" data-field="lastClearance" />`
                          : `<span style="color:var(--color-text-description)">${v.lastClearance ? fmtMoneyTight(v.lastClearance) : ''}</span>`
                      }
                    </td>`;
                  })
                  .join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td style="text-align:right;font-weight:700">Est. Awarded Logistics Fee</td>
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'first');
                    const tot = Number(v.firstFreight || 0) + Number(v.firstClearance || 0);
                    return `<td class="${aw ? 'col-awarded' : ''}"><strong>${tot ? fmtMoneyTight(tot) : ''}</strong></td>`;
                  })
                  .join('')}
                ${vendors
                  .map((v, vi) => {
                    const aw = form.items.some((it) => it.awardedVendorIdx === vi && it.awardedOffer === 'last');
                    const tot = Number(v.lastFreight || 0) + Number(v.lastClearance || 0);
                    return `<td class="${aw ? 'col-awarded' : ''}"><strong>${tot ? fmtMoneyTight(tot) : ''}</strong></td>`;
                  })
                  .join('')}
                <td colspan="2"></td>
              </tr>
              <tr style="background:#fafbe8">
                <td colspan="8" style="text-align:right;font-weight:700;font-size:15px">Total Price</td>
                <td colspan="${vendors.length * 2}" style="font-weight:700;font-size:15px">${fmtMoneyTight(grandTotal)}</td>
                <td colspan="2">
                  ${(() => {
                    const awardedPrev = form.items.reduce((s, it) => (it.awardedVendorIdx >= 0 ? s + Number(it.previousPrice || 0) * Number(it.qty || 1) : s), 0);
                    const pct = awardedPrev > 0 ? Math.abs((totalSavings / awardedPrev) * 100).toFixed(2) : '0.00';
                    return `
                      <div style="font-size:12px;color:var(--color-text-description)">Total Cost Saving</div>
                      <strong>${fmtMoneyTight(Math.abs(totalSavings))}</strong>
                      <span style="color:${totalSavings >= 0 ? '#52c41a' : '#ff4d4f'};font-size:12px"> ${totalSavings >= 0 ? '↓' : '↑'} ${pct}%</span>
                    `;
                  })()}
                </td>
              </tr>
              <tr>
                <td colspan="7" rowspan="4" style="text-align:center;font-weight:700">Non-Price Criteria</td>
                <td style="text-align:right">Delivery Lead Time</td>
                ${vendors.map((v) => `<td>${esc(v.leadTime)}</td>`).join('')}
                ${vendors.map((v) => `<td>${esc(v.leadTime)}</td>`).join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td style="text-align:right">Payment Term</td>
                ${vendors.map((v) => `<td>${esc(v.paymentTerm)}</td>`).join('')}
                ${vendors.map((v) => `<td>${esc(v.paymentTerm)}</td>`).join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td style="text-align:right">Warranty</td>
                ${vendors.map((v) => `<td>${esc(v.warranty)}</td>`).join('')}
                ${vendors.map((v) => `<td>${esc(v.warranty)}</td>`).join('')}
                <td colspan="2"></td>
              </tr>
              <tr>
                <td style="text-align:right">Trade Term</td>
                ${vendors.map((v) => `<td>${esc(v.tradeTerm)}</td>`).join('')}
                ${vendors.map((v) => `<td>${esc(v.tradeTerm)}</td>`).join('')}
                <td colspan="2"></td>
              </tr>
            </tbody>
          </table>
        </div>

      <div class="grid-3-resp" style="margin-bottom:16px">
        <div class="info-card">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:8px">Awarded Recommendation and Justification <span style="color:#ff4d4f">*</span></div>
          <textarea class="textarea" style="min-height:92px" placeholder="Share why you think this recommendation makes sense and what justifies it." data-action="pa-form-text" data-tab-id="${esc(tab.id)}" data-field="justification">${esc(form.justification)}</textarea>
        </div>

        <div class="info-card">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:8px">PRO Unit Manager <span style="color:#ff4d4f">*</span></div>
          <div style="font-size:12px;color:var(--color-text-description);margin-bottom:10px">Example : Company OFL, OFL approval</div>
          <div class="ant-radio-group">
            ${PRO_MANAGERS.map((m) => {
              const isSel = form.proManagerName === m.name;
              return `
              <label class="ant-radio-wrapper">
                <span class="ant-radio ${isSel ? 'ant-radio-checked' : ''}">
                  <input type="radio" name="proMgr-${esc(tab.id)}" value="${esc(m.name)}" ${isSel ? 'checked' : ''} data-action="pa-set-manager" data-tab-id="${esc(tab.id)}" />
                  <span class="ant-radio-inner"></span>
                </span>
                <span style="display:flex;flex-direction:column;gap:1px;line-height:1.25">
                  <span>${esc(m.name)}</span>
                  ${m.title ? `<span style="font-size:11px;color:var(--color-text-description)">${esc(m.title)}</span>` : ''}
                </span>
              </label>`;
            }).join('')}
          </div>
        </div>

        <div class="info-card">
          <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:8px">Request's Function Manager</div>
          ${
            form.items.some((it) => it.awardedVendorIdx >= 0)
              ? `<div style="font-size:13px"><strong>ICT (OFL):</strong> 000183 - Seth Pisal Kauv, 000183 - Seth Pisal Kauv</div>`
              : `<div style="font-size:13px;color:var(--color-text-description)">Please select a vendor quotation in the comparison table first.</div>`
          }
        </div>
      </div>

      <div class="upload-zone" data-action="trigger-file-input" data-input-id="pa-file-input-${esc(tab.id)}">
        <input type="file" id="pa-file-input-${esc(tab.id)}" multiple accept=".pdf,.png,.jpg,.jpeg" style="display:none" data-action="pa-upload-files" data-tab-id="${esc(tab.id)}" />
        <img src="${ASSETS.ui.uploadFile}" alt="" />
        <div style="font-weight:700">Upload Attachment</div>
        <div style="font-size:14px;color:var(--color-text-secondary)">Drag and drop here or <span style="color:var(--color-link);text-decoration:underline">Click to choose file</span> (4 MB Max) Support PDF, PNG, JPG.</div>
      </div>
    </div>
  `;
}

export const renderPACreate = renderPAFormPage;
