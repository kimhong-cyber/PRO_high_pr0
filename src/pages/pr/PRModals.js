import { esc, icon, fmtMoney, format12hTime, sanitizeRichHtml, stripRichHtml } from '../../icons.js';
import { COMPANIES, ITEM_CATEGORIES, CATALOG_ITEMS, PRESERVICE_TEMPLATES, PRO_MANAGERS, PROCUREMENT_OFFICERS, PROCUREMENT_CATEGORIES } from '../../data/seed.js';
import { state, getRecord } from '../../store.js';
import { renderStatusDot, renderAntSelect, renderAdvDateRangeTrigger } from '../../components/shell.js';
import { ensurePRFormState } from './PRFormPage.js';

export function renderPRItemPickerModal(modal) {
  const tabId = modal.tabId;
  const form = ensurePRFormState(tabId);
  const picker = modal.picker;

  const isPreServiceMode = form.mode === 'Pre-Service';
  const sourceList = isPreServiceMode
    ? PRESERVICE_TEMPLATES
    : CATALOG_ITEMS.filter((it) => (picker.kind === 'Service' ? it.kind === 'Service' : it.kind === 'Item'));

  const activeCatObj = ITEM_CATEGORIES.find((c) => c.id === picker.category);
  const subCats = !isPreServiceMode && activeCatObj?.subCategories ? activeCatObj.subCategories : [];
  const q = (picker.search || '').trim().toLowerCase();
  const filtered = sourceList.filter((it) => {
    if (!isPreServiceMode && picker.category && picker.category !== 'Items' && it.category !== picker.category) return false;
    if (!isPreServiceMode && picker.subCategory && it.subCategory !== picker.subCategory) return false;
    if (q && !`${it.name} ${it.code} ${it.category} ${it.subCategory || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const groups = {};
  for (const it of filtered) {
    if (!groups[it.category]) groups[it.category] = [];
    groups[it.category].push(it);
  }

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:1000px">
        <div class="modal-header">
          <h3 class="modal-title">${isPreServiceMode ? 'Select Pre-Service (Not Recorded in SAP)' : 'Select Item'}</h3>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body">
          <div class="picker-modal-body">
            <div class="picker-left">
              <div class="picker-left-top">
                ${
                  !isPreServiceMode
                    ? `<div class="segmented" style="align-self:flex-start">
                        <button type="button" class="segmented-btn ${picker.kind === 'Item' ? 'is-active' : ''}" data-action="picker-set-kind" data-kind="Item">Item</button>
                        <button type="button" class="segmented-btn ${picker.kind === 'Service' ? 'is-active' : ''}" data-action="picker-set-kind" data-kind="Service">Service</button>
                      </div>`
                    : `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                        <span style="font-size:13px;color:var(--color-text-secondary)">Choose a Pre-Service template or add a custom service line:</span>
                        <button type="button" class="btn btn-primary-outline" style="height:28px;font-size:13px" data-action="picker-add-custom-preservice">+ Add Custom Pre-Service</button>
                      </div>`
                }
                <div style="display:flex;align-items:center;gap:8px;width:100%">
                  <div class="search-box" style="flex:1;background:#fff;border-color:var(--color-border)">
                    <span style="color:var(--color-text-description);margin-right:6px;display:inline-flex">${icon.search(14)}</span>
                    <input type="text" placeholder="Search items or Service" value="${esc(picker.search)}" data-action="picker-search" />
                  </div>
                  ${
                    subCats.length > 1
                      ? renderAntSelect({
                          id: 'pr-picker-subcat',
                          value: picker.subCategory || '',
                          placeholder: 'All Sub-Categories',
                          options: [{ value: '', label: 'All Sub-Categories' }, ...subCats.map((s) => ({ value: s, label: s }))],
                          variant: 'outlined',
                          onSelectType: 'picker-set-subcat',
                          payload: {},
                          style: 'min-width:170px',
                        })
                      : ''
                  }
                </div>
              </div>

              <div class="picker-left-split" style="${isPreServiceMode ? 'grid-template-columns:1fr' : ''}">
                ${
                  !isPreServiceMode
                    ? `<div class="picker-cats" data-scroll-key="pr-picker-cats">
                        ${ITEM_CATEGORIES.map(
                          (cat) => `
                          <button type="button" class="picker-cat-item ${picker.category === cat.id ? 'is-active' : ''}" data-action="picker-set-cat" data-cat="${esc(cat.id)}">
                            ${picker.category === cat.id ? `<span>${icon.check(11)}</span>` : ''}
                            <span>${esc(cat.label)}</span>
                          </button>`
                        ).join('')}
                      </div>`
                    : ''
                }
                <div class="picker-list" data-scroll-key="pr-picker-list">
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
                          <div class="picker-item-row" data-action="picker-add-item" data-code="${esc(it.code)}">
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
                            <button type="button" class="btn-icon-sm btn-text" style="color:var(--color-primary)" data-action="picker-add-item" data-code="${esc(it.code)}" title="Add item">
                              ${icon.plusCircle(18)}
                            </button>
                          </div>`
                          )
                          .join('')}`
                          )
                          .join('')
                  }
                </div>
              </div>
            </div>

            <div class="picker-right">
              <div style="font-weight:700;font-size:15px;margin-bottom:10px">Added Item (${picker.selected.length})</div>
              <div style="flex:1;overflow-y:auto" data-scroll-key="pr-picker-right">
                ${
                  picker.selected.length === 0
                    ? `<div style="padding:40px 12px;text-align:center;color:var(--color-text-description);font-size:13px">Select items or click + to add them to this requisition.</div>`
                    : picker.selected
                        .map(
                          (it, idx) => `
                      <div class="added-item-pill">
                        <span style="color:var(--color-text-description)">${icon.grip(14)}</span>
                        <div style="flex:1;min-width:0">
                          <div style="font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(it.name)}</div>
                          <div style="font-size:12px;color:var(--color-text-description)">${esc(it.code)}</div>
                        </div>
                        <div class="qty-stepper">
                          <input type="number" min="1" value="${it.qty}" data-action="picker-sel-qty" data-idx="${idx}" />
                        </div>
                        <button type="button" class="btn-icon-sm btn-text" data-action="picker-remove-sel" data-idx="${idx}">${icon.close(11)}</button>
                      </div>`
                        )
                        .join('')
                }
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-primary" data-action="picker-commit-pr">Added to PR</button>
        </div>
      </div>
    </div>
  `;
}

export function renderPRApprovalModal(modal) {
  const pr = getRecord('pr', modal.id);
  if (!pr) return '';
  const isReject = modal.mode === 'reject';

  return `
    <div class="modal-backdrop" data-action="close-modal-backdrop">
      <div class="modal-card" style="width:576px">
        <div class="modal-header">
          <h3 class="modal-title">${isReject ? `${esc(pr.code)} Approval` : `Propose ${esc(pr.code)}`}</h3>
          <button class="btn-icon-sm btn-text" data-action="close-modal">${icon.close(14)}</button>
        </div>
        <div class="modal-body">
          <div class="segmented" style="margin-bottom:14px">
            <button type="button" class="segmented-btn ${modal.tab === 'approval' ? 'is-active' : ''}" data-action="approval-modal-tab" data-tab="approval">Approval</button>
            <button type="button" class="segmented-btn ${modal.tab === 'activities' ? 'is-active' : ''}" data-action="approval-modal-tab" data-tab="activities">Activities</button>
          </div>

          ${
            modal.tab === 'approval'
              ? `<div class="info-card" style="margin-bottom:14px">
                  <div class="info-k info-k-bar" style="font-weight:700;margin-bottom:6px">Summary</div>
                  <div>${esc(pr.reason)}</div>
                </div>`
              : `<div style="max-height:240px;overflow-y:auto;margin-bottom:14px">
                  ${pr.activities
                    .map(
                      (act) => `
                    <div class="activity-card">
                      ${act.status ? `<div style="margin-bottom:4px">${renderStatusDot(act.status)}</div>` : ''}
                      <div class="activity-title">${esc(act.title)}</div>
                      <div class="activity-meta">
                        <span>${esc(act.actor)} - ${esc(act.role)}</span>
                        <span>${icon.calendar(12)} ${esc(act.time)}</span>
                      </div>
                      <div class="activity-comment">${icon.arrowRightCircle(14)} <span>${esc(act.comment)}</span></div>
                    </div>`
                    )
                    .join('')}
                </div>`
          }

          <div class="form-field" style="margin-bottom:0">
            <label class="form-label"><span class="req">*</span> Approval Comment</label>
            <textarea class="textarea" style="min-height:110px" maxlength="500" placeholder="${isReject ? 'Provide rejection reason...' : 'Check and Approved'}" data-action="approval-modal-comment">${esc(modal.comment || '')}</textarea>
            <div class="field-meta"><span>${(modal.comment || '').length}/500</span></div>
          </div>
        </div>
        <div class="modal-footer" style="justify-content:space-between">
          <div>
            <input type="file" id="approval-modal-file" style="display:none" multiple data-action="approval-modal-files" />
            <button type="button" class="btn" style="border-style:dashed" data-action="trigger-file-input" data-input-id="approval-modal-file">
              ${icon.upload(14)} Add File ${modal.files?.length ? `(${modal.files.length})` : ''}
            </button>
          </div>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn" data-action="close-modal">Cancel</button>
            <button type="button" class="btn ${isReject ? 'btn-danger' : 'btn-primary'}" data-action="pr-submit-approval">${isReject ? 'Reject' : 'Propose'}</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderPRAdvFilterModal(advMenu) {
  const draft = advMenu.draft;
  const requesters = [...new Set(state.prs.map((p) => p.requester))].sort();
  const categories = PROCUREMENT_CATEGORIES.map((c) => c.label);
  const sourcingStatuses = [
    'Drafted',
    'Waiting for Approval',
    'PR Rejected',
    'PR Closed',
    'Pending Assignment',
    'Prepare to Quote',
    'Waiting for Requester',
    'Quoting',
    'PA in Progress',
    'PO in Progress',
    'PO Issued',
  ];
  const width = 560;
  const left = Math.max(12, Math.min(window.innerWidth - width - 16, advMenu.x));
  const top = Math.max(40, Math.min(window.innerHeight - 460, advMenu.y));

  return `
    <div class="adv-filter-popover" id="adv-filter-popover" style="top:${top}px;left:${left}px;width:${width}px">
      <div class="modal-header">
        <div>
          <h3 class="modal-title">Advanced Filter</h3>
          <p class="modal-subtitle">Filter Purchase Requisitions by table columns</p>
        </div>
        <button class="btn-icon-sm btn-text" data-action="close-adv-filter">${icon.close(14)}</button>
      </div>
      <div class="modal-body">
        <div class="adv-box">
          <span style="color:var(--color-text-description)">Find PR where</span>
          <div class="adv-group-select">
            ${renderAntSelect({
              id: 'adv-pr-requester',
              value: draft.requester,
              placeholder: 'Requester',
              options: [{ value: '', label: 'All Requesters' }, ...requesters.map((r) => ({ value: r, label: r }))],
              variant: 'borderless',
              height: 30,
              onSelectType: 'adv-draft-field',
              payload: { key: 'requester' },
              style: 'min-width:138px',
            })}
            ${renderAntSelect({
              id: 'adv-pr-company',
              value: draft.company,
              placeholder: 'BU',
              options: [{ value: '', label: 'All BU' }, ...COMPANIES.map((c) => ({ value: c, label: c }))],
              variant: 'borderless',
              height: 30,
              onSelectType: 'adv-draft-field',
              payload: { key: 'company' },
              style: 'min-width:86px',
            })}
            ${renderAntSelect({
              id: 'adv-pr-officer',
              value: draft.officer,
              placeholder: 'Officer',
              options: [
                { value: '', label: 'All Officers' },
                { value: 'Not Assigned', label: 'Not Assigned' },
                ...PROCUREMENT_OFFICERS.map((o) => ({ value: o, label: o })),
              ],
              variant: 'borderless',
              height: 30,
              onSelectType: 'adv-draft-field',
              payload: { key: 'officer' },
              style: 'min-width:128px',
            })}
          </div>
          <span style="color:var(--color-text-description)">for</span>
          ${renderAntSelect({
            id: 'adv-pr-category',
            value: draft.category,
            placeholder: 'Category',
            options: [{ value: '', label: 'All Categories' }, ...categories.map((c) => ({ value: c, label: c }))],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'category' },
            style: 'min-width:155px',
          })}
          ${renderAntSelect({
            id: 'adv-pr-mode',
            value: draft.mode,
            placeholder: 'Service (Srv)',
            options: [
              { value: '', label: 'All Types' },
              { value: 'Item', label: 'Items' },
              { value: 'Pre-Service', label: 'Pre-Service (Srv)' },
            ],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'mode' },
            style: 'min-width:142px',
          })}
        </div>

        <div style="font-size:12px;color:var(--color-text-description);margin-bottom:10px">Status &amp; dates</div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
          <span style="color:var(--color-text-description)">Requested</span>
          ${renderAdvDateRangeTrigger({
            mod: 'pr',
            from: draft.reqDateFrom || '',
            to: draft.reqDateTo || '',
            fromKey: 'reqDateFrom',
            toKey: 'reqDateTo',
          })}
          <span style="color:var(--color-text-description)">Expected</span>
          ${renderAdvDateRangeTrigger({
            mod: 'pr',
            from: draft.expDateFrom || '',
            to: draft.expDateTo || '',
            fromKey: 'expDateFrom',
            toKey: 'expDateTo',
          })}
          ${renderAntSelect({
            id: 'adv-pr-status',
            value: draft.prStatus,
            placeholder: 'PR Status',
            options: [{ value: '', label: 'All PR Statuses' }, ...['Pending', 'Drafted', 'Approved', 'Rejected', 'Closed'].map((s) => ({ value: s, label: s }))],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'prStatus' },
            style: 'min-width:130px',
          })}
          ${renderAntSelect({
            id: 'adv-pr-sourcing',
            value: draft.sourcingStatus,
            placeholder: 'Sourcing Status',
            options: [{ value: '', label: 'All Sourcing Statuses' }, ...sourcingStatuses.map((s) => ({ value: s, label: s }))],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'sourcingStatus' },
            style: 'min-width:168px',
          })}
          ${renderAntSelect({
            id: 'adv-pr-sap',
            value: draft.sapStatus,
            placeholder: 'SAP Status',
            options: [
              { value: '', label: 'All SAP Statuses' },
              { value: 'Not Posted', label: 'Not Posted' },
              { value: 'Posted', label: 'Posted' },
              { value: 'Failed', label: 'Failed' },
            ],
            variant: 'outlined',
            height: 30,
            onSelectType: 'adv-draft-field',
            payload: { key: 'sapStatus' },
            style: 'min-width:134px',
          })}
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-text" data-action="adv-filter-reset" data-mod="pr">Reset</button>
        <button type="button" class="btn btn-primary" data-action="adv-filter-apply" data-mod="pr">Find</button>
      </div>
    </div>
  `;
}

export function renderPRItemSpecDrawer(drawer) {
  const pr = getRecord('pr', drawer.id);
  const idx = Number(drawer.idx);
  const it = pr?.items?.[idx];
  if (!pr || !it) return '';

  const curRole = state.currentUser?.role || 'admin';
  const curName = state.currentUser?.name || '';
  const specs = Array.isArray(it.specRequests) ? it.specRequests : [];
  const pendingSpec = [...specs].reverse().find((s) => s.status === 'Pending');
  const isActualRequester = pr.requester === curName;
  const isProcurementSide = curRole === 'admin' || curRole === 'manager' || curRole === 'officer';
  const isAssignedOfficer = pr.assignedOfficer === curName;
  const canProcurementReply = curRole === 'officer' ? isAssignedOfficer : isProcurementSide;
  const isRequesterView = isActualRequester && (curRole === 'requester' || (Boolean(pendingSpec) && !isAssignedOfficer));
  const canEditItem = pr.status === 'Approved' && !it.closed;
  const hasOpenSpec = Boolean(it.specOpen) || Boolean(pendingSpec);
  const formEditable = isRequesterView ? Boolean(pendingSpec) : canProcurementReply && canEditItem;
  const needsReassignNotice = !formEditable && curRole === 'officer' && !isAssignedOfficer && !isActualRequester && canEditItem;

  const renderInlineFiles = (files = [], { removable = false } = {}) => {
    if (!files.length) return '';
    return `
      <div class="pr-spec-file-list">
        ${files
          .map(
            (f, fIdx) => `
          <div class="pr-spec-file-row">
            <a href="#" data-action="preview-attachment" data-att-id="${esc(f.id || '')}" data-name="${esc(f.name)}" data-size="${esc(f.size || '')}" data-time="${esc(format12hTime(f.uploadedAt || ''))}">
              ${icon.paperclip(13)} ${esc(f.name)}
            </a>
            ${
              removable
                ? `<button type="button" class="btn-icon-sm btn-text" style="color:var(--color-text-description)" data-action="pr-spec-remove-file" data-idx="${fIdx}" title="Remove">${icon.close(11)}</button>`
                : ''
            }
          </div>`
          )
          .join('')}
      </div>
    `;
  };

  const plainLen = stripRichHtml(drawer.note || '').trim().length;

  return `
    <div class="drawer-backdrop" data-action="close-drawer-backdrop">
      <div class="drawer-panel" style="width:600px">
        <div class="drawer-header">
          <div>
            <h3 class="modal-title" style="margin:0">Reply to Requester</h3>
            <p class="modal-subtitle" style="margin:2px 0 0">${esc(pr.code)} · ${esc(it.name)} · ${esc(String(it.qty))} ${esc(it.uom || 'Unit')}</p>
          </div>
          <button class="btn-icon-sm btn-text" data-action="close-drawer" title="Close">${icon.close(14)}</button>
        </div>
        <div class="drawer-body" style="padding:0;overflow:hidden;display:flex;flex-direction:column">
          <div style="flex:1;overflow-y:auto;padding:16px 20px;display:flex;flex-direction:column;gap:12px">
          ${specs
            .map((s) => {
              const reqRoleLabel =
                s.requestedRole ||
                (PRO_MANAGERS.some((m) => m.name === s.requestedBy)
                  ? 'Procurement Manager'
                  : s.requestedBy === 'Admin Admin'
                  ? 'Admin'
                  : 'Procurement Officer');
              return `
            <div class="info-card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                <span style="font-size:13px"><strong>${esc(s.requestedBy || 'Duk Sreysros')}</strong> <span style="color:var(--color-text-description)">· ${esc(reqRoleLabel)}</span></span>
                <span style="font-size:12px;color:var(--color-text-description)">${esc(format12hTime(s.requestedAt || ''))}</span>
              </div>
              <div class="rich-text-view">${sanitizeRichHtml(s.requestNote || '-')}</div>
              ${renderInlineFiles(s.requestFiles || [])}
              ${
                s.status === 'Stopped'
                  ? `<div style="padding-top:8px;border-top:1px dashed var(--color-border-secondary);font-size:12px;color:var(--color-text-description)">
                      Conversation ended by <strong>${esc(s.stoppedBy || 'Procurement Officer')}</strong> · ${esc(format12hTime(s.stoppedAt || ''))}
                    </div>`
                  : ''
              }
            </div>
            ${
              s.status === 'Answered'
                ? `<div class="info-card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                      <span style="font-size:13px"><strong>${esc(s.answeredBy || pr.requester)}</strong> <span style="color:var(--color-text-description)">· Requester</span></span>
                      <span style="font-size:12px;color:var(--color-text-description)">${esc(format12hTime(s.answeredAt || ''))}</span>
                    </div>
                    <div class="rich-text-view">${sanitizeRichHtml(s.answerNote || '-')}</div>
                    ${renderInlineFiles(s.answerFiles || [])}
                  </div>`
                : ''
            }`;
            })
            .join('')}

          ${
            needsReassignNotice
              ? `<div class="ant-alert ant-alert-info" style="margin-bottom:0">
                  <span class="ant-alert-icon">${icon.infoCircle(16)}</span>
                  <div class="ant-alert-content">
                    <div class="ant-alert-description" style="color:rgba(0,0,0,0.88)">
                      This PR is currently assigned to <strong>${esc(pr.assignedOfficer || 'Unassigned')}</strong>. Reassign this PR to yourself in order to reply to the requester.
                    </div>
                  </div>
                </div>`
              : ''
          }
          </div>
          ${
            formEditable
              ? `<div class="drawer-spec-editor-dock">
                  <div class="form-field" style="margin-bottom:0">
                    <label class="form-label"><span class="req">*</span> ${isRequesterView ? 'Reply to Procurement Officer' : 'Specification Needed'}</label>
                    <div class="rich-editor">
                      <div class="rich-editor-toolbar">
                        <div class="rich-editor-dropdown">
                          <button type="button" class="ant-select ant-select-outlined rich-editor-ant-select" data-action="rich-editor-toggle" title="Text Style">
                            <span class="ant-select-value" data-rich-style-label="1">Normal</span>
                            <span class="ant-select-arrow">${icon.down(10)}</span>
                          </button>
                          <div class="ant-select-dropdown rich-editor-menu">
                            <button type="button" class="ant-select-option" data-action="rich-editor-cmd" data-cmd="formatBlock" data-val="P" data-label="Normal">Normal</button>
                            <button type="button" class="ant-select-option" data-action="rich-editor-cmd" data-cmd="formatBlock" data-val="H1" data-label="Heading 1"><strong style="font-size:15px">Heading 1</strong></button>
                            <button type="button" class="ant-select-option" data-action="rich-editor-cmd" data-cmd="formatBlock" data-val="H2" data-label="Heading 2"><strong style="font-size:14px">Heading 2</strong></button>
                            <button type="button" class="ant-select-option" data-action="rich-editor-cmd" data-cmd="formatBlock" data-val="H3" data-label="Heading 3"><strong style="font-size:13px">Heading 3</strong></button>
                            <button type="button" class="ant-select-option" data-action="rich-editor-cmd" data-cmd="formatBlock" data-val="BLOCKQUOTE" data-label="Quote">Quote</button>
                          </div>
                        </div>
                        <span class="ant-divider-vertical"></span>
                        <button type="button" class="btn-icon-sm btn-text rich-editor-btn" data-action="rich-editor-cmd" data-cmd="bold" title="Bold">${icon.bold(14)}</button>
                        <button type="button" class="btn-icon-sm btn-text rich-editor-btn" data-action="rich-editor-cmd" data-cmd="italic" title="Italic">${icon.italic(14)}</button>
                        <button type="button" class="btn-icon-sm btn-text rich-editor-btn" data-action="rich-editor-cmd" data-cmd="underline" title="Underline">${icon.underline(14)}</button>
                        <button type="button" class="btn-icon-sm btn-text rich-editor-btn" data-action="rich-editor-cmd" data-cmd="strikeThrough" title="Strikethrough">${icon.strikethrough(14)}</button>
                        <div class="rich-editor-dropdown">
                          <button type="button" class="btn-icon-sm btn-text rich-editor-btn" data-action="rich-editor-toggle" title="Font Color">
                            ${icon.fontColors(14)}
                          </button>
                          <div class="ant-select-dropdown rich-editor-menu" style="min-width:auto">
                            <div class="rich-editor-swatches">
                              ${['#1f2329', '#595959', '#cf1322', '#d46b08', '#b89400', '#389e0d', '#096dd9', '#531dab', '#c41d7f', '#13c2c2', '#8c8c8c', '#faad14']
                                .map(
                                  (c) => `<button type="button" class="rich-editor-swatch" style="background:${c}" data-action="rich-editor-cmd" data-cmd="foreColor" data-val="${c}" title="${c}"></button>`
                                )
                                .join('')}
                            </div>
                            <button type="button" class="ant-select-option" data-action="rich-editor-cmd" data-cmd="foreColor" data-val="#1f2329" style="font-size:12px;color:var(--color-text-description)">Reset Color</button>
                          </div>
                        </div>
                        <span class="ant-divider-vertical"></span>
                        <button type="button" class="btn-icon-sm btn-text rich-editor-btn" data-action="rich-editor-cmd" data-cmd="insertUnorderedList" title="Bullet List">${icon.unorderedList(14)}</button>
                        <button type="button" class="btn-icon-sm btn-text rich-editor-btn" data-action="rich-editor-cmd" data-cmd="insertOrderedList" title="Numbered List">${icon.orderedList(14)}</button>
                        <div class="rich-editor-dropdown">
                          <button type="button" class="btn-icon-sm btn-text rich-editor-btn" data-action="rich-editor-toggle" title="Alignment" style="width:auto;padding:0 5px">
                            ${icon.alignLeft(14)} ${icon.down(9)}
                          </button>
                          <div class="ant-select-dropdown rich-editor-menu" style="min-width:136px">
                            <button type="button" class="ant-select-option" data-action="rich-editor-cmd" data-cmd="justifyLeft" style="display:flex;align-items:center;gap:8px">${icon.alignLeft(13)} Align Left</button>
                            <button type="button" class="ant-select-option" data-action="rich-editor-cmd" data-cmd="justifyCenter" style="display:flex;align-items:center;gap:8px">${icon.alignCenter(13)} Align Center</button>
                            <button type="button" class="ant-select-option" data-action="rich-editor-cmd" data-cmd="justifyRight" style="display:flex;align-items:center;gap:8px">${icon.alignRight(13)} Align Right</button>
                          </div>
                        </div>
                        <span class="ant-divider-vertical"></span>
                        <div class="rich-editor-dropdown">
                          <button type="button" class="btn-icon-sm btn-text rich-editor-btn" data-action="rich-editor-toggle" data-link-toggle="1" title="Insert Link">
                            ${icon.link(14)}
                          </button>
                          <div class="ant-select-dropdown rich-editor-link-popover">
                            <input type="url" class="input" style="height:30px;font-size:12.5px" placeholder="https://example.com" data-rich-link-input="1" />
                            <div style="display:flex;justify-content:flex-end;gap:6px">
                              <button type="button" class="btn" style="height:26px;padding:0 8px;font-size:12px" data-action="rich-editor-unlink">Unlink</button>
                              <button type="button" class="btn btn-primary" style="height:26px;padding:0 10px;font-size:12px" data-action="rich-editor-apply-link">Apply</button>
                            </div>
                          </div>
                        </div>
                        <input type="file" id="pr-spec-file-input" style="display:none" multiple accept=".pdf,.png,.jpg,.jpeg" data-action="pr-spec-upload-files" />
                        <button type="button" class="btn-icon-sm btn-text rich-editor-btn" data-action="trigger-file-input" data-input-id="pr-spec-file-input" title="Attach Image or File" style="width:auto;padding:0 6px;gap:4px">
                          ${icon.image(14)}${drawer.files?.length ? `<span style="font-size:11px;font-weight:600">${drawer.files.length}</span>` : ''}
                        </button>
                        <button type="button" class="btn-icon-sm btn-text rich-editor-btn" data-action="rich-editor-cmd" data-cmd="insertInlineCode" title="Code">${icon.code(14)}</button>
                        <button type="button" class="btn-icon-sm btn-text rich-editor-btn" data-action="rich-editor-cmd" data-cmd="removeFormat" title="Clear Formatting">${icon.clear(14)}</button>
                      </div>
                      <div class="rich-editor-content" contenteditable="true" data-action="pr-spec-note" data-placeholder="${
                        isRequesterView
                          ? 'Answer what the Procurement Officer is asking for...'
                          : 'Describe what the requester needs to clarify or provide...'
                      }">${sanitizeRichHtml(drawer.note || '')}</div>
                      <div class="rich-editor-footer">
                        <div class="rich-editor-files">
                          ${(drawer.files || [])
                            .map(
                              (f, fIdx) => `
                            <div class="rich-editor-file-chip">
                              <a href="#" data-action="preview-attachment" data-att-id="${esc(f.id || '')}" data-name="${esc(f.name)}" data-size="${esc(f.size || '')}" data-time="${esc(format12hTime(f.uploadedAt || ''))}">
                                ${icon.paperclip(12)} <span>${esc(f.name)}</span>
                              </a>
                              <button type="button" class="btn-icon-sm btn-text" style="color:var(--color-text-description)" data-action="pr-spec-remove-file" data-idx="${fIdx}" title="Remove">${icon.close(10)}</button>
                            </div>`
                            )
                            .join('')}
                        </div>
                        <span class="rich-editor-count">${plainLen}/500</span>
                      </div>
                    </div>
                  </div>
                </div>`
              : ''
          }
        </div>
        <div class="drawer-footer" style="${canProcurementReply && !isRequesterView && hasOpenSpec ? 'justify-content:space-between' : ''}">
          ${
            canProcurementReply && !isRequesterView && hasOpenSpec
              ? `<button type="button" class="btn" style="color:#cf1322;border-color:#ffa39e" data-action="pr-stop-spec" data-id="${esc(pr.id)}" data-idx="${idx}">End Conversation</button>`
              : ''
          }
          <div style="display:flex;gap:8px">
            <button type="button" class="btn" data-action="close-drawer">${formEditable ? 'Cancel' : 'Close'}</button>
            ${
              formEditable
                ? `<button type="button" class="btn btn-primary" data-action="pr-submit-spec">${isRequesterView ? 'Submit Answer' : 'Send'}</button>`
                : ''
            }
          </div>
        </div>
      </div>
    </div>
  `;
}
