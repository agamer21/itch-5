export class AudioPlayer {
    constructor(globalVolume = 1.0) {
        this.musicTrack = undefined;
        this.enabled = false;
        this.isEnabled = () => this.enabled;
        this.getStateString = () => "Audio: " + ["Off", "On"][Number(this.enabled)];
        this.ctx = new AudioContext();
        this.globalVolume = globalVolume;
    }
    playSample(sample, vol = 1.0) {
        const EPS = 0.001;
        if (!this.enabled || sample == undefined || this.globalVolume * vol <= EPS)
            return;
        sample.play(this.ctx, this.globalVolume * vol, false, 0);
    }
    playMusic(sample, vol = 1.0) {
        if (!this.enabled || sample == undefined)
            return;
        this.fadeInMusic(sample, vol, 0.0);
    }
    fadeInMusic(sample, vol = 1.0, fadeTime = 0.0) {
        const EPS = 0.001;
        if (!this.enabled || this.globalVolume <= EPS)
            return;
        if (this.musicTrack != undefined) {
            this.musicTrack.stop();
            this.musicTrack = undefined;
        }
        let v = this.globalVolume * vol;
        sample?.fadeIn(this.ctx, fadeTime == null ? v : 0.01, v, true, 0, fadeTime);
        this.musicTrack = sample;
    }
    pauseMusic() {
        if (!this.enabled || this.musicTrack == undefined)
            return;
        this.musicTrack.pause(this.ctx);
    }
    resumeMusic() {
        if (!this.enabled || this.musicTrack == undefined)
            return false;
        this.musicTrack.resume(this.ctx);
        return true;
    }
    stopMusic() {
        if (!this.enabled || this.musicTrack == undefined)
            return;
        this.musicTrack.stop();
        this.musicTrack = undefined;
    }
    toggle(state = !this.enabled) {
        return (this.enabled = state);
    }
    setGlobalVolume(vol) {
        this.globalVolume = vol;
    }
}
// Only for passing the context to asset loader
export class AudioPlayerGeneral extends AudioPlayer {
    constructor(globalVolume = 1.0) {
        super(globalVolume);
        // For sample creation
        this.getContext = () => this.ctx;
    }
}
