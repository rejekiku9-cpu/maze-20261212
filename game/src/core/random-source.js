export function createRandomSource(seed) {
  let t = seed;
  function mulberry32() {
    t += 0x6D2B79F5;
    let tt = t;
    tt = Math.imul(tt ^ tt >>> 15, tt | 1);
    tt += Math.imul(tt ^ tt >>> 7, tt | 61);
    return ((tt ^ tt >>> 14) >>> 0) / 4294967296;
  }
  function int(maxExclusive) {
    return Math.floor(mulberry32() * maxExclusive);
  }
  function pick(arr) {
    return arr[int(arr.length)];
  }
  return { int, pick };
}