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
        </button>`
        )
        .join('')}
    </main>
  `;
}
