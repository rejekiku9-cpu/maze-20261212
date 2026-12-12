export function createAudioSynthesizer() {
  let ctx = null;
  
  function getContext() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return ctx;
  }
  
  function playSound(frequency, duration, type = 'sine', volume = 0.3) {
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = frequency;
      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch (e) {}
  }
  
  function playStep() {
    playSound(200, 0.05, 'square', 0.2);
  }
  
  function playEmber() {
    playSound(300, 0.2, 'triangle', 0.2);
  }
  
  function playFirefly() {
    playSound(400, 0.1, 'sine', 0.15);
  }
  
  function playUnlock() {
    playSound(600, 0.3, 'sine', 0.3);
  }
  
  function playGateBump() {
    playSound(150, 0.2, 'square', 0.25);
  }
  
  function playFlare() {
    playSound(800, 0.3, 'sine', 0.3);
  }
  
  function playGlimpse() {
    playSound(500, 0.4, 'triangle', 0.25);
  }
  
  function playVictory() {
    const now = ctx.currentTime;
    playSound(523.25, 0.5, 'sine', 0.4);
    ctx.createOscillator ? null : null;
  }
  
  function playLowOil() {
    playSound(100, 0.5, 'sawtooth', 0.2);
  }
  
  return {
    playStep,
    playEmber,
    playFirefly,
    playUnlock,
    playGateBump,
    playFlare,
    playGlimpse,
    playVictory,
    playLowOil
  };
}