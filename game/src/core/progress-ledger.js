export function loadLedger() {
  try {
    const data = localStorage.getItem('emberway-ledger-v1');
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {}
  return {
    bestTimes: {},
    totalRuns: 0,
    lifetimeEmbers: 0
  };
}

export function saveLedger(ledger) {
  try {
    localStorage.setItem('emberway-ledger-v1', JSON.stringify(ledger));
  } catch (e) {}
}