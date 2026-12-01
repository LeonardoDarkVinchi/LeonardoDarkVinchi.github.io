window.ExtractionSound = {
    ctx: null,
    currentAmbient: null,
    ambientNodes: [],
    ambientTimer: null,
    masterGain: null,

    init: function () {
        if (this.ctx) {
            if (this.ctx.state === 'suspended')
                this.ctx.resume();
            return;
        }
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx)
            return;

        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.getTargetGain(); // Общая громкость звуков Extraction RPG
        this.masterGain.connect(this.ctx.destination);
    },

    getTargetGain: function () {
        if (this.isMuted())
            return 0;
        const globalVol = (typeof Sound !== 'undefined' && typeof Sound.volume === 'number') ? Sound.volume : 0.5;
        return 0.7 * globalVol;
    },

    syncVolume: function () {
        if (!this.masterGain || !this.ctx)
            return;
        this.masterGain.gain.setTargetAtTime(this.getTargetGain(), this.ctx.currentTime, 0.04);
    },

    isMuted: function () {
        if (typeof Sound !== 'undefined' && Sound.enabled === false)
            return true;
        return false;
    },

    // Запуск эмбиента ('camp' | 'raid')
    playAmbient: function (type) {
        if (this.isMuted()) {
            this.stopAmbient();
            return;
        }
        if (this.currentAmbient === type)
            return;

        this.stopAmbient();
        this.init();
        if (!this.ctx)
            return;

        this.currentAmbient = type;

        if (type === 'camp') {
            this.startCampAmbient();
        } else if (type === 'raid') {
            this.startRaidAmbient();
        }
    },

    stopAmbient: function () {
        this.currentAmbient = null;
        if (this.ambientTimer) {
            clearInterval(this.ambientTimer);
            this.ambientTimer = null;
        }
        for (let i = 0; i < this.ambientNodes.length; i++) {
            try {
                this.ambientNodes[i].stop();
                this.ambientNodes[i].disconnect();
            } catch (e) {}
        }
        this.ambientNodes = [];
    },

    // Генератор шума для ветра и костра
    createNoiseBuffer: function () {
        const bufferSize = this.ctx.sampleRate * 2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buffer;
    },

    // Эмбиент лагеря: потрескивание огня + сверчки
    startCampAmbient: function () {
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.createNoiseBuffer();
        noise.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 800;
        filter.Q.value = 1.5;

        const gain = this.ctx.createGain();
        gain.gain.value = 0.04;

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        noise.start();
        this.ambientNodes.push(noise);

        // Периодические искры костра и сверчки
        this.ambientTimer = setInterval(() => {
            if (this.isMuted() || this.currentAmbient !== 'camp')
                return;
            const now = this.ctx.currentTime;

            // Треск полена
            if (Math.random() < 0.6) {
                const osc = this.ctx.createOscillator();
                const g = this.ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(120 + Math.random() * 180, now);
                osc.frequency.exponentialRampToValueAtTime(40, now + 0.04);

                g.gain.setValueAtTime(0.08, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

                osc.connect(g);
                g.connect(this.masterGain);
                osc.start(now);
                osc.stop(now + 0.05);
            }

            // Ночной сверчок
            if (Math.random() < 0.25) {
                for (let k = 0; k < 2; k++) {
                    const t = now + k * 0.12;
                    const osc = this.ctx.createOscillator();
                    const g = this.ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(4200, t);
                    g.gain.setValueAtTime(0.015, t);
                    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
                    osc.connect(g);
                    g.connect(this.masterGain);
                    osc.start(t);
                    osc.stop(t + 0.08);
                }
            }
        }, 650);
    },

    // Эмбиент рейда: завывание ветра пустоши + низкий тревожный гул
    startRaidAmbient: function () {
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.createNoiseBuffer();
        noise.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 320;
        filter.Q.value = 3.5;

        const gain = this.ctx.createGain();
        gain.gain.value = 0.12;

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        noise.start();
        this.ambientNodes.push(noise);

        // Плавное изменение порывов ветра
        this.ambientTimer = setInterval(() => {
            if (this.isMuted() || this.currentAmbient !== 'raid')
                return;
            const now = this.ctx.currentTime;
            const targetFreq = 240 + Math.random() * 280;
            filter.frequency.exponentialRampToValueAtTime(targetFreq, now + 2.5);
        }, 2600);
    },

    // Звуковые эффекты (SFX)
    playSfx: function (type) {
        if (this.isMuted())
            return;
        this.init();
        if (!this.ctx)
            return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        if (type === 'sword' || type === 'spear' || type === 'fist') {
            // Взмах клинком (свист воздуха)
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(type === 'spear' ? 520 : 380, now);
            osc.frequency.exponentialRampToValueAtTime(90, now + 0.14);
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + 0.15);
        } else if (type === 'axe') {
            // Тяжёлый рубящий удар топора
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(190, now);
            osc.frequency.exponentialRampToValueAtTime(45, now + 0.22);
            gain.gain.setValueAtTime(0.35, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + 0.23);
        } else if (type === 'bow') {
            // Звон тетивы лука
            osc.type = 'sine';
            osc.frequency.setValueAtTime(620, now);
            osc.frequency.exponentialRampToValueAtTime(280, now + 0.12);
            gain.gain.setValueAtTime(0.22, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + 0.13);
        } else if (type === 'crossbow') {
            // Резкий механический спуск арбалета
            osc.type = 'square';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(110, now + 0.09);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + 0.1);
        } else if (type === 'hit') {
            // Попадание по врагу
            osc.type = 'square';
            osc.frequency.setValueAtTime(150, now);
            osc.frequency.exponentialRampToValueAtTime(55, now + 0.08);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + 0.09);
        } else if (type === 'crit') {
            // Критический удар
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(580, now);
            osc.frequency.exponentialRampToValueAtTime(180, now + 0.18);
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + 0.19);
        } else if (type === 'coin') {
            // Подбор золота или продажа
            osc.type = 'sine';
            osc.frequency.setValueAtTime(1100, now);
            osc.frequency.setValueAtTime(1480, now + 0.06);
            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + 0.19);
        } else if (type === 'potion') {
            // Выпито зелье
            osc.type = 'sine';
            osc.frequency.setValueAtTime(320, now);
            osc.frequency.exponentialRampToValueAtTime(680, now + 0.25);
            gain.gain.setValueAtTime(0.22, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + 0.26);
        } else if (type === 'boss_spawn') {
            // Низкий рог при появлении босса
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(95, now);
            osc.frequency.linearRampToValueAtTime(72, now + 0.8);
            gain.gain.setValueAtTime(0.35, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.85);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + 0.86);
        } else if (type === 'anvil') {
            // Звонкий удар молота по наковальне
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(980, now);
            osc.frequency.exponentialRampToValueAtTime(420, now + 0.28);
            gain.gain.setValueAtTime(0.32, now);
            gain.gain.exponentialRampToValueAtTime(0.005, now + 0.3);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + 0.32);
        }
    }
};
