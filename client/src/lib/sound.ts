type Cue = 'slide' | 'nice' | 'naughty' | 'download' | 'duel';

export const sound = (() => {
  let context: AudioContext | undefined;
  let enabled = true;
  try { enabled = localStorage.getItem('shipwrapped-muted') !== 'true'; }
  catch { /* Storage can be disabled in private browsers. */ }
  const melodies: Record<Cue, number[]> = {
    slide: [659, 784, 1047], nice: [523, 659, 784, 1047], naughty: [392, 466, 554, 440],
    download: [784, 988, 1175, 1568], duel: [392, 523, 659, 784, 1047],
  };
  async function unlock() {
    if (!enabled || !window.AudioContext) return;
    try {
      context ??= new AudioContext();
      if (context.state !== 'running') await context.resume();
      return context;
    } catch {
      return;
    }
  }
  return {
    enabled: () => enabled,
    async note(intensity: number) {
      const audio = await unlock();
      if (!audio || !enabled) return;
      const scale = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.26, 784, 880, 1046.5];
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      tone.frequency.value = scale[Math.round(Math.sqrt(intensity) * 10)];
      const now = audio.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(.15, now + .012);
      gain.gain.exponentialRampToValueAtTime(.001, now + .52);
      tone.connect(gain).connect(audio.destination);
      tone.start(now);
      tone.stop(now + .55);
    },
    unlock,
    toggle() {
      enabled = !enabled;
      try { localStorage.setItem('shipwrapped-muted', String(!enabled)); }
      catch { /* Keep the in-memory preference. */ }
      return enabled;
    },
    async play(cue: Cue) {
      try {
        const audio = await unlock();
        if (!enabled || !audio) return;
        melodies[cue].forEach((frequency, i) => {
          const time = audio.currentTime + i * .075;
          const oscillator = audio.createOscillator();
          const gain = audio.createGain();
          oscillator.type = i === 0 && cue === 'naughty' ? 'triangle' : 'sine';
          oscillator.frequency.value = frequency;
          gain.gain.setValueAtTime(.001, time);
          gain.gain.exponentialRampToValueAtTime(.12, time + .02);
          gain.gain.exponentialRampToValueAtTime(.001, time + .36);
          oscillator.connect(gain).connect(audio.destination);
          oscillator.start(time);
          oscillator.stop(time + .38);
        });
      } catch {
        // Audio is optional on browsers that block playback.
      }
    },
  };
})();
