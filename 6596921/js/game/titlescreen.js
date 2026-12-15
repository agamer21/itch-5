import { Menu, MenuButton } from "./menu.js";
const MUSIC_VOL = 0.40;
export class TitleScreen {
    constructor() {
        this.phase = 0;
        this.enterTimer = 29;
        this.waveTimer = 0;
        this.batTimers = (new Array(7)).fill(0.0);
        this.startMenu = new Menu([
            new MenuButton("New Game", (event) => {
                this.startGame(event);
            }),
            new MenuButton("Continue", (event) => {
                let index = 1;
                try {
                    index = Math.max(Number(window.localStorage.getItem("dying_dreams_complete_save")), 1);
                }
                catch (e) {
                    console.log(e);
                    index = 1;
                }
                this.startGame(event, index);
            }),
            new MenuButton("Audio: Off", (event) => {
                if (event.audio.isEnabled()) {
                    event.audio.stopMusic();
                    event.audio.toggle(false);
                }
                else {
                    event.audio.toggle(true);
                    event.audio.fadeInMusic(event.assets.getSample("titletheme"), MUSIC_VOL, 1000);
                }
                this.startMenu.changeButtonText(2, event.audio.getStateString());
            })
        ], true);
    }
    startGame(event, index = 1) {
        event.audio.stopMusic();
        event.transition.activate(true, 2 /* Circle */, 1.0 / 30.0, (event) => {
            if (index > 1) {
                event.changeScene("game", index);
            }
            else {
                event.changeScene("story", 0);
                event.transition.deactivate();
            }
        });
    }
    drawLogo(canvas) {
        const AMPLITUDE = 16;
        let font = canvas.getBitmap("font");
        let logo = canvas.getBitmap("logo");
        if (logo == undefined)
            return;
        canvas.drawVerticallyWavingBitmap(logo, canvas.width / 2 - logo.width / 2, 32, this.waveTimer, Math.PI * 2, AMPLITUDE / logo.height);
        canvas.setColor(255, 255, 170)
            .drawText(font, "(In)complete Edition", canvas.width / 2, 336, -24, 0, 1 /* Center */, 0.5, 0.5);
    }
    drawBats(canvas) {
        const POS_Y = [32, 80, 96, 64, 120, 76, 48];
        const POS_X = [32, 16, 56, 72, 108, 128, 144];
        const AMPLITUDE = [4, 8, 6, 16, 6, 12, 4];
        const SCALE = [0.40, 0.70, 0.50, 1.0, 0.60, 0.80, 0.33];
        let bmp = canvas.getBitmap("bat");
        let dx;
        let dy;
        let frame;
        let w;
        for (let i = 0; i < POS_X.length; ++i) {
            dx = (Math.round((POS_X[i] * 5 - 48 + this.batTimers[i])) % (176 * 5)) - 48;
            w = this.waveTimer + i * (Math.PI * 2 / 6);
            dy = POS_Y[i] * 5 - 20 + Math.round(Math.sin(w) * AMPLITUDE[i] * 5) + 24;
            frame = ((this.batTimers[i] / SCALE[i]) % 16) < 8 ? 0 : 1;
            canvas.transform.push()
                .translate(dx, dy)
                .rotate(Math.cos(w) * Math.PI / 4)
                .scale(SCALE[i], SCALE[i])
                .use();
            canvas.drawBitmapRegion(bmp, 0, frame * 48, 96, 48, -48, -24);
            canvas.transform.pop();
        }
        canvas.transform.use();
    }
    init(param, event) {
        this.startMenu.activate(0);
        this.startMenu.changeButtonText(2, event.audio.getStateString());
        if (param != null) {
            this.phase = Number(param);
            if (this.phase == 1) {
                this.startMenu.activate(1);
            }
        }
        event.audio.fadeInMusic(event.assets.getSample("titletheme"), MUSIC_VOL, 1000);
    }
    update(event) {
        const WAVE_SPEED = Math.PI / 60;
        const BAT_SPEED = [0.30, 0.5, 0.33, 0.75, 0.40, 0.60, 0.25];
        this.waveTimer = (this.waveTimer + WAVE_SPEED * event.step) % (Math.PI * 2);
        for (let i = 0; i < this.batTimers.length; ++i) {
            this.batTimers[i] = (this.batTimers[i] + 2.0 * BAT_SPEED[i] * event.step) % (event.screenWidth + 96);
        }
        if (event.transition.isActive())
            return;
        if (this.phase == 0) {
            if (event.input.getAction("start") == 3 /* Pressed */ ||
                event.input.getAction("select") == 3 /* Pressed */) {
                event.audio.playSample(event.assets.getSample("pause"), 0.60);
                ++this.phase;
            }
            this.enterTimer = (this.enterTimer + event.step) % 60;
        }
        else {
            this.startMenu.update(event);
        }
    }
    redraw(canvas) {
        let font = canvas.getBitmap("font");
        canvas.setColor(170, 170, 170);
        canvas.drawBitmap(canvas.getBitmap("background"), 0, -8);
        this.drawBats(canvas);
        canvas.setColor();
        canvas.drawText(font, "(c)2022 Jani Nyk@nen", canvas.width / 2, canvas.height - 36, -24, 0, 1 /* Center */, 0.5, 0.5);
        let alpha;
        if (this.phase == 0) {
            alpha = Math.abs(this.enterTimer - 30) / 30.0;
            canvas.setColor(255, 255, 85, alpha)
                .drawText(font, "Press ENTER", canvas.width / 2, canvas.height / 2 + 160, -24, 0, 1 /* Center */, 0.75, 0.75);
            canvas.setColor();
        }
        else {
            this.startMenu.draw(canvas, 0, 176);
        }
        this.drawLogo(canvas);
    }
    onChange() {
        return null;
    }
}
