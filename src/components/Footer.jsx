import React from 'react';
import { site } from '../data/site.js';
import logo from '../../ssamjjang.jpg';

export default function Footer() {
  return <footer className="site-footer"><div className="container">
    <div className="footer-top"><a className="text-link" href="#top">Back to the good stuff <span aria-hidden="true">↑</span></a><nav aria-label="Footer navigation"><a href="#menu">Menu</a><a href="#branches">Find us</a><a href="#reservation">Get a table ↗</a></nav></div>
    <div className="footer-wordmark"><img className="brand-logo" src={logo} width="447" height="447" alt={site.brand} loading="lazy" decoding="async" /><span className="footer-brand-name">SSAMJANG<small>EXPRESS</small></span></div>
    <div className="footer-bottom"><p>Korean BBQ. Made for sharing.</p><p>Restaurant concept. Imagery, prices & locations are illustrative.</p><span lang="ko" aria-hidden="true">잘 먹겠습니다</span></div>
  </div></footer>;
}
