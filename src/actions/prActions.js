import { CATALOG_ITEMS, PRESERVICE_TEMPLATES } from '../data/seed.js';
import { sanitizeRichHtml, stripRichHtml } from '../icons.js';
import {
  state,
  notify,
  openTab,
  closeTab,
  openDetail,
  getRecord,
  addToast,
  assignPROfficer,
  savePRForm,
  postPRToSAP,
  claimPR,
  unclaimPR,
  proposePR,
  rejectPR,
  closePRItem,
  addPRItemSpecRequest,
  answerPRItemSpecRequest,
  stopPRItemSpecRequest,
} from '../store.js';
import { ensurePRFormState } from '../pages/pr/PRFormPage.js';

export function handlePRAction(act, target, e) {
  switch (act) {
    case 'pr-open-assign-officer': {
      e.stopPropagation();
      const id = target.getAttribute('data-id');
      const pr = getRecord('pr', id);
      if (!pr || pr.status !== 'Approved') return true;
      state.modal = { type: 'pr-assign-officer', id, selectedOfficer: pr.assignedOfficer || '', search: '' };
      notify();
      return true;
    }

    case 'pr-pick-assign-officer':
      if (state.modal?.type === 'pr-assign-officer') {
        state.modal.selectedOfficer = target.getAttribute('data-officer') || target.value;
        notify();
      }
      return true;

    case 'pr-submit-assign-officer':
      if (state.modal?.type === 'pr-assign-officer') {
        const id = target.getAttribute('data-id');
        assignPROfficer(id, state.modal.selectedOfficer || 'Duk Sreysros');
        state.modal = null;
        notify();
      }
      return true;

    case 'pr-open-create':
      openTab('pr', { id: `pr-new-${Date.now()}`, type: 'create', label: 'New PR' });
      return true;

    case 'pr-post-sap':
      e.stopPropagation();
      postPRToSAP(target.getAttribute('data-id'));
      return true;

    case 'pr-set-company': {
      const form = ensurePRFormState(target.getAttribute('data-tab-id'));
      form.company = target.getAttribute('data-company');
      form.items.forEach((it) => (it.company = form.company));
      notify();
      return true;
    }

    case 'pr-toggle-budget': {
      const form = ensurePRFormState(target.getAttribute('data-tab-id'));
      form.budgetCodeRequired = true;
      notify();
      return true;
    }

    case 'pr-switch-mode': {
      const tabId = target.getAttribute('data-tab-id');
      const nextMode = target.getAttribute('data-mode');
      const form = ensurePRFormState(tabId);
      if (form.mode === nextMode) return true;
      const applyMode = () => {
        form.mode = nextMode;
        form.items =
          nextMode === 'Pre-Service'
            ? [
                {
                  id: `li-ps-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                  company: form.company || '',
                  code: '',
                  name: '',
                  description: '',
                  qty: 1,
                  uom: 'Service',
                  unitPrice: 0,
                  budgetCode: '',
                },
              ]
            : [];
      };
      if (form.items.length > 0) {
        state.modal = {
          type: 'confirm',
          title: `Switch From ${form.mode} to ${nextMode === 'Item' ? 'Item' : 'Pre-Service'}?`,
          body: `Once you switch from ${form.mode.toLowerCase()} to ${nextMode.toLowerCase()}, all the added item here will be lost.`,
          okText: 'Switch',
          onOk: applyMode,
        };
        notify();
      } else {
        applyMode();
        notify();
      }
      return true;
    }

    case 'pr-add-preservice-row': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePRFormState(tabId);
      form.items.push({
        id: `li-ps-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        company: form.company || '',
        code: '',
        name: '',
        description: '',
        qty: 1,
        uom: 'Service',
        unitPrice: 0,
        budgetCode: '',
      });
      notify();
      return true;
    }

    case 'pr-open-item-picker': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePRFormState(tabId);
      state.modal = {
        type: 'pr-item-picker',
        tabId,
        picker: {
          kind: 'Item',
          category: 'IT Infrastructure & Software',
          subCategory: '',
          search: '',
          selected: form.items.map((it) => ({ ...it })),
        },
      };
      notify();
      return true;
    }

    case 'picker-set-kind':
      state.modal.picker.kind = target.getAttribute('data-kind');
      if (state.modal.picker.kind === 'Service') state.modal.picker.category = 'Services';
      else state.modal.picker.category = 'IT Infrastructure & Software';
      state.modal.picker.subCategory = '';
      notify();
      return true;

    case 'picker-set-cat':
      state.modal.picker.category = target.getAttribute('data-cat');
      state.modal.picker.subCategory = '';
      notify();
      return true;

    case 'picker-toggle-item': {
      const code = target.getAttribute('data-code');
      const existingIdx = state.modal.picker.selected.findIndex((x) => x.code === code);
      if (existingIdx !== -1) {
        state.modal.picker.selected = state.modal.picker.selected.filter((x) => x.code !== code);
      } else {
        const item = [...CATALOG_ITEMS, ...PRESERVICE_TEMPLATES].find((x) => x.code === code);
        if (!item) return true;
        state.modal.picker.selected.push({
          id: `li-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          code: item.code,
          name: item.name,
          description: '',
          qty: 1,
          uom: item.uom,
          unitPrice: item.price,
          budgetCode: item.defaultBudget || 'IT-CCP01',
        });
      }
      notify();
      return true;
    }

    case 'picker-add-item': {
      e.stopPropagation();
      const code = target.getAttribute('data-code');
      const item = [...CATALOG_ITEMS, ...PRESERVICE_TEMPLATES].find((x) => x.code === code);
      if (!item) return true;
      state.modal.picker.selected.push({
        id: `li-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        code: item.code,
        name: item.name,
        description: '',
        qty: 1,
        uom: item.uom,
        unitPrice: item.price,
        budgetCode: item.defaultBudget || 'IT-CCP01',
      });
      notify();
      return true;
    }

    case 'picker-add-custom-preservice':
      state.modal = { type: 'pr-custom-preservice', tabId: state.modal.tabId };
      notify();
      return true;

    case 'commit-custom-preservice': {
      const tabId = target.getAttribute('data-tab-id');
      const name = (document.getElementById('cps-name')?.value || '').trim();
      const desc = (document.getElementById('cps-desc')?.value || '').trim();
      const qty = Math.max(1, Number(document.getElementById('cps-qty')?.value || 1));
      const price = Math.max(0, Number(document.getElementById('cps-price')?.value || 0));
      if (!name) {
        addToast({ title: 'Service Name Required', message: 'Please enter a Pre-Service name.', type: 'error' });
        return true;
      }
      const form = ensurePRFormState(tabId);
      form.items.push({
        id: `li-ps-${Date.now()}`,
        company: form.company || 'OFL',
        code: `PRE-${String(form.items.length + 1).padStart(3, '0')}`,
        name,
        description: desc || name,
        qty,
        uom: 'Service',
        unitPrice: price,
        budgetCode: 'MKT-004',
      });
      state.modal = null;
      notify();
      return true;
    }

    case 'picker-remove-sel': {
      const idx = Number(target.getAttribute('data-idx'));
      state.modal.picker.selected.splice(idx, 1);
      notify();
      return true;
    }

    case 'picker-commit-pr': {
      const form = ensurePRFormState(state.modal.tabId);
      form.items = state.modal.picker.selected.map((it) => ({
        ...it,
        company: it.company || form.company || 'OFL',
      }));
      state.modal = null;
      notify();
      return true;
    }

    case 'pr-item-qty-step': {
      const form = ensurePRFormState(target.getAttribute('data-tab-id'));
      const idx = Number(target.getAttribute('data-idx'));
      const delta = Number(target.getAttribute('data-delta'));
      form.items[idx].qty = Math.max(1, Number(form.items[idx].qty || 1) + delta);
      notify();
      return true;
    }

    case 'pr-remove-item': {
      const form = ensurePRFormState(target.getAttribute('data-tab-id'));
      form.items.splice(Number(target.getAttribute('data-idx')), 1);
      notify();
      return true;
    }

    case 'pr-clear-items': {
      const form = ensurePRFormState(target.getAttribute('data-tab-id'));
      form.items = [];
      notify();
      return true;
    }

    case 'pr-remove-att': {
      const form = ensurePRFormState(target.getAttribute('data-tab-id'));
      form.attachments.splice(Number(target.getAttribute('data-idx')), 1);
      notify();
      return true;
    }

    case 'pr-cancel-form':
      closeTab('pr', target.getAttribute('data-tab-id'));
      return true;

    case 'pr-save-draft': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePRFormState(tabId);
      const saved = savePRForm(form, true, form.editId);
      closeTab('pr', tabId);
      openDetail('pr', saved.id);
      return true;
    }

    case 'pr-submit-form': {
      const tabId = target.getAttribute('data-tab-id');
      const form = ensurePRFormState(tabId);
      const saved = savePRForm(form, false, form.editId);
      closeTab('pr', tabId);
      openDetail('pr', saved.id);
      return true;
    }

    case 'pr-export-pdf':
      state.modal = { type: 'pdf', mod: 'pr', id: target.getAttribute('data-id') };
      notify();
      return true;

    case 'pr-confirm-claim': {
      const id = target.getAttribute('data-id');
      const pr = getRecord('pr', id);
      state.modal = {
        type: 'confirm',
        title: `Claim ${pr.code}?`,
        body: 'You can unclaim this later, even though you already claimed it.',
        okText: 'Claim',
        onOk: () => claimPR(id),
      };
      notify();
      return true;
    }

    case 'pr-confirm-unclaim': {
      const id = target.getAttribute('data-id');
      const pr = getRecord('pr', id);
      state.modal = {
        type: 'confirm',
        title: `Unclaim ${pr.code}?`,
        body: 'You can claim it again later on.',
        okText: 'Unclaim',
        onOk: () => unclaimPR(id),
      };
      notify();
      return true;
    }

    case 'pr-open-item-menu': {
      e.stopPropagation();
      const id = target.getAttribute('data-id');
      const idx = Number(target.getAttribute('data-idx'));
      const rect = target.getBoundingClientRect();
      state.colFilterMenu = null;
      state.advFilterMenu = null;
      state.selectMenu = null;
      state.dateRangeMenu = null;
      if (state.rowMenu && state.rowMenu.module === 'pr-item' && state.rowMenu.id === id && state.rowMenu.idx === idx) {
        state.rowMenu = null;
      } else {
        state.rowMenu = { module: 'pr-item', id, idx, x: rect.right - 185, y: rect.bottom + 4 };
      }
      notify();
      return true;
    }

    case 'pr-open-spec-modal': {
      e?.preventDefault();
      const id = target.getAttribute('data-id');
      const idx = Number(target.getAttribute('data-idx'));
      state.rowMenu = null;
      state.drawer = { kind: 'pr-item-spec', id, idx, note: '', files: [] };
      notify();
      return true;
    }

    case 'pr-spec-remove-file': {
      const fIdx = Number(target.getAttribute('data-idx'));
      if (state.drawer?.kind === 'pr-item-spec' && Array.isArray(state.drawer.files)) {
        state.drawer.files.splice(fIdx, 1);
        notify();
      }
      return true;
    }

    case 'rich-editor-toggle': {
      const dropdown = target.closest('.rich-editor-dropdown');
      const editorRoot = target.closest('.rich-editor');
      const editor = editorRoot?.querySelector('.rich-editor-content');
      if (editor) {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0 && editor.contains(sel.anchorNode)) {
          window._richEditorRange = sel.getRangeAt(0).cloneRange();
        }
      }
      if (dropdown && editorRoot) {
        const wasOpen = dropdown.classList.contains('is-open');
        editorRoot.querySelectorAll('.rich-editor-dropdown.is-open').forEach((d) => d.classList.remove('is-open'));
        if (!wasOpen) {
          dropdown.classList.add('is-open');
          const linkInput = dropdown.querySelector('[data-rich-link-input]');
          if (linkInput) {
            linkInput.value = '';
            setTimeout(() => linkInput.focus(), 0);
          }
        }
      }
      return true;
    }

    case 'rich-editor-cmd': {
      const cmd = target.getAttribute('data-cmd');
      const val = target.getAttribute('data-val');
      const editorRoot = target.closest('.rich-editor');
      const editor = editorRoot?.querySelector('.rich-editor-content');
      if (cmd && editor) {
        editor.focus();
        if (window._richEditorRange && editor.contains(window._richEditorRange.startContainer)) {
          const sel = window.getSelection();
          sel?.removeAllRanges();
          sel?.addRange(window._richEditorRange);
        }
        if (cmd === 'insertInlineCode') {
          const selText = window.getSelection()?.toString() || 'code';
          document.execCommand('insertHTML', false, `<code>${selText.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code>`);
        } else {
          document.execCommand(cmd, false, val ?? null);
        }
        editorRoot.querySelectorAll('.rich-editor-dropdown.is-open').forEach((d) => d.classList.remove('is-open'));
        const styleLabel = target.getAttribute('data-label');
        if (styleLabel) {
          const lblEl = editorRoot.querySelector('[data-rich-style-label]');
          if (lblEl) lblEl.textContent = styleLabel;
        }
        if (state.drawer?.kind === 'pr-item-spec') {
          const plain = stripRichHtml(editor.innerHTML).trim();
          state.drawer.note = plain ? sanitizeRichHtml(editor.innerHTML) : '';
          const metaCounter = editor.closest('.form-field')?.querySelector('.field-meta span, .rich-editor-count');
          if (metaCounter) metaCounter.textContent = `${plain.length}/500`;
        }
      }
      return true;
    }

    case 'rich-editor-apply-link': {
      const editorRoot = target.closest('.rich-editor');
      const editor = editorRoot?.querySelector('.rich-editor-content');
      const url = (target.closest('.rich-editor-link-popover')?.querySelector('[data-rich-link-input]')?.value || '').trim();
      if (editor && url) {
        const safeUrl = /^(https?:\/\/|mailto:|#)/i.test(url) ? url : `https://${url}`;
        editor.focus();
        if (window._richEditorRange && editor.contains(window._richEditorRange.startContainer)) {
          const sel = window.getSelection();
          sel?.removeAllRanges();
          sel?.addRange(window._richEditorRange);
        }
        const selText = window.getSelection()?.toString();
        if (selText) {
          document.execCommand('createLink', false, safeUrl);
        } else {
          document.execCommand('insertHTML', false, `<a href="${safeUrl.replace(/"/g, '&quot;')}" target="_blank" rel="noopener noreferrer">${safeUrl.replace(/</g, '&lt;')}</a>`);
        }
        editorRoot.querySelectorAll('.rich-editor-dropdown.is-open').forEach((d) => d.classList.remove('is-open'));
        const styleLabel = target.getAttribute('data-label');
        if (styleLabel) {
          const lblEl = editorRoot.querySelector('[data-rich-style-label]');
          if (lblEl) lblEl.textContent = styleLabel;
        }
        if (state.drawer?.kind === 'pr-item-spec') {
          const plain = stripRichHtml(editor.innerHTML).trim();
          state.drawer.note = plain ? sanitizeRichHtml(editor.innerHTML) : '';
          const metaCounter = editor.closest('.form-field')?.querySelector('.field-meta span, .rich-editor-count');
          if (metaCounter) metaCounter.textContent = `${plain.length}/500`;
        }
      }
      return true;
    }

    case 'rich-editor-unlink': {
      const editorRoot = target.closest('.rich-editor');
      const editor = editorRoot?.querySelector('.rich-editor-content');
      if (editor) {
        editor.focus();
        if (window._richEditorRange && editor.contains(window._richEditorRange.startContainer)) {
          const sel = window.getSelection();
          sel?.removeAllRanges();
          sel?.addRange(window._richEditorRange);
        }
        document.execCommand('unlink', false, null);
        editorRoot.querySelectorAll('.rich-editor-dropdown.is-open').forEach((d) => d.classList.remove('is-open'));
        const styleLabel = target.getAttribute('data-label');
        if (styleLabel) {
          const lblEl = editorRoot.querySelector('[data-rich-style-label]');
          if (lblEl) lblEl.textContent = styleLabel;
        }
        if (state.drawer?.kind === 'pr-item-spec') {
          const plain = stripRichHtml(editor.innerHTML).trim();
          state.drawer.note = plain ? sanitizeRichHtml(editor.innerHTML) : '';
        }
      }
      return true;
    }

    case 'pr-submit-spec': {
      const d = state.drawer;
      if (!d || d.kind !== 'pr-item-spec') return true;
      const pr = getRecord('pr', d.id);
      const it = pr?.items?.[d.idx];
      if (!pr || !it) return true;
      const curRole = state.currentUser?.role || 'admin';
      const curName = state.currentUser?.name || '';
      const hasPending = (it.specRequests || []).some((s) => s.status === 'Pending');
      const isActualRequester = pr.requester === curName;
      const isReplyMode = isActualRequester && (curRole === 'requester' || (hasPending && pr.assignedOfficer !== curName));
      if (!isReplyMode && curRole === 'requester') {
        addToast({ title: 'Not Allowed', message: 'Only the PR creator can reply to specification requests.', type: 'error' });
        return true;
      }
      if (!isReplyMode && curRole === 'officer' && pr.assignedOfficer !== curName) {
        addToast({
          title: 'Reassignment Required',
          message: `Only the assigned Procurement Officer (${pr.assignedOfficer || 'Unassigned'}) can reply to the requester. Reassign this PR first.`,
          type: 'error',
        });
        return true;
      }
      const plainNote = stripRichHtml(d.note || '').trim();
      if (!plainNote) {
        addToast({
          title: 'Details Required',
          message: isReplyMode ? 'Please enter your response details.' : 'Please describe what specification is needed from the requester.',
          type: 'error',
        });
        return true;
      }
      const cleanNote = sanitizeRichHtml(d.note || '');
      if (isReplyMode) {
        answerPRItemSpecRequest(d.id, d.idx, cleanNote, d.files || []);
      } else {
        addPRItemSpecRequest(d.id, d.idx, cleanNote, d.files || []);
      }
      state.drawer = null;
      notify();
      return true;
    }

    case 'pr-stop-spec': {
      const id = target.getAttribute('data-id') || state.drawer?.id;
      const idx = Number(target.getAttribute('data-idx') ?? state.drawer?.idx);
      const pr = getRecord('pr', id);
      if (!pr) return true;
      const curRole = state.currentUser?.role || 'admin';
      const curName = state.currentUser?.name || '';
      if (curRole === 'requester') {
        addToast({ title: 'Not Allowed', message: 'Only the Procurement Officer can stop questioning.', type: 'error' });
        return true;
      }
      if (curRole === 'officer' && pr.assignedOfficer !== curName) {
        addToast({
          title: 'Reassignment Required',
          message: `Only the assigned Procurement Officer (${pr.assignedOfficer || 'Unassigned'}) can stop questioning.`,
          type: 'error',
        });
        return true;
      }
      stopPRItemSpecRequest(id, idx);
      state.drawer = null;
      notify();
      return true;
    }

    case 'pr-confirm-close-item': {
      const id = target.getAttribute('data-id');
      const idx = Number(target.getAttribute('data-idx'));
      const pr = getRecord('pr', id);
      const it = pr?.items?.[idx];
      if (!pr || !it || it.closed || pr.status !== 'Approved') return true;
      const openCount = pr.items.filter((x) => !x.closed).length;
      state.modal = {
        type: 'confirm',
        title: `Close item "${it.name}"?`,
        body: `Confirm closing row #${idx + 1} (${it.name}) in ${pr.code}? Items can be closed when the actual purchased amount is under the requested amount.${openCount === 1 ? ' Since this is the last open item, closing it will also close the PR.' : ''}`,
        okText: 'Close Item',
        danger: true,
        onOk: () => closePRItem(id, idx),
      };
      notify();
      return true;
    }

    case 'pr-open-approval':
      state.modal = {
        type: 'pr-approval',
        id: target.getAttribute('data-id'),
        mode: target.getAttribute('data-mode'),
        tab: 'approval',
        comment: '',
        files: [],
      };
      notify();
      return true;

    case 'pr-submit-approval': {
      const m = state.modal;
      if (!(m.comment || '').trim()) {
        addToast({ title: 'Comment Required', message: 'Please enter an Approval Comment.', type: 'error' });
        return true;
      }
      if (m.mode === 'reject') rejectPR(m.id, m.comment, m.files);
      else proposePR(m.id, m.comment, m.files);
      state.modal = null;
      notify();
      return true;
    }

    default:
      return false;
  }
}
