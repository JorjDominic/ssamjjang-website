import React from 'react';
import { site } from '../data/site.js';

export default function Branches({ selected, onChooseBranch }) {
  return <section id="branches" className="branches-section paper-section" aria-labelledby="branches-title"><div className="container section-inner">
    <div className="section-heading"><div><p className="eyebrow">04 / Meet you at the grill</p><h2 id="branches-title">YOUR LOCAL<br />GOOD TIME.</h2></div><p>Different neighbourhoods. Same full table.<br />Find a spot for your next gathering.</p></div>
    <div className="branch-list">{site.branches.map(({ name, detail }, index) => <article className="branch-row" key={name} data-selected={selected === name}><span className="branch-number">0{index + 1}</span><h3>{name}</h3><p>{detail}</p><div className="branch-actions"><button type="button" className="branch-select" aria-label={'Select ' + name} aria-pressed={selected === name} onClick={() => onChooseBranch(name)}>{selected === name ? 'Selected' : 'Choose this branch'}</button><a href="#reservation" onClick={() => onChooseBranch(name)} className="branch-link" aria-label={'Plan a visit to ' + name}>Plan a visit <span aria-hidden="true">&#8599;</span></a></div></article>)}</div>
    <p className="branch-note">Concept locations shown for illustration.</p>
  </div></section>;
}
