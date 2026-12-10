// Monopoly — sound
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("sound", function () {
        /**
         * ============================================================================
         * 1. ЗВУКОВОЙ СИНТЕЗАТОР (WEB AUDIO API) + СОВЕТСКИЕ ФАНФАРЫ И СИРЕНА
         * ============================================================================
         */
        class M1SoundEngine {
            constructor() {
                this.enabled = true;
                this.volume = 0.85;
                this.ctx = null;
                this.anthemNodes = [];
            }
            stopAnthem() {
                if (!this.ctx || this.anthemNodes.length === 0) return;
                const now = this.ctx.currentTime;
                this.anthemNodes.forEach(({ osc, gain }) => {
                    try {
                        gain.gain.cancelScheduledValues(now);
                        gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
                        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
                        osc.stop(now + 0.09);
                    } catch (e) {}
                });
                this.anthemNodes = [];
            }
            playSovietAnthem() {
                if (!this.enabled) return;
                this.init();
                if (!this.ctx) return;
                this.stopAnthem();

                // Торжественный Гимн СССР (муз. А. В. Александрова) — мелодия и басовый аккомпанемент
                const melody = [
                    // Вступление: G4 -> C5 G4 A4 B4 E4 E4 A4
                    [392.00, 0.00, 0.36],
                    [523.25, 0.38, 0.72],
                    [392.00, 1.12, 0.52],
                    [440.00, 1.66, 0.24],
                    [493.88, 1.92, 0.72],
                    [329.63, 2.66, 0.36],
                    [329.63, 3.04, 0.36],
                    [440.00, 3.42, 0.72],
                    // G4 F4 G4 C4 C4 D4 D4 E4 F4 F4 G4 A4 B4 C5 D5
                    [392.00, 4.16, 0.52],
                    [349.23, 4.70, 0.24],
                    [392.00, 4.96, 0.72],
                    [261.63, 5.70, 0.36],
                    [261.63, 6.08, 0.36],
                    [293.66, 6.46, 0.72],
                    [293.66, 7.20, 0.36],
                    [329.63, 7.58, 0.36],
                    [349.23, 7.96, 0.72],
                    [349.23, 8.70, 0.36],
                    [392.00, 9.08, 0.36],
                    [440.00, 9.46, 0.72],
                    [493.88, 10.20, 0.36],
                    [523.25, 10.58, 0.36],
                    [587.33, 10.96, 1.05],
                    // Кульминация: G4 E5 D5 C5 D5 B4 G4 C5 B4 A4 B4 E4 E4 A4 G4 F4 G4 C4 C4 C5
                    [392.00, 12.06, 0.36],
                    [659.25, 12.44, 0.72],
                    [587.33, 13.18, 0.52],
                    [523.25, 13.72, 0.24],
                    [587.33, 13.98, 0.72],
                    [493.88, 14.72, 0.36],
                    [392.00, 15.10, 0.36],
                    [523.25, 15.48, 0.72],
                    [493.88, 16.22, 0.52],
                    [440.00, 16.76, 0.24],
                    [493.88, 17.02, 0.72],
                    [329.63, 17.76, 0.36],
                    [329.63, 18.14, 0.36],
                    [440.00, 18.52, 0.72],
                    [392.00, 19.26, 0.52],
                    [349.23, 19.80, 0.24],
                    [392.00, 20.06, 0.72],
                    [261.63, 20.80, 0.36],
                    [261.63, 21.18, 0.36],
                    [523.25, 21.56, 1.45]
                ];

                const bass = [
                    [130.81, 0.38, 1.45],
                    [196.00, 1.92, 1.45],
                    [110.00, 3.42, 1.45],
                    [130.81, 4.96, 1.45],
                    [146.83, 6.46, 1.45],
                    [174.61, 7.96, 1.45],
                    [174.61, 9.46, 1.45],
                    [196.00, 10.96, 1.45],
                    [130.81, 12.44, 1.45],
                    [196.00, 13.98, 1.45],
                    [110.00, 15.48, 1.45],
                    [164.81, 17.02, 1.45],
                    [110.00, 18.52, 1.45],
                    [196.00, 20.06, 1.45],
                    [130.81, 21.56, 1.50]
                ];

                const baseT = this.ctx.currentTime + 0.05;
                const scheduleVoice = (freq, offset, dur, type, peakVol) => {
                    const t0 = baseT + offset;
                    const osc = this.ctx.createOscillator();
                    const filter = this.ctx.createBiquadFilter();
                    const gain = this.ctx.createGain();

                    osc.type = type;
                    osc.frequency.setValueAtTime(freq, t0);

                    filter.type = 'lowpass';
                    filter.frequency.setValueAtTime(type === 'sawtooth' ? 1400 : 2400, t0);

                    gain.gain.setValueAtTime(0.0001, t0);
                    gain.gain.linearRampToValueAtTime(peakVol * this.volume, t0 + 0.04);
                    gain.gain.setValueAtTime(peakVol * 0.88 * this.volume, t0 + Math.max(0.05, dur - 0.08));
                    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.06);

                    osc.connect(filter);
                    filter.connect(gain);
                    gain.connect(this.ctx.destination);

                    osc.start(t0);
                    osc.stop(t0 + dur + 0.08);
                    this.anthemNodes.push({ osc, gain });
                };

                melody.forEach(([f, d, dur]) => {
                    scheduleVoice(f, d, dur, 'triangle', 0.13);
                    scheduleVoice(f * 0.5, d, dur, 'sawtooth', 0.045);
                });
                bass.forEach(([f, d, dur]) => {
                    scheduleVoice(f, d, dur, 'triangle', 0.11);
                });
            }
            init() {
                if (!this.ctx) {
                    const AC = window.AudioContext || window.webkitAudioContext;
                    if (AC) this.ctx = new AC();
                }
                if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
            }
            tone(freq, type = 'sine', dur = 0.1, vol = 0.12, delay = 0) {
                if (!this.enabled) return;
                this.init();
                if (!this.ctx) return;
                const t = this.ctx.currentTime + delay;
                const osc = this.ctx.createOscillator();
                const g = this.ctx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, t);
                g.gain.setValueAtTime(vol * this.volume, t);
                g.gain.exponentialRampToValueAtTime(0.001, t + dur);
                osc.connect(g);
                g.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + dur);
            }
            diceRoll() {
                for (let i = 0; i < 6; i++) {
                    this.tone(180 + Math.random() * 260, 'triangle', 0.055, 0.12, i * 0.075);
                }
            }
            step() { this.tone(360, 'sine', 0.05, 0.07, 0); }
            cashIn() {
                this.tone(880, 'sine', 0.1, 0.11, 0);
                this.tone(1318.5, 'sine', 0.22, 0.11, 0.07);
            }
            cashOut() {
                this.tone(390, 'sawtooth', 0.11, 0.08, 0);
                this.tone(290, 'sawtooth', 0.18, 0.08, 0.09);
            }
            build() {
                this.tone(523.25, 'triangle', 0.09, 0.12, 0);
                this.tone(659.25, 'triangle', 0.09, 0.12, 0.06);
                this.tone(1046.5, 'triangle', 0.18, 0.12, 0.12);
            }
            chance() {
                this.tone(587.33, 'sine', 0.1, 0.11, 0);
                this.tone(880, 'sine', 0.2, 0.11, 0.09);
            }
            jail() {
                this.tone(145, 'sawtooth', 0.22, 0.15, 0);
                this.tone(105, 'sawtooth', 0.35, 0.15, 0.18);
            }
            obkhssSiren() {
                // Двухтональная милицейская сирена СССР
                for (let i = 0; i < 4; i++) {
                    this.tone(680, 'sawtooth', 0.22, 0.12, i * 0.45);
                    this.tone(510, 'sawtooth', 0.22, 0.12, i * 0.45 + 0.22);
                }
            }
            sovietAnthemFanfare() {
                // Торжественный аккордовый мотив «Партия вас не забудет!»
                const notes = [
                    [392.00, 0.0, 0.25], [523.25, 0.26, 0.45], [392.00, 0.72, 0.2],
                    [440.00, 0.94, 0.2], [493.88, 1.16, 0.45], [329.63, 1.62, 0.25],
                    [329.63, 1.88, 0.25], [440.00, 2.15, 0.55]
                ];
                notes.forEach(([f, d, dur]) => this.tone(f, 'triangle', dur, 0.14, d));
            }
            bid() {
                this.tone(660, 'triangle', 0.07, 0.1, 0);
                this.tone(880, 'triangle', 0.09, 0.11, 0.05);
            }
            tradeOffer() {
                this.tone(587.33, 'sine', 0.1, 0.11, 0);
                this.tone(880, 'sine', 0.16, 0.12, 0.08);
            }
            achievement() {
                [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
                    this.tone(f, 'triangle', 0.18, 0.13, i * 0.09);
                });
            }
            caseTick() {
                this.tone(720, 'sine', 0.035, 0.08, 0);
            }
            caseWin(rarity) {
                if (rarity === 'legendary' || rarity === 'mythical') {
                    this.tone(523.25, 'triangle', 0.14, 0.14, 0);
                    this.tone(659.25, 'triangle', 0.14, 0.14, 0.1);
                    this.tone(783.99, 'triangle', 0.14, 0.14, 0.2);
                    this.tone(1046.50, 'triangle', 0.4, 0.16, 0.3);
                } else {
                    this.cashIn();
                }
            }
            taunt(kind) {
                if (kind === 'lucker') {
                    // Слот-машина 7-7-7 + клоунский гудок "Уэ-уэээ!"
                    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, idx) => {
                        this.tone(f, 'square', 0.085, 0.11, idx * 0.06);
                    });
                    this.tone(440, 'sawtooth', 0.22, 0.14, 0.42);
                    this.tone(220, 'sawtooth', 0.42, 0.15, 0.62);
                } else if (kind === 'clown') {
                    // Цирковой марш «Выход гладиаторов»
                    const notes = [523, 494, 466, 440, 392, 415, 440, 392, 330, 392];
                    notes.forEach((f, i) => this.tone(f, 'square', 0.1, 0.1, i * 0.1));
                } else if (kind === 'salt') {
                    // Сыпучий солевой шторм + звон
                    for (let i = 0; i < 10; i++) {
                        this.tone(1800 + Math.random() * 1400, 'sine', 0.05, 0.06, i * 0.06);
                    }
                    this.tone(330, 'triangle', 0.3, 0.12, 0.62);
                } else if (kind === 'stonks') {
                    // Грустный тромбон Womp-womp-wooooomp!
                    this.tone(293.66, 'sawtooth', 0.24, 0.13, 0.0);
                    this.tone(277.18, 'sawtooth', 0.24, 0.13, 0.26);
                    this.tone(261.63, 'sawtooth', 0.24, 0.13, 0.52);
                    this.tone(246.94, 'sawtooth', 0.65, 0.15, 0.78);
                } else if (kind === 'major') {
                    // Звонок дискового телефона + сирена ОБХСС
                    this.tone(1100, 'sine', 0.08, 0.1, 0);
                    this.tone(1100, 'sine', 0.08, 0.1, 0.12);
                    this.obkhssSiren();
                } else if (kind === 'iq200') {
                    // Мистический аккорд X-Files
                    const xf = [329.63, 493.88, 440.00, 493.88, 587.33, 493.88];
                    xf.forEach((f, i) => this.tone(f, 'sine', 0.26, 0.13, i * 0.24));
                } else if (kind === 'pressf') {
                    // Coffin Dance (Astronomia) мотив
                    const cd = [392, 392, 587, 523, 466, 440, 440, 440, 523, 466, 440];
                    cd.forEach((f, i) => this.tone(f, 'triangle', 0.14, 0.14, i * 0.15));
                } else if (kind === 'eralash') {
                    this.tone(523, 'square', 0.1, 0.09, 0);
                    this.tone(659, 'square', 0.1, 0.09, 0.12);
                    this.tone(784, 'square', 0.1, 0.09, 0.24);
                    this.tone(1046, 'square', 0.18, 0.1, 0.36);
                    this.tone(1400, 'sine', 0.15, 0.1, 0.62);
                    this.tone(320, 'triangle', 0.22, 0.14, 0.78);
                } else if (kind === 'fatality') {
                    this.tone(110, 'sawtooth', 0.3, 0.16, 0);
                    this.tone(92, 'sawtooth', 0.45, 0.16, 0.28);
                } else if (kind === 'donate') {
                    // Кассовый звон «Дзынь-дзынь! Спасибо за донат!»
                    this.tone(987.77, 'sine', 0.12, 0.14, 0.0);
                    this.tone(1318.51, 'sine', 0.28, 0.15, 0.09);
                    this.tone(1567.98, 'triangle', 0.35, 0.13, 0.2);
                } else {
                    // Curb Your Enthusiasm (Directed by Robert B. Weide)
                    this.tone(392, 'triangle', 0.18, 0.12, 0);
                    this.tone(349, 'triangle', 0.18, 0.12, 0.22);
                    this.tone(329, 'triangle', 0.18, 0.12, 0.44);
                    this.tone(261, 'triangle', 0.35, 0.12, 0.66);
                }
            }
        }
        const sfx = new M1SoundEngine();

});

