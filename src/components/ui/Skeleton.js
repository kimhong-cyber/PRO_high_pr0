import { esc, icon } from '../../icons.js';

const MODULE_META = {
  pr: { label: 'Purchase Requisition', createLabel: 'Create New Purchase Requisition' },
  pq: { label: 'Quotation', createLabel: 'Create New Quotation' },
  pa: { label: 'Purchase Approval', createLabel: 'Create New Purchase Approval' },
  po: { label: 'Purchase Order', createLabel: 'Create New Purchase Order' },
};

function antButtonSkeleton(width, height = 32, extraClass = '') {
  return `<span class="ant-skeleton ant-skeleton-element ant-skeleton-active ${extraClass}"><span class="ant-skeleton-button" style="width:${width};height:${height}px"></span></span>`;
}

function antInputSkeleton(width, height = 32, extraClass = '') {
  return `<span class="ant-skeleton ant-skeleton-element ant-skeleton-active ${extraClass}"><span class="ant-skeleton-input" style="width:${width};height:${height}px"></span></span>`;
}

function antTitleSkeleton(width, height = 16, style = '') {
  return `<div class="ant-skeleton ant-skeleton-active"><div class="ant-skeleton-content"><h3 class="ant-skeleton-title" style="width:${width};height:${height}px;margin:0;${style}"></h3></div></div>`;
}

function antParagraphSkeleton(rows = ['100%', '82%', '61%'], { titleWidth = '', gap = 12 } = {}) {
  return `
    <div class="ant-skeleton ant-skeleton-active">
      <div class="ant-skeleton-content">
        ${titleWidth ? `<h3 class="ant-skeleton-title" style="width:${titleWidth};margin:0 0 ${gap}px 0"></h3>` : ''}
        <ul class="ant-skeleton-paragraph">
          ${rows.map((w, idx) => `<li style="width:${w};margin-top:${idx === 0 ? 0 : gap}px"></li>`).join('')}
        </ul>
      </div>
    </div>
  `;
}

function antAvatarSkeleton(size = 8, shape = 'circle') {
  const shapeCls = shape === 'square' ? 'ant-skeleton-avatar-square' : 'ant-skeleton-avatar-circle';
  return `<span class="ant-skeleton ant-skeleton-element ant-skeleton-active"><span class="ant-skeleton-avatar ${shapeCls}" style="width:${size}px;height:${size}px;line-height:${size}px"></span></span>`;
}

/**
 * Ant Design Skeleton layout matching the List Table view.
 */
