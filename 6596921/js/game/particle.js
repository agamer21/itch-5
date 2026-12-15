import { Vector2 } from "../common/vector.js";
const updateSpeedComponent = (speed, target, step) => {
    if (speed < target) {
        return Math.min(target, speed + step);
    }
    return Math.max(target, speed - step);
};
export class Particle {
    constructor() {
        this.radius = 8;
        this.exist = false;
        this.loop = false;
        this.doesExist = () => this.exist;
        this.pos = new Vector2();
        this.speed = new Vector2();
        this.target = new Vector2();
        this.friction = new Vector2(1, 1);
    }
    updateLogic(event) { }
    update(event) {
        if (!this.exist)
            return;
        this.speed.x = updateSpeedComponent(this.speed.x, this.target.x, this.friction.x * event.step);
        this.speed.y = updateSpeedComponent(this.speed.y, this.target.y, this.friction.y * event.step);
        this.pos.x += this.speed.x * event.step;
        this.pos.y += this.speed.y * event.step;
        this.updateLogic(event);
        if (this.loop) {
            if (this.pos.y - this.radius >= event.screenHeight) {
                this.pos.y -= event.screenHeight;
            }
        }
        else {
            if (this.pos.x + this.radius < 0 ||
                this.pos.x - this.radius >= event.screenWidth ||
                this.pos.y + this.radius < 0 ||
                this.pos.y - this.radius >= event.screenHeight) {
                this.exist = false;
            }
        }
    }
    spawnBase(x, y, sx, sy) {
        const GRAVITY = 20.0;
        this.pos = new Vector2(x, y);
        this.speed = new Vector2(sx, sy);
        this.target.x = this.speed.x;
        this.target.y = GRAVITY;
        this.exist = true;
    }
    draw(canvas, bmp) { }
    kill() {
        this.exist = false;
    }
}
export class StarParticle extends Particle {
    constructor() {
        super();
        this.waveTimer = 0.0;
        this.index = 0;
        this.friction.x = 0;
        this.friction.y = 0.50;
        this.radius = 16;
    }
    updateLogic(event) {
        const WAVE_SPEED = Math.PI * 2 / 30;
        this.waveTimer = (this.waveTimer + WAVE_SPEED * event.step) % (Math.PI * 2);
    }
    draw(canvas, bmp) {
        if (!this.exist)
            return;
        let px = Math.round(this.pos.x);
        let py = Math.round(this.pos.y);
        canvas.transform.push()
            .translate(px, py)
            .rotate(Math.atan2(this.speed.y, this.speed.x) + Math.PI / 2)
            .use();
        canvas.drawBitmapRegion(bmp, this.index * 64, 0, 64, 64, -32, -32);
        canvas.transform.pop().use();
    }
    spawn(x, y, sx, sy, index) {
        this.spawnBase(x, y, sx, sy);
        this.index = index;
    }
}
export class RubbleParticle extends Particle {
    constructor() {
        super();
        this.tileIndex = 0;
        this.friction.x = 0;
        this.friction.y = 0.50;
        this.radius = 40;
    }
    draw(canvas, bmp) {
        if (!this.exist)
            return;
        let px = Math.round(this.pos.x);
        let py = Math.round(this.pos.y);
        let srcx = 80 + (this.tileIndex % 2) * 40;
        let srcy = 80 + Math.floor(this.tileIndex / 2) * 40;
        canvas.drawBitmapRegion(bmp, srcx, srcy, 40, 40, px - 20, py - 20);
    }
    spawn(x, y, sx, sy, tileIndex) {
        this.spawnBase(x, y, sx, sy);
        this.tileIndex = tileIndex;
    }
}
export class Bat extends Particle {
    constructor() {
        super();
        this.frameTimer = 0;
        this.frame = 0;
        this.friction.x = 0.25;
        this.friction.y = 0.50;
        this.radius = 40;
    }
    updateLogic(event) {
        const ANIM_SPEED = 6;
        if ((this.frameTimer += event.step) >= ANIM_SPEED) {
            this.frameTimer %= ANIM_SPEED;
            this.frame = (this.frame + 1) % 2;
        }
    }
    draw(canvas, bmp) {
        if (!this.exist)
            return;
        let px = Math.round(this.pos.x);
        let py = Math.round(this.pos.y);
        canvas.transform.push()
            .translate(px, py)
            .rotate(Math.atan2(this.target.y, this.speed.x) + Math.PI / 2)
            .use();
        canvas.drawBitmapRegion(bmp, 0, this.frame * 48, 96, 48, -48, -24);
        canvas.transform.pop().use();
    }
    spawn(x, y, sx, sy) {
        this.spawnBase(x, y, sx, sy);
        this.speed.x = 0.0;
        this.target.y *= -1;
    }
}
export class VanishingLock extends Particle {
    constructor() {
        super();
        this.scaleTimer = 0.0;
        this.scaleSpeed = 1.0;
        this.friction.x = 0;
        this.friction.y = 0;
    }
    updateLogic(event) {
        this.scaleTimer += this.scaleSpeed * event.step;
        if (this.scaleTimer >= 1.0) {
            this.kill();
        }
    }
    draw(canvas, bmp) {
        const BASE_SCALE = 1.5;
        if (!this.exist)
            return;
        let px = Math.round(this.pos.x);
        let py = Math.round(this.pos.y);
        let scale = 1.0 + this.scaleTimer * (BASE_SCALE - 1.0);
        canvas.setColor(255, 255, 255, Math.max(0, 1.0 - this.scaleTimer))
            .drawScaledBitmapRegion(bmp, 0, 240, 80, 80, px - 40 * scale, py - 40 * scale, 80 * scale, 80 * scale);
    }
    spawn(x, y, speed = 1.0 / 30.0) {
        this.spawnBase(x, y, 0, 0);
        this.scaleSpeed = speed;
        this.target.zeros();
        this.speed.zeros();
        this.scaleTimer = 0.0;
    }
}
export const nextParticle = (arr, type) => {
    let p = null;
    for (let a of arr) {
        if (!a.doesExist()) {
            p = a;
            break;
        }
    }
    if (p == null) {
        p = new type.prototype.constructor();
        arr.push(p);
    }
    return p; // p is non-null at this point
};
