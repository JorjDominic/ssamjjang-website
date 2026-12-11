import React, { useLayoutEffect, useRef } from 'react';

const doneness = cook => cook < 30 ? 'Fresh' : cook < 70 ? 'Sizzling' : 'Charred';

export default function RestaurantControls({ interaction, flipped, showingSsam, onShowSsam, importedGrill }) {
  const slider = useRef(null);
  const readout = useRef(null);
  const cook = Math.round(interaction.current.cook * 100);

  useLayoutEffect(() => {
    const grill = interaction.current;
    grill.syncCook = () => {
      if (!slider.current) return;
      const percent = Math.round(grill.cook * 100);
      if (Number(slider.current.value) !== percent) slider.current.value = percent;
      const label = doneness(percent);
      if (readout.current.textContent !== label) readout.current.textContent = label;
    };
    return () => { delete grill.syncCook; };
  }, [interaction]);

  function rotate(amount) {
    interaction.current.yaw = Math.max(-1.2, Math.min(1.2, interaction.current.yaw + amount));
    interaction.current.invalidate?.();
  }

  function reset() {
    interaction.current.yaw = 0;
    interaction.current.pitch = 0;
    interaction.current.invalidate?.();
  }

  return (
    <div className="restaurant-controls">
      <div className="restaurant-views" role="group" aria-label="Restaurant view">
        <button type="button" className="theme-toggle" aria-pressed={!showingSsam} onClick={() => onShowSsam(false)}>The grill</button>
        <button type="button" className="theme-toggle" aria-pressed={showingSsam} onClick={() => onShowSsam(true)}>Build your ssam</button>
      </div>
      {!showingSsam && (
        <div className="restaurant-grill-controls">
          <div className="grill-lab-actions">
            <button type="button" aria-label="Rotate grill left" onClick={() => rotate(-.25)}>&#8592;</button>
            {importedGrill
              ? <button type="button" className="theme-toggle" onClick={reset}>Reset view</button>
              : <button type="button" className="flip-button" onClick={() => { interaction.current.request += 1; interaction.current.invalidate?.(); }}>Flip a slice</button>}
            <button type="button" aria-label="Rotate grill right" onClick={() => rotate(.25)}>&#8594;</button>
          </div>
          {!importedGrill && <label className="doneness-control">
            Doneness
            <input ref={slider} type="range" min="0" max="100" defaultValue={cook} onChange={event => {
              const grill = interaction.current;
              grill.cook = Number(event.target.value) / 100;
              grill.manualCook = true;
              grill.syncCook?.();
              grill.onCookChange?.();
              grill.invalidate?.();
            }} />
            <span ref={readout}>{doneness(cook)}</span>
          </label>}
          {!importedGrill && <div className="restaurant-grill-status">
            <button type="button" className="theme-toggle" onClick={reset}>Reset view</button>
            <p role="status">{flipped > 0 ? `${flipped} ${flipped === 1 ? 'flip' : 'flips'}` : 'Tap a slice to flip it.'}</p>
          </div>}
        </div>
      )}
    </div>
  );
}