export function renderListSkeletonPage(mod) {
  const meta = MODULE_META[mod] || { label: 'Module' };
  const rows = [
    ['104px', '132px', '76%', '44px', '96px', '76px', '114px', '82px'],
    ['98px', '148px', '64%', '44px', '84px', '82px', '102px', '88px'],
    ['108px', '120px', '82%', '44px', '92px', '70px', '118px', '80px'],
    ['100px', '142px', '58%', '44px', '88px', '78px', '108px', '86px'],
    ['104px', '154px', '78%', '44px', '96px', '74px', '112px', '82px'],
    ['96px', '126px', '68%', '44px', '84px', '80px', '104px', '90px'],
    ['106px', '140px', '72%', '44px', '90px', '72px', '110px', '82px'],
    ['102px', '134px', '62%', '44px', '86px', '76px', '102px', '86px'],
  ];

  return `
    <div class="screen-content sk-screen ant-skeleton-screen" aria-busy="true" aria-label="Loading ${esc(meta.label)}">
      <div class="page-header">
        <div>
          <div class="breadcrumb">
            <span class="breadcrumb-item">${icon.home(14)} Procurement</span>
            <span>/</span>
            <span class="breadcrumb-item is-last">${esc(meta.label)}</span>
          </div>
          <div style="margin-top:8px">${antTitleSkeleton('230px', 26)}</div>
        </div>
        <div class="page-actions">
          ${antButtonSkeleton('142px', 32)}
          ${antButtonSkeleton('32px', 32)}
          ${antButtonSkeleton('32px', 32)}
        </div>
      </div>

      <div class="list-sticky-controls">
        <div class="filter-toolbar">
          ${antInputSkeleton('240px', 32)}
          ${antInputSkeleton('112px', 32)}
          ${antInputSkeleton('124px', 32)}
          ${antInputSkeleton('168px', 32)}
          ${antButtonSkeleton('136px', 32)}
        </div>
        <div class="status-tabs" style="gap:8px;padding-bottom:8px">
          ${antButtonSkeleton('62px', 28)}
          ${antButtonSkeleton('78px', 28)}
          ${antButtonSkeleton('88px', 28)}
          ${antButtonSkeleton('82px', 28)}
          ${antButtonSkeleton('70px', 28)}
        </div>
        <div class="table-top-bar">
          ${antButtonSkeleton('96px', 30)}
          <div style="display:flex;align-items:center;gap:8px">
            ${antTitleSkeleton('108px', 14)}
            ${antInputSkeleton('156px', 28)}
          </div>
        </div>
      </div>

      <div class="table-outer">
        <div class="sk-table-box">
          <div class="sk-table-head">
            ${antTitleSkeleton('82px', 14)}
            ${antTitleSkeleton('108px', 14)}
            ${antTitleSkeleton('152px', 14)}
            ${antTitleSkeleton('38px', 14)}
            ${antTitleSkeleton('76px', 14)}
            ${antTitleSkeleton('64px', 14)}
            ${antTitleSkeleton('90px', 14)}
            ${antTitleSkeleton('70px', 14)}
          </div>
          ${rows
            .map(
              (cols) => `
            <div class="sk-table-row">
              ${cols
                .map((w, idx) =>
                  idx === 5
                    ? `<span class="sk-dot-row">${antAvatarSkeleton(8)}${antTitleSkeleton(w, 13)}</span>`
                    : antTitleSkeleton(w, 14)
                )
                .join('')}
            </div>`
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

/**
 * Ant Design Skeleton layout matching the Detail Page view.
 */
export function renderDetailSkeletonPage(mod) {
  const meta = MODULE_META[mod] || { label: 'Document' };
  return `
    <div class="screen-content sk-screen ant-skeleton-screen" aria-busy="true" aria-label="Loading ${esc(meta.label)} detail">
      <div class="page-header" style="margin-bottom:16px">
        <div>
          <div class="breadcrumb">
            <span class="breadcrumb-item">${icon.home(14)} Procurement</span>
            <span>/</span>
            <span class="breadcrumb-item">${esc(meta.label)}</span>
            <span>/</span>
            <span class="breadcrumb-item is-last">Loading...</span>
          </div>
          <div class="page-title-row" style="margin-top:8px">
            ${antTitleSkeleton('172px', 26)}
            ${antButtonSkeleton('78px', 22)}
          </div>
          <div style="display:flex;gap:14px;margin-top:8px">
            ${antTitleSkeleton('136px', 14)}
            ${antTitleSkeleton('156px', 14)}
          </div>
        </div>
        <div class="page-actions">
          ${antButtonSkeleton('104px', 32)}
          ${antButtonSkeleton('96px', 32)}
          ${antButtonSkeleton('32px', 32)}
        </div>
      </div>

      <div class="detail-top-grid">
        ${[0, 1]
          .map(
            () => `
          <div class="info-card">
            ${antParagraphSkeleton(['86%', '68%', '54%', '46%'], { titleWidth: '42%', gap: 12 })}
          </div>`
          )
          .join('')}
      </div>

      <div class="detail-tabs" style="gap:10px;padding-bottom:8px;border-bottom:1px solid var(--color-border-secondary);margin-bottom:16px">
        ${antButtonSkeleton('112px', 30)}
        ${antButtonSkeleton('96px', 30)}
        ${antButtonSkeleton('106px', 30)}
      </div>

      <div class="split-reason-card" style="margin-bottom:16px">
        <div class="split-reason-col">
          ${antParagraphSkeleton(['92%', '68%'], { titleWidth: '34%', gap: 10 })}
        </div>
        <div class="split-reason-col">
          ${antParagraphSkeleton(['76%', '52%'], { titleWidth: '38%', gap: 10 })}
        </div>
      </div>

      <div class="section-card">
        <div class="sk-table-box" style="border:none">
          <div class="sk-table-head">
            ${antTitleSkeleton('44px', 14)}
            ${antTitleSkeleton('114px', 14)}
            ${antTitleSkeleton('204px', 14)}
            ${antTitleSkeleton('52px', 14)}
            ${antTitleSkeleton('82px', 14)}
            ${antTitleSkeleton('90px', 14)}
          </div>
          ${[0, 1, 2, 3]
            .map(
              () => `
            <div class="sk-table-row">
              ${antTitleSkeleton('40px', 14)}
              ${antTitleSkeleton('120px', 14)}
              ${antTitleSkeleton('68%', 14)}
              ${antTitleSkeleton('46px', 14)}
              ${antTitleSkeleton('78px', 14)}
              ${antTitleSkeleton('86px', 14)}
            </div>`
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

/**
 * Ant Design Skeleton layout matching Create / Edit Form pages.
 */
export function renderFormSkeletonPage(mod) {
  const meta = MODULE_META[mod] || { label: 'Module', createLabel: 'Create New' };
  return `
    <div class="screen-content sk-screen ant-skeleton-screen" aria-busy="true" aria-label="Loading form">
      <div class="page-header create-sticky-header" style="margin-bottom:16px">
        <div>
          <div class="breadcrumb">
            <span class="breadcrumb-item">${icon.home(14)} Procurement</span>
            <span>/</span>
            <span class="breadcrumb-item">${esc(meta.label)}</span>
            <span>/</span>
            <span class="breadcrumb-item is-last">${esc(meta.createLabel)}</span>
          </div>
          <div style="margin-top:8px">${antTitleSkeleton('280px', 26)}</div>
        </div>
        <div class="page-actions">
          ${antButtonSkeleton('74px', 32)}
          ${antButtonSkeleton('116px', 32)}
          ${antButtonSkeleton('96px', 32)}
        </div>
      </div>

      <div class="grid-2-resp" style="margin-bottom:16px">
        ${[0, 1]
          .map(
            () => `
          <div class="info-card">
            <div style="margin-bottom:16px">${antTitleSkeleton('38%', 16)}</div>
            <div style="display:flex;flex-direction:column;gap:14px">
              <div>
                <div style="margin-bottom:6px">${antTitleSkeleton('96px', 13)}</div>
                ${antInputSkeleton('100%', 32)}
              </div>
              <div>
                <div style="margin-bottom:6px">${antTitleSkeleton('120px', 13)}</div>
                ${antInputSkeleton('100%', 32)}
              </div>
              <div>
                <div style="margin-bottom:6px">${antTitleSkeleton('108px', 13)}</div>
                ${antInputSkeleton('100%', 68)}
              </div>
            </div>
          </div>`
          )
          .join('')}
      </div>

      <div class="section-card" style="padding:18px 20px;margin-bottom:16px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
          ${antButtonSkeleton('156px', 32)}
          ${antButtonSkeleton('112px', 32)}
        </div>
        <div class="ant-skeleton ant-skeleton-active" style="border:1px dashed var(--color-border-secondary);border-radius:10px;padding:34px 20px;display:flex;flex-direction:column;align-items:center;gap:10px">
          ${antAvatarSkeleton(44, 'circle')}
          ${antTitleSkeleton('180px', 15)}
          ${antTitleSkeleton('240px', 13)}
        </div>
      </div>
    </div>
  `;
}

/**
 * Ant Design Skeleton body for the Quick View slide-over drawer.
 */
export function renderDrawerSkeletonBody() {
  return `
    <div class="sk-screen ant-skeleton-screen" aria-busy="true" aria-label="Loading quick view">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <div style="display:flex;align-items:center;gap:10px">
          ${antTitleSkeleton('148px', 24)}
          ${antButtonSkeleton('74px', 20)}
        </div>
        <div style="display:flex;gap:8px">
          ${antButtonSkeleton('88px', 30)}
          ${antButtonSkeleton('30px', 30)}
        </div>
      </div>
      <div class="detail-top-grid" style="margin-bottom:14px">
        ${[0, 1]
          .map(
            () => `
          <div class="info-card">
            ${antParagraphSkeleton(['82%', '60%', '48%'], { titleWidth: '38%', gap: 10 })}
          </div>`
          )
          .join('')}
      </div>
      <div style="display:flex;gap:10px;margin-bottom:14px">
        ${antButtonSkeleton('102px', 28)}
        ${antButtonSkeleton('88px', 28)}
        ${antButtonSkeleton('96px', 28)}
      </div>
      <div class="section-card">
        <div class="sk-table-box" style="border:none">
          <div class="sk-table-head">
            ${antTitleSkeleton('40px', 13)}
            ${antTitleSkeleton('118px', 13)}
            ${antTitleSkeleton('176px', 13)}
            ${antTitleSkeleton('70px', 13)}
            ${antTitleSkeleton('84px', 13)}
          </div>
          ${[0, 1, 2]
            .map(
              () => `
            <div class="sk-table-row">
              ${antTitleSkeleton('36px', 13)}
              ${antTitleSkeleton('110px', 13)}
              ${antTitleSkeleton('64%', 13)}
              ${antTitleSkeleton('62px', 13)}
              ${antTitleSkeleton('76px', 13)}
            </div>`
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}
