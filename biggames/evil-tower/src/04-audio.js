    /* ==================== [MODULE 4: PROCEDURAL WEB AUDIO ENGINE] ==================== */
    EvilTowerModules.Audio = (() => {
      const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

      const DARK_FANTASY_TRACKS = [
        {
          id: 'obsidian_throne',
          title: 'Обсидиановый Трон Мурдольфа',
          subtitle: 'Главное меню и Цитадель • Соборный орган, виолончель и тёмная лютня',
          bpm: 68,
          bars: 32,
          keyName: 'D Phrygian',
          renderStep(engine, step, bar, beat16, t, stepDur) {
            const prog = [38, 38, 39, 36, 38, 38, 34, 36];
            const root = prog[bar % prog.length];

            if (beat16 === 0) {
              const organVol = bar >= 20 && bar < 28 ? 0.13 : (bar >= 12 ? 0.095 : 0.07);
              engine._playOrgan(midiToFreq(root), stepDur * 15.5, organVol, t);
              if (bar >= 20 && bar < 28) {
                engine._playOrgan(midiToFreq(root + 7), stepDur * 15.5, 0.055, t);
                engine._playOrgan(midiToFreq(root + 15), stepDur * 15.5, 0.04, t);
              }
            }
            if (bar % 4 === 0 && beat16 === 0) {
              engine._playCathedralBell(midiToFreq(root + 24), 4.0, bar >= 20 ? 0.08 : 0.05, t);
            }
            if (bar >= 4 && bar < 30 && beat16 % 2 === 0) {
              const arpPattern = [12, 19, 24, 27, 24, 19, 15, 19];
              const note = root + arpPattern[(beat16 / 2) % arpPattern.length];
              engine._playLute(midiToFreq(note), stepDur * 3.0, 0.065, t);
            }
            if (bar >= 4 && bar < 28) {
              const celloPhrase = [
                { b: 0, n: 12, d: 6 }, { b: 6, n: 15, d: 4 }, { b: 10, n: 14, d: 6 },
                { b: 0, n: 13, d: 8 }, { b: 8, n: 12, d: 4 }, { b: 12, n: 10, d: 4 },
                { b: 0, n: 12, d: 10 }, { b: 10, n: 19, d: 6 },
                { b: 0, n: 17, d: 6 }, { b: 6, n: 15, d: 4 }, { b: 10, n: 13, d: 6 }
              ];
              const phraseBar = bar % 4;
              for (const ev of celloPhrase.slice(phraseBar * 3, phraseBar * 3 + 3)) {
                if (ev && ev.b === beat16) {
                  engine._playCello(midiToFreq(root + ev.n), stepDur * ev.d, 0.09, t);
                }
              }
            }
            if (bar >= 12 && bar < 28 && (beat16 === 0 || beat16 === 6 || beat16 === 10 || beat16 === 14)) {
              const fluteOffsets = [24, 27, 26, 25, 24, 22, 24, 31];
              const idx = (bar * 4 + Math.floor(beat16 / 4)) % fluteOffsets.length;
              engine._playFlute(midiToFreq(root + fluteOffsets[idx]), stepDur * 4.2, 0.055, t);
            }
            if (bar >= 20 && bar < 28 && (beat16 === 0 || beat16 === 12)) {
              engine._playWarDrum('taiko', beat16 === 0 ? 0.13 : 0.075, t);
            }
          }
        },
        {
          id: 'cursed_hearth',
          title: 'Пепельный Очаг и Караваны',
          subtitle: 'Поселение и Дом • Пастушья флейта, бардовская лютня и контрабас',
          bpm: 74,
          bars: 32,
          keyName: 'A Dorian',
          renderStep(engine, step, bar, beat16, t, stepDur) {
            const prog = [45, 50, 41, 40, 45, 48, 43, 40];
            const root = prog[bar % prog.length];

            if (beat16 === 0 || beat16 === 8) {
              engine._playLute(midiToFreq(beat16 === 0 ? root : root + 7), stepDur * 4.8, 0.09, t);
            }
            if (beat16 % 2 === 0) {
              const luteSeq = [12, 19, 24, 28, 24, 19, 16, 19];
              engine._playLute(midiToFreq(root + luteSeq[(beat16 / 2) % luteSeq.length]), stepDur * 2.6, 0.06, t);
            }
            if (bar >= 4 && bar < 30) {
              const melodyMap = { 0: 24, 4: 26, 6: 28, 8: 31, 12: 28, 14: 26, 16: 24, 20: 21, 24: 23, 28: 24 };
              const key = ((bar % 2) * 16) + beat16;
              if (melodyMap[key] !== undefined) {
                engine._playFlute(midiToFreq(root + melodyMap[key]), stepDur * 3.6, 0.065, t);
              }
            }
            if (bar >= 12 && bar < 24 && beat16 === 0) {
              engine._playOrgan(midiToFreq(root + 12), stepDur * 14, 0.05, t);
            }
            if (bar >= 8 && bar < 28 && (beat16 === 4 || beat16 === 12)) {
              engine._playWarDrum('bone', 0.04, t);
            }
          }
        },
        {
          id: 'march_of_iron',
          title: 'Железный Марш Ордена',
          subtitle: 'Осада Цитадели • Боевые рога, тайко, стаккато струнных и наковальня',
          bpm: 105,
          bars: 56,
          keyName: 'E Minor',
          renderStep(engine, step, bar, beat16, t, stepDur) {
            const prog = [40, 40, 36, 33, 35, 35, 40, 38];
            const root = prog[bar % prog.length];

            if (beat16 === 0 || beat16 === 8) {
              engine._playWarDrum('taiko', bar >= 8 ? 0.15 : 0.095, t);
            }
            if (bar >= 4 && (beat16 === 4 || beat16 === 12 || (bar % 4 === 3 && beat16 >= 12))) {
              engine._playWarDrum('snare', 0.07, t);
            }
            if (bar >= 36 && bar < 52 && beat16 === 12) {
              engine._playWarDrum('anvil', 0.06, t);
            }
            if (beat16 % 2 === 0) {
              const octave = (beat16 === 6 || beat16 === 14) ? 12 : 0;
              engine._playCello(midiToFreq(root + octave), stepDur * 1.5, 0.08, t);
            }
            if ((bar >= 8 && bar < 24) || (bar >= 36 && bar < 52)) {
              if (beat16 === 0 || beat16 === 6 || beat16 === 10) {
                const hornIntervals = [12, 19, 15, 14, 12, 11, 12, 19];
                const note = root + hornIntervals[(bar + Math.floor(beat16 / 5)) % hornIntervals.length];
                engine._playBrassHorn(midiToFreq(note), stepDur * 5.0, 0.09, t);
              }
            }
            if (bar >= 24 && bar < 52 && beat16 % 2 === 1) {
              const arp = [24, 27, 31, 27];
              engine._playLute(midiToFreq(root + arp[(beat16 >> 1) % 4]), stepDur * 1.9, 0.05, t);
            }
          }
        },
        {
          id: 'catacombs_of_ash',
          title: 'Катакомбы Пепла и Болот',
          subtitle: 'Мёртвый лес и Проклятые земли • Инфернальный хор и костяная перкуссия',
          bpm: 64,
          bars: 36,
          keyName: 'C# Locrian',
          renderStep(engine, step, bar, beat16, t, stepDur) {
            const prog = [37, 38, 31, 37, 33, 32];
            const root = prog[bar % prog.length];

            if (beat16 === 0) {
              engine._playOrgan(midiToFreq(root), stepDur * 15.5, 0.085, t);
            }
            if (bar >= 6 && bar < 33 && beat16 === 0) {
              const choirVol = bar >= 22 ? 0.10 : 0.07;
              engine._playDarkChoir(midiToFreq(root + 12), stepDur * 14.8, choirVol, t);
              engine._playDarkChoir(midiToFreq(root + 18), stepDur * 14.8, choirVol * 0.72, t);
            }
            if (beat16 === 0 || beat16 === 6 || beat16 === 10 || beat16 === 13) {
              engine._playWarDrum('bone', 0.055, t);
            }
            if (bar >= 16 && beat16 === 0) {
              engine._playWarDrum('taiko', 0.11, t);
            }
            if (bar >= 12 && bar < 30 && (beat16 === 2 || beat16 === 10)) {
              const ghostNotes = [25, 24, 30, 29, 25, 22, 24, 19];
              const n = root + ghostNotes[(bar * 2 + (beat16 > 5 ? 1 : 0)) % ghostNotes.length];
              engine._playFlute(midiToFreq(n), stepDur * 6.2, 0.05, t);
            }
          }
        },
        {
          id: 'astral_abyss',
          title: 'Звёздная Бездна и Ледяной Шпиль',
          subtitle: 'Ледяные земли и Пустота • Кристаллические колокола и арканный пульс',
          bpm: 80,
          bars: 48,
          keyName: 'F# Harmonic Minor',
          renderStep(engine, step, bar, beat16, t, stepDur) {
            const prog = [42, 38, 35, 37, 42, 40, 38, 37];
            const root = prog[bar % prog.length];

            if (beat16 === 0 || beat16 === 8) {
              engine._playOrgan(midiToFreq(root), stepDur * 7.2, 0.09, t);
            }
            if (bar >= 8 && bar < 44) {
              const seq = [12, 15, 19, 24, 27, 24, 19, 15, 12, 16, 19, 23, 27, 23, 19, 16];
              engine._playGlassBell(midiToFreq(root + seq[beat16]), stepDur * 2.1, 0.045, t);
            } else if (beat16 % 4 === 0) {
              const introNotes = [24, 31, 27, 36];
              engine._playGlassBell(midiToFreq(root + introNotes[beat16 / 4]), stepDur * 4.8, 0.055, t);
            }
            if (bar >= 16 && bar < 40 && beat16 === 0) {
              engine._playDarkChoir(midiToFreq(root + 12), stepDur * 14.8, 0.08, t);
              engine._playDarkChoir(midiToFreq(root + 19), stepDur * 14.8, 0.06, t);
            }
            if (bar >= 24 && bar < 40 && (beat16 === 0 || beat16 === 8)) {
              const lead = [24, 27, 26, 23, 24, 31, 27, 23];
              engine._playCello(midiToFreq(root + lead[(bar + (beat16 >> 3)) % lead.length]), stepDur * 7.0, 0.075, t);
            }
          }
        },
        {
          id: 'dies_irae_boss',
          title: 'Dies Irae: Гнев Первородного Кристалла',
          subtitle: 'Битва с Боссом и Финал • Соборное Tutti, демонический хор и литавры',
          bpm: 126,
          bars: 80,
          keyName: 'D Harmonic Minor',
          renderStep(engine, step, bar, beat16, t, stepDur) {
            const prog = [38, 38, 34, 33, 38, 36, 34, 33];
            const root = prog[bar % prog.length];

            const isInterlude = bar >= 40 && bar < 56;
            if (!isInterlude) {
              if (beat16 === 0 || beat16 === 6 || beat16 === 8 || beat16 === 14) {
                engine._playWarDrum('taiko', beat16 === 0 || beat16 === 8 ? 0.16 : 0.10, t);
              }
              if (beat16 === 4 || beat16 === 12) {
                engine._playWarDrum('snare', 0.085, t);
              }
            } else if (beat16 === 0 || beat16 === 8) {
              engine._playWarDrum('bone', 0.06, t);
            }

            if (!isInterlude && beat16 % 2 === 0) {
              const ost = [0, 0, 12, 0, 0, 12, 0, 7];
              engine._playCello(midiToFreq(root + ost[(beat16 >> 1) % 8]), stepDur * 1.4, 0.085, t);
            }
            if ((bar >= 8 && bar < 24) || (bar >= 56 && bar < 76)) {
              const diesIraeBars = [
                { 0: 65, 8: 64 },
                { 0: 65, 8: 62 },
                { 0: 64, 8: 60 },
                { 0: 62, 8: 62 }
              ];
              const ev = diesIraeBars[bar % 4][beat16];
              if (ev !== undefined) {
                engine._playBrassHorn(midiToFreq(ev), stepDur * 7.2, 0.105, t);
                engine._playDarkChoir(midiToFreq(ev - 12), stepDur * 7.5, 0.095, t);
              }
            }
            if (beat16 === 0) {
              const orgVol = isInterlude ? 0.075 : 0.12;
              engine._playOrgan(midiToFreq(root), stepDur * 14.8, orgVol, t);
              if (bar % 4 === 0) {
                engine._playCathedralBell(midiToFreq(50), 3.4, 0.085, t);
              }
            }
            if (((bar >= 24 && bar < 40) || (bar >= 56 && bar < 76)) && beat16 % 2 === 1) {
              const fury = [24, 27, 31, 36];
              engine._playGlassBell(midiToFreq(root + fury[(beat16 >> 1) % 4]), stepDur * 1.7, 0.05, t);
            }
          }
        }
      ];

      const THEME_TO_TRACK_MAP = {
        menu: 'obsidian_throne',
        lobby: 'obsidian_throne',
        settlement: 'cursed_hearth',
        home: 'cursed_hearth',
        battle: 'march_of_iron',
        biome_1: 'march_of_iron',
        biome_2: 'catacombs_of_ash',
        biome_3: 'catacombs_of_ash',
        biome_4: 'catacombs_of_ash',
        biome_5: 'astral_abyss',
        biome_6: 'astral_abyss',
        biome_7: 'march_of_iron',
        biome_8: 'catacombs_of_ash',
        biome_9: 'astral_abyss',
        biome_10: 'dies_irae_boss',
        boss: 'dies_irae_boss',
        victory: 'obsidian_throne',
        defeat: 'catacombs_of_ash'
      };

      class AudioEngine {
        constructor() {
          this.ctx = null;
          this.masterGain = null;
          this.musicGain = null;
          this.sfxGain = null;
          this.reverbNode = null;
          this.reverbSend = null;
          this.delayNode = null;
          this.delaySend = null;
          this.noiseBuffer = null;

          this.muted = false;
          this.volumes = { master: 0.75, music: 0.52, sfx: 0.72 };
          this.currentTheme = 'menu';
          this.manualTrackId = null;
          this.activeTrack = DARK_FANTASY_TRACKS[0];
          this.intensity = { boss: false, lowHp: false };

          this.isPlaying = false;
          this.isPaused = false;
          this.stepIndex = 0;
          this.nextNoteTime = 0;
          this.schedulerTimer = null;

          this.activeVoices = 0;
          this.maxVoices = 32;
          this.lastSfxTime = new Map();
        }

        setCombatIntensity({ boss = false, lowHp = false }) {
          this.intensity.boss = !!boss;
          this.intensity.lowHp = !!lowHp;
        }

        _ensureContext() {
          if (this.ctx) {
            if (this.ctx.state === 'suspended') {
              this.ctx.resume().catch(() => {});
            }
            return true;
          }
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return false;

          try {
            this.ctx = new AudioCtx();
            const compressor = this.ctx.createDynamicsCompressor();
            compressor.threshold.value = -16;
            compressor.knee.value = 18;
            compressor.ratio.value = 4;
            compressor.attack.value = 0.008;
            compressor.release.value = 0.25;

            this.masterGain = this.ctx.createGain();
            this.musicGain = this.ctx.createGain();
            this.sfxGain = this.ctx.createGain();

            this.reverbNode = this.ctx.createConvolver();
            this.reverbNode.buffer = this._createCathedralImpulse(2.4, 2.8);
            this.reverbSend = this.ctx.createGain();
            this.reverbSend.gain.value = 0.32;

            this.delayNode = this.ctx.createDelay(1.0);
            this.delayNode.delayTime.value = 0.36;
            const delayFb = this.ctx.createGain();
            delayFb.gain.value = 0.26;
            const delayFilter = this.ctx.createBiquadFilter();
            delayFilter.type = 'lowpass';
            delayFilter.frequency.value = 1600;
            this.delaySend = this.ctx.createGain();
            this.delaySend.gain.value = 0.18;

            this.delayNode.connect(delayFilter);
            delayFilter.connect(delayFb);
            delayFb.connect(this.delayNode);
            delayFilter.connect(compressor);

            this.reverbNode.connect(compressor);
            this.reverbSend.connect(this.reverbNode);
            this.delaySend.connect(this.delayNode);

            this.musicGain.connect(compressor);
            this.musicGain.connect(this.reverbSend);
            this.musicGain.connect(this.delaySend);

            this.sfxGain.connect(compressor);
            this.sfxGain.connect(this.reverbSend);

            compressor.connect(this.masterGain);
            this.masterGain.connect(this.ctx.destination);

            this.noiseBuffer = this._createNoiseBuffer(2.0);
            this._applyVolumes();
            this._startScheduler();
            return true;
          } catch (e) {
            return false;
          }
        }

        _createCathedralImpulse(duration, decay) {
          const rate = this.ctx.sampleRate;
          const len = Math.floor(rate * duration);
          const buf = this.ctx.createBuffer(2, len, rate);
          for (let ch = 0; ch < 2; ch++) {
            const data = buf.getChannelData(ch);
            for (let i = 0; i < len; i++) {
              const env = Math.pow(1 - i / len, decay);
              data[i] = (Math.random() * 2 - 1) * env;
            }
          }
          return buf;
        }

        _createNoiseBuffer(duration) {
          const rate = this.ctx.sampleRate;
          const len = Math.floor(rate * duration);
          const buf = this.ctx.createBuffer(1, len, rate);
          const data = buf.getChannelData(0);
          let b0 = 0, b1 = 0, b2 = 0;
          for (let i = 0; i < len; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.99765 * b0 + white * 0.099046;
            b1 = 0.96300 * b1 + white * 0.2965164;
            b2 = 0.57000 * b2 + white * 1.0526913;
            data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.22;
          }
          return buf;
        }

        unlock() {
          if (!this.muted && !this.isPaused && this._ensureContext() && !this.isPlaying) {
            this.isPlaying = true;
            this.nextNoteTime = this.ctx.currentTime + 0.05;
          }
        }

        _applyVolumes() {
          if (!this.ctx || !this.masterGain) return;
          const now = this.ctx.currentTime;
          const m = this.muted ? 0 : this.volumes.master;
          this.masterGain.gain.setTargetAtTime(m, now, 0.03);
          this.musicGain.gain.setTargetAtTime(this.volumes.music, now, 0.03);
          this.sfxGain.gain.setTargetAtTime(this.volumes.sfx, now, 0.03);
        }

        setVolumes(vols) {
          if (!vols) return;
          if (typeof vols.master === 'number') this.volumes.master = Math.max(0, Math.min(1, vols.master));
          if (typeof vols.music === 'number') this.volumes.music = Math.max(0, Math.min(1, vols.music));
          if (typeof vols.sfx === 'number') this.volumes.sfx = Math.max(0, Math.min(1, vols.sfx));
          this._applyVolumes();
        }

        setMuted(muted) {
          this.muted = !!muted;
          this._applyVolumes();
        }

        toggleMute() {
          this.setMuted(!this.muted);
          return this.muted;
        }

        pause() {
          this.isPaused = true;
          if (this.ctx && this.ctx.state === 'running') {
            this.ctx.suspend().catch(() => {});
          }
        }

        resume() {
          this.isPaused = false;
          if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
            this.nextNoteTime = this.ctx.currentTime + 0.06;
          }
        }

        getTracks() {
          return DARK_FANTASY_TRACKS.map(tr => ({
            id: tr.id,
            title: tr.title,
            subtitle: tr.subtitle,
            bpm: tr.bpm,
            keyName: tr.keyName,
            durationSec: Math.round((tr.bars * 4 * 60) / tr.bpm)
          }));
        }

        getCurrentTrack() {
          const tr = this.activeTrack || DARK_FANTASY_TRACKS[0];
          const totalSteps = tr.bars * 16;
          const durationSec = Math.round((tr.bars * 4 * 60) / tr.bpm);
          const progress = totalSteps > 0 ? (this.stepIndex % totalSteps) / totalSteps : 0;
          return {
            id: tr.id,
            title: tr.title,
            subtitle: tr.subtitle,
            bpm: tr.bpm,
            keyName: tr.keyName,
            durationSec,
            elapsedSec: Math.floor(durationSec * progress),
            progress,
            isManual: !!this.manualTrackId
          };
        }

        playTrack(trackId, manual = true) {
          if (!trackId || trackId === 'auto') {
            this.manualTrackId = null;
            this.setTheme(this.currentTheme, true);
            return;
          }
          const found = DARK_FANTASY_TRACKS.find(t => t.id === trackId);
          if (!found) return;
          if (manual) this.manualTrackId = found.id;
          if (this.activeTrack?.id !== found.id) {
            this.activeTrack = found;
            this.stepIndex = 0;
            if (this.ctx) this.nextNoteTime = this.ctx.currentTime + 0.05;
          }
          this.unlock();
        }

        setTheme(themeName, force = false) {
          this.currentTheme = themeName || 'menu';
          if (this.manualTrackId && !force) return;
          const mappedId = THEME_TO_TRACK_MAP[this.currentTheme] || 'obsidian_throne';
          const found = DARK_FANTASY_TRACKS.find(t => t.id === mappedId) || DARK_FANTASY_TRACKS[0];
          if (this.activeTrack?.id !== found.id) {
            this.activeTrack = found;
            this.stepIndex = 0;
            if (this.ctx) this.nextNoteTime = this.ctx.currentTime + 0.05;
          }
        }

        _startScheduler() {
          if (this.schedulerTimer) clearInterval(this.schedulerTimer);
          this.schedulerTimer = setInterval(() => {
            if (!this.ctx || !this.isPlaying || this.isPaused || this.muted || !this.volumes.master || !this.volumes.music || this.ctx.state !== 'running') return;
            const lookahead = 0.24;
            if (this.nextNoteTime < this.ctx.currentTime) {
              this.nextNoteTime = this.ctx.currentTime + 0.04;
            }
            while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
              const tr = this.activeTrack || DARK_FANTASY_TRACKS[0];
              const stepDur = (60 / tr.bpm) / 4;
              const totalSteps = tr.bars * 16;
              const curStep = this.stepIndex % totalSteps;
              const bar = Math.floor(curStep / 16);
              const beat16 = curStep % 16;

              tr.renderStep(this, curStep, bar, beat16, this.nextNoteTime, stepDur);

              if ((this.intensity.boss || this.intensity.lowHp) && tr.id !== 'dies_irae_boss') {
                if (beat16 === 0) {
                  this._playDarkChoir(midiToFreq(50), stepDur * 14.5, this.intensity.boss ? 0.065 : 0.045, this.nextNoteTime);
                }
                if (beat16 === 0 || beat16 === 6 || beat16 === 12) {
                  this._playWarDrum('taiko', this.intensity.lowHp ? 0.11 : 0.085, this.nextNoteTime);
                }
              }

              this.nextNoteTime += stepDur;
              this.stepIndex = (this.stepIndex + 1) % totalSteps;
            }
          }, 75);
        }

        _trackVoice(dur) {
          if (this.activeVoices >= this.maxVoices) return false;
          this.activeVoices++;
          setTimeout(() => {
            this.activeVoices = Math.max(0, this.activeVoices - 1);
          }, Math.max(60, dur * 1000 + 80));
          return true;
        }

        _safeTime(t) {
          return Math.max((this.ctx?.currentTime || 0) + 0.005, t);
        }

        _playOrgan(freq, dur, vol, rawT) {
          if (!this._trackVoice(dur)) return;
          const ctx = this.ctx;
          const t = this._safeTime(rawT);
          const v = Math.max(0.001, vol);
          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(v, t + Math.min(0.18, dur * 0.25));
          env.gain.setValueAtTime(v * 0.85, t + dur * 0.75);
          env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(920, t);

          const osc1 = ctx.createOscillator();
          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(freq, t);

          const osc2 = ctx.createOscillator();
          osc2.type = 'triangle';
          osc2.frequency.setValueAtTime(freq * 2, t);
          osc2.detune.setValueAtTime(4, t);

          const subGain = ctx.createGain();
          subGain.gain.value = 0.45;

          osc1.connect(filter);
          osc2.connect(subGain);
          subGain.connect(filter);
          filter.connect(env);
          env.connect(this.musicGain);

          osc1.start(t);
          osc2.start(t);
          osc1.stop(t + dur + 0.03);
          osc2.stop(t + dur + 0.03);
        }

        _playDarkChoir(freq, dur, vol, rawT) {
          if (!this._trackVoice(dur)) return;
          const ctx = this.ctx;
          const t = this._safeTime(rawT);
          const v = Math.max(0.001, vol);
          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(v, t + Math.min(0.42, dur * 0.3));
          env.gain.setValueAtTime(v * 0.82, t + dur * 0.72);
          env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

          const f1 = ctx.createBiquadFilter();
          f1.type = 'bandpass';
          f1.frequency.value = 620;
          f1.Q.value = 4.5;

          const f2 = ctx.createBiquadFilter();
          f2.type = 'bandpass';
          f2.frequency.value = 1140;
          f2.Q.value = 5.5;

          const oscA = ctx.createOscillator();
          oscA.type = 'sawtooth';
          oscA.frequency.setValueAtTime(freq, t);
          oscA.detune.setValueAtTime(-7, t);

          const oscB = ctx.createOscillator();
          oscB.type = 'sawtooth';
          oscB.frequency.setValueAtTime(freq, t);
          oscB.detune.setValueAtTime(7, t);

          oscA.connect(f1);
          oscA.connect(f2);
          oscB.connect(f1);
          oscB.connect(f2);
          f1.connect(env);
          f2.connect(env);
          env.connect(this.musicGain);

          oscA.start(t);
          oscB.start(t);
          oscA.stop(t + dur + 0.04);
          oscB.stop(t + dur + 0.04);
        }

        _playCello(freq, dur, vol, rawT) {
          if (!this._trackVoice(dur)) return;
          const ctx = this.ctx;
          const t = this._safeTime(rawT);
          const v = Math.max(0.001, vol);
          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(v, t + Math.min(0.12, dur * 0.2));
          env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(780, t);
          filter.Q.value = 2.2;

          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, t);

          const lfo = ctx.createOscillator();
          const lfoGain = ctx.createGain();
          lfo.frequency.value = 4.6;
          lfoGain.gain.setValueAtTime(0, t);
          lfoGain.gain.linearRampToValueAtTime(5, t + Math.min(0.25, dur * 0.4));
          lfo.connect(lfoGain);
          lfoGain.connect(osc.frequency);

          osc.connect(filter);
          filter.connect(env);
          env.connect(this.musicGain);

          osc.start(t);
          lfo.start(t);
          osc.stop(t + dur + 0.03);
          lfo.stop(t + dur + 0.03);
        }

        _playLute(freq, dur, vol, rawT) {
          if (!this._trackVoice(dur)) return;
          const ctx = this.ctx;
          const t = this._safeTime(rawT);
          const v = Math.max(0.001, vol);
          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(v, t + 0.012);
          env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(2400, t);
          filter.frequency.exponentialRampToValueAtTime(420, t + Math.min(0.35, dur));

          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t);

          osc.connect(filter);
          filter.connect(env);
          env.connect(this.musicGain);

          osc.start(t);
          osc.stop(t + dur + 0.02);
        }

        _playFlute(freq, dur, vol, rawT) {
          if (!this._trackVoice(dur)) return;
          const ctx = this.ctx;
          const t = this._safeTime(rawT);
          const v = Math.max(0.001, vol);
          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(v, t + Math.min(0.14, dur * 0.25));
          env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);

          const over = ctx.createOscillator();
          over.type = 'triangle';
          over.frequency.setValueAtTime(freq * 2, t);
          const overGain = ctx.createGain();
          overGain.gain.value = 0.14;

          osc.connect(env);
          over.connect(overGain);
          overGain.connect(env);
          env.connect(this.musicGain);

          osc.start(t);
          over.start(t);
          osc.stop(t + dur + 0.03);
          over.stop(t + dur + 0.03);
        }

        _playGlassBell(freq, dur, vol, rawT) {
          if (!this._trackVoice(dur)) return;
          const ctx = this.ctx;
          const t = this._safeTime(rawT);
          const v = Math.max(0.001, vol);
          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(v, t + 0.008);
          env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

          const carrier = ctx.createOscillator();
          carrier.type = 'sine';
          carrier.frequency.setValueAtTime(freq, t);

          const mod = ctx.createOscillator();
          mod.type = 'sine';
          mod.frequency.setValueAtTime(freq * 2.756, t);
          const modGain = ctx.createGain();
          modGain.gain.setValueAtTime(freq * 1.4, t);
          modGain.gain.exponentialRampToValueAtTime(1, t + dur * 0.5);

          mod.connect(modGain);
          modGain.connect(carrier.frequency);
          carrier.connect(env);
          env.connect(this.musicGain);

          carrier.start(t);
          mod.start(t);
          carrier.stop(t + dur + 0.03);
          mod.stop(t + dur + 0.03);
        }

        _playBrassHorn(freq, dur, vol, rawT) {
          if (!this._trackVoice(dur)) return;
          const ctx = this.ctx;
          const t = this._safeTime(rawT);
          const v = Math.max(0.001, vol);
          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(v, t + Math.min(0.16, dur * 0.25));
          env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(220, t);
          filter.frequency.exponentialRampToValueAtTime(1450, t + Math.min(0.22, dur * 0.35));
          filter.frequency.exponentialRampToValueAtTime(480, t + dur);

          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, t);

          osc.connect(filter);
          filter.connect(env);
          env.connect(this.musicGain);

          osc.start(t);
          osc.stop(t + dur + 0.03);
        }

        _playCathedralBell(freq, dur, vol, rawT) {
          if (!this._trackVoice(dur)) return;
          const ctx = this.ctx;
          const t = this._safeTime(rawT);
          const v = Math.max(0.001, vol);
          const ratios = [0.5, 1.0, 1.189, 1.5, 2.0];
          const gains = [0.45, 1.0, 0.65, 0.4, 0.3];
          ratios.forEach((r, idx) => {
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq * r, t);
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(v * gains[idx], t + 0.015);
            g.gain.exponentialRampToValueAtTime(0.0001, t + dur * (1 - idx * 0.1));
            osc.connect(g);
            g.connect(this.musicGain);
            osc.start(t);
            osc.stop(t + dur + 0.05);
          });
        }

        _playWarDrum(kind, vol, rawT) {
          if (!this._trackVoice(0.45)) return;
          const ctx = this.ctx;
          const t = this._safeTime(rawT);
          const v = Math.max(0.001, vol);
          if (kind === 'taiko') {
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(118, t);
            osc.frequency.exponentialRampToValueAtTime(36, t + 0.36);
            const g = ctx.createGain();
            g.gain.setValueAtTime(v, t);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
            osc.connect(g);
            g.connect(this.musicGain);
            osc.start(t);
            osc.stop(t + 0.44);
          } else if (kind === 'snare' && this.noiseBuffer) {
            const src = ctx.createBufferSource();
            src.buffer = this.noiseBuffer;
            const bp = ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.value = 1350;
            const g = ctx.createGain();
            g.gain.setValueAtTime(v, t);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
            src.connect(bp);
            bp.connect(g);
            g.connect(this.musicGain);
            src.start(t);
            src.stop(t + 0.2);
          } else if (kind === 'anvil') {
            [540, 812, 1245].forEach((f, i) => {
              const osc = ctx.createOscillator();
              osc.type = 'triangle';
              osc.frequency.setValueAtTime(f, t);
              const g = ctx.createGain();
              g.gain.setValueAtTime(v / (i + 1), t);
              g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
              osc.connect(g);
              g.connect(this.musicGain);
              osc.start(t);
              osc.stop(t + 0.37);
            });
          } else {
            const osc = ctx.createOscillator();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(420, t);
            osc.frequency.exponentialRampToValueAtTime(140, t + 0.08);
            const g = ctx.createGain();
            g.gain.setValueAtTime(v, t);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
            osc.connect(g);
            g.connect(this.musicGain);
            osc.start(t);
            osc.stop(t + 0.1);
          }
        }

        playSfx(type) {
          if (this.muted || this.isPaused || !this.volumes.master || !this.volumes.sfx) return;
          if (!this._ensureContext() || this.ctx.state !== 'running') return;

          const now = this.ctx.currentTime;
          const minGap = {
            arrow: 0.07, ballista: 0.09, crossbow: 0.06, cannon: 0.12, mortar: 0.14,
            flamethrower: 0.11, disc: 0.08, laser: 0.10, lightning: 0.09, frost: 0.09,
            void: 0.11, magic: 0.08, fireball: 0.09,
            staff_exile: 0.10, staff_crimson: 0.10, staff_storm: 0.10, staff_abyss: 0.10,
            hit_armor: 0.06, hit_wood: 0.06, hit_flesh: 0.06, shield_block: 0.09,
            coin: 0.05, orb_pickup: 0.08
          }[type] || 0.04;

          const last = this.lastSfxTime.get(type) || 0;
          if (now - last < minGap) return;
          this.lastSfxTime.set(type, now);

          if (!this._trackVoice(0.35)) return;
          const pitchJitter = 0.94 + Math.random() * 0.12;
          const out = this.sfxGain;

          const playNoise = (dur, filterType, freq, vol, endFreq = null) => {
            if (!this.noiseBuffer || !this.ctx) return;
            const t = this.ctx.currentTime;
            const src = this.ctx.createBufferSource();
            src.buffer = this.noiseBuffer;
            const flt = this.ctx.createBiquadFilter();
            flt.type = filterType;
            flt.frequency.setValueAtTime(Math.max(40, freq * pitchJitter), t);
            if (endFreq) flt.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(Math.max(0.001, vol), t);
            g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            src.connect(flt);
            flt.connect(g);
            g.connect(out);
            src.start(t);
            src.stop(t + dur + 0.02);
          };

          const playTone = (wave, f1, f2, dur, vol) => {
            if (!this.ctx) return;
            const t = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            osc.type = wave;
            osc.frequency.setValueAtTime(Math.max(20, f1 * pitchJitter), t);
            if (f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2 * pitchJitter), t + dur);
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(Math.max(0.001, vol), t);
            g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            osc.connect(g);
            g.connect(out);
            osc.start(t);
            osc.stop(t + dur + 0.02);
          };

          switch (type) {
            case 'staff_exile':
              playTone('triangle', 520, 210, 0.16, 0.18);
              playNoise(0.12, 'bandpass', 1400, 0.08);
              break;
            case 'staff_crimson':
            case 'fireball':
              playNoise(0.24, 'lowpass', 950, 0.22, 220);
              playTone('sawtooth', 240, 75, 0.20, 0.14);
              break;
            case 'staff_storm':
            case 'lightning':
              playNoise(0.16, 'highpass', 2200, 0.20);
              playTone('sawtooth', 980, 190, 0.14, 0.14);
              break;
            case 'staff_abyss':
            case 'void':
              playTone('sine', 190, 48, 0.30, 0.24);
              playTone('triangle', 380, 95, 0.26, 0.12);
              break;
            case 'arrow':
            case 'ballista':
              playNoise(0.13, 'bandpass', 2400, 0.14, 900);
              playTone('triangle', 310, 110, 0.10, 0.12);
              break;
            case 'crossbow':
              playTone('square', 680, 220, 0.07, 0.10);
              playNoise(0.06, 'highpass', 3000, 0.09);
              break;
            case 'cannon':
            case 'mortar':
              playTone('sine', 145, 34, 0.34, 0.28);
              playNoise(0.32, 'lowpass', 720, 0.26, 120);
              break;
            case 'flamethrower':
              playNoise(0.18, 'bandpass', 850, 0.16, 380);
              break;
            case 'disc':
              playTone('sine', 1240, 760, 0.16, 0.13);
              playTone('triangle', 1860, 1120, 0.14, 0.08);
              break;
            case 'laser':
            case 'magic':
              playTone('sine', 740, 320, 0.18, 0.15);
              playTone('triangle', 1110, 480, 0.15, 0.08);
              break;
            case 'frost':
              playTone('sine', 1520, 920, 0.18, 0.13);
              playNoise(0.14, 'highpass', 3600, 0.09);
              break;
            case 'crystal_zap':
              playTone('sawtooth', 1180, 260, 0.18, 0.18);
              playNoise(0.14, 'bandpass', 2800, 0.15);
              break;
            case 'crystal_overload':
              playTone('sawtooth', 440, 55, 0.55, 0.26);
              playNoise(0.50, 'lowpass', 1400, 0.25, 160);
              break;
            case 'hit_armor':
              playTone('triangle', 1380, 620, 0.09, 0.11);
              break;
            case 'hit_wood':
              playTone('triangle', 260, 95, 0.09, 0.12);
              break;
            case 'hit_flesh':
              playTone('sine', 175, 65, 0.08, 0.10);
              break;
            case 'shield_block':
              playTone('sine', 640, 960, 0.16, 0.14);
              break;
            case 'tower_hit':
              playTone('sine', 110, 32, 0.28, 0.24);
              playNoise(0.22, 'lowpass', 480, 0.20);
              break;
            case 'reaction_thermal':
              playNoise(0.32, 'bandpass', 1100, 0.24, 240);
              playTone('sawtooth', 320, 68, 0.28, 0.20);
              break;
            case 'reaction_superconduct':
              playNoise(0.24, 'highpass', 2600, 0.22);
              playTone('square', 1320, 310, 0.22, 0.14);
              break;
            case 'reaction_plasma':
              playTone('sawtooth', 520, 90, 0.34, 0.22);
              playNoise(0.30, 'bandpass', 1600, 0.20);
              break;
            case 'reaction_collapse':
              playTone('sine', 280, 36, 0.42, 0.26);
              break;
            case 'trap_place':
              playTone('triangle', 340, 580, 0.16, 0.14);
              break;
            case 'orbit_shift':
              playTone('sine', 420, 680, 0.18, 0.14);
              break;
            case 'weather_thunder':
              playNoise(0.65, 'lowpass', 360, 0.22, 75);
              playTone('sine', 85, 28, 0.55, 0.18);
              break;
            case 'boss_horn':
              playTone('sawtooth', 110, 98, 0.75, 0.24);
              playTone('sawtooth', 165, 147, 0.75, 0.16);
              break;
            case 'orb_pickup':
              playTone('sine', 660, 1120, 0.18, 0.15);
              break;
            case 'coin':
              playTone('sine', 1320, 1760, 0.12, 0.13);
              break;
            case 'levelup':
            case 'upgrade':
              playTone('triangle', 440, 660, 0.18, 0.16);
              setTimeout(() => this.ctx && playTone('triangle', 660, 880, 0.24, 0.16), 90);
              break;
            case 'fusion':
              playTone('sawtooth', 220, 660, 0.38, 0.20);
              playNoise(0.25, 'highpass', 2400, 0.15);
              break;
            case 'build':
              playTone('triangle', 220, 80, 0.12, 0.18);
              setTimeout(() => this.ctx && playTone('triangle', 250, 90, 0.12, 0.16), 110);
              break;
            case 'harvest':
              playNoise(0.18, 'bandpass', 1900, 0.14, 900);
              playTone('sine', 580, 870, 0.14, 0.12);
              break;
            case 'plant':
              playNoise(0.14, 'lowpass', 650, 0.12);
              break;
            case 'caravan_arrive':
              playTone('sine', 980, 980, 0.22, 0.14);
              setTimeout(() => this.ctx && playTone('sine', 1240, 1240, 0.28, 0.14), 140);
              break;
            case 'lottery_reveal':
              playTone('triangle', 520, 1040, 0.32, 0.18);
              break;
            case 'ui_click':
            default:
              playTone('triangle', 540, 420, 0.06, 0.09);
              break;
          }
        }
      }

      return { AudioEngine, DARK_FANTASY_TRACKS };
    })();

