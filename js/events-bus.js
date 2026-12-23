/**
 * Lightweight, zero-dependency Publish/Subscribe Event Bus for Super Flap.
 * Isolates listener errors so a failure in telemetry/meta modules never interrupts gameplay.
 */
window.GameEvents = (() => {
  'use strict';

  const EVENTS = Object.freeze({
    COIN_COLLECTED: 'COIN_COLLECTED',
    PLATFORM_LANDED: 'PLATFORM_LANDED',
    MORTAL_PERFORMED: 'MORTAL_PERFORMED',
    SPIRAL_PERFORMED: 'SPIRAL_PERFORMED',
    HEART_COLLECTED: 'HEART_COLLECTED',
    LEVEL_CHANGED: 'LEVEL_CHANGED',
    REALM_ENTERED: 'REALM_ENTERED',
    INVERTED_STARTED: 'INVERTED_STARTED',
    INVERTED_ENDED: 'INVERTED_ENDED',
    PLAYER_DAMAGED: 'PLAYER_DAMAGED',
    PLAYER_DIED: 'PLAYER_DIED',
    RUN_STARTED: 'RUN_STARTED',
    RUN_ENDED: 'RUN_ENDED'
  });

  /** @type {Map<string, Set<Function>>} */
  const listeners = new Map();

  function on(eventName, callback) {
    if (typeof eventName !== 'string' || !eventName || typeof callback !== 'function') {
      return () => {};
    }
    let bucket = listeners.get(eventName);
    if (!bucket) {
      bucket = new Set();
      listeners.set(eventName, bucket);
    }
    bucket.add(callback); // Set prevents duplicate subscriptions of the same callback reference
    return () => off(eventName, callback);
  }

  function off(eventName, callback) {
    if (typeof eventName !== 'string' || !eventName) return false;
    const bucket = listeners.get(eventName);
    if (!bucket) return false;
    const deleted = bucket.delete(callback);
    if (bucket.size === 0) {
      listeners.delete(eventName);
    }
    return deleted;
  }

  function emit(eventName, payload) {
    if (typeof eventName !== 'string' || !eventName) return 0;
    const bucket = listeners.get(eventName);
    if (!bucket || bucket.size === 0) return 0;

    // Snapshot listeners array so on/off mutations inside a callback are safe
    const snapshot = Array.from(bucket);
    const data = payload !== undefined ? payload : {};
    let delivered = 0;

    for (let i = 0; i < snapshot.length; i++) {
      try {
        snapshot[i](data);
        delivered += 1;
      } catch (err) {
        console.error(`[GameEvents] Falha isolada no listener de "${eventName}":`, err);
      }
    }
    return delivered;
  }

  function listenerCount(eventName) {
    if (!eventName) {
      let total = 0;
      listeners.forEach((b) => { total += b.size; });
      return total;
    }
    const bucket = listeners.get(eventName);
    return bucket ? bucket.size : 0;
  }

  return Object.freeze({
    EVENTS,
    on,
    off,
    emit,
    listenerCount
  });
})();
