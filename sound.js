class SoundManager {
    constructor() {
        this.enabled = localStorage.getItem('soundEnabled') !== 'false';
        const savedVol = localStorage.getItem('soundVolume');
        this.volume = savedVol !== null ? Math.max(0, Math.min(1, parseFloat(savedVol))) : 0.5;

        // Генерируем Base64 Data URI для каждого игрового события
        this.sounds = {
            click: this.createToneBase64(520, 0.05, 'sine', 0.25), // Клик по кнопке
            open: this.createToneBase64(420, 0.04, 'triangle', 0.2), // Открытие клетки
            flag: this.createToneBase64(680, 0.07, 'sine', 0.25), // Установка флага
            eat: this.createMelodyBase64([523, 659], 0.06, 0.25), // Поедание яблока
            win: this.createMelodyBase64([523, 659, 784, 1046], 0.1, 0.3), // Победа
            boom: this.createNoiseBase64(0.35, 0.35) // Взрыв / проигрыш
        };
    }

    // Генерация одиночного тона в формате data:audio/wav;base64,...
    createToneBase64(freq, duration, type = 'sine', volume = 0.3) {
        const sampleRate = 22050;
        const numSamples = Math.floor(sampleRate * duration);
        const samples = new Int16Array(numSamples);

        for (let i = 0; i < numSamples; i++) {
            const t = i / sampleRate;
            const envelope = 1 - i / numSamples;
            let wave = 0;

            if (type === 'sine') {
                wave = Math.sin(2 * Math.PI * freq * t);
            } else if (type === 'triangle') {
                wave = 2 * Math.abs(2 * (t * freq - Math.floor(t * freq + 0.5))) - 1;
            }

            samples[i] = wave * envelope * volume * 32767;
        }

        return this.encodeWavToBase64(samples, sampleRate);
    }

    // Генерация короткой мелодии из нескольких нот
    createMelodyBase64(freqs, noteDuration, volume = 0.3) {
        const sampleRate = 22050;
        const noteSamples = Math.floor(sampleRate * noteDuration);
        const totalSamples = noteSamples * freqs.length;
        const samples = new Int16Array(totalSamples);

        freqs.forEach((freq, idx) => {
            for (let i = 0; i < noteSamples; i++) {
                const t = i / sampleRate;
                const envelope = 1 - i / noteSamples;
                const wave = Math.sin(2 * Math.PI * freq * t);
                samples[idx * noteSamples + i] = wave * envelope * volume * 32767;
            }
        });

        return this.encodeWavToBase64(samples, sampleRate);
    }

    // Генерация глухого взрыва / удара
    createNoiseBase64(duration, volume = 0.35) {
        const sampleRate = 22050;
        const numSamples = Math.floor(sampleRate * duration);
        const samples = new Int16Array(numSamples);
        let lastOut = 0;

        for (let i = 0; i < numSamples; i++) {
            const envelope = Math.pow(1 - i / numSamples, 1.5);
            const white = Math.random() * 2 - 1;
            lastOut = (lastOut + 0.15 * white) / 1.15;
            samples[i] = lastOut * 3.5 * envelope * volume * 32767;
        }

        return this.encodeWavToBase64(samples, sampleRate);
    }

    // Упаковка PCM-данных в WAV-контейнер и кодирование в Base64
    encodeWavToBase64(samples, sampleRate) {
        const dataLength = samples.length * 2;
        const buffer = new ArrayBuffer(44 + dataLength);
        const view = new DataView(buffer);

        const writeString = (offset, str) => {
            for (let i = 0; i < str.length; i++) {
                view.setUint8(offset + i, str.charCodeAt(i));
            }
        };

        writeString(0, 'RIFF');
        view.setUint32(4, 36 + dataLength, true);
        writeString(8, 'WAVE');
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeString(36, 'data');
        view.setUint32(40, dataLength, true);

        let offset = 44;
        for (let i = 0; i < samples.length; i++, offset += 2) {
            view.setInt16(offset, Math.max(-32768, Math.min(32767, samples[i])), true);
        }

        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }

        return 'data:audio/wav;base64,' + btoa(binary);
    }

    play(name) {
        if (!this.enabled || this.volume <= 0 || !this.sounds[name])
            return;
        const audio = new Audio(this.sounds[name]);
        audio.volume = this.volume;
        audio.play().catch(() => {});
    }

    setVolume(val) {
        this.volume = Math.max(0, Math.min(1, Number(val)));
        localStorage.setItem('soundVolume', String(this.volume));

        if (this.volume <= 0.005 && this.enabled) {
            this.enabled = false;
            localStorage.setItem('soundEnabled', 'false');
        } else if (this.volume > 0.005 && !this.enabled) {
            this.enabled = true;
            localStorage.setItem('soundEnabled', 'true');
        }

        if (window.ExtractionSound && typeof window.ExtractionSound.syncVolume === 'function') {
            window.ExtractionSound.syncVolume();
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        localStorage.setItem('soundEnabled', String(this.enabled));
        if (this.enabled) {
            if (this.volume <= 0.01)
                this.setVolume(0.5);
            this.play('click');
        }
        if (window.ExtractionSound && typeof window.ExtractionSound.syncVolume === 'function') {
            window.ExtractionSound.syncVolume();
        }
        return this.enabled;
    }
}

// Глобальный экземпляр для всех файлов проекта
const Sound = new SoundManager();
