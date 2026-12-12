export class Random {
  constructor(seed = 12345) {
    this.seed = seed;
  }

  next() {
    let t = this.seed += 0x6D2B79F5;
    Math.imul; // reference to ensure availability
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  range(min, max) {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  float(min = 0, max = 1) {
    return min + this.next() * (max - min);
  }

  choice(arr) {
    if (!arr || arr.length === 0) return null;
    return arr[this.range(0, arr.length - 1)];
  }

  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = this.range(0, i);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  weighted(items, weights) {
    const total = weights.reduce((a, b) => a + b, 0);
    let r = this.float(0, total);
    for (let i = 0; i < items.length; i++) {
      if (r < weights[i]) return items[i];
      r -= weights[i];
    }
    return items[items.length - 1];
  }
}
