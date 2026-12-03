import React, { useEffect, useRef, useState } from 'react';
import { site } from '../data/site.js';

export default function Menu({ selected, onToggleDish, world, dishIndex, onDish }) {
  const [category, setCategory] = useState('All');
  const [preview, setPreview] = useState(null);
  const dialog = useRef(null);
  const categories = ['All', ...new Set(site.menu.map((item) => item.category))];
  const items = site.menu.filter((item) => category === 'All' || category === item.category);
  useEffect(() => {
    if (!dialog.current) return;
    if (preview && !dialog.current.open) dialog.current.showModal();
    if (!preview && dialog.current.open) dialog.current.close();
  }, [preview]);
  useEffect(() => {
    if (!preview) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [Boolean(preview)]);
  function step(direction) {
    const index = items.findIndex(item => item.name === preview.name);
    setPreview(items[(index + direction + items.length) % items.length]);
  }
  if (world) {
    const dish = site.menu[dishIndex];
    const cycle = direction => onDish((dishIndex + direction + site.menu.length) % site.menu.length);
    return <section id="menu" className="world-menu" aria-labelledby="menu-title">
      <p className="eyebrow">01 / Straight to the good stuff</p>
      <h2 id="menu-title">COME HUNGRY.</h2>
      <p>Take a closer look. Pick your favourites.<br />Build a table worth gathering around.</p>
      <div className="world-dish-list" role="group" aria-label="Choose a dish">{site.menu.map((item,index) => <button key={item.name} type="button" aria-pressed={dishIndex === index} onClick={() => onDish(index)}><span>0{index+1}</span>{item.name}<small>{item.category}</small></button>)}</div>
      <article className="world-dish-detail" aria-live="polite" aria-atomic="true">
        <p className="eyebrow">{dish.category} / Your next favourite</p><h3>{dish.name}</h3><p>{dish.detail}</p>
        <p className="preview-hint">Add it to your table plan, then keep exploring.</p>
        <button className="button" type="button" aria-pressed={selected.includes(dish.name)} onClick={() => onToggleDish(dish.name)}>{selected.includes(dish.name) ? 'On my table' : 'Add to my table'}<span aria-hidden="true">{selected.includes(dish.name) ? 'Added' : '+'}</span></button>
      </article>
      <div className="preview-navigation"><button type="button" aria-label="Previous dish" onClick={() => cycle(-1)}>Previous</button><span>{dishIndex+1} / {site.menu.length}</span><button type="button" aria-label="Next dish" onClick={() => cycle(1)}>Next</button></div>
      <p className="menu-note">Hover a plate. Tap a dish. Find your favourite.</p>
      <a className="text-link" href="#promos">Find your grill set</a>
    </section>;
  }
  return (
    <section id="menu" className="menu-section paper-section" aria-labelledby="menu-title">
      <div className="flavour-strip" aria-hidden="true"><span>GRILL IT.</span><span>WRAP IT.</span><span>LOVE IT.</span><span lang="ko">맛있게 드세요</span></div>
      <div className="container section-inner">
        <div className="section-heading"><div><p className="eyebrow">01 / Straight to the good stuff</p><h2 id="menu-title">COME HUNGRY.</h2></div><p>Take a closer look. Pick your favourites.<br />Build a table worth gathering around.</p></div>
        <div className="menu-toolbar"><p className="menu-note">Tap a dish. Find your favourite.</p><div className="menu-filters" role="group" aria-label="Menu categories">{categories.map((name) => <button type="button" key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}<span aria-hidden="true">{String(site.menu.filter(item => name === 'All' || item.category === name).length).padStart(2, '0')}</span></button>)}</div></div>
        <div className="menu-grid">{items.map((item, index) => <article className="menu-card" key={item.name}>
          <button className="menu-photo" type="button" aria-label={'Explore ' + item.name} onClick={() => setPreview(item)}><img src={item.image} width="480" height="320" alt="" loading="lazy" /><span className="photo-index" aria-hidden="true">0{index + 1}</span><span className="photo-open">Take a closer look <span aria-hidden="true">↗</span></span></button>
          <div className="menu-card-title"><h3>{item.name}</h3><button className="dish-add" type="button" aria-label={(selected.includes(item.name) ? 'Remove ' : 'Add ') + item.name + (selected.includes(item.name) ? ' from table' : ' to table')} aria-pressed={selected.includes(item.name)} onClick={() => onToggleDish(item.name)}>{selected.includes(item.name) ? '✓' : '+'}</button></div><p>{item.detail}</p>
        </article>)}</div>
        <div className="menu-footnote"><span>Good food is better shared.</span><a className="text-link" href="#promos">Find your grill set <span aria-hidden="true">↗</span></a></div>
      </div>
      <dialog ref={dialog} className="dish-dialog" aria-labelledby="dish-preview-title" onClose={() => setPreview(null)} onClick={(event) => { if (event.target === event.currentTarget) setPreview(null); }} onKeyDown={(event) => { if (event.key === 'ArrowRight') { event.preventDefault(); step(1); } if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); } }}>
        {preview && <div className="dish-preview">
          <div className="dish-preview-image"><img src={preview.image} alt={preview.name} width="480" height="320" /><span className="preview-category">{preview.category} / SSAMJANG</span></div>
          <div className="dish-preview-copy"><button className="dialog-close" type="button" aria-label="Close dish preview" onClick={() => setPreview(null)}>×</button><p className="eyebrow">Your next favourite</p><h2 id="dish-preview-title">{preview.name}</h2><p>{preview.detail}</p><p className="preview-hint">Add it to your table plan, then keep exploring.</p><button type="button" className="button" aria-pressed={selected.includes(preview.name)} onClick={() => onToggleDish(preview.name)}>{selected.includes(preview.name) ? 'On my table' : 'Add to my table'}<span aria-hidden="true">{selected.includes(preview.name) ? '✓' : '+'}</span></button><div className="preview-navigation"><button type="button" aria-label="Previous dish" onClick={() => step(-1)}>← Previous</button><span>{items.findIndex(item => item.name === preview.name) + 1} / {items.length}</span><button type="button" aria-label="Next dish" onClick={() => step(1)}>Next →</button></div></div>
        </div>}
      </dialog>
    </section>
  );
}
