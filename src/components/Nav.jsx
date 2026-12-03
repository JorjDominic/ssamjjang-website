import React, { useState } from 'react';
import { site } from '../data/site.js';
import logo from '../../ssamjjang.jpg';

export default function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <nav className="container nav" aria-label="Main navigation">
        <a className="wordmark" href="#top" aria-label={site.brand + ' home'}><img className="brand-logo" src={logo} width="447" height="447" alt={site.brand} fetchPriority="high" decoding="async" /><span className="brand-name">SSAMJANG<small>EXPRESS</small></span></a>
        <button className="nav-toggle" type="button" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen(!open)}>{open ? 'Close −' : 'Menu +'}</button>
        <div id="nav-links" className="nav-links" data-open={open} onClick={(event) => { if (event.target.closest('a')) setOpen(false); }} onKeyDown={(event) => { if (event.key === 'Escape') { setOpen(false); document.querySelector('.nav-toggle').focus(); } }}>
          <a href="#ssam-builder">Build your ssam</a><a href="#menu">The menu</a><a href="#promos">Grill sets</a><a href="#branches">Find us</a>
          <a className="button button-small" href="#reservation">Get a table <span aria-hidden="true">↗</span></a>
        </div>
      </nav>
    </header>
  );
}
