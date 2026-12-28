import { esc, icon } from '../../icons.js';

/**
 * Reusable breadcrumb component.
 * @param {Array<{label: string, iconHtml?: string, action?: string, attrs?: string, isLast?: boolean}>} items
 */
export function renderBreadcrumb(items = []) {
  return `
    <div class="breadcrumb">
      ${items
        .map((it, idx) => {
          const isLast = it.isLast ?? idx === items.length - 1;
          const actAttr = !isLast && it.action ? `data-action="${esc(it.action)}"` : '';
          const sep = idx < items.length - 1 ? '\n      <span>/</span>' : '';
          return `<span class="breadcrumb-item${isLast ? ' is-last' : ''}" ${actAttr} ${it.attrs || ''}>${it.iconHtml || ''}${it.iconHtml ? ' ' : ''}${esc(it.label)}</span>${sep}`;
        })
        .join('\n      ')}
    </div>
  `;
}

/**
 * Reusable page header template for List, Create/Edit Form, and Detail pages.
 */
export function renderPageHeader({
  breadcrumb = [],
  titleHtml = '',
  subtitleHtml = '',
  metaHtml = '',
  actionsHtml = '',
  extraHtml = '',
  isSticky = false,
  id = '',
  style = '',
}) {
  return `
    <div class="page-header${isSticky ? ' create-sticky-header' : ''}" ${id ? `id="${esc(id)}"` : ''} ${style ? `style="${style}"` : ''}>
      <div>
        ${breadcrumb.length ? renderBreadcrumb(breadcrumb) : ''}
        ${titleHtml}
        ${subtitleHtml}
        ${metaHtml}
        ${extraHtml}
      </div>
      <div class="page-actions">${actionsHtml}</div>
    </div>
  `;
}
