import React from 'react';
import { site } from '../data/site.js';

export default function SsamBuilder({ ssam, onIngredient: toggleIngredient, onWrap, onReset, compact = false }) {
  const { combo, wrapped } = ssam;
  return (
    <section id="ssam-builder" className="ssam-section" data-compact={compact} aria-labelledby="ssam-title">
      <div className="container section-inner ssam-layout">
        <div className="ssam-image" data-building={combo.length > 0}>
          {!compact && <img src="/food/ssam-set.webp" width="480" height="320" alt="Fresh lettuce, garlic, and ssamjang for wrapping" loading="lazy" />}
          {(compact || combo.length > 0) && <div className="wrap-preview" data-wrapped={wrapped} aria-hidden="true"><div className="wrap-plate"><div className="wrap-leaf"><div className="wrap-meat" />{combo.map(ingredient => <span key={ingredient.id} className="wrap-ingredient" data-ingredient={ingredient.id} />)}</div></div><span>{!compact && (wrapped ? 'ONE PERFECT BITE.' : 'LOOKING GOOD.')}</span></div>}
          {!compact && <span className="ssam-image-label" aria-hidden="true">{wrapped ? <>WRAPPED.<br />JUST HOW YOU LIKE IT.</> : combo.length ? <>{combo.length} INGREDIENTS.<br />ONE GOOD BITE.</> : <>THE PERFECT BITE<br />IS YOURS TO MAKE.</>}</span>}
        </div>
        <div className="ssam-content">{compact ? <h3 id="ssam-title">Build your ssam</h3> : <h2 id="ssam-title">THAT?S<br /><span>A WRAP.</span></h2>}<p>Lettuce. Your favourite cut. A little heat.<br />Choose your ingredients and watch your ssam take shape.</p>
          <div className="ssam-bowls" role="group" aria-label="Choose ingredients for your ssam">{site.banchan.map((ingredient) => <button key={ingredient.id} type="button" className="ssam-bowl" data-ingredient={ingredient.id} aria-pressed={combo.includes(ingredient)} onClick={() => toggleIngredient(ingredient)}><span className="ingredient-dot" aria-hidden="true" />{ingredient.name}<span className="ingredient-check" aria-hidden="true">{combo.includes(ingredient) ? '✓' : '+'}</span></button>)}</div>
          <div className="ssam-summary"><p aria-live="polite" aria-atomic="true"><strong>{wrapped ? 'Your bite is ready / ' : 'Your bite / '}</strong>{combo.length ? combo.map(({ name }) => name).join(' + ') : 'Pick a few favourites above.'}</p><button type="button" onClick={onReset} disabled={!combo.length}>Reset</button></div>
          <button className="button wrap-action" type="button" disabled={!combo.length} aria-pressed={wrapped} onClick={onWrap}>{wrapped ? 'Unwrap & remix' : 'Wrap my ssam'}<span aria-hidden="true">{wrapped ? '↺' : '↗'}</span></button>
        </div>
      </div>
    </section>
  );
}
