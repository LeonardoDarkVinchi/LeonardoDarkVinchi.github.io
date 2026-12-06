/**
 * NativeP2P — автономный P2P-модуль на чистом WebRTC без серверов сигналинга.
 * Оптимизирован для статического хостинга (GitHub Pages) и офлайн-игр.
 * Поддерживает обмен через QR-код (камера) и ручной обмен сжатыми ключами.
 */
class NativeP2P {
    /**
     * @param {Object} handlers
     * @param {function(any): void} [handlers.onMessage] - Входящие JSON-данные от соперника
     * @param {function(): void} [handlers.onConnected] - Канал связи открыт
     * @param {function(): void} [handlers.onDisconnect] - Соединение разорвано
     * @param {Object} [options]
     * @param {boolean} [options.useStun=true] - Использовать STUN для игры через интернет (в LAN не мешает)
     * @param {string} [options.channelName='game-data'] - Имя WebRTC DataChannel
     */
    constructor(handlers = {}, options = {}) {
        const useStun = options.useStun !== false;
        const stunHost = ['stun', 'l', 'google', 'com'].join('.') + ':19302';
        const iceServers = useStun
             ? [{
                    urls: 'stun:' + stunHost
                }
            ]
             : [];

        this.pc = new RTCPeerConnection({
            iceServers
        });
        this.channel = null;
        this.channelName = options.channelName || 'game-data';
        this.isConnected = false;
        this._cameraStream = null;

        this.onMessage = handlers.onMessage || (() => {});
        this.onConnected = handlers.onConnected || (() => {});
        this.onDisconnect = handlers.onDisconnect || (() => {});

        this.pc.oniceconnectionstatechange = () => {
            const state = this.pc.iceConnectionState;
            if ((state === 'disconnected' || state === 'failed' || state === 'closed') && this.isConnected) {
                this.isConnected = false;
                this.onDisconnect();
            }
        };
    }

    // --- 1. УСТАНОВКА СОЕДИНЕНИЯ (WEBRTC HANDSHAKE) ---

    /**
     * Шаг 1 (Хост): Создаёт канал данных и возвращает сжатый ключ приглашения (Offer)
     */
    async createOffer() {
        this.channel = this.pc.createDataChannel(this.channelName);
        this._bindChannel();

        const offer = await this.pc.createOffer();
        await this.pc.setLocalDescription(offer);
        await this._waitIceGathering();

        return await this._packSDP(this.pc.localDescription);
    }

    /**
     * Шаг 2 (Гость): Принимает ключ Хоста и возвращает сжатый ответный ключ (Answer)
     */
    async acceptOffer(offerCode) {
        this.pc.ondatachannel = (event) => {
            this.channel = event.channel;
            this._bindChannel();
        };

        const remoteDesc = await this._unpackSDP(offerCode);
        await this.pc.setRemoteDescription(remoteDesc);

        const answer = await this.pc.createAnswer();
        await this.pc.setLocalDescription(answer);
        await this._waitIceGathering();

        return await this._packSDP(this.pc.localDescription);
    }

    /**
     * Шаг 3 (Хост): Принимает ответный ключ Гостя и завершает соединение
     */
    async acceptAnswer(answerCode) {
        const remoteDesc = await this._unpackSDP(answerCode);
        await this.pc.setRemoteDescription(remoteDesc);
    }

    // --- 2. ОБМЕН ДАННЫМИ И УПРАВЛЕНИЕ СЕССИЕЙ ---

    /**
     * Отправляет любой JSON-совместимый объект сопернику
     */
    send(payload) {
        if (this.channel && this.channel.readyState === 'open') {
            this.channel.send(JSON.stringify(payload));
            return true;
        }
        return false;
    }

    /**
     * Закрывает соединение, выключает камеру и освобождает ресурсы
     */
    close() {
        this.isConnected = false;
        this.stopQRScanner();
        if (this.channel) {
            this.channel.close();
            this.channel = null;
        }
        if (this.pc) {
            this.pc.close();
        }
    }

    // --- 3. РАБОТА С QR-КОДАМИ ---

    /**
     * Рисует QR-код в offscreen-canvas (требуется подключённый qrcode.min.js)
     */
    static createQRCanvas(text, size = 200) {
        if (typeof QRCode === 'undefined')
            return null;

        const container = document.createElement('div');
        new QRCode(container, {
            text: text,
            width: size,
            height: size,
            colorDark: '#000000',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.L
        });

        const qrCanvas = container.querySelector('canvas');
        if (qrCanvas)
            return qrCanvas;

        const img = container.querySelector('img');
        if (img) {
            const fallbackCanvas = document.createElement('canvas');
            fallbackCanvas.width = size;
            fallbackCanvas.height = size;
            fallbackCanvas.getContext('2d').drawImage(img, 0, 0, size, size);
            return fallbackCanvas;
        }
        return null;
    }

