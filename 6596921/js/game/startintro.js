export class StartIntro {
    constructor() {
        this.phase = 0;
        this.timer = 0;
    }
    init(param, event) {
        event.transition.activate(false, 1 /* Fade */, 1.0 / 30.0, () => { });
    }
    update(event) {
        const PHASE_TIME = 60;
        if (event.transition.isActive())
            return;
        if ((this.timer += event.step) >= PHASE_TIME ||
            event.input.anyPressed()) {
            this.timer = 0;
            event.transition.activate(true, 1 /* Fade */, 1.0 / 30.0, (event) => {
                if (this.phase == 1) {
                    event.changeScene("titlescreen", 0);
                    event.transition.activate(false, 2 /* Circle */, 1.0 / 30.0, () => { });
                }
                else {
                    ++this.phase;
                }
            });
        }
    }
    redraw(canvas) {
        let font = canvas.getBitmap("font");
        canvas.clear(0);
        if (this.phase == 0) {
            canvas.drawText(font, "A game by", canvas.width / 2, canvas.height / 2 - 40, -24, 0, 1 /* Center */, 0.5, 0.5);
            canvas.drawText(font, "Jani Nyk@nen", canvas.width / 2, canvas.height / 2 + 2, -24, 0, 1 /* Center */);
        }
        else {
            canvas.drawText(font, "Music by", canvas.width / 2, canvas.height / 2 - 40, -24, 0, 1 /* Center */, 0.5, 0.5);
            canvas.drawText(font, "H0dari", canvas.width / 2, canvas.height / 2 + 2, -24, 0, 1 /* Center */);
        }
    }
}
