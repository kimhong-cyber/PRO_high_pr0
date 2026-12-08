import { ASSETS } from '../icons.js';

export function renderProHome() {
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

  return `
    <main class="pro-home">
      ${cards
        .map(
          (c) => `
        <button class="pro-card" data-action="enter-module" data-mod="${c.mod}">
          <img src="${c.img}" alt="${c.title}" />
          <div>
            <h2 class="pro-card-title">${c.title}</h2>
            <p class="pro-card-desc">${c.desc}</p>
          </div>
        </button>`
        )
        .join('')}
    </main>
  `;
}
