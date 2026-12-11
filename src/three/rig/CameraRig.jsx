import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { damp } from '../../utils/damp.js';
import { galleryStation } from '../stations.js';
import { heroCloseDistance, heroFraming, overviewAngle, overviewFov, sampleHeroStory } from '../heroStory.js';

export default function CameraRig({ story, reduced }) {
  const paint = useRef({ close: -1, side: '', chapterOpacity: [], width: 0, height: 0, fov: 0, offset: 0 });
  useFrame(({ camera, size, gl }, delta) => {
    const view = story.current;
    view.value = reduced ? view.target : damp(view.value, view.target, 10, Math.min(delta, .1));
    if (Math.abs(view.value - view.target) < .0001) view.value = view.target;
    sampleHeroStory(view.value, reduced, view.sample);
    view.publish?.(view.value, view.sample, reduced);
    const { focus, close, activeFocus, tracking, transition, pitch, orbit, dolly,
      chapterBlend, chapterFrom, chapterTo } = view.sample;
    const hero = gl.domElement.closest('.business-hero');
    for (let index = 0; index < 3; index++) {
      const opacity = transition * ((index === chapterFrom ? 1 - chapterBlend : 0) + (index === chapterTo ? chapterBlend : 0));
      if (paint.current.chapterOpacity[index] !== opacity) {
        hero?.style.setProperty(`--chapter-${index}`, opacity);
        paint.current.chapterOpacity[index] = opacity;
      }
    }
    const mediaSide = activeFocus === 0 ? 'right' : 'left';
    const maskFrame = close * Math.max(0, 1 - tracking * 1.6);
    if (paint.current.close !== maskFrame || paint.current.side !== mediaSide) {
      const layer = gl.domElement.closest('.section-canvas');
      layer?.style.setProperty('--story-frame', maskFrame);
      if (layer) layer.dataset.mediaSide = mediaSide;
      paint.current.close = maskFrame;
      paint.current.side = mediaSide;
    }
    const framing = heroFraming(size, view.overviewRatio);
    const { stacked } = view;
    const focusX = galleryStation.x + (reduced ? 0 : focus * framing.spacing);
    const distance = galleryStation.camPos[2]
      + (reduced ? 0 : (heroCloseDistance(framing, stacked) - galleryStation.camPos[2]) * close);
    const angle = (1 - close) * overviewAngle + (reduced ? 0 : close * .44 + pitch);
    const fov = overviewFov + (galleryStation.fov - overviewFov) * close;
    const shotDistance = distance * (1 + dolly)
      * Math.tan(galleryStation.fov * Math.PI / 360) / Math.tan(fov * Math.PI / 360);
    camera.position.set(focusX + orbit * shotDistance, Math.sin(angle) * shotDistance, Math.cos(angle) * shotDistance);
    camera.lookAt(focusX, 0, 0);
    camera.updateMatrixWorld();

    if (!size.width || !size.height) return;
    const offset = stacked ? size.height * close * .18 : 0;
    const projection = paint.current;
    if (projection.width !== size.width || projection.height !== size.height || projection.fov !== fov || projection.offset !== offset) {
      camera.fov = fov;
      camera.setViewOffset(size.width, size.height, 0, offset, size.width, size.height);
      projection.width = size.width;
      projection.height = size.height;
      projection.fov = fov;
      projection.offset = offset;
    }
  }, -2);
  return null;
}
