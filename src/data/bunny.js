// src/data/bunny.js
import { generateBunny } from './models.js';

// Simplified Stanford Bunny (generated mathematically)
let _cache = null;

export function getBunnyData() {
  if (!_cache) {
    _cache = generateBunny(400);
  }
  return _cache.map(p => [...p]);
}
