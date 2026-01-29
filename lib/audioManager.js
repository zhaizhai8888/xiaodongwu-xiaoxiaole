// 音效管理器 - 自然环境音版本
class AudioManager {
    constructor() {
        this.isMuted = false;
        this.bgMusicGain = null;
        this.sfxGain = null;
        this.windOscillators = [];
        this.waterOscillators = [];
    }

    // 初始化背景音乐
    initBackgroundMusic() {
        if (typeof window === 'undefined') return;

        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContext();

            // 创建主音量控制 - 非常小的音量
            this.bgMusicGain = this.audioContext.createGain();
            this.bgMusicGain.gain.value = 0.08; // 极小的背景音量
            this.bgMusicGain.connect(this.audioContext.destination);

            this.sfxGain = this.audioContext.createGain();
            this.sfxGain.gain.value = 0.05; // 极小的音效音量
            this.sfxGain.connect(this.audioContext.destination);

            this.createAmbientMusic();
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }

    createAmbientMusic() {
        if (!this.audioContext || !this.bgMusicGain) return;

        // 1. 创建持续的"风声"层 - 低频白噪音
        this.createWindLayer();

        // 2. 创建"水流"层 - 中频柔和振荡
        this.createWaterLayer();

        // 3. 偶尔的高频"水滴"或"鸟鸣"
        this.createOccasionalHighNotes();
    }

    createWindLayer() {
        // 创建非常柔和的低频振荡，模拟风声
        const createWindOsc = () => {
            if (this.isMuted) {
                setTimeout(createWindOsc, 10000);
                return;
            }

            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.bgMusicGain);

            // 非常低的频率
            osc.frequency.value = 40 + Math.random() * 20; // 40-60Hz
            osc.type = 'sine';

            // 低通滤波器让声音更柔和
            filter.type = 'lowpass';
            filter.frequency.value = 100 + Math.random() * 50;
            filter.Q.value = 0.5;

            const now = this.audioContext.currentTime;
            const duration = 8 + Math.random() * 4; // 8-12秒

            // 非常缓慢的渐入渐出
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(0.15, now + 3); // 3秒渐入
            gain.gain.setValueAtTime(0.15, now + duration - 3);
            gain.gain.linearRampToValueAtTime(0, now + duration); // 3秒渐出

            osc.start(now);
            osc.stop(now + duration);

            this.windOscillators.push(osc);

            // 持续创建新的风声层，有重叠
            setTimeout(createWindOsc, 3000 + Math.random() * 2000);
        };

