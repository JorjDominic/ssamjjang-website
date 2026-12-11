import React from 'react';
import { businesses } from '../data/site.js';

const isPublished = value => value && value !== 'TODO';

export default function BusinessInformation({ world, jumpToBusiness }) {
  return (
    <>
      <section id="locations" className="business-info" aria-labelledby="locations-title">
        <div className="container section-inner">
          <h2 id="locations-title">Locations</h2>
          <div className="business-info-grid">
            {businesses.map(({ id, name, address, hours, contact, mapLink }) => (
              <article key={id} id={'location-' + id} data-reveal>
                <h3>{name}</h3>
                <p>{isPublished(address) ? address : 'Address details are currently unavailable.'}</p>
                {isPublished(hours) && <p>{hours}</p>}
                {isPublished(contact) && <p>{contact}</p>}
                {isPublished(mapLink) && <a className="text-link" href={mapLink}>View map</a>}
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="menu" className="business-info" aria-labelledby="menu-title">
        <div className="container section-inner">
          <h2 id="menu-title">Menu</h2>
          <div className="business-info-grid">
            {businesses.map(({ id, name, blurb, priceNote }) => (
              <article key={id} id={'menu-' + id} data-reveal>
                <h3>{name}</h3>
                <p>{blurb}</p>
                {isPublished(priceNote) && <p>{priceNote}</p>}
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="media" className="business-info" aria-labelledby="media-title">
        <div className="container section-inner">
          <h2 id="media-title" data-reveal>Media</h2>
          <p>Official media is currently unavailable.</p>
        </div>
      </section>
      <section id="franchise" className="business-info" aria-labelledby="franchise-title">
        <div className="container section-inner" data-reveal>
          <h2 id="franchise-title">Franchise</h2>
          <p>Franchise information is currently unavailable.</p>
        </div>
      </section>
      <section className="business-info business-finale" aria-labelledby="finale-title">
        <div className="container section-inner">
          <h2 id="finale-title">One table. Three ways to SSAMJANG.</h2>
          <ul className="business-choices">
            {businesses.map(({ id, label, accent, photos }) => <li key={id}>
              <a href={(world ? '#story-' : '#') + id} style={{ '--business-accent': accent }}
                onClick={event => jumpToBusiness(id, event)}>
                {photos[0] && <img src={photos[0]} alt="" loading="lazy" decoding="async" />}
                <span className="business-choice-name">{label}</span>
                <span className="business-choice-arrow" aria-hidden="true">&#8599;</span>
              </a>
            </li>)}
          </ul>
          <div className="finale-links">
            <a className="text-link" href="#locations">Find a location</a>
            <a className="text-link" href="#menu">Explore the menu</a>
          </div>
        </div>
      </section>
    </>
  );
}
