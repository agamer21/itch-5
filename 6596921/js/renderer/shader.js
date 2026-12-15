import { Matrix3 } from "../common/matrix.js";
var Uniform;
(function (Uniform) {
    Uniform[Uniform["Transform"] = 0] = "Transform";
    Uniform[Uniform["VertexPos"] = 1] = "VertexPos";
    Uniform[Uniform["VertexScale"] = 2] = "VertexScale";
    Uniform[Uniform["TexturePos"] = 3] = "TexturePos";
    Uniform[Uniform["TextureScale"] = 4] = "TextureScale";
    Uniform[Uniform["Color"] = 5] = "Color";
    Uniform[Uniform["TextureSampler"] = 6] = "TextureSampler";
    Uniform[Uniform["Amplitude"] = 7] = "Amplitude";
    Uniform[Uniform["Period"] = 8] = "Period";
    Uniform[Uniform["Wave"] = 9] = "Wave";
    Uniform[Uniform["Last"] = 9] = "Last";
})(Uniform || (Uniform = {}));
;
const UNIFORM_NAMES = [
    "transform",
    "pos",
    "scale",
    "texPos",
    "texScale",
    "color",
    "texSampler",
    "amplitude",
    "period",
    "wave"
];
export class Shader {
    constructor(gl, vertexSource, fragmentSource) {
        this.gl = gl;
        this.uniforms = new Array(Uniform.Last + 1);
        this.program = this.buildShader(vertexSource, fragmentSource);
        this.getUniformLocations();
    }
    createShader(src, type) {
        let gl = this.gl;
        let shader = gl.createShader(type);
        gl.shaderSource(shader, src);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            throw "Shader error:\n" +
                gl.getShaderInfoLog(shader);
        }
        return shader;
    }
    buildShader(vertexSource, fragmentSource) {
        let gl = this.gl;
        let vertex = this.createShader(vertexSource, gl.VERTEX_SHADER);
        let frag = this.createShader(fragmentSource, gl.FRAGMENT_SHADER);
        let program = gl.createProgram();
        gl.attachShader(program, vertex);
        gl.attachShader(program, frag);
        this.bindLocations(program);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            throw "Shader error: " + gl.getProgramInfoLog(program);
        }
        return program;
    }
    bindLocations(program) {
        let gl = this.gl;
        gl.bindAttribLocation(program, 0, "vertexPos");
        gl.bindAttribLocation(program, 1, "vertexUV");
    }
    getUniformLocations() {
        for (let i = 0; i < Uniform.Last + 1; ++i) {
            this.uniforms[i] = this.gl.getUniformLocation(this.program, UNIFORM_NAMES[i]);
        }
    }
    use() {
        let gl = this.gl;
        gl.useProgram(this.program);
        this.getUniformLocations();
        gl.uniform1i(this.uniforms[Uniform.TextureSampler], 0);
        this.setVertexTransform(0, 0, 1, 1);
        this.setFragTransform(0, 0, 1, 1);
        this.setTransformMatrix(Matrix3.identity());
        this.setColor(1, 1, 1, 1);
    }
    setVertexTransform(x, y, w, h) {
        let gl = this.gl;
        gl.uniform2f(this.uniforms[Uniform.VertexPos], x, y);
        gl.uniform2f(this.uniforms[Uniform.VertexScale], w, h);
    }
    setFragTransform(x, y, w, h) {
        let gl = this.gl;
        gl.uniform2f(this.uniforms[Uniform.TexturePos], x, y);
        gl.uniform2f(this.uniforms[Uniform.TextureScale], w, h);
    }
    setColor(r = 1, g = 1, b = 1, a = 1) {
        let gl = this.gl;
        gl.uniform4f(this.uniforms[Uniform.Color], r, g, b, a);
    }
    setTransformMatrix(matrix) {
        matrix.passToShader(this.gl, this.uniforms[Uniform.Transform]);
    }
    setWaveParameters(wave, period, amplitude) {
        let gl = this.gl;
        gl.uniform1f(this.uniforms[Uniform.Wave], wave);
        gl.uniform1f(this.uniforms[Uniform.Period], period);
        gl.uniform1f(this.uniforms[Uniform.Amplitude], amplitude);
    }
}
