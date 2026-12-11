export function createTitleFlip(heading) {
  const groups = Array.from(heading.querySelectorAll('.hero-title-group'), element => ({
    element, angle: element.dataset.flipped === 'true' ? 180 : 0, speed: 0,
  }));
  const damping = 9.5;
  const frequency = 9.5;

  groups.forEach(group => {
    group.element.style.setProperty('--turn', `${group.angle}deg`);
  });
  heading.dataset.dampedFlip = '';

  return {
    update(milliseconds) {
      const delta = milliseconds / 1000;
      const decay = Math.exp(-damping * delta);
      const sine = Math.sin(frequency * delta);
      const cosine = Math.cos(frequency * delta);
      let turning = false;
      for (const group of groups) {
        const target = group.element.dataset.flipped === 'true' ? 180 : 0;
        const difference = group.angle - target;
        if (!difference && !group.speed) continue;
        const slope = (group.speed + damping * difference) / frequency;
        const displacement = difference * cosine + slope * sine;
        group.angle = target + displacement * decay;
        group.speed = (frequency * (slope * cosine - difference * sine) - damping * displacement) * decay;
        if (Math.abs(group.angle - target) < .08 && Math.abs(group.speed) < 1) {
          group.angle = target;
          group.speed = 0;
        }
        const fold = Math.sin(Math.PI * Math.max(0, Math.min(1, group.angle / 180)));
        group.element.style.setProperty('--turn', `${group.angle.toFixed(2)}deg`);
        group.element.style.setProperty('--fold', fold.toFixed(3));
        turning ||= group.angle !== target || group.speed !== 0;
      }
      if (turning !== heading.hasAttribute('data-turning')) heading.toggleAttribute('data-turning', turning);
    },
    dispose() {
      delete heading.dataset.dampedFlip;
      delete heading.dataset.turning;
      for (const { element } of groups) {
        element.style.removeProperty('--turn');
        element.style.removeProperty('--fold');
      }
    },
  };
}
