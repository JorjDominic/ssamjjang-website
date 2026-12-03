import React, { useEffect, useState } from 'react';
import { formatPrice, site } from '../data/site.js';

export default function Reservation({ plan, onChooseBranch, onConfirmed }) {
  const [submitted, setSubmitted] = useState(false);
  const [guests, setGuests] = useState(2);
  const validGuests = Number.isInteger(Number(guests)) && Number(guests) >= 1 && Number(guests) <= 20;
  useEffect(() => setSubmitted(false), [plan]);
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Manila' });
  return <section id="reservation" className="reservation-section" aria-labelledby="reservation-title"><div className="container section-inner reservation-layout">
    <div className="reservation-heading"><p className="eyebrow">05 / Make it a plan</p><h2 id="reservation-title">YOUR PEOPLE.<br />OUR TABLE.</h2><p>Birthday? Catch-up? Just really hungry?<br />There’s a seat for you here.</p><div className="reservation-hours"><span className="live-dot" />{site.hours}</div></div>
    <form className="reservation-form" onChange={() => setSubmitted(false)} onSubmit={(event) => { event.preventDefault(); setSubmitted(true); onConfirmed?.(); }}>
      <div className="form-heading"><h3>Plan your next gathering</h3><span aria-hidden="true">↗</span></div>
      {(plan.dishes.length > 0 || plan.tier) && <div className="form-plan"><span>ON YOUR TABLE</span><p>{[plan.tier?.name, ...plan.dishes].filter(Boolean).join(' · ')}</p>{plan.tier && validGuests && <strong>{formatPrice(plan.tier.price * guests)} <small>for {guests} guests · illustrative total</small></strong>}</div>}
      <label className="field-full">Your name<input name="name" placeholder="What should we call you?" autoComplete="name" required pattern=".*\S.*" /></label>
      <label className="field-full">Your neighbourhood<select name="branch" value={plan.branch} onChange={event => onChooseBranch(event.target.value)} required><option value="" disabled>Choose a branch</option>{site.branches.map(({ name }) => <option key={name}>{name}</option>)}</select></label>
      <label>Date<input name="date" type="date" min={today} required /></label><label>Time<input name="time" type="time" required /></label>
      <label className="field-full">How many at the table?<input name="guests" type="number" min="1" max="20" value={guests} onChange={event => setGuests(event.target.value)} required /></label>
      <button className="button" type="submit">Check my table details <span aria-hidden="true">↗</span></button>
      <p className="reservation-note">A little heads-up: this is a restaurant concept. This form checks your details but doesn’t send a booking.</p>
      <p className="form-status" role="status">{submitted ? 'Your details look good. No booking has been sent.' : ''}</p>
    </form>
  </div></section>;
}
