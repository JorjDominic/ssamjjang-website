import React from 'react';
import { formatPrice, site } from '../data/site.js';

export default function Promo({ selected, onChooseTier }) {
  return (
    <section id="promos" className="sets-section" aria-labelledby="promos-title">
      <div className="container section-inner sets-layout">
        <div className="sets-intro"><p className="eyebrow">02 / More of what you love</p><h2 id="promos-title">ALL IN.<br />ALL YOURS.</h2><p>Pick your grill set. Keep the banchan coming. There’s always room for one more round.</p><span className="sets-hangul" lang="ko" aria-hidden="true">무한리필</span></div>
        <div className="sets-board"><div className="sets-board-heading"><span>THE UNLIMITED LINEUP</span><span>PER GUEST</span></div>
          {site.tiers.map((tier, index) => <article className="set-row" key={tier.name} data-selected={selected?.name === tier.name}><span className="set-number" aria-hidden="true">0{index + 1}</span><div className="set-copy"><h3>{tier.name}</h3><p>{tier.detail}</p></div><strong className="set-price">{formatPrice(tier.price)}</strong><button type="button" onClick={() => onChooseTier(tier)} aria-pressed={selected?.name === tier.name} aria-label={'Choose ' + tier.name} className="set-arrow">{selected?.name === tier.name ? '✓' : '+'}</button></article>)}
          <div className="sets-board-footer"><span>Rice + refillable banchan included</span><a href="#reservation">Let’s eat <span aria-hidden="true">↗</span></a></div>
        </div>
      </div>
    </section>
  );
}
