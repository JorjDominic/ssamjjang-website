const stiffness = 220;
const damping = 14;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const properties = ['--pop', '--z', '--rx', '--ry', '--push-x', '--lift-y'];

export function createTitlePop(heading, pointer, schedule) {
  const title = heading.parentElement;
  const hero = title.closest('section');
  const intro = hero.querySelector('.hero-intro');
  const header = document.querySelector('.site-header');
  const letters = Array.from(heading.querySelectorAll('.hero-title-letter'), element => ({
    element, x: 0, y: 0, radius: 1, scale: 1.28,
    target: 0, targetX: 0, targetY: 0, targetPush: 0,
    pop: 0, velocity: 0, tiltX: 0, tiltY: 0, push: 0, active: false,
  }));
  let dirty = false;
  let moving = false;
  let lastPageX, lastPageY, lastBlocked;

  function measure() {
    const bounds = title.getBoundingClientRect();
    const left = bounds.left + scrollX;
    const top = bounds.top + scrollY;
    const safeBottom = intro.getBoundingClientRect().top + scrollY - 12;
    const safeTop = (header?.offsetHeight ?? 0) + 12;

    for (const letter of letters) {
      const halfHeight = letter.element.offsetHeight / 2;
      let x = letter.element.offsetWidth / 2;
      let y = halfHeight;
      for (let node = letter.element; node && node !== title; node = node.offsetParent) {
        x += node.offsetLeft;
        y += node.offsetTop;
      }
      letter.x = left + x;
      letter.y = top + y;
      letter.radius = Math.max(1, letter.element.offsetWidth * .7);
      const room = Math.min(safeBottom - letter.y, bounds.top + y - safeTop);
      letter.scale = clamp(room / Math.max(1, halfHeight) * .94, 1, 1.28);
    }
    dirty = true;
    schedule();
  }

  function move(event) {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    const bounds = title.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) {
      if (pointer.current) leave();
      return;
    }
    pointer.current = { x: event.clientX, y: event.clientY };
    dirty = true;
    schedule();
  }

  function leave() {
    pointer.current = null;
    dirty = true;
    schedule();
  }

  function clearStyles(letter) {
    letter.element.removeAttribute('data-popping');
    for (const property of properties) letter.element.style.removeProperty(property);
  }

  function reset() {
    pointer.current = null;
    dirty = moving = false;
    for (const letter of letters) {
      letter.target = letter.targetX = letter.targetY = letter.targetPush = 0;
      letter.pop = letter.velocity = letter.tiltX = letter.tiltY = letter.push = 0;
      letter.active = false;
      clearStyles(letter);
    }
  }

  function updateTargets(point, pageX, pageY) {
    let closest = -1;
    let nearest = Infinity;
    for (let index = 0; index < letters.length; index++) {
      const letter = letters[index];
      if (!point) {
        letter.target = letter.targetX = letter.targetY = letter.targetPush = 0;
        continue;
      }
      const dx = (letter.x - point.x - pageX) / letter.radius;
      const dy = (letter.y - point.y - pageY) * .48 / letter.radius;
      const distance = dx * dx + dy * dy;
      const falloff = distance < 8 ? Math.exp(-.55 * distance) : 0;
      letter.target = falloff;
      letter.targetX = clamp(dy, -1, 1) * 12 * falloff;
      letter.targetY = -clamp(dx, -1, 1) * 12 * falloff;
      letter.targetPush = Math.sign(dx) * 6 * Math.min(1, falloff / .34);
      if (distance < nearest) {
        nearest = distance;
        closest = index;
      }
    }
    for (let index = 0; index < letters.length; index++) {
      if (Math.abs(index - closest) !== 1) letters[index].targetPush = 0;
    }
  }

  function update(milliseconds, pageX, pageY) {
    const blocked = heading.hasAttribute('data-turning') || title.dataset.flipped === 'true';
    const point = blocked ? null : pointer.current;
    if (dirty || blocked !== lastBlocked || (point && (lastPageX !== pageX || lastPageY !== pageY))) {
      updateTargets(point, pageX, pageY);
      dirty = false;
      moving = true;
      lastBlocked = blocked;
      lastPageX = pageX;
      lastPageY = pageY;
    }
    if (!moving || milliseconds <= 0) return;
    const dt = Math.min(.028, milliseconds / 1000);
    const blend = 1 - Math.exp(-17 * dt);
    moving = false;

    for (const letter of letters) {
      const springing = Math.abs(letter.pop - letter.target) > .002 || Math.abs(letter.velocity) > .018;
      if (springing) {
        const acceleration = -stiffness * (letter.pop - letter.target) - damping * letter.velocity;
        letter.velocity += acceleration * dt;
        letter.pop += letter.velocity * dt;
      } else {
        letter.pop = letter.target;
        letter.velocity = 0;
      }
      const lean = Math.abs(letter.tiltX - letter.targetX) + Math.abs(letter.tiltY - letter.targetY) +
        Math.abs(letter.push - letter.targetPush) > .05;
      letter.tiltX = lean ? letter.tiltX + (letter.targetX - letter.tiltX) * blend : letter.targetX;
      letter.tiltY = lean ? letter.tiltY + (letter.targetY - letter.tiltY) * blend : letter.targetY;
      letter.push = lean ? letter.push + (letter.targetPush - letter.push) * blend : letter.targetPush;
      const active = springing || lean || Math.abs(letter.pop) > .01 || Math.abs(letter.push) > .05;
      if (active) {
        if (!letter.active) letter.element.setAttribute('data-popping', '');
        const pop = clamp(letter.pop, -.07, 1.08);
        letter.element.style.setProperty('--pop', (1 + pop * (letter.scale - 1)).toFixed(3));
        letter.element.style.setProperty('--lift-y', (pop * -.12).toFixed(3) + 'em');
        letter.element.style.setProperty('--z', `${(clamp(pop, 0, 1) * 48).toFixed(2)}px`);
        letter.element.style.setProperty('--rx', `${letter.tiltX.toFixed(2)}deg`);
        letter.element.style.setProperty('--ry', `${letter.tiltY.toFixed(2)}deg`);
        letter.element.style.setProperty('--push-x', `${letter.push.toFixed(2)}px`);
      } else if (letter.active) clearStyles(letter);
      letter.active = active;
      moving ||= springing || lean;
    }
  }

  hero.addEventListener('pointermove', move, { passive: true });
  hero.addEventListener('pointerleave', leave);
  hero.addEventListener('pointercancel', leave);
  document.fonts.addEventListener('loadingdone', measure);

  return {
    measure, update, reset,
    dispose() {
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
      hero.removeEventListener('pointercancel', leave);
      document.fonts.removeEventListener('loadingdone', measure);
      reset();
    },
  };
}
