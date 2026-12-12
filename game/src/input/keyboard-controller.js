export function createKeyboardController() {
  if (!window.__emberwayInput) {
    window.__emberwayInput = { keys: new Set(), intents: [] };
    window.addEventListener('keydown', e => {
      if (e.repeat) return;
      const s = window.__emberwayInput;
      s.keys.add(e.key.toLowerCase());
      if (e.key === 'ArrowUp' || e.key === 'w') s.intents.push({ dx: 0, dy: -1 });
      else if (e.key === 'ArrowRight' || e.key === 'd') s.intents.push({ dx: 1, dy: 0 });
      else if (e.key === 'ArrowDown' || e.key === 's') s.intents.push({ dx: 0, dy: 1 });
      else if (e.key === 'ArrowLeft' || e.key === 'a') s.intents.push({ dx: -1, dy: 0 });
    });
    window.addEventListener('keyup', e => {
      window.__emberwayInput.keys.delete(e.key.toLowerCase());
    });
  }

  const s = window.__emberwayInput;

  function peekStepIntent() {
    return s.intents[0];
  }

  function consumeStepIntent() {
    return s.intents.shift();
  }

  function hasIntent() {
    return s.intents.length > 0;
  }

  function capIntents() {
    if (s.intents.length > 3) {
      s.intents.splice(0, s.intents.length - 3);
    }
  }

  function clearIntents() {
    s.intents.length = 0;
  }

  return { keys: s.keys, intents: s.intents, peekStepIntent, consumeStepIntent, hasIntent, clearIntents, capIntents };
}