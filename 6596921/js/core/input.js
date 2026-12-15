import { Vector2 } from "../common/vector.js";
import { GamePad } from "./gamepad.js";
import { Keyboard } from "./keyboard.js";
const INPUT_DIRECTION_DEADZONE = 0.25;
class Action {
    constructor(key1, key2 = null, button1 = null, button2 = null) {
        this.key1 = key1;
        this.key2 = key2;
        this.button1 = button1;
        this.button2 = button2;
    }
}
export class Input {
    constructor() {
        this.getStick = () => this.stick.clone();
        this.anyPressed = () => this.keyboard.isAnyPressed() || this.gamepad.isAnyPressed();
        this.actions = new Map();
        this.keyboard = new Keyboard();
        this.gamepad = new GamePad();
        window.addEventListener("contextmenu", (e) => e.preventDefault());
        // In the case of iframe
        window.addEventListener("mousemove", (_) => window.focus());
        window.addEventListener("mousedown", (_) => window.focus());
        this.stick = new Vector2();
        this.oldStick = this.stick.clone();
        this.stickDelta = new Vector2();
    }
    updateStick() {
        const EPS = 0.01;
        this.oldStick = this.stick.clone();
        this.stick.zeros();
        if ((this.keyboard.getState("ArrowLeft") & 1 /* DownOrPressed */) == 1 ||
            (this.gamepad.getButtonState(14) & 1 /* DownOrPressed */) == 1) {
            this.stick.x = -1;
        }
        else if ((this.keyboard.getState("ArrowRight") & 1 /* DownOrPressed */) == 1 ||
            (this.gamepad.getButtonState(15) & 1 /* DownOrPressed */) == 1) {
            this.stick.x = 1;
        }
        if ((this.keyboard.getState("ArrowUp") & 1 /* DownOrPressed */) == 1 ||
            (this.gamepad.getButtonState(12) & 1 /* DownOrPressed */) == 1) {
            this.stick.y = -1;
        }
        else if ((this.keyboard.getState("ArrowDown") & 1 /* DownOrPressed */) == 1 ||
            (this.gamepad.getButtonState(13) & 1 /* DownOrPressed */) == 1) {
            this.stick.y = 1;
        }
        if (this.stick.length() < EPS) {
            this.stick = this.gamepad.getStick();
        }
        this.stickDelta = new Vector2(this.stick.x - this.oldStick.x, this.stick.y - this.oldStick.y);
    }
    update() {
        this.keyboard.update();
        this.gamepad.update();
    }
    addAction(name, key1, key2 = null, button1 = null, button2 = null) {
        this.actions.set(name, new Action(key1, key2, button1, button2));
        this.keyboard.preventKey(key1);
        if (key2 != null) {
            this.keyboard.preventKey(key2);
        }
        return this;
    }
    getAction(name) {
        let state;
        let action = this.actions.get(name);
        if (action == undefined)
            return 0 /* Up */;
        state = this.keyboard.getState(action.key1);
        if (state == 0 /* Up */) {
            if (action.key2 != null) {
                state = this.keyboard.getState(action.key2);
                if (state != 0 /* Up */)
                    return state;
            }
            if (action.button1 != null) {
                state = this.gamepad.getButtonState(action.button1);
                if (state != 0 /* Up */)
                    return state;
            }
            if (action.button2 != null) {
                state = this.gamepad.getButtonState(action.button2);
                if (state != 0 /* Up */)
                    return state;
            }
        }
        return state;
    }
    upPress() {
        return this.stick.y < 0 &&
            this.oldStick.y >= -INPUT_DIRECTION_DEADZONE &&
            this.stickDelta.y < -INPUT_DIRECTION_DEADZONE;
    }
    downPress() {
        return this.stick.y > 0 &&
            this.oldStick.y <= INPUT_DIRECTION_DEADZONE &&
            this.stickDelta.y > INPUT_DIRECTION_DEADZONE;
    }
    leftPress() {
        return this.stick.x < 0 &&
            this.oldStick.x >= -INPUT_DIRECTION_DEADZONE &&
            this.stickDelta.x < -INPUT_DIRECTION_DEADZONE;
    }
    rightPress() {
        return this.stick.x > 0 &&
            this.oldStick.x <= INPUT_DIRECTION_DEADZONE &&
            this.stickDelta.x > INPUT_DIRECTION_DEADZONE;
    }
}