        // 启动2-3层风声
        createWindOsc();
        setTimeout(createWindOsc, 2000);
        setTimeout(createWindOsc, 4000);
    }

    createWaterLayer() {
        // 创建柔和的中频振荡，模拟水流声
        const createWaterOsc = () => {
            if (this.isMuted) {
                setTimeout(createWaterOsc, 8000);
                return;
            }

            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();
            const lfo = this.audioContext.createOscillator();
            const lfoGain = this.audioContext.createGain();

            // LFO用于频率调制，创建流动感
            lfo.frequency.value = 0.3 + Math.random() * 0.2; // 非常慢的调制
            lfoGain.gain.value = 10; // 调制深度
            lfo.connect(lfoGain);
            lfoGain.connect(osc.frequency);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.bgMusicGain);

            // 中低频
            osc.frequency.value = 200 + Math.random() * 100; // 200-300Hz
            osc.type = 'triangle'; // 三角波比较柔和

            filter.type = 'lowpass';
            filter.frequency.value = 400 + Math.random() * 200;
            filter.Q.value = 1;

            const now = this.audioContext.currentTime;
            const duration = 10 + Math.random() * 5; // 10-15秒

            // 缓慢渐入渐出
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(0.08, now + 4); // 4秒渐入
            gain.gain.setValueAtTime(0.08, now + duration - 4);
            gain.gain.linearRampToValueAtTime(0, now + duration); // 4秒渐出

            lfo.start(now);
            osc.start(now);
            lfo.stop(now + duration);
            osc.stop(now + duration);

            this.waterOscillators.push(osc);

            // 持续创建新的水流层
            setTimeout(createWaterOsc, 4000 + Math.random() * 3000);
        };

        // 启动2层水流声
        createWaterOsc();
        setTimeout(createWaterOsc, 3000);
    }

    createOccasionalHighNotes() {
        // 偶尔的高频音符，像水滴或远处的鸟鸣
        const createHighNote = () => {
            if (this.isMuted) {
                setTimeout(createHighNote, 15000 + Math.random() * 10000);
                return;
            }

            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.bgMusicGain);

            // 高频，随机选择和谐的音符
            const harmonicFreqs = [523.25, 659.25, 783.99, 880.00, 1046.50]; // C5, E5, G5, A5, C6
            osc.frequency.value = harmonicFreqs[Math.floor(Math.random() * harmonicFreqs.length)];
            osc.type = 'sine';

            filter.type = 'lowpass';
            filter.frequency.value = 2000;
            filter.Q.value = 2;

            const now = this.audioContext.currentTime;
            const duration = 2 + Math.random() * 2; // 2-4秒

            // 柔和的渐入渐出
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(0.05, now + 0.5); // 0.5秒渐入
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration); // 缓慢衰减

            osc.start(now);
            osc.stop(now + duration);

            // 不定期出现，15-30秒一次
            setTimeout(createHighNote, 15000 + Math.random() * 15000);
        };

        // 第一个高音延迟5秒后出现
        setTimeout(createHighNote, 5000);
    }

    // 播放柔和的音效 - 恢复上一个版本
    playSound(type) {
        if (this.isMuted || !this.audioContext || !this.sfxGain) return;

        const now = this.audioContext.currentTime;

        switch (type) {
            case 'match':
                // 更柔和的三声铃音
                [0, 0.08, 0.16].forEach((delay, i) => {
                    const osc = this.audioContext.createOscillator();
                    const gain = this.audioContext.createGain();
                    const filter = this.audioContext.createBiquadFilter();

                    osc.connect(filter);
                    filter.connect(gain);
                    gain.connect(this.sfxGain);

                    osc.frequency.value = 880 + (i * 220); // 更高的音调
                    osc.type = 'sine';

                    filter.type = 'lowpass';
                    filter.frequency.value = 3000;

                    gain.gain.setValueAtTime(0, now + delay);
                    gain.gain.linearRampToValueAtTime(0.2, now + delay + 0.02);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.4);

                    osc.start(now + delay);
                    osc.stop(now + delay + 0.4);
                });
                break;

            case 'swap':
                // 非常轻柔的"嗖"声
                const swapOsc = this.audioContext.createOscillator();
                const swapGain = this.audioContext.createGain();

                swapOsc.connect(swapGain);
                swapGain.connect(this.sfxGain);

                swapOsc.frequency.setValueAtTime(500, now);
                swapOsc.frequency.exponentialRampToValueAtTime(250, now + 0.15);
                swapOsc.type = 'sine';

                swapGain.gain.setValueAtTime(0.15, now);
                swapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

                swapOsc.start(now);
                swapOsc.stop(now + 0.15);
                break;

            case 'bomb':
                // 非常柔和的低频
                const bombOsc = this.audioContext.createOscillator();
                const bombGain = this.audioContext.createGain();

                bombOsc.connect(bombGain);
                bombGain.connect(this.sfxGain);

                bombOsc.frequency.setValueAtTime(100, now);
                bombOsc.frequency.exponentialRampToValueAtTime(50, now + 0.5);
                bombOsc.type = 'sine';

                bombGain.gain.setValueAtTime(0.25, now);
                bombGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

                bombOsc.start(now);
                bombOsc.stop(now + 0.5);
                break;

            case 'powerup':
                // 温和的上升音阶（三个音符）
                [0, 0.1, 0.2].forEach((delay, i) => {
                    const osc = this.audioContext.createOscillator();
                    const gain = this.audioContext.createGain();

                    osc.connect(gain);
                    gain.connect(this.sfxGain);

                    osc.frequency.value = 523.25 * Math.pow(2, i / 3); // C5, E5, G5
                    osc.type = 'sine';

                    gain.gain.setValueAtTime(0, now + delay);
                    gain.gain.linearRampToValueAtTime(0.15, now + delay + 0.03);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.25);

                    osc.start(now + delay);
                    osc.stop(now + delay + 0.25);
                });
                break;
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;

        if (this.bgMusicGain && this.audioContext) {
            const now = this.audioContext.currentTime;
            if (this.isMuted) {
                this.bgMusicGain.gain.linearRampToValueAtTime(0, now + 1);
                this.sfxGain.gain.linearRampToValueAtTime(0, now + 1);
            } else {
                this.bgMusicGain.gain.linearRampToValueAtTime(0.08, now + 1);
                this.sfxGain.gain.linearRampToValueAtTime(0.05, now + 1);
            }
        }

        return this.isMuted;
    }
}

export const audioManager = new AudioManager();
