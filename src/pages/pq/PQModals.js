import { esc, icon, fmtMoney } from '../../icons.js';
import { COMPANIES, CATALOG_ITEMS, ITEM_CATEGORIES, PROCUREMENT_CATEGORIES } from '../../data/seed.js';
import { state, getRecord } from '../../store.js';
import { renderAntSelect, renderAdvDateRangeTrigger } from '../../components/shell.js';

export function renderPQPRPickerModal(modal) {
  const picker = modal.picker;
  const approvedPRs = state.prs.filter((p) => p.status === 'Approved' && p.items.length > 0);
  const q = (picker.search || '').trim().toLowerCase();
  const prCatSelected = Array.isArray(picker.prCategory) ? picker.prCategory.filter(Boolean) : [];
  const filteredPRs = approvedPRs.filter((p) => {
    if (picker.company && p.bu !== picker.company) return false;
    if (picker.func && p.func !== picker.func) return false;
    if (prCatSelected.length > 0 && !prCatSelected.includes(p.category)) return false;
    if (picker.dateFrom && (!p.requestedDate || p.requestedDate < picker.dateFrom)) return false;
    if (picker.dateTo && (!p.requestedDate || p.requestedDate > picker.dateTo)) return false;
    if (q) {
      const itemText = (p.items || []).map((it) => `${it.name || ''} ${it.code || ''} ${it.description || ''}`).join(' ');
      if (!`${p.code} ${p.requester} ${p.bu} ${itemText}`.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  if (!picker.activePrId && filteredPRs.length) picker.activePrId = filteredPRs[0].id;
  const activePR = filteredPRs.find((p) => p.id === picker.activePrId) || filteredPRs[0];

  const selectedByPr = {};
  for (const s of picker.selected) {
    if (!selectedByPr[s.source]) selectedByPr[s.source] = [];
    selectedByPr[s.source].push(s);
  }

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:1000px">
        <div class="modal-header">
          <h3 class="modal-title">Add PR or Items</h3>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body">
          <div class="picker-modal-body">
            <div class="picker-left">
              <div class="picker-left-top">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                  <div class="segmented">
                    <button type="button" class="segmented-btn ${picker.kind === 'PR' ? 'is-active' : ''}" data-action="pq-picker-kind" data-kind="PR">PR</button>
                    <button type="button" class="segmented-btn ${picker.kind === 'Items' ? 'is-active' : ''}" data-action="pq-picker-kind" data-kind="Items">Items</button>
                  </div>
                </div>
                ${(() => {
                  const activeCat = picker.category || 'Items';
                  const activeCatObj = ITEM_CATEGORIES.find((c) => c.id === activeCat);
                  const itemSubCats =
                    activeCat === 'Items'
                      ? [...new Set(ITEM_CATEGORIES.flatMap((c) => c.subCategories || []))]
                      : activeCatObj?.subCategories || [];
                  return `
                <div style="display:flex;align-items:center;gap:8px;width:100%">
                  <div class="search-box" style="flex:1;background:#fff;border-color:var(--color-border)">
                    <span style="color:var(--color-text-description);margin-right:6px;display:inline-flex">${icon.search(14)}</span>
                    <input type="text" placeholder="${picker.kind === 'PR' ? 'Search PR code, requester, or item name' : 'Search item name or code'}" value="${esc(picker.search)}" data-action="pq-picker-search" />
                  </div>
                  ${
                    picker.kind !== 'PR' && itemSubCats.length > 0
                      ? renderAntSelect({
                          id: 'pq-picker-subcat',
                          value: picker.subCategory || '',
                          placeholder: 'All Sub-Categories',
                          options: [{ value: '', label: 'All Sub-Categories' }, ...itemSubCats.map((s) => ({ value: s, label: s }))],
                          variant: 'outlined',
                          onSelectType: 'picker-set-subcat',
                          payload: {},
                          style: 'min-width:170px',
                        })
                      : ''
                  }
                </div>`;
                })()}
                ${
                  picker.kind === 'PR'
                    ? `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
                        ${renderAntSelect({
                          id: 'pq-picker-company',
                          value: picker.company,
                          placeholder: 'All BU',
                          options: [{ value: '', label: 'All BU' }, ...COMPANIES.map((c) => ({ value: c, label: c }))],
                          variant: 'outlined',
                          onSelectType: 'pq-picker-filter',
                          payload: { key: 'company' },
                          style: 'min-width:105px',
                        })}
                        ${renderAntSelect({
                          id: 'pq-picker-category',
                          value: picker.prCategory || [],
                          placeholder: 'All Categories',
                          options: [{ value: '', label: 'All Categories' }, ...PROCUREMENT_CATEGORIES.map((c) => ({ value: c.id, label: c.label }))],
                          variant: 'outlined',
                          multiple: true,
                          onSelectType: 'pq-picker-filter',
                          payload: { key: 'prCategory' },
                          style: 'min-width:140px',
                        })}
                        <button type="button" class="date-range-trigger is-outlined ${picker.dateFrom || picker.dateTo ? 'is-active' : ''}" data-action="pq-picker-open-date-range">
                          <span>${picker.dateFrom || picker.dateTo ? `${picker.dateFrom || '...'} → ${picker.dateTo || '...'}` : 'Requested Date Range'}</span>
                          <span style="color:var(--color-text-description);display:inline-flex">${icon.calendar(14)}</span>
                        </button>
                      </div>`
                    : ''
                }
              </div>

              ${
                picker.kind === 'PR'
                  ? `<div class="picker-left-split" style="grid-template-columns:210px 1fr">
                      <div class="picker-cats" data-scroll-key="pq-picker-cats">
                        ${filteredPRs
                          .map((p) => {
                            const hasSel = picker.selected.some((s) => s.source === p.code);
                            return `
                            <button type="button" class="picker-cat-item ${activePR?.id === p.id ? 'is-active' : ''}" style="flex-direction:column;align-items:flex-start;gap:2px" data-action="pq-picker-select-pr" data-id="${esc(p.id)}">
                              <div style="display:flex;justify-content:space-between;width:100%;font-weight:600">
                                <span>${esc(p.code)}</span>
                                ${hasSel ? `<span style="color:var(--color-primary)">${icon.check(11)}</span>` : ''}
                              </div>
                              <div style="font-size:12px;color:var(--color-text-description)">${esc(p.requester)} • ${esc(p.bu)}</div>
                            </button>`;
                          })
                          .join('')}
                      </div>
                      <div class="picker-list" data-scroll-key="pq-picker-list">
                        ${
                          !activePR
                            ? `<div style="padding:32px;text-align:center;color:var(--color-text-description)">No Approved PRs found.</div>`
                            : (() => {
                                const allSel =
                                  activePR.items.length > 0 &&
                                  activePR.items.every((it) => picker.selected.some((s) => s._key === `${activePR.code}::${it.id}`));
                                return `
                            <div class="picker-group-hdr" style="display:flex;justify-content:space-between;align-items:center">
                              <span style="display:inline-flex;align-items:center;gap:6px">
                                <strong>${esc(activePR.code)}</strong>
                                <button type="button" class="btn-icon-sm btn-text" style="color:#8c8c8c" data-action="pq-picker-quickview" data-mod="pr" data-id="${esc(activePR.id)}" title="Quick View ${esc(activePR.code)}">${icon.eye(14)}</button>
                              </span>
                              <button type="button" class="btn-text-primary" style="border:none;background:transparent;cursor:pointer;font-size:13px" data-action="pq-picker-select-all-pr" data-pr-id="${esc(activePR.id)}">${allSel ? 'Deselect all' : 'Select all'} ${icon.check(11)}</button>
                            </div>
                            ${activePR.items
                              .map((it) => {
                                const key = `${activePR.code}::${it.id}`;
                                const checked = picker.selected.some((s) => s._key === key);
                                return `
                                  <div class="picker-item-row ${checked ? 'is-selected' : ''}" data-action="pq-picker-toggle-pr-item" data-pr-id="${esc(activePR.id)}" data-item-id="${esc(it.id)}">
                                    <div style="flex:1;min-width:0">
                                      <div><strong>${esc(it.name)}</strong> <span style="color:var(--color-text-secondary)">× ${it.qty} ${esc(it.uom)}</span></div>
                                      <div style="font-size:12px;color:var(--color-text-description)">${esc(it.code)} &nbsp; Est. Unit Price <strong>${fmtMoney(it.unitPrice, false)}</strong></div>
                                    </div>
                                    <input type="checkbox" ${checked ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--color-primary);cursor:pointer;flex-shrink:0" />
                                  </div>`;
                              })
                              .join('')}`;
                              })()
                        }
                      </div>
                    </div>`
                  : (() => {
                      const activeCat = picker.category || 'Items';
                      const catFiltered = CATALOG_ITEMS.filter((it) => {
                        if (activeCat && activeCat !== 'Items' && it.category !== activeCat) return false;
                        if (picker.subCategory && it.subCategory !== picker.subCategory) return false;
                        if (q && !`${it.name} ${it.code} ${it.category} ${it.subCategory || ''}`.toLowerCase().includes(q)) return false;
                        return true;
                      });
                      const groups = {};
                      for (const it of catFiltered) {
                        if (!groups[it.category]) groups[it.category] = [];
                        groups[it.category].push(it);
                      }
                      return `
                    <div class="picker-left-split">
                      <div class="picker-cats" data-scroll-key="pq-picker-cats">
                        ${ITEM_CATEGORIES.map(
                          (cat) => `
                          <button type="button" class="picker-cat-item ${activeCat === cat.id ? 'is-active' : ''}" data-action="pq-picker-set-cat" data-cat="${esc(cat.id)}">
                            ${activeCat === cat.id ? `<span>${icon.check(11)}</span>` : ''}
                            <span>${esc(cat.label)}</span>
                          </button>`
                        ).join('')}
                      </div>
                      <div class="picker-list" data-scroll-key="pq-picker-list">
                        ${
                          Object.keys(groups).length === 0
                            ? `<div style="padding:32px;text-align:center;color:var(--color-text-description)">No matching items found.</div>`
                            : Object.entries(groups)
                                .map(
                                  ([cat, list]) => `
                              <div class="picker-group-hdr">${esc(cat)}</div>
                              ${list
                                .map(
                                  (it) => `
                                <div class="picker-item-row" data-action="pq-picker-add-direct" data-code="${esc(it.code)}">
                                  <div style="flex:1;min-width:0">
                                    <div style="font-weight:700">${esc(it.name)}</div>
                                    <div style="display:flex;gap:18px;font-size:12px;color:var(--color-text-description);margin-top:2px">
                                      <span>${esc(it.code)}</span>
                                      <span>Last Purchase Price <strong style="color:var(--color-text)">${fmtMoney(it.price, false)}</strong></span>
                                      <span>UoM <strong style="color:var(--color-text)">${esc(it.uom)}</strong></span>
                                    </div>
                                    ${
                                      it.desc || it.description
                                        ? `<div style="font-size:11px;color:var(--color-text-description);text-transform:uppercase;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(it.desc || it.description)}</div>`
                                        : ''
                                    }
                                  </div>
                                  <button type="button" class="btn-icon-sm btn-text" style="color:var(--color-primary)" data-action="pq-picker-add-direct" data-code="${esc(it.code)}" title="Add item">${icon.plusCircle(18)}</button>
                                </div>`
                                )
                                .join('')}`
                                )
                                .join('')
                        }
                      </div>
                    </div>`;
                    })()
              }
            </div>

            <div class="picker-right">
              <div style="font-weight:700;font-size:15px;margin-bottom:10px">Selected for Quotation (${picker.selected.length})</div>
              <div style="flex:1;overflow-y:auto" data-scroll-key="pq-picker-right">
                ${
                  picker.selected.length === 0
                    ? `<div style="padding:40px 12px;text-align:center;color:var(--color-text-description);font-size:13px">Select items from an Approved PR or No-PR Catalog.</div>`
                    : Object.entries(selectedByPr)
                        .map(
                          ([src, list]) => `
                      <div style="border:1px solid var(--color-border-secondary);border-radius:8px;padding:10px;margin-bottom:10px">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-weight:700;font-size:13px">
                          <span>${esc(src)}</span>
                          <button type="button" class="btn-icon-sm btn-text" style="color:#ff4d4f" data-action="pq-picker-remove-src" data-src="${esc(src)}">${icon.minusCircle(14)}</button>
                        </div>
                        ${list
                          .map(
                            (it) => `
                          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12.5px;padding:6px 0;border-top:1px solid var(--color-border-secondary)">
                            <div style="flex:1;min-width:0"><strong>${esc(it.name)}</strong> × ${it.qty} ${esc(it.uom)}<br/><small style="color:var(--color-text-description)">${esc(it.code)}</small></div>
                            <div style="color:var(--color-text-secondary);white-space:nowrap">Est. ${fmtMoney(it.unitPrice, false)}</div>
                            <button type="button" class="btn-icon-sm btn-text" style="color:var(--color-text-description);flex-shrink:0" data-action="pq-picker-remove-item" data-key="${esc(it._key)}" title="Remove item">${icon.close(11)}</button>
                          </div>`
                          )
                          .join('')}
                      </div>`
                        )
                        .join('')
                }
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-primary" data-action="pq-picker-commit">Added to Quotation</button>
        </div>
      </div>
    </div>
  `;
}

export function renderPQSelectModal(modal) {
  const pq = getRecord('pq', modal.id);
  if (!pq) return '';
  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:576px">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">Select ${esc(pq.quoteNo)}?</h3>
            <p class="modal-subtitle">Selected will makes it available for PO and skips the PA.</p>
          </div>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body">
          <div class="form-field" style="margin-bottom:0">
            <label class="form-label"><span class="req">*</span> Comment</label>
            <textarea class="textarea" style="min-height:110px" maxlength="500" placeholder="Provide a reason for the select decision." data-action="pq-select-comment">${esc(modal.comment || '')}</textarea>
            <div class="field-meta"><span>${(modal.comment || '').length}/500</span></div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" data-action="close-modal">Cancel</button>
          <button type="button" class="btn btn-primary" data-action="pq-submit-select">Select</button>
        </div>
      </div>
    </div>
  `;
}

export function renderPQAdvFilterModal(advMenu) {
  const draft = advMenu.draft;
  const vendors = [...new Set(state.pqs.map((q) => q.vendorName))].sort();
  const sources = [...new Set(state.pqs.map((q) => q.source))].sort();
  const creators = [...new Set(state.pqs.map((q) => q.createdBy))].sort();
  const width = 460;
  const left = Math.max(12, Math.min(window.innerWidth - width - 16, advMenu.x));
  const top = Math.max(40, Math.min(window.innerHeight - 440, advMenu.y));

  return `
    <div class="adv-filter-popover" id="adv-filter-popover" style="top:${top}px;left:${left}px;width:${width}px">
      <div class="modal-header">
        <div>
          <h3 class="modal-title">Advanced Filter</h3>
          <p class="modal-subtitle">Select and find the exact quote</p>
        </div>
        <button class="btn-icon-sm btn-text" data-action="close-adv-filter">${icon.close(14)}</button>
      </div>
      <div class="modal-body">
        <div class="adv-box">
          <span style="color:var(--color-text-description)">Find that quotation where</span>
          ${renderAntSelect({
            id: 'adv-pq-vendor',
            value: draft.vendor,
            placeholder: 'Vendor',
            options: [{ value: '', label: 'All Vendors' }, ...vendors.map((v) => ({ value: v, label: v }))],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'vendor' },
            style: 'min-width:130px',
          })}
          <span style="color:var(--color-text-description)">is a</span>
          ${renderAntSelect({
            id: 'adv-pq-vtype',
            value: draft.vendorType,
            placeholder: 'Vendor Type',
            options: [
              { value: '', label: 'All Types' },
              { value: 'SAP Vendor', label: 'SAP Vendor' },
              { value: 'Pre Vendor', label: 'Pre Vendor' },
            ],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'vendorType' },
            style: 'min-width:120px',
          })}
          <span style="color:var(--color-text-description)">was quoting on</span>
          ${renderAntSelect({
            id: 'adv-pq-source',
            value: draft.source,
            placeholder: 'Source',
            options: [{ value: '', label: 'All Sources' }, ...sources.map((s) => ({ value: s, label: s }))],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'source' },
            style: 'min-width:110px',
          })}
          <span style="color:var(--color-text-description)">for</span>
          ${renderAntSelect({
            id: 'adv-pq-company',
            value: draft.company,
            placeholder: 'Company',
            options: [{ value: '', label: 'All BU' }, ...COMPANIES.map((c) => ({ value: c, label: c }))],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'company' },
            style: 'min-width:100px',
          })}
        </div>

        <div style="font-size:12px;color:var(--color-text-description);margin-bottom:10px">Only add any of the following if you can</div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
          <span style="color:var(--color-text-description)">The quotation was</span>
          ${renderAntSelect({
            id: 'adv-pq-creator',
            value: draft.createdBy,
            placeholder: 'Created by',
            options: [{ value: '', label: 'Anyone' }, ...creators.map((c) => ({ value: c, label: c }))],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'createdBy' },
            style: 'min-width:125px',
          })}
          <span style="color:var(--color-text-description)">, its status is</span>
          ${renderAntSelect({
            id: 'adv-pq-status',
            value: draft.status,
            placeholder: 'Quote status',
            options: [{ value: '', label: 'All Statuses' }, ...['Pending', 'In Progress', 'Selected', 'Rejected', 'Voided'].map((s) => ({ value: s, label: s }))],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'status' },
            style: 'min-width:120px',
          })}
          <span style="color:var(--color-text-description)">issued date</span>
          ${renderAdvDateRangeTrigger({
            mod: 'pq',
            from: draft.dateFrom || '',
            to: draft.dateTo || '',
            fromKey: 'dateFrom',
            toKey: 'dateTo',
          })}
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-text" data-action="adv-filter-reset" data-mod="pq">Reset</button>
        <button type="button" class="btn btn-primary" data-action="adv-filter-apply" data-mod="pq">Find</button>
      </div>
    </div>
  `;
}

export function renderPQAddAddressModal(m) {
  const d = m.draft || {};
  const provinces = ['Phnom Penh', 'Kandal', 'Siem Reap', 'Battambang', 'Preah Sihanouk', 'Kampong Cham'];
  const districts = d.province ? ['Chamkar Mon', 'Daun Penh', 'Toul Kok', 'Meanchey', 'Sen Sok', 'Chroy Changvar'] : [];
  const communes = d.district ? ['Tumnob Tuek', 'Boeung Keng Kang I', 'Depo I', 'Tuek Thla', 'Phsar Thmei'] : [];
  const villages = d.commune ? ['Village 1', 'Village 2', 'Village 3', 'Village 4'] : [];
  return `
    <div class="modal-backdrop">
      <div class="modal-card" style="width:740px">
        <div class="modal-header">
          <span>Add address</span>
          <button class="modal-close" data-action="close-modal">${icon.close(16)}</button>
        </div>
        <div class="modal-body" style="padding-top:14px">
          <div class="form-field" style="max-width:240px">
            <label class="form-label"><span class="req">*</span> Country</label>
            ${renderAntSelect({
              id: 'pq-addr-country',
              value: d.country || 'Cambodia',
              options: ['Cambodia', 'Thailand', 'Vietnam', 'Singapore'].map((c) => ({ value: c, label: c })),
              variant: 'outlined',
              onSelectType: 'pq-addr-select',
              payload: { field: 'country' },
              style: 'width:100%',
            })}
          </div>

          <div style="font-weight:600;font-size:14px;margin:4px 0 12px 0">Address (Latin)</div>

          <div style="display:grid;grid-template-columns:1fr 1fr 2fr;gap:12px">
            <div class="form-field">
              <label class="form-label">House #</label>
              <input class="input" placeholder="Please enter" value="${esc(d.houseNo || '')}" data-action="pq-add-address-field" data-field="houseNo" />
            </div>
            <div class="form-field">
              <label class="form-label">Street #</label>
              <input class="input" placeholder="Please enter" value="${esc(d.streetNo || '')}" data-action="pq-add-address-field" data-field="streetNo" />
            </div>
            <div class="form-field">
              <label class="form-label">Street name</label>
              <input class="input" placeholder="Please enter" value="${esc(d.streetName || '')}" data-action="pq-add-address-field" data-field="streetName" />
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px">
            <div class="form-field">
              <label class="form-label"><span class="req">*</span> Province</label>
              ${renderAntSelect({
                id: 'pq-addr-province',
                value: d.province || '',
                placeholder: 'Choose province',
                mutedPlaceholder: true,
                options: [{ value: '', label: 'Choose province' }, ...provinces.map((p) => ({ value: p, label: p }))],
                variant: 'outlined',
                onSelectType: 'pq-addr-select',
                payload: { field: 'province' },
                style: 'width:100%',
              })}
            </div>
            <div class="form-field">
              <label class="form-label"><span class="req">*</span> District</label>
              ${renderAntSelect({
                id: 'pq-addr-district',
                value: d.district || '',
                placeholder: '—',
                mutedPlaceholder: true,
                disabled: !d.province,
                options: [{ value: '', label: '—' }, ...districts.map((x) => ({ value: x, label: x }))],
                variant: 'outlined',
                onSelectType: 'pq-addr-select',
                payload: { field: 'district' },
                style: 'width:100%',
              })}
            </div>
            <div class="form-field">
              <label class="form-label"><span class="req">*</span> Commune</label>
              ${renderAntSelect({
                id: 'pq-addr-commune',
                value: d.commune || '',
                placeholder: '—',
                mutedPlaceholder: true,
                disabled: !d.district,
                options: [{ value: '', label: '—' }, ...communes.map((x) => ({ value: x, label: x }))],
                variant: 'outlined',
                onSelectType: 'pq-addr-select',
                payload: { field: 'commune' },
                style: 'width:100%',
              })}
            </div>
            <div class="form-field">
              <label class="form-label">Village</label>
              ${renderAntSelect({
                id: 'pq-addr-village',
                value: d.village || '',
                placeholder: '—',
                mutedPlaceholder: true,
                disabled: !d.commune,
                options: [{ value: '', label: '—' }, ...villages.map((x) => ({ value: x, label: x }))],
                variant: 'outlined',
                onSelectType: 'pq-addr-select',
                payload: { field: 'village' },
                style: 'width:100%',
              })}
            </div>
          </div>

          <div style="margin:4px 0 12px 0">
            <button type="button" class="btn btn-text" style="padding:0;height:auto;font-size:13px;color:var(--color-text);gap:6px" data-action="pq-add-address-toggle-dir">
              ${icon.down(11)}
              <span>Directions and map location (optional)</span>
            </button>
          </div>

          ${
            d.showDirections !== false
              ? `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
              <div class="form-field">
                <label class="form-label">Landmark</label>
                <input class="input" placeholder="e.g. Opposite the Central Market" value="${esc(d.landmark || '')}" data-action="pq-add-address-field" data-field="landmark" />
              </div>
              <div class="form-field">
                <label class="form-label">Directions</label>
                <input class="input" placeholder="Please enter" value="${esc(d.directions || '')}" data-action="pq-add-address-field" data-field="directions" />
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr 2fr;gap:12px">
              <div class="form-field" style="margin-bottom:0">
                <label class="form-label">Latitude</label>
                <input class="input" placeholder="Please enter" value="${esc(d.latitude || '')}" data-action="pq-add-address-field" data-field="latitude" />
              </div>
              <div class="form-field" style="margin-bottom:0">
                <label class="form-label">Longitude</label>
                <input class="input" placeholder="Please enter" value="${esc(d.longitude || '')}" data-action="pq-add-address-field" data-field="longitude" />
              </div>
            </div>`
              : ''
          }
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-default" data-action="close-modal">Cancel</button>
          <button type="button" class="btn btn-primary" data-action="pq-submit-add-address">Add</button>
        </div>
      </div>
    </div>
  `;
}
