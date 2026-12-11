import { galleryStation } from './stations.js';

// Each stop specifies the camera's horizontal focus, how close it gets, and which models are visible.
export const overviewAngle = 14 * Math.PI / 180;
export const overviewFov = 38;

const keyframes = [
  { at: 0, focus: 0, close: 0, opacity: [1, 1, 1] },
  { at: .35, focus: -1, close: 1, opacity: [1, 0, 0], business: 'restaurant' },
  { at: .51, focus: -1, close: 1, opacity: [1, 0, 0] },
  { at: .69, focus: 0, close: 1, opacity: [0, 1, 0], business: 'express' },
  { at: .79, focus: 0, close: 1, opacity: [0, 1, 0] },
  { at: .96, focus: 1, close: 1, opacity: [0, 0, 1], business: 'mart' },
  { at: 1, focus: 1, close: 1, opacity: [0, 0, 1] },
];

export function storyStop(id) {
  return keyframes.find(frame => frame.business === id)?.at;
}

export function storyBusiness(hash) {
  const id = hash.startsWith('#story-') ? hash.slice(7) : hash.slice(1);
  return storyStop(id) === undefined ? null : id;
}

export function storyPanel(sample) {
  if (sample.close < .86 || sample.tracking > .74) return null;
  return businessAtFocus(sample.activeFocus);
}

function businessAtFocus(focus) {
  return keyframes.find(frame => frame.business && frame.focus === focus)?.business ?? null;
}

export function storyModelSide(index) {
  return index === 1 ? 1 : -1;
}

export function heroFraming(size, overviewRatio, stageRatio = overviewRatio, carousel = false) {
  const halfHeight = galleryStation.camPos[2] * Math.tan(galleryStation.fov * Math.PI / 360);
  const aspect = size.width / Math.max(1, size.height);
  const halfWidth = halfHeight * aspect;
  return {
    halfHeight,
    overviewScale: Math.min(2.4 * overviewRatio, 3.7 * stageRatio, halfWidth / (carousel ? 2.45 : 5.3)),
    spacing: halfWidth * .65,
    scale: Math.min(1.72 * overviewRatio, halfWidth / 7.4),
    aspect,
  };
}

export function heroCloseDistance({ scale, aspect }, stacked) {
  const distance = Math.max(scale * 5.1, scale * 5.9 / Math.max(.3, aspect));
  return stacked ? distance : distance * 1.22;
}

const cameraMoves = [
  { pitch: .11, orbit: -.28, dolly: .08 },
  { pitch: -.17, orbit: .35, dolly: .29 },
  { pitch: .075, orbit: -.22, dolly: .15 },
];

export function sampleHeroStory(value, reduced, sample) {
  value = Math.max(0, Math.min(1, value));
  const next = keyframes.findIndex(frame => frame.at >= value);
  const to = keyframes[Math.max(1, next)];
  const from = keyframes[Math.max(1, next) - 1];
  const t = (value - from.at) / (to.at - from.at);
  const eased = t * t * (3 - 2 * t);
  const handoff = from.close === 1 && from.focus !== to.focus;
  const framingCut = reduced && (handoff || from.close !== to.close);
  const blend = framingCut ? Number(t >= .5) : eased;
  sample.focus = from.focus + (to.focus - from.focus) * blend;
  sample.close = from.close + (to.close - from.close) * blend;
  sample.activeFocus = handoff && t < .5 ? from.focus : to.focus;
  sample.tracking = !reduced && handoff ? Math.sin(Math.PI * eased) : 0;
  const transition = reduced ? 0 : handoff ? sample.tracking : from.close === 0 ? Math.sin(Math.PI * eased) : 0;
  const approach = handoff ? eased : 1;
  const entry = cameraMoves[handoff ? from.focus + 1 : to.focus + 1];
  const exit = cameraMoves[to.focus + 1];
  sample.transition = transition;
  sample.pitch = transition * (entry.pitch + (exit.pitch - entry.pitch) * approach);
  sample.orbit = transition * (entry.orbit + (exit.orbit - entry.orbit) * approach);
  sample.dolly = transition * (entry.dolly + (exit.dolly - entry.dolly) * approach);
  sample.chapterBlend = handoff ? eased : 1;
  sample.chapterFrom = handoff ? from.focus + 1 : to.focus + 1;
  sample.chapterTo = to.focus + 1;
  for (let index = 0; index < 3; index++) {
    sample.opacity[index] = from.opacity[index] + (to.opacity[index] - from.opacity[index]) * blend;
  }
}
