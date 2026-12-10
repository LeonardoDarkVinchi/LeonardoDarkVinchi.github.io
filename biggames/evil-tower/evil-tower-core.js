// Evil Tower — core; executed only inside the game iframe.
window.EvilTowerSource.definePart("core", function () {
    /* ==================== [MODULE 1: CORE ENGINE & RNG] ==================== */
    EvilTowerModules.Core = (() => {
      class EventBus {
        constructor() { this.listeners = new Map(); }
        on(event, fn) {
          if (!this.listeners.has(event)) this.listeners.set(event, new Set());
          this.listeners.get(event).add(fn);
          return () => this.off(event, fn);
        }
        off(event, fn) { this.listeners.get(event)?.delete(fn); }
        emit(event, payload) {
          const set = this.listeners.get(event);
          if (!set) return;
          for (const fn of [...set]) {
            try { fn(payload); } catch (e) { console.error('[EventBus]', event, e); }
          }
        }
        clear() { this.listeners.clear(); }
      }

      // Deterministic Mulberry32 PRNG
      class SeededRandom {
        constructor(seed = 1337) {
          this.state = (Number(seed) >>> 0) || 1337;
        }
        next() {
          let t = (this.state = (this.state + 0x6D2B79F5) >>> 0);
          t = Math.imul(t ^ (t >>> 15), t | 1);
          t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        }
        range(min, max) { return min + (max - min) * this.next(); }
        int(min, max) { return Math.floor(this.range(min, max + 1)); }
        chance(p) { return this.next() < p; }
        pick(arr) { return arr && arr.length ? arr[Math.floor(this.next() * arr.length)] : null; }
        weightedPick(items, weightFn) {
          if (!items || !items.length) return null;
          let total = 0;
          const weights = items.map(it => {
            const w = Math.max(0, Number(weightFn(it)) || 0);
            total += w;
            return w;
          });
          if (total <= 0) return items[0];
          let r = this.next() * total;
          for (let i = 0; i < items.length; i++) {
            r -= weights[i];
            if (r <= 0) return items[i];
          }
          return items[items.length - 1];
        }
      }

      // Isolated RNG streams (particles never affect loot/cards)
      class RNGPool {
        constructor(baseSeed = Date.now()) {
          this.baseSeed = (Number(baseSeed) >>> 0) || 424242;
          this.streams = {
            combat: new SeededRandom(this.baseSeed ^ 0x11111111),
            loot: new SeededRandom(this.baseSeed ^ 0x22222222),
            cards: new SeededRandom(this.baseSeed ^ 0x33333333),
            caravan: new SeededRandom(this.baseSeed ^ 0x44444444),
            cosmetic: new SeededRandom(this.baseSeed ^ 0x55555555)
          };
        }
        get(name) { return this.streams[name] || this.streams.combat; }
        serialize() {
          const out = { baseSeed: this.baseSeed, states: {} };
          for (const k of Object.keys(this.streams)) out.states[k] = this.streams[k].state;
          return out;
        }
        restore(data) {
          if (!data || !data.states) return;
          this.baseSeed = data.baseSeed || this.baseSeed;
          for (const k of Object.keys(this.streams)) {
            if (typeof data.states[k] === 'number') this.streams[k].state = data.states[k] >>> 0;
          }
        }
      }

      // Safe Storage wrapper for sandboxed iframes & local file previews
      class SafeStorage {
        constructor() {
          this.memory = new Map();
          this.persistent = false;
          try {
            const k = '__et_probe__';
            window.localStorage.setItem(k, '1');
            window.localStorage.removeItem(k);
            this.persistent = true;
          } catch (e) {
            this.persistent = false;
          }
        }
        getItem(key) {
          if (this.persistent) {
            try { return window.localStorage.getItem(key); } catch (e) {}
          }
          return this.memory.has(key) ? this.memory.get(key) : null;
        }
        setItem(key, val) {
          this.memory.set(key, String(val));
          if (this.persistent) {
            try { window.localStorage.setItem(key, String(val)); } catch (e) {}
          }
        }
        removeItem(key) {
          this.memory.delete(key);
          if (this.persistent) {
            try { window.localStorage.removeItem(key); } catch (e) {}
          }
        }
      }

      function getDailySeedInfo() {
        const d = new Date();
        const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
        let hash = 2166136261;
        for (let i = 0; i < key.length; i++) {
          hash ^= key.charCodeAt(i);
          hash = Math.imul(hash, 16777619);
        }
        return { dateKey: key, seed: (hash >>> 0) || 987654321 };
      }

      return { EventBus, SeededRandom, RNGPool, SafeStorage, getDailySeedInfo };
    })();

});
