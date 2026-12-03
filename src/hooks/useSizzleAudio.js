import { useCallback, useEffect, useRef, useState } from 'react';

export function useSizzleAudio(active) {
  const audio = useRef(null);
  const level = useRef(0.018);
  const [enabled, setEnabled] = useState(false);
  const [failed, setFailed] = useState(false);
  const supported = typeof window.AudioContext === 'function';

  const stop = useCallback(() => {
    const current = audio.current;
    if (!current) return;
    audio.current = null;
    current.source?.stop();
    current.source?.disconnect();
    current.filter?.disconnect();
    current.gain?.disconnect();
    current.output?.disconnect();
    void current.context.close().catch(() => {});
  }, []);

  useEffect(() => stop, [stop]);

  const updateCook = useCallback((cook) => {
    const next = 0.018 + cook * 0.072;
    if (level.current === next) return;
    level.current = next;
    const current = audio.current;
    current?.gain?.gain.setTargetAtTime(next, current.context.currentTime, 0.06);
  }, []);

  useEffect(() => {
    const updateVisibility = () => {
      const current = audio.current;
      current?.output?.gain.setTargetAtTime(active && !document.hidden ? 1 : 0, current.context.currentTime, 0.04);
    };
    updateVisibility();
    document.addEventListener('visibilitychange', updateVisibility);
    return () => document.removeEventListener('visibilitychange', updateVisibility);
  }, [active]);

  function toggle() {
    if (audio.current) {
      stop();
      setEnabled(false);
      return;
    }

    let current;
    const fail = () => {
      if (current && audio.current !== current) return;
      stop();
      setEnabled(false);
      setFailed(true);
    };

    try {
      const context = new AudioContext();
      current = { context };
      audio.current = current;
      setFailed(false);
      const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let index = 0; index < samples.length; index++) {
        const crackle = Math.random() < 0.008 ? 0.7 : 0.23;
        samples[index] = (Math.random() * 2 - 1) * crackle;
      }

      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      const output = context.createGain();
      source.buffer = buffer;
      source.loop = true;
      filter.type = 'bandpass';
      filter.frequency.value = 1850;
      filter.Q.value = 0.6;
      gain.gain.value = level.current;
      output.gain.value = active && !document.hidden ? 1 : 0;
      Object.assign(current, { filter, gain, output });
      source.connect(filter).connect(gain).connect(output).connect(context.destination);
      source.start();
      current.source = source;
      setEnabled(true);
      void context.resume().catch(fail);
    } catch {
      fail();
    }
  }

  const cue = useCallback((kind = 'click') => {
    const current = audio.current;
    if (!current || document.hidden || current.context.state !== 'running') return;
    const { context, output } = current;
    const duration = kind === 'bell' ? 1.1 : .055;
    const frequencies = kind === 'bell' ? [660, 1320, 1980] : [420];
    frequencies.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      const now = context.currentTime;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, now);
      envelope.gain.setValueAtTime(.0001, now);
      envelope.gain.exponentialRampToValueAtTime((kind === 'bell' ? .06 : .018) / (index + 1), now + .006);
      envelope.gain.exponentialRampToValueAtTime(.0001, now + duration);
      oscillator.connect(envelope).connect(output);
      oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
      oscillator.start(now);
      oscillator.stop(now + duration + .01);
    });
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const click = event => {
      if (event.target.closest('button:not(:disabled), a[href]') || event.target.tagName === 'CANVAS') cue('click');
    };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, [enabled, cue]);

  return { enabled, failed, supported, stop, toggle, updateCook, cue };
}
