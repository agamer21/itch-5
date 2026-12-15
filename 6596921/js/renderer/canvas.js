import { clamp } from "../common/math.js";
import { Vector2 } from "../common/vector.js";
;
;
export class Canvas {
    constructor(renderer, width, height, assets) {
        this.silhouetteActive = false;
        this.getBitmap = (name) => this.assets.getBitmap(name);
        this.renderer = renderer;
        this.transition = new Vector2();
        this.framebuffer = this.renderer.createFramebuffer(width, height, true);
        this.assets = assets;
        this.width = width;
        this.height = height;
        this.createOuterCircleMesh(120);
    }
    // A lazy way to add support for rotated bitmaps...
    get transform() {
        return this.renderer.transform;
    }
    createOuterCircleMesh(precision) {
        const MAX_RADIUS = Math.SQRT2 + 0.1;
        let vertices = new Array();
        let uvs = new Array();
        let indices = new Array();
        uvs = (new Array(precision * 6 * 2)).fill(0.0);
        let angle;
        let angleStep = Math.PI * 2 / precision;
        let A = new Vector2();
        let B = new Vector2();
        let C = new Vector2();
        let D = new Vector2();
        for (let i = 0; i < precision; ++i) {
            angle = i * angleStep;
            A.x = Math.cos(angle);
            A.y = Math.sin(angle);
            B.x = clamp(A.x * MAX_RADIUS, -1, 1);
            B.y = clamp(A.y * MAX_RADIUS, -1, 1);
            C.x = Math.cos(angle + angleStep);
            C.y = Math.sin(angle + angleStep);
            D.x = clamp(C.x * MAX_RADIUS, -1, 1);
            D.y = clamp(C.y * MAX_RADIUS, -1, 1);
            vertices.push(A.x, A.y, B.x, B.y, D.x, D.y, D.x, D.y, C.x, C.y, A.x, A.y);
        }
        for (let i = 0; i < vertices.length / 2; ++i) {
            indices.push(indices.length);
        }
        this.meshOuterCircle = this.renderer.constructMesh(new Float32Array(vertices), new Uint16Array(indices), new Float32Array(uvs));
    }
    drawScaledBitmapRegion(bmp, sx, sy, sw, sh, dx, dy, dw, dh, flip = 0 /* None */) {
        if (bmp == undefined)
            return this;
        dx += this.transition.x;
        dy += this.transition.y;
        if ((flip & 1 /* Horizontal */) == 1 /* Horizontal */) {
            dx += dw;
            dw *= -1;
        }
        if ((flip & 2 /* Vertical */) == 2 /* Vertical */) {
            dy += dh;
            dh *= -1;
        }
        sx /= bmp.width;
        sy /= bmp.height;
        sw /= bmp.width;
        sh /= bmp.height;
        if (this.silhouetteActive) {
            this.renderer.changeShader(2 /* TexturedFixedColor */);
        }
        else {
            this.renderer.changeShader(0 /* Textured */);
        }
        this.renderer.setVertexTransform(dx, dy, dw, dh);
        this.renderer.setFragmentTransform(sx, sy, sw, sh);
        this.renderer.bindTexture(bmp);
        this.renderer.bindMesh();
        this.renderer.drawMesh();
        return this;
    }
    drawBitmapRegion(bmp, sx, sy, sw, sh, dx, dy, flip = 0 /* None */) {
        this.drawScaledBitmapRegion(bmp, sx, sy, sw, sh, dx, dy, sw, sh, flip);
        return this;
    }
    drawBitmap(bmp, dx, dy, flip = 0 /* None */) {
        if (bmp == undefined)
            return this;
        let sw = bmp.width;
        let sh = bmp.height;
        this.drawScaledBitmapRegion(bmp, 0, 0, sw, sh, dx, dy, sw, sh, flip);
        return this;
    }
    drawScaledBitmap(bmp, dx, dy, dw, dh, flip = 0 /* None */) {
        if (bmp == undefined)
            return this;
        let sw = bmp.width;
        let sh = bmp.height;
        this.drawScaledBitmapRegion(bmp, 0, 0, sw, sh, dx, dy, dw, dh, flip);
        return this;
    }
    drawVerticallyWavingBitmap(bmp, dx, dy, wave, period, amplitude) {
        if (bmp == undefined)
            return this;
        dx += this.transition.x;
        dy += this.transition.y;
        this.renderer.changeShader(3 /* TexturedWaves */);
        this.renderer.setWaveParameters(wave, period, amplitude);
        this.renderer.setVertexTransform(dx, dy, bmp.width, bmp.height);
        this.renderer.setFragmentTransform(0, 0, 1, 1);
        this.renderer.bindTexture(bmp);
        this.renderer.bindMesh();
        this.renderer.drawMesh();
        return this;
    }
    fillRect(x = 0, y = 0, w = this.width, h = this.height) {
        this.renderer.changeShader(1 /* NoTexture */);
        this.renderer.setVertexTransform(x, y, w, h);
        this.renderer.bindMesh();
        this.renderer.drawMesh();
        return this;
    }
    drawText(font, str, dx, dy, xoff = 0.0, yoff = 0.0, align = 0 /* Left */, scalex = 1.0, scaley = 1.0) {
        if (font == undefined)
            return this;
        let cw = (font.width / 16) | 0;
        let ch = cw;
        let x = dx;
        let y = dy;
        let chr;
        if (align == 1 /* Center */) {
            dx -= ((str.length + 1) * (cw + xoff)) * scalex / 2.0;
            x = dx;
        }
        else if (align == 2 /* Right */) {
            dx -= ((str.length) * (cw + xoff)) * scalex;
            x = dx;
        }
        for (let i = 0; i < str.length; ++i) {
            chr = str.charCodeAt(i);
            if (chr == '\n'.charCodeAt(0)) {
                x = dx;
                y += (ch + yoff) * scaley;
                continue;
            }
            this.drawScaledBitmapRegion(font, (chr % 16) * cw, ((chr / 16) | 0) * ch, cw, ch, x, y, cw * scalex, ch * scaley);
            x += (cw + xoff) * scalex;
        }
        return this;
    }
    drawSprite(spr, bmp, dx, dy, flip = 0 /* None */) {
        spr.draw(this, bmp, dx, dy, flip);
        return this;
    }
    drawSpriteFrame(spr, bmp, column, row, dx, dy, flip = 0 /* None */) {
        spr.drawFrame(this, bmp, column, row, dx, dy, flip);
        return this;
    }
    // Basically the same as fillRect with setColor, but does 
    // not required to reset the color after called
    clear(r = 255, g = r, b = g) {
        this.renderer.changeShader(1 /* NoTexture */);
        this.renderer.setVertexTransform(0, 0, this.width, this.height);
        this.renderer.setColor(r / 255, g / 255, b / 255, 1.0, false);
        this.renderer.bindMesh();
        this.renderer.drawMesh();
        this.renderer.resetColor();
        return this;
    }
    fillRegularStar(cx, cy, radius) {
        let leftx = Math.round(Math.sin(-Math.PI * 2 / 3) * radius);
        let bottomy = -Math.round(Math.cos(-Math.PI * 2 / 3) * radius);
        let x = 0;
        let stepx = bottomy / Math.abs(leftx);
        let rx;
        for (let y = -radius; y <= bottomy; ++y, x += stepx) {
            rx = Math.round(x);
            this.fillRect(cx - rx, cy + y, rx * 2, 1);
            this.fillRect(cx - rx, cy + radius - bottomy * 2 - y, rx * 2, 1);
        }
        return this;
    }
    fillEllipse(cx, cy, w, h) {
        const EPS = 2.0;
        if (w < EPS || h < EPS)
            return this;
        cx |= 0;
        cy |= 0;
        w /= 2;
        h /= 2;
        let rh = Math.round(h);
        let dw = 0;
        for (let y = cy - rh; y <= cy + rh; ++y) {
            dw = Math.round(w * Math.sqrt(1 - ((y - cy) * (y - cy)) / (h * h)));
            this.fillRect(cx - dw, y, dw * 2, 1);
        }
        return this;
    }
    fillCircleOutside(r) {
        let cx = this.width / 2;
        let cy = this.height / 2;
        let end = Math.min(this.height, cy + r);
        this.renderer.changeShader(1 /* NoTexture */);
        // Top bar & bottom bards
        if (cy - r > 0) {
            this.fillRect(0, 0, this.width, cy - r);
            this.fillRect(0, end, this.width, this.height - end);
        }
        // Left & right bars
        if (cx - r > 0) {
            this.fillRect(0, end, cx - r, this.height - end * 2);
            this.fillRect(cx + r, end, cx - r, this.height - end * 2);
        }
        this.renderer.setVertexTransform(cx, cy, r, r);
        this.renderer.drawMesh(this.meshOuterCircle);
        return this;
    }
    // TODO: Implement in shader for better performance!
    drawHorizontallyWavingBitmapRegion(bmp, sx, sy, sw, sh, dx, dy, wave, period, amplitude) {
        if (bmp == undefined)
            return this;
        sx |= 0;
        sy |= 0;
        sw |= 0;
        sh |= 0;
        dx |= 0;
        dy |= 0;
        let w = 0.0;
        let tx;
        for (let y = 0; y < sh; ++y) {
            w = wave + period * y;
            tx = dx + Math.round(Math.sin(w) * amplitude);
            this.drawBitmapRegion(bmp, sx, sy + y, sw, 1, tx, dy + y);
        }
        return this;
    }
    move(x, y) {
        this.transition.x += x;
        this.transition.y += y;
        return this;
    }
    moveTo(x = 0, y = 0) {
        this.transition.x = x;
        this.transition.y = y;
        return this;
    }
    setColor(r = 255, g = r, b = g, a = 1.0) {
        if (this.silhouetteActive)
            return this;
        this.renderer.setColor(r / 255, g / 255, b / 255, a);
        return this;
    }
    reset() {
        this.renderer.transform
            .setView(this.width, this.height)
            .loadIdentity()
            .use();
        this.renderer.setColor();
        this.renderer.resetVertexAndFragmentTransforms();
        this.renderer.transform.clearStacks();
        this.moveTo();
    }
    toggleSilhouetteRendering(state = false) {
        this.silhouetteActive = state;
        return this;
    }
    renderToScreen(preserveSquarePixels = false) {
        // No clue why it requires reversing
        this.renderer.clear(0.0);
        this.renderer.transform
            .loadIdentity()
            .translate(0, this.renderer.height)
            .scale(1, -1)
            .setView(this.renderer.width, this.renderer.height)
            .use();
        let m = Math.min(this.renderer.width / this.width, this.renderer.height / this.height);
        if (preserveSquarePixels && m >= 1.0) {
            m = Math.floor(m);
        }
        let w = this.width * m;
        let h = this.height * m;
        let x = this.renderer.width / 2 - w / 2;
        let y = this.renderer.height / 2 - h / 2;
        this.renderer.setColor();
        this.renderer.changeShader(0 /* Textured */);
        this.renderer.setVertexTransform(x, y, w, h);
        this.renderer.setFragmentTransform();
        this.renderer.bindTexture(this.framebuffer);
        this.renderer.drawMesh();
    }
    drawTo(func) {
        this.framebuffer.drawTo((gl) => {
            gl.viewport(0, 0, this.width, this.height);
            this.renderer.transform.loadIdentity()
                .setView(this.width, this.height)
                .use();
            func(this);
            gl.viewport(0, 0, this.renderer.width, this.renderer.height);
        });
    }
}
