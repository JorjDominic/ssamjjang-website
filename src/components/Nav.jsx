import React, { useEffect, useRef, useState } from 'react';
import { businesses, site } from '../data/site.js';
import logo from '../../ssamjjang.jpg';

function SocialIcons() {
  return (
    <div className="brand-nav-social">
      <svg viewBox="0 0 24 24" role="img" aria-label="Facebook">
        <circle cx="12" cy="12" r="11" fill="#1877f2" />
        <path fill="#fff" d="M13.5 23v-9.7h3l.45-3h-3.45V8.4c0-.87.24-1.47 1.5-1.47h1.6V4.25a21 21 0 0 0-2.34-.12c-2.31 0-3.9 1.41-3.9 4v2.17H7.7v3h2.66v9.58c.54.08 1.09.12 1.64.12h1.5Z" />
      </svg>
      <svg viewBox="0 0 24 24" role="img" aria-label="Instagram" fill="none" stroke="#e1306c" strokeWidth="2">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
        <circle cx="12" cy="12" r="4.25" />
        <circle cx="17.5" cy="6.5" r=".8" fill="#e1306c" stroke="none" />
      </svg>
      <svg className="brand-nav-tiktok" viewBox="0 0 24 24" role="img" aria-label="TikTok" fill="currentColor">
        <path d="M15.9 2h-3.3v13.2a2.7 2.7 0 1 1-2.7-2.7c.27 0 .53.04.77.12V9.25a6 6 0 1 0 5.23 5.95V8.34a8 8 0 0 0 4.7 1.55v-3.3A4.7 4.7 0 0 1 15.9 2Z" />
      </svg>
    </div>
  );
}

function BusinessLinks({ label, prefix, jumpToBusiness }) {
  return (
    <details className="nav-dropdown" name="ssamjang-navigation">
      <summary>{label}</summary>
      <ul>
        {businesses.map(business => (
          <li key={business.id}>
            <a href={`#${prefix ? prefix + '-' : ''}${business.id}`}
              onClick={event => jumpToBusiness?.(business.id, event)}>{business.label}</a>
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function Nav({ world, jumpToBusiness }) {
  const [open, setOpen] = useState(false);
  const menuToggle = useRef(null);
  const header = useRef(null);
  useEffect(() => {
    const element = header.current;
    const observer = new ResizeObserver(() => {
      document.documentElement.style.setProperty('--header-height', element.offsetHeight + 'px');
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme !== 'light');

  function toggleTheme() {
    const nextTheme = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = nextTheme;
    setDark(!dark);
    try {
      localStorage.setItem('ssamjang-theme', nextTheme);
    } catch {}
  }
  return (
    <header ref={header} className="site-header">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <nav className="container nav brand-nav" aria-label="Main navigation">
        <div className="brand-nav-top">
          <SocialIcons />
          <a className="wordmark" href="#top" aria-label={site.brand + ' home'} onClick={() => setOpen(false)}>
            <img className="brand-logo" src={logo} width="48" height="48" alt="" />
            <span className="brand-name">{site.brand}</span>
          </a>
          <button className="theme-toggle" type="button" onClick={toggleTheme}>{dark ? 'Light mode' : 'Dark mode'}</button>
          <button ref={menuToggle} className="nav-toggle" type="button" aria-expanded={open}
            aria-controls="nav-links" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Browse'}</button>
        </div>
        <div id="nav-links" className="nav-links" data-open={open}
          onClick={event => {
            const link = event.target.closest('a');
            if (!link) return;
            const dropdown = link.closest('details');
            if (dropdown) dropdown.open = false;
            setOpen(false);
          }}
          onKeyDown={event => {
            if (event.key !== 'Escape') return;
            const dropdown = event.target.closest('details[open]');
            if (dropdown) {
              dropdown.open = false;
              dropdown.querySelector('summary').focus();
            } else if (open) {
              setOpen(false);
              menuToggle.current.focus();
            }
          }}>
          <a href="#top">Home</a>
          <a href="#about">About Us</a>
          <BusinessLinks label="Businesses" prefix={world ? 'story' : ''} jumpToBusiness={jumpToBusiness} />
          <BusinessLinks label="Locations" prefix="location" />
          <BusinessLinks label="Menu" prefix="menu" />
          <a href="#media">Media</a>
          <a href="#franchise">Franchise</a>
        </div>
      </nav>
    </header>
  );
}
