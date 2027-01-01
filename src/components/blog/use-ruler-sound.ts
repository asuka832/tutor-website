import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "major_blog_ruler_sound";

function makeTick(context: AudioContext, major: boolean) {
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, Math.round(rate * 0.018), rate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate;
    const phase = 2 * Math.PI * t;
    const impact = (Math.random() - 0.5) * Math.exp(-t * 1800);
    const ring = Math.sin(phase * (major ? 1650 : 2650)) * Math.exp(-t * 420);
    const body = major ? 0.7 * Math.sin(phase * 760) * Math.exp(-t * 310) : 0;
    samples[i] = 0.16 * (impact + ring + body);
  }
  return buffer;
}

function createDial() {
  const context = new AudioContext();
  const regular = makeTick(context, false);
  const major = makeTick(context, true);
  let nextTime = 0;

  return {
    context,
    play(firstOfMonth: boolean) {
      if (context.state !== "running") return;
      const source = context.createBufferSource();
      source.buffer = firstOfMonth ? major : regular;
      source.connect(context.destination);
      // Separate ticks when a single pointer event spans several days.
      const time = Math.max(context.currentTime, nextTime);
      source.start(time);
      nextTime = time + 0.012;
    },
  };
}

export function useRulerSound() {
  const dial = useRef<ReturnType<typeof createDial> | null>(null);
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) !== "off";
    } catch {
      return true;
    }
  });

  function dispose() {
    void dial.current?.context.close();
    dial.current = null;
  }

  useEffect(() => dispose, []);

  const tick = useCallback((major: boolean) => dial.current?.play(major), []);

  function unlock() {
    try {
      dial.current ??= createDial();
      void dial.current.context.resume().catch(() => {});
    } catch {
      // Web Audio can be unavailable in restricted browsing contexts.
    }
  }

  function toggle() {
    if (enabled) dispose();
    else unlock();
    setEnabled(!enabled);
    try {
      localStorage.setItem(STORAGE_KEY, enabled ? "off" : "on");
    } catch {
      // Keep the in-memory preference when storage is disabled.
    }
  }

  return { enabled, toggle, unlock: enabled ? unlock : undefined, dispose, tick };
}
