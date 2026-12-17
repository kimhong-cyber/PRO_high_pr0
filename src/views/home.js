import { ASSETS } from '../icons.js';
import { state } from '../store.js';

export function renderProHome() {
  const isRequester = state.currentUser?.role === 'requester';
  const cards = [
    {
      mod: 'pr',
      title: 'Purchase Requisition',
      desc: 'Manage purchase requests',
      img: ASSETS.cards.pr,
    },
    {
      mod: 'pq',
      title: 'Quotation',
      desc: 'Request Vendor quotes',
      img: ASSETS.cards.pq,
    },
    {
      mod: 'pa',
      title: 'Purchase Approval',
      desc: 'Approve and compare quote',
      img: ASSETS.cards.pa,
    },
    {
      mod: 'po',
      title: 'Purchase Order',
      desc: 'Create and Track POs',
      img: ASSETS.cards.po,
    },
  ];

  const visibleCards = isRequester ? cards.filter((c) => c.mod === 'pr') : cards;

  return `
    <main class="pro-home">
      ${visibleCards
        .map(
          (c) => `
        <button class="pro-card" data-action="enter-module" data-mod="${c.mod}">
          <div class="pro-card-main">
            <img src="${c.img}" alt="${c.title}" />
            <div class="pro-card-text">
              <h2 class="pro-card-title">${c.title}</h2>
              <p class="pro-card-desc">${c.desc}</p>
            </div>
          </div>
          <span class="pro-card-arrow" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 1024 1024" fill="currentColor">
              <path d="M869 487.8L491.2 159.9c-2.9-2.5-6.6-3.9-10.5-3.9h-88.5c-7.4 0-10.8 9.2-5.2 14l350.2 304H152c-4.4 0-8 3.6-8 8v60c0 4.4 3.6 8 8 8h585.1L386.9 854c-5.6 4.9-2.2 14 5.2 14h91.5c1.9 0 3.8-.7 5.2-2L869 536.2a32.07 32.07 0 0 0 0-48.4z"/>
            </svg>
          </span>
        </button>`
        )
        .join('')}
    </main>
  `;
}
