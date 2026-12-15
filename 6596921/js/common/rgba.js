export class RGBA {
    constructor(r = 1, g = r, b = g, a = 1) {
        this.clone = () => new RGBA(this.r, this.g, this.b, this.a);
        this.r = r;
        this.g = g;
        this.b = b;
        this.a = a;
    }
}
RGBA.scalarMultiply = (color, scalar) => new RGBA(color.r * scalar, color.g * scalar, color.b * scalar, color.a);
RGBA.white = () => new RGBA(255);
RGBA.black = () => new RGBA(0);
