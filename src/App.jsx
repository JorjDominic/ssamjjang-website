import React, { useRef, useState } from 'react';
import { usePageMotion } from './hooks/usePageMotion.js';
import { useStationTimeline } from './hooks/useStationTimeline.js';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import BusinessInformation from './components/BusinessInformation.jsx';

export default function App() {
  const [world, setWorld] = useState(false);
  const page = useRef(null);
  const interaction = useRef({ yaw: 0, pitch: 0, cook: 0, manualCook: false, request: 0, dragged: false, invalidate: null });
  usePageMotion(page);
  const { businessId, story, jumpToBusiness } = useStationTimeline(page, world, interaction);

  return (
    <>
      <Nav world={world} jumpToBusiness={jumpToBusiness} />
      <main ref={page} id="main-content" className="business-world" tabIndex={-1}>
        <Hero story={story} businessId={businessId} world={world} onWorldReady={setWorld}
          jumpToBusiness={jumpToBusiness} interaction={interaction} />
        <BusinessInformation {...{ world, jumpToBusiness }} />
      </main>
    </>
  );
}
