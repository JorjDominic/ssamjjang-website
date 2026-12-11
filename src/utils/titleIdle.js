const accentDelay = () => 8000 + Math.random() * 4000;

export function createTitleIdle(heading) {
  const interaction = heading.parentElement;
  const letters = Array.from(heading.querySelectorAll('.hero-title-float'));
  let timer, due;
  let remaining = accentDelay();
  let previousLetter = -1;
  let sweep = -1;
  let flicker = -1;

  function hop() {
    timer = undefined;
    if (!interaction.matches(':hover') && interaction.dataset.flipped !== 'true' && !heading.hasAttribute('data-turning') &&
        !heading.getAnimations({ subtree: true }).some(animation => animation.transitionProperty === 'transform' && animation.playState === 'running')) {
      let next = Math.floor(Math.random() * (letters.length - Number(previousLetter >= 0)));
      if (previousLetter >= 0 && next >= previousLetter) next++;
      previousLetter = next;
      letters[next].setAttribute('data-letter-accent', '');
    }
    remaining = accentDelay();
    resume();
  }

  function resume() {
    if (timer !== undefined) return;
    due = performance.now() + remaining;
    timer = window.setTimeout(hop, remaining);
  }

  function pause() {
    if (timer === undefined) return;
    window.clearTimeout(timer);
    timer = undefined;
    remaining = Math.max(0, due - performance.now());
  }

  function finish(event) {
    if (event.animationName === 'hero-letter-hop') event.target.removeAttribute('data-letter-accent');
  }

  heading.addEventListener('animationend', finish);

  return {
    resume, pause,
    update(elapsed, heat) {
      const nextSweep = Math.min(1, (elapsed % 6200) / 2200);
      const seconds = elapsed / 1000;
      const nextFlicker = heat * (.07 + .032 * Math.sin(seconds * 7.1) +
        .018 * Math.sin(seconds * 13.7) + .01 * Math.sin(seconds * 23.9));
      if (Math.abs(nextSweep - sweep) >= .002) {
        heading.style.setProperty('--sweep', nextSweep.toFixed(3));
        sweep = nextSweep;
      }
      if (Math.abs(nextFlicker - flicker) >= .002) {
        heading.style.setProperty('--flicker', nextFlicker.toFixed(3));
        flicker = nextFlicker;
      }
    },
    dispose() {
      pause();
      heading.removeEventListener('animationend', finish);
      letters.forEach(letter => letter.removeAttribute('data-letter-accent'));
      heading.style.removeProperty('--sweep');
      heading.style.removeProperty('--flicker');
    },
  };
}
