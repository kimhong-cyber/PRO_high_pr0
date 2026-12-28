import { ASSETS, esc, icon } from '../icons.js';
import { state } from '../store.js';

export function renderTopHeader() {
  const navItems = [
    { key: 'task', label: 'Task List', icon: ASSETS.nav.taskList },
    { key: 'eforms', label: 'E-Forms', icon: ASSETS.nav.eForms },
    { key: 'pm', label: 'PM', icon: ASSETS.nav.pm },
    { key: 'fin', label: 'FIN', icon: ASSETS.nav.fin },
    { key: 'crm', label: 'CRM', icon: ASSETS.nav.crm },
    { key: 'pro', label: 'PRO', icon: ASSETS.nav.pro, active: true },
    { key: 'hrm', label: 'HRM', icon: ASSETS.nav.hrm },
    { key: 'sales', label: 'Sales', icon: ASSETS.nav.sales },
    { key: 'retailer', label: 'Retailer', icon: ASSETS.nav.retailer },
    { key: 'delivery', label: 'Delivery', icon: ASSETS.nav.delivery },
    { key: 'ict', label: 'ICT', icon: ASSETS.nav.ict },
    { key: 'fleet', label: 'Fleet', icon: ASSETS.nav.fleet },
  ];

  return `
    <header class="app-header">
      <div class="app-brand" data-action="go-home" title="Go to Procurement Home">
        <img src="${ASSETS.iesLogo}" alt="IES" />
        <span class="app-brand-name">IES</span>
      </div>
      <nav class="app-nav">
        ${navItems
          .map(
            (n) => `
          <button class="app-nav-item ${n.active ? 'is-active' : ''}" data-action="${n.key === 'pro' ? 'go-home' : 'nav-placeholder'}" data-label="${esc(n.label)}">
            <img src="${n.icon}" alt="" />
            <span>${esc(n.label)}</span>
          </button>`
          )
          .join('')}
        <button class="app-nav-item" data-action="nav-placeholder" data-label="More Modules" title="More Modules">
          <img src="${ASSETS.nav.ellipsis}" alt="" />
        </button>
      </nav>
      <div class="app-header-right">
        <div class="app-user" data-action="open-user-menu" title="Switch Prototype Role">
          <img src="${ASSETS.avatars?.[state.currentUser?.role] || ASSETS.avatarAdmin}" alt="${esc(state.currentUser?.label || state.currentUser?.name || 'Admin Admin')}" />
          <span class="app-user-name">${esc(state.currentUser?.label || state.currentUser?.name || 'Admin Admin')}</span>
        </div>
        <button
          type="button"
          class="app-reset-btn"
          data-action="open-reset-confirm"
          title="Reset all data to default (PR, PQ, PA, PO)"
          aria-label="Reset all data to default"
        >
          ${icon.reload(14)}
        </button>
      </div>
    </header>
  `;
}

export function renderPageTabs(mod) {
  const tabs = state.tabs[mod] || [];
  const activeId = state.activeTab[mod];

  return `
    <div class="page-tabs-bar">
      <div class="page-tabs-track">
        ${tabs
          .map(
            (t) => `
          <div class="page-tab ${t.id === activeId ? 'is-active' : ''}" data-action="switch-tab" data-mod="${mod}" data-tab-id="${esc(t.id)}">
            <span>${esc(t.label)}</span>
            ${
              t.closable
                ? `<button class="page-tab-close" data-action="close-tab" data-mod="${mod}" data-tab-id="${esc(t.id)}" title="Close tab">${icon.close(10)}</button>`
                : ''
            }
          </div>`
          )
          .join('')}
        <button class="page-tab-add" data-action="new-tab-create" data-mod="${mod}" title="Create New">
          ${icon.plus(13)}
        </button>
      </div>
      <button class="page-tabs-more" data-action="open-reset-confirm" title="Reset Demo Data (60 records)">
        ${icon.ellipsis(14)}
      </button>
    </div>
  `;
}
