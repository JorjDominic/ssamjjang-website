import React from 'react';
import { businesses } from '../data/site.js';

const ingredients = {
  cutlets: ['Cutlets', 'Sliced breaded cutlets.'],
  rice: ['Rice', 'A side of steamed rice.'],
  egg: ['Egg', 'Rolled egg cut into bites.'],
  stew: ['Stew', 'A bowl topped with tofu and greens.'],
};

function ExperienceControls({ id, experience, onAction, interaction, importedGrill }) {
  const { slices, opened, ingredient, product } = experience;
  if (id === 'restaurant') {
    if (!importedGrill) return <div className="experience-controls">
      <button type="button" onClick={() => {
        interaction.current.request++;
        interaction.current.invalidate?.();
      }}>Flip a slice</button>
      <label>Doneness <input type="range" min="0" max="100" key={slices[0].revision} defaultValue={interaction.current.cook * 100}
        onChange={event => {
          interaction.current.cook = event.target.valueAsNumber / 100;
          interaction.current.invalidate?.();
        }} /></label>
      <button type="button" onClick={() => onAction('reset')}>Reset grill</button>
    </div>;
    const flips = slices.reduce((sum, slice) => sum + slice.turns, 0);
    return <div className="experience-controls" aria-label="Grill controls" role="group">
      <p>Tap a cut to start searing. Tap it again to flip.</p>
      {slices.map(({ started }, index) => <button type="button" key={index} onClick={() => onAction('slice', index)}>
        {started ? 'Flip' : 'Sear'} cut {index + 1}
      </button>)}
      <button type="button" onClick={() => onAction('reset')}>Reset grill</button>
      <p role="status">{slices.filter(slice => slice.started).length} cuts searing ? {flips} {flips === 1 ? 'flip' : 'flips'}</p>
    </div>;
  }
  if (id === 'express') return <div className="experience-controls" aria-label="Meal controls" role="group">
    <button type="button" aria-expanded={opened} onClick={() => onAction('meal')}>{opened ? 'Set the tray' : 'Reveal the meal'}</button>
    {opened && Object.entries(ingredients).map(([key, [name]]) => <button type="button" key={key}
      aria-pressed={ingredient === key} onClick={() => onAction('ingredient', key)}>{name}</button>)}
    {opened && <p role="status">{ingredients[ingredient]?.[1] ?? 'Choose an ingredient to explore the illustrated meal.'}</p>}
  </div>;
  return <div className="experience-controls" aria-label="Shelf controls" role="group">
    <p>Pick an illustrated package to bring it forward.</p>
    {Array.from({ length: 8 }, (_, index) => <button type="button" key={index}
      aria-label={`Package ${index + 1}`} aria-pressed={product === index}
      onClick={() => onAction('product', index)}>{index + 1}</button>)}
    {product !== null && <>
      <p role="status">Illustrated package {product + 1}</p>
      <button type="button" onClick={() => onAction('rotate', -.65)}>Rotate left</button>
      <button type="button" onClick={() => onAction('rotate', .65)}>Rotate right</button>
      <button type="button" onClick={() => onAction('product', product)}>Return to shelf</button>
    </>}
  </div>;
}

export default function BusinessPanels({ world, businessId, experience, onAction, interaction, importedGrill }) {
  return (
    <div className="container business-panels" data-integrated={world}>
      {businesses.map(business => {
        const active = !world || business.id === businessId;
        return (
          <section key={business.id} id={business.id} className="business-panel" hidden={!active}
            data-reversed={business.id === 'express'}
            data-engaged={business.id === 'restaurant' ? experience.slices.some(slice => slice.started)
              : business.id === 'express' ? experience.opened : experience.product !== null}
            aria-labelledby={business.id + '-title'}>
            {world && <div className="business-media" aria-hidden="true" />}
            <div className="business-copy-window">
              <div className="business-copy">
                <p className="eyebrow">Established in {business.established}</p>
                <h2 id={business.id + '-title'}>{business.name}</h2>
                <p>{business.blurb}</p>
                {business.highlights.filter(highlight => highlight !== 'TODO').map(highlight => <p key={highlight}>{highlight}</p>)}
                {world && active && <ExperienceControls id={business.id} {...{ experience, onAction, interaction, importedGrill }} />}
                {active && business.photos.map(src => (
                  <img key={src} className="business-photo" src={src} alt={business.name}
                    loading="lazy" decoding="async" />
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
