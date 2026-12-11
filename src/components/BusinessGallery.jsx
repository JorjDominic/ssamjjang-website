import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion.js';

const placeholderSlides = [null, null, null];
const rotationDelay = 5000;

export default function BusinessGallery({ business, active }) {
  const gallery = useRef(null);
  const pointerBounds = useRef(null);
  const [{ index, direction }, setSlide] = useState({ index: 0, direction: 1 });
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tabVisible, setTabVisible] = useState(!document.hidden);
  const [failedPhoto, setFailedPhoto] = useState(null);
  const reduced = useReducedMotion();
  const discovered = __BUSINESS_GALLERY_PHOTOS__
    .filter(filename => filename.toLowerCase().startsWith(business.id + '-'))
    .map(filename => `/photos/${encodeURIComponent(filename)}`);
  const photos = [...new Set([...business.photos.filter(src => src.startsWith('/photos/')), ...discovered])];
  const slides = photos.length ? photos : placeholderSlides;
  const photo = slides[index];
  const hasPhoto = photo && photo !== failedPhoto;
  const canRotate = slides.length > 1 && !reduced;
  const rotating = active && canRotate && playing && visible && tabVisible && !hovered && !focused;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting && entry.intersectionRatio >= .35);
    }, { threshold: .35 });
    observer.observe(gallery.current);
    const handleVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => setSlide({ index: (index + 1) % slides.length, direction: 1 }), rotationDelay);
    return () => window.clearTimeout(timer);
  }, [rotating, index, slides.length]);

  function select(next) {
    setPlaying(false);
    setSlide({ index: (next + slides.length) % slides.length, direction: Math.sign(next - index) || 1 });
  }

  function movePointer(event) {
    const bounds = pointerBounds.current;
    if (!bounds || reduced) return;
    const x = Math.max(-.5, Math.min(.5, (event.clientX + scrollX - bounds.left) / bounds.width - .5));
    const y = Math.max(-.5, Math.min(.5, (event.clientY + scrollY - bounds.top) / bounds.height - .5));
    event.currentTarget.style.setProperty('--slide-x', `${x * -10}px`);
    event.currentTarget.style.setProperty('--slide-y', `${y * -10}px`);
  }

  function enterGallery(event) {
    if (event.pointerType !== 'mouse') return;
    setHovered(true);
    if (reduced) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerBounds.current = { left: bounds.left + scrollX, top: bounds.top + scrollY, width: bounds.width, height: bounds.height };
    event.currentTarget.setAttribute('data-photo-parallax', '');
    movePointer(event);
  }

  function leaveGallery(event) {
    setHovered(false);
    pointerBounds.current = null;
    event.currentTarget.removeAttribute('data-photo-parallax');
    event.currentTarget.style.removeProperty('--slide-x');
    event.currentTarget.style.removeProperty('--slide-y');
  }

  return (
    <div id={business.id + '-gallery'} ref={gallery} className="business-gallery" role="region"
      aria-label={business.label + ' gallery'} hidden={!active}
      onPointerEnter={enterGallery} onPointerMove={movePointer} onPointerLeave={leaveGallery}
      onFocus={() => setFocused(true)}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      {!photos.length && <span className="gallery-placeholder">Photo placeholders</span>}
      {slides.length > 1 && (
        <div className="gallery-info">
          <div className="gallery-controls">
            <button type="button" aria-label={`Previous ${business.label} image`} onClick={() => select(index - 1)}>&#8592;</button>
            <span aria-live={rotating ? 'off' : 'polite'}>{index + 1} / {slides.length}</span>
            <button type="button" aria-label={`Next ${business.label} image`} onClick={() => select(index + 1)}>&#8594;</button>
            {canRotate && <button type="button" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>}
          </div>
          <div className="gallery-picker" role="group" aria-label={`Choose a ${business.label} image`}>
            {slides.map((_, position) => (
              <button key={position} type="button" aria-label={`Show image ${position + 1}`}
                aria-pressed={position === index} onClick={() => select(position)}>
                <span aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="gallery-visual">
        <div key={index} className="gallery-slide" data-position={index % 3} data-reverse={direction < 0}>
          {hasPhoto && <img src={photo} width="960" height="540" loading="lazy" decoding="async"
            alt={`${business.name}, gallery image ${index + 1}`} onError={() => setFailedPhoto(photo)} />}
        </div>
      </div>
    </div>
  );
}
