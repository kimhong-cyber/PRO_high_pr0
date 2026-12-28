import { ASSETS, esc, icon, format12hTime } from '../../icons.js';
import { state } from '../../store.js';

/**
 * Renders the upload dropzone when empty, or the "Attachment" section card
 * with an "Upload More" button in the toolbar once files are uploaded.
 */
export function renderAttachmentSection({ mod, tabId, uploadAction, attachments = [], inputIdPrefix }) {
  const inputId = `${inputIdPrefix || `${mod}-file-input`}-${tabId}`;
  const editing =
    state.editingAttachment && state.editingAttachment.mod === mod && state.editingAttachment.tabId === tabId
      ? state.editingAttachment
      : null;

  const fileInputHtml = `<input type="file" id="${esc(inputId)}" multiple accept=".pdf,.png,.jpg,.jpeg" style="display:none" data-action="${esc(uploadAction)}" data-tab-id="${esc(tabId)}" />`;

  if (!attachments || attachments.length === 0) {
    return `
      <div class="upload-zone" ${mod === 'pr' ? 'id="pr-upload-zone" ' : ''}data-action="trigger-file-input" data-input-id="${esc(inputId)}">
        ${fileInputHtml}
        <img src="${ASSETS.ui.uploadFile}" alt="" />
        <div style="font-weight:700">Upload Attachment</div>
        <div style="font-size:14px;color:var(--color-text-secondary);text-align:center">
          Drag and drop here or <span style="color:var(--color-link);text-decoration:underline">Click to choose file</span> (4 MB Max) Support PDF, PNG, JPG.
        </div>
      </div>
    `;
  }

  return `
    <div class="section-card attach-details-card">
      ${fileInputHtml}
      <div class="section-card-toolbar attach-details-toolbar">
        <span class="attach-details-title">Attachment</span>
        <div style="display:flex;align-items:center;gap:8px">
          <button type="button" class="btn btn-primary-outline" data-action="trigger-file-input" data-input-id="${esc(inputId)}">
            ${icon.plus(13)} Upload More
          </button>
          <button type="button" class="btn btn-text btn-icon" style="color:var(--color-error)" data-action="att-clear-all" data-mod="${esc(mod)}" data-tab-id="${esc(tabId)}" title="Clear all attachments" aria-label="Clear all attachments">
            ${icon.clear(15)}
          </button>
        </div>
      </div>
      <div class="attach-details-body">
        ${attachments
          .map((f, idx) => {
            const isEditing = editing && editing.idx === idx;
            const replaceInputId = `${mod}-replace-att-${tabId}-${idx}`;
            return `
            <div class="attach-item-row">
              <div class="attach-item-main">
                ${
                  isEditing
                    ? `<div class="attach-edit-controls">
                        <input type="text" class="input attach-edit-input" value="${esc(editing.name)}" data-action="att-edit-name" data-mod="${esc(mod)}" data-tab-id="${esc(tabId)}" data-idx="${idx}" placeholder="File name" />
                        <input type="file" id="${esc(replaceInputId)}" accept=".pdf,.png,.jpg,.jpeg" style="display:none" data-action="att-replace-file" data-mod="${esc(mod)}" data-tab-id="${esc(tabId)}" data-idx="${idx}" />
                        <button type="button" class="btn" data-action="trigger-file-input" data-input-id="${esc(replaceInputId)}" title="Replace file">Replace</button>
                        <button type="button" class="btn btn-primary" data-action="att-edit-save" data-mod="${esc(mod)}" data-tab-id="${esc(tabId)}" data-idx="${idx}">Save</button>
                        <button type="button" class="btn" data-action="att-edit-cancel" data-mod="${esc(mod)}" data-tab-id="${esc(tabId)}">Cancel</button>
                      </div>`
                    : `<a href="#" class="attach-item-link" data-action="preview-attachment" data-att-id="${esc(f.id || '')}" data-name="${esc(f.name)}" data-size="${esc(f.size)}" data-time="${esc(format12hTime(f.uploadedAt))}">
                        ${icon.paperclip(14)} ${esc(f.name)}
                      </a>`
                }
                <div class="attach-item-meta">
                  ${icon.calendar(12)} Uploaded ${esc(format12hTime(f.uploadedAt))}
                </div>
              </div>
              <div class="attach-item-actions">
                <button type="button" class="btn btn-icon attach-btn-delete" data-action="att-remove" data-mod="${esc(mod)}" data-tab-id="${esc(tabId)}" data-idx="${idx}" title="Delete attachment" aria-label="Delete attachment">${icon.trash(14)}</button>
                <button type="button" class="btn btn-icon attach-btn-edit" data-action="att-edit-start" data-mod="${esc(mod)}" data-tab-id="${esc(tabId)}" data-idx="${idx}" title="Edit attachment" aria-label="Edit attachment">${icon.edit(14)}</button>
              </div>
            </div>`;
          })
          .join('')}
      </div>
    </div>
  `;
}