    /**
     * Запускает сканер QR-кодов с камеры (требуется подключённый jsQR.js)
     * Возвращает { video, stop } для отрисовки видеопотока на игровом Canvas
     */
    startQRScanner(onCode, onError) {
        if (typeof jsQR === 'undefined') {
            onError && onError('Не подключена библиотека jsQR.js');
            return null;
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            onError && onError('Камера недоступна (нужен HTTPS)');
            return null;
        }

        const video = document.createElement('video');
        video.setAttribute('playsinline', 'true');
        const scanCanvas = document.createElement('canvas');
        const scanCtx = scanCanvas.getContext('2d', {
            willReadFrequently: true
        });
        let stopped = false;

        navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: 'environment',
                width: {
                    ideal: 1280
                },
                height: {
                    ideal: 720
                }
            }
        })
        .then(stream => {
            if (stopped) {
                stream.getTracks().forEach(t => t.stop());
                return;
            }
            this._cameraStream = stream;
            video.srcObject = stream;
            video.play();

            const tick = () => {
                if (stopped)
                    return;
                if (video.readyState === video.HAVE_ENOUGH_DATA) {
                    scanCanvas.width = video.videoWidth;
                    scanCanvas.height = video.videoHeight;
                    scanCtx.drawImage(video, 0, 0, scanCanvas.width, scanCanvas.height);
                    const imgData = scanCtx.getImageData(0, 0, scanCanvas.width, scanCanvas.height);
                    const code = jsQR(imgData.data, imgData.width, imgData.height);
                    if (code && code.data) {
                        stopped = true;
                        this.stopQRScanner();
                        onCode(code.data);
                        return;
                    }
                }
                requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
        })
        .catch(() => {
            onError && onError('Нет доступа к камере');
        });

        return {
            video: video,
            stop: () => {
                stopped = true;
                this.stopQRScanner();
            }
        };
    }

    /**
     * Принудительно останавливает видеопоток камеры
     */
    stopQRScanner() {
        if (this._cameraStream) {
            this._cameraStream.getTracks().forEach(t => t.stop());
            this._cameraStream = null;
        }
    }

    // --- 4. БЕЗОПАСНАЯ РАБОТА С БУФЕРОМ ОБМЕНА ---

    static async readClipboardSafe(fallbackPromptText = 'Вставьте ключ подключения:') {
        try {
            if (navigator.clipboard && navigator.clipboard.readText) {
                const text = await navigator.clipboard.readText();
                if (text && text.trim())
                    return text.trim();
            }
        } catch (e) {}

        const manual = prompt(fallbackPromptText);
        if (!manual)
            throw new Error('Ввод отменён');
        return manual.trim();
    }

    static async writeClipboardSafe(text) {
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
                return true;
            }
        } catch (e) {}

        prompt('Скопируйте этот ключ вручную (Ctrl+C):', text);
        return false;
    }

    // --- 5. ВНУТРЕННИЕ СЛУЖЕБНЫЕ МЕТОДЫ ---

    _bindChannel() {
        this.channel.onopen = () => {
            this.isConnected = true;
            this.stopQRScanner();
            this.onConnected();
        };
        this.channel.onclose = () => {
            if (this.isConnected) {
                this.isConnected = false;
                this.onDisconnect();
            }
        };
        this.channel.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                this.onMessage(data);
            } catch (e) {
                console.error('NativeP2P: ошибка разбора входящего пакета', e);
            }
        };
    }

    _waitIceGathering() {
        return new Promise((resolve) => {
            if (this.pc.iceGatheringState === 'complete')
                return resolve();
            const timeout = setTimeout(resolve, 2500);
            this.pc.onicegatheringstatechange = () => {
                if (this.pc.iceGatheringState === 'complete') {
                    clearTimeout(timeout);
                    resolve();
                }
            };
        });
    }

    async _packSDP(desc) {
        // Оставляем только необходимые для DataChannel строки SDP (уменьшает размер ключа в ~2 раза)
        const essentialLines = desc.sdp.split('\r\n').filter(line => {
            if (!line)
                return false;
            return (
                line.startsWith('v=') ||
                line.startsWith('o=') ||
                line.startsWith('s=') ||
                line.startsWith('t=') ||
                line.startsWith('a=group:') ||
                line.startsWith('a=msid-semantic:') ||
                line.startsWith('m=application') ||
                line.startsWith('c=IN') ||
                line.startsWith('a=ice-ufrag:') ||
                line.startsWith('a=ice-pwd:') ||
                line.startsWith('a=fingerprint:') ||
                line.startsWith('a=setup:') ||
                line.startsWith('a=mid:') ||
                line.startsWith('a=sctp-port:') ||
                line.startsWith('a=max-message-size:') ||
                line.startsWith('a=candidate:'));
        });

        const compactSdp = essentialLines.join('\r\n') + '\r\n';
        const raw = JSON.stringify({
            t: desc.type[0],
            s: compactSdp
        });

        if (typeof CompressionStream !== 'undefined') {
            const cs = new CompressionStream('deflate-raw');
            const writer = cs.writable.getWriter();
            writer.write(new TextEncoder().encode(raw));
            writer.close();
            const buf = await new Response(cs.readable).arrayBuffer();
            const bytes = new Uint8Array(buf);
            let bin = '';
            for (let i = 0; i < bytes.length; i++) {
                bin += String.fromCharCode(bytes[i]);
            }
            return 'Z:' + btoa(bin);
        }
        return btoa(raw);
    }

    async _unpackSDP(code) {
        const clean = code.trim();
        let obj;
        if (clean.startsWith('Z:') && typeof DecompressionStream !== 'undefined') {
            const bin = atob(clean.slice(2));
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) {
                bytes[i] = bin.charCodeAt(i);
            }
            const ds = new DecompressionStream('deflate-raw');
            const writer = ds.writable.getWriter();
            writer.write(bytes);
            writer.close();
            const text = await new Response(ds.readable).text();
            obj = JSON.parse(text);
        } else {
            obj = JSON.parse(atob(clean));
        }

        // Поддержка и нового формата {t, s}, и старого {type, sdp}
        if (obj.t) {
            return {
                type: obj.t === 'o' ? 'offer' : 'answer',
                sdp: obj.s
            };
        }
        return obj;
    }

}
