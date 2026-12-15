export class CoreEvent {
    constructor(input, audio, canvas, transition, assets, core) {
        this.step = 1.0;
        this.input = input;
        this.audio = audio;
        this.canvas = canvas;
        this.transition = transition;
        this.assets = assets;
        this.core = core;
    }
    get screenWidth() {
        return this.canvas.width;
    }
    get screenHeight() {
        return this.canvas.height;
    }
    changeScene(name, param = 0) {
        this.core.changeScene(name, param);
    }
}
