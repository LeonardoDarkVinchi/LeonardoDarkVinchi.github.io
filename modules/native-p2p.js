/**
 * NativeP2P — автономный P2P-модуль на чистом WebRTC без серверов сигналинга.
 */
class NativeP2P {
    constructor(handlers = {}, options = {}) {
        const iceServers = options.useStun
            ? [{ urls: 'stun:https://google.com' }]
            : [];

        this.pc = new RTCPeerConnection({ iceServers });
        this.channel = null;
        this.channelName = options.channelName || 'game-data';
        this.isConnected = false;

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

    async createOffer() {
        this.channel = this.pc.createDataChannel(this.channelName);
        this._bindChannel();

        const offer = await this.pc.createOffer();
        await this.pc.setLocalDescription(offer);
        await this._waitIceGathering();

        return await this._packSDP(this.pc.localDescription);
    }

    async acceptOffer(offerCode) {
        this.pc.ondatachannel = (event) => {
            this.channel = event.channel;
            this.bindChannel ? this.bindChannel() : this._bindChannel();
        };

        const remoteDesc = await this._unpackSDP(offerCode);
        await this.pc.setRemoteDescription(remoteDesc);

        const answer = await this.pc.createAnswer();
        await this.pc.setLocalDescription(answer);
        await this._waitIceGathering();

        return await this._packSDP(this.pc.localDescription);
    }

    async acceptAnswer(answerCode) {
        const remoteDesc = await this._unpackSDP(answerCode);
        await this.pc.setRemoteDescription(remoteDesc);
    }

    send(payload) {
        if (this.channel && this.channel.readyState === 'open') {
            this.channel.send(JSON.stringify(payload));
            return true;
        }
        return false;
    }

    close() {
        this.isConnected = false;
        if (this.channel) {
            this.channel.close();
            this.channel = null;
        }
        if (this.pc) {
            this.pc.close();
        }
    }

    static async readClipboardSafe(fallbackPromptText = 'Вставьте ключ подключения:') {
        try {
            if (navigator.clipboard && navigator.clipboard.readText) {
                const text = await navigator.clipboard.readText();
                if (text && text.trim()) return text.trim();
            }
        } catch (e) {}
        const manual = prompt(fallbackPromptText);
        if (!manual) throw new Error('Ввод отменён');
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

    _bindChannel() {
        this.channel.onopen = () => {
            this.isConnected = true;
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
                console.error('NativeP2P: ошибка разбора сообщения', e);
            }
        };
    }

    _waitIceGathering() {
        return new Promise((resolve) => {
            if (this.pc.iceGatheringState === 'complete') return resolve();
            const timeout = setTimeout(resolve, 2000);
            this.pc.onicegatheringstatechange = () => {
                if (this.pc.iceGatheringState === 'complete') {
                    clearTimeout(timeout);
                    resolve();
                }
            };
        });
    }

    // Сжимаем полный валидный SDP через встроенный Deflate (без потери кандидатов и заголовков)
    async _packSDP(desc) {
        const raw = JSON.stringify({ type: desc.type, sdp: desc.sdp });
        if (typeof CompressionStream !== 'undefined') {
            const cs = new CompressionStream('deflate-raw');
            const writer = cs.writable.getWriter();
            writer.write(new TextEncoder().encode(raw));
            writer.close();
            const buf = await new Response(cs.readable).arrayBuffer();
            const bytes = new Uint8Array(buf);
            let bin = '';
            for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
            return 'Z:' + btoa(bin);
        }
        return btoa(raw);
    }

    // Распаковываем полный SDP обратно
    async _unpackSDP(code) {
        const clean = code.trim();
        if (clean.startsWith('Z:') && typeof DecompressionStream !== 'undefined') {
            const bin = atob(clean.slice(2));
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            const ds = new DecompressionStream('deflate-raw');
            const writer = ds.writable.getWriter();
            writer.write(bytes);
            writer.close();
            const text = await new Response(ds.readable).text();
            return JSON.parse(text);
        }
        return JSON.parse(atob(clean));
    }
}
