export function damp(current, target, rate, delta) {
  return target + (current - target) * Math.exp(-rate * delta);
}
