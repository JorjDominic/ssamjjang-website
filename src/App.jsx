import React, { useState } from 'react';
import { usePageMotion } from './hooks/usePageMotion.js';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Promo from './components/Promo.jsx';
import SsamBuilder from './components/SsamBuilder.jsx';
import Menu from './components/Menu.jsx';
import Branches from './components/Branches.jsx';
import Reservation from './components/Reservation.jsx';
import Footer from './components/Footer.jsx';
import { useStationTimeline } from './hooks/useStationTimeline.js';
import { stations } from './three/stations.js';

export default function App() {
  usePageMotion();
  const [bookingPulse, setBookingPulse] = useState(0);
  const [dishIndex, setDishIndex] = useState(0);
  const [ssam, setSsam] = useState({ combo: [], wrapped: false });
  const toggleIngredient = (ingredient) => setSsam(current => ({ wrapped: false, combo: current.combo.includes(ingredient) ? current.combo.filter(item => item !== ingredient) : [...current.combo, ingredient] }));
  const [world, setWorld] = useState(false);
  const { progress, station, navigate } = useStationTimeline(world);
  const [plan, setPlan] = useState({ dishes: [], tier: null, branch: '' });
  const toggleDish = (name) => setPlan(current => ({ ...current, dishes: current.dishes.includes(name) ? current.dishes.filter(dish => dish !== name) : [...current.dishes, name] }));
  const chooseTier = (tier) => setPlan(current => ({ ...current, tier }));
  const chooseBranch = (branch) => setPlan(current => ({ ...current, branch }));
  const hasPlan = plan.dishes.length > 0 || plan.tier || plan.branch;
  return (
    <>
      <div className="page-progress" aria-hidden="true" />
      <div onClick={navigate}><Nav /></div>
      <div className="world-page" data-world={world} onClick={navigate}>
      <main id="main-content" tabIndex={-1}>
        <Hero progress={progress} station={station} world={world} onWorldReady={setWorld} ssam={ssam} onIngredient={toggleIngredient} dishIndex={dishIndex} onDish={setDishIndex} branch={plan.branch} bookingPulse={bookingPulse} />
        {[
          <SsamBuilder ssam={ssam} onIngredient={toggleIngredient} onWrap={() => setSsam(current => ({ ...current, wrapped: !current.wrapped }))} onReset={() => setSsam({ combo: [], wrapped: false })} />,
          <><Menu world={world} dishIndex={dishIndex} onDish={setDishIndex} selected={plan.dishes} onToggleDish={toggleDish} /><Promo selected={plan.tier} onChooseTier={chooseTier} /></>,
          <Branches selected={plan.branch} onChooseBranch={chooseBranch} />,
          <><Reservation onConfirmed={() => setBookingPulse(current => current + 1)} plan={plan} onChooseBranch={chooseBranch} /><Footer /></>,
        ].map((content, index) => <div key={stations[index + 1].id} className="station-panel" data-active={station === index + 1} inert={world && station !== index + 1} tabIndex={-1} aria-label={stations[index + 1].label}>{content}</div>)}
      </main>
      {world && <nav className="station-nav" aria-label="Table stations">{stations.map((item, index) => <a key={item.id} href={'#' + item.id} aria-current={index === station ? 'step' : undefined}>{String(index + 1).padStart(2, '0')} / {item.label}</a>)}</nav>}
      </div>
      {hasPlan && <aside onClick={navigate} className="table-dock" aria-label="Your table plan"><div><span>YOUR TABLE PLAN</span><p role="status">{[plan.dishes.length ? `${plan.dishes.length} ${plan.dishes.length === 1 ? 'dish' : 'dishes'}` : '', plan.tier?.name, plan.branch].filter(Boolean).join(' · ')}</p></div><a className="button button-small" href="#reservation">Plan my visit <span aria-hidden="true">↗</span></a><button className="clear-plan" type="button" aria-label="Clear table plan" onClick={() => setPlan({ dishes: [], tier: null, branch: '' })}>×</button></aside>}
    </>
  );
}
