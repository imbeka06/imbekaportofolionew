/* 3D background — rendering core (no external libraries).
   Small WebGL helper shared with src/background3d-scenes.js. */
(function () {
    'use strict';

    const canvas = document.getElementById('background3d');
    const container = document.getElementById('backgroundContainer');
    if (!canvas || !container) return;

    let gl = null;
    try {
        gl = canvas.getContext('webgl', {antialias: true, alpha: false, powerPreference: 'high-performance'})
            || canvas.getContext('experimental-webgl');
    } catch (_error) { gl = null; }

    if (!gl) {
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
        const oldButton = document.getElementById('sceneToggle');
        if (oldButton) oldButton.style.display = 'none';
        return;
    }

    const TAU = Math.PI * 2;
    const PI = Math.PI;

    // ---------- matrices (column-major) ----------
    const mat4 = {
        ident() { return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); },
        mul(a, b) {
            const o = new Float32Array(16);
            for (let c = 0; c < 4; c++) {
                const b0 = b[c*4], b1 = b[c*4+1], b2 = b[c*4+2], b3 = b[c*4+3];
                o[c*4]   = a[0]*b0 + a[4]*b1 + a[8]*b2  + a[12]*b3;
                o[c*4+1] = a[1]*b0 + a[5]*b1 + a[9]*b2  + a[13]*b3;
                o[c*4+2] = a[2]*b0 + a[6]*b1 + a[10]*b2 + a[14]*b3;
                o[c*4+3] = a[3]*b0 + a[7]*b1 + a[11]*b2 + a[15]*b3;
            }
            return o;
        },
        translate(x, y, z) { const m = mat4.ident(); m[12] = x; m[13] = y; m[14] = z; return m; },
        scale(x, y, z) { const m = mat4.ident(); m[0] = x; m[5] = y; m[10] = z; return m; },
        rotX(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]); },
        rotY(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]); },
        rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]); },
        perspective(fov, aspect, near, far) {
            const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
            return new Float32Array([
                f / aspect, 0, 0, 0,
                0, f, 0, 0,
                0, 0, (far + near) * nf, -1,
                0, 0, 2 * far * near * nf, 0
            ]);
        },
        lookAt(eye, target) {
            let z0 = eye[0] - target[0], z1 = eye[1] - target[1], z2 = eye[2] - target[2];
            let l = Math.hypot(z0, z1, z2) || 1; z0 /= l; z1 /= l; z2 /= l;
            // x = cross(up(0,1,0), z)
            let x0 = z2, x1 = 0, x2 = -z0;
            l = Math.hypot(x0, x1, x2) || 1; x0 /= l; x1 /= l; x2 /= l;
            // y = cross(z, x)
            const y0 = z1 * x2 - z2 * x1;
            const y1 = z2 * x0 - z0 * x2;
            const y2 = z0 * x1 - z1 * x0;
            return new Float32Array([
                x0, x1, x2, 0,
                y0, y1, y2, 0,
                z0, z1, z2, 0,
                -(x0*eye[0] + x1*eye[1] + x2*eye[2]),
                -(y0*eye[0] + y1*eye[1] + y2*eye[2]),
                -(z0*eye[0] + z1*eye[1] + z2*eye[2]),
                1
            ]);
        }
    };
    const T = (x, y, z) => mat4.translate(x, y, z);
    const S = (x, y, z) => mat4.scale(x, y, z);
    const RX = (a) => mat4.rotX(a);
    const RY = (a) => mat4.rotY(a);
    const RZ = (a) => mat4.rotZ(a);
    const chain = (...ms) => ms.reduce((a, b) => mat4.mul(a, b));
    const smooth = (x) => x * x * (3 - 2 * x);

    // ---------- shaders ----------
    function compile(type, source) {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, source);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
            console.warn('3D background shader error:', gl.getShaderInfoLog(sh));
            gl.deleteShader(sh);
            return null;
        }
        return sh;
    }
    const vs = compile(gl.VERTEX_SHADER, [
        'attribute vec3 aPos;',
        'attribute vec3 aNormal;',
        'attribute vec3 aColor;',
        'uniform mat4 uMVP;',
        'uniform mat3 uNormalMat;',
        'varying vec3 vNormal;',
        'varying vec3 vColor;',
        'void main() {',
        '  gl_Position = uMVP * vec4(aPos, 1.0);',
        '  vNormal = uNormalMat * aNormal;',
        '  vColor = aColor;',
        '}'
    ].join('\n'));
    const fs = compile(gl.FRAGMENT_SHADER, [
        'precision mediump float;',
        'varying vec3 vNormal;',
        'varying vec3 vColor;',
        'uniform float uEmissive;',
        'uniform float uAlpha;',
        'void main() {',
        '  vec3 n = normalize(vNormal);',
        '  vec3 keyDir = normalize(vec3(0.35, 0.8, 0.55));',
        '  vec3 fillDir = normalize(vec3(-0.6, 0.25, 0.4));',
        '  float diff = max(dot(n, keyDir), 0.0);',
        '  float fill = max(dot(n, fillDir), 0.0);',
        '  vec3 lit = vColor * (0.42 + 0.8 * diff + 0.25 * fill);',
        '  vec3 col = mix(lit, vColor, uEmissive);',
        '  gl_FragColor = vec4(col, uAlpha);',
        '}'
    ].join('\n'));

    if (!vs || !fs) {
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
        const oldButton = document.getElementById('sceneToggle');
        if (oldButton) oldButton.style.display = 'none';
        return;
    }
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.warn('3D background program error:', gl.getProgramInfoLog(program));
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
        const oldButton = document.getElementById('sceneToggle');
        if (oldButton) oldButton.style.display = 'none';
        return;
    }
    gl.useProgram(program);

    const aPos = gl.getAttribLocation(program, 'aPos');
    const aNormal = gl.getAttribLocation(program, 'aNormal');
    const aColor = gl.getAttribLocation(program, 'aColor');
    const uMVP = gl.getUniformLocation(program, 'uMVP');
    const uNormalMat = gl.getUniformLocation(program, 'uNormalMat');
    const uEmissive = gl.getUniformLocation(program, 'uEmissive');
    const uAlpha = gl.getUniformLocation(program, 'uAlpha');
    gl.enableVertexAttribArray(aPos);
    gl.enableVertexAttribArray(aNormal);
    gl.enableVertexAttribArray(aColor);

    // ---------- geometry builders ----------
    function pushVertex(v, p, n, c) {
        v.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2]);
    }
    function boxVerts(w, h, d, color) {
        const x = w / 2, y = h / 2, z = d / 2, v = [];
        const c = [
            [-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],
            [-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]
        ];
        const faces = [
            [1,2,6,5,[1,0,0]], [0,4,7,3,[-1,0,0]],
            [3,7,6,2,[0,1,0]], [0,1,5,4,[0,-1,0]],
            [4,5,6,7,[0,0,1]], [1,0,3,2,[0,0,-1]]
        ];
        faces.forEach((f) => {
            const n = f[4], a = c[f[0]], b = c[f[1]], cc = c[f[2]], e = c[f[3]];
            pushVertex(v, a, n, color); pushVertex(v, b, n, color); pushVertex(v, cc, n, color);
            pushVertex(v, a, n, color); pushVertex(v, cc, n, color); pushVertex(v, e, n, color);
        });
        return v;
    }
    function cylinderVerts(rt, rb, h, seg, color) {
        const v = [], y0 = -h / 2, y1 = h / 2;
        const ring = (r, y, i) => {
            const a = (i / seg) * TAU;
            return [Math.cos(a) * r, y, Math.sin(a) * r];
        };
        for (let i = 0; i < seg; i++) {
            const a0 = (i / seg) * TAU, a1 = ((i + 1) / seg) * TAU;
            const p00 = ring(rb, y0, i), p01 = ring(rb, y0, i + 1);
            const p10 = ring(rt, y1, i), p11 = ring(rt, y1, i + 1);
            const ux = p10[0]-p00[0], uy = p10[1]-p00[1], uz = p10[2]-p00[2];
            const wx = p01[0]-p00[0], wy = p01[1]-p00[1], wz = p01[2]-p00[2];
            let nx = uy*wz - uz*wy, ny = uz*wx - ux*wz, nz = ux*wy - uy*wx;
            const len = Math.hypot(nx, ny, nz) || 1;
            nx /= len; ny /= len; nz /= len;
            const am = (a0 + a1) / 2;
            if (nx * Math.cos(am) + nz * Math.sin(am) < 0) { nx = -nx; ny = -ny; nz = -nz; }
            const n = [nx, ny, nz];
            pushVertex(v, p00, n, color); pushVertex(v, p10, n, color); pushVertex(v, p11, n, color);
            pushVertex(v, p00, n, color); pushVertex(v, p11, n, color); pushVertex(v, p01, n, color);
            if (rt > 0) {
                const nt = [0, 1, 0];
                pushVertex(v, [0, y1, 0], nt, color); pushVertex(v, p10, nt, color); pushVertex(v, p11, nt, color);
            }
            if (rb > 0) {
                const nb = [0, -1, 0];
                pushVertex(v, [0, y0, 0], nb, color); pushVertex(v, p01, nb, color); pushVertex(v, p00, nb, color);
            }
        }
        return v;
    }
    function sphereVerts(r, lat, lon, color) {
        const v = [];
        const pt = (i, j) => {
            const phi = (i / lat) * PI, theta = (j / lon) * TAU;
            return [Math.sin(phi) * Math.cos(theta) * r, Math.cos(phi) * r, Math.sin(phi) * Math.sin(theta) * r];
        };
        const nrm = (p) => [p[0] / r, p[1] / r, p[2] / r];
        for (let i = 0; i < lat; i++) {
            for (let j = 0; j < lon; j++) {
                const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1);
                pushVertex(v, a, nrm(a), color); pushVertex(v, b, nrm(b), color); pushVertex(v, c, nrm(c), color);
                pushVertex(v, a, nrm(a), color); pushVertex(v, c, nrm(c), color); pushVertex(v, d, nrm(d), color);
            }
        }
        return v;
    }
    function makeMesh(verts) {
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
        return {buf: buf, count: verts.length / 9};
    }

    // ---------- draw state ----------
    let currentVP = null;
    let currentAlpha = 1;

    function draw(mesh, model, opts) {
        const o = opts || {};
        gl.uniformMatrix4fv(uMVP, false, mat4.mul(currentVP, model));
        gl.uniformMatrix3fv(uNormalMat, false, new Float32Array([
            model[0], model[1], model[2],
            model[4], model[5], model[6],
            model[8], model[9], model[10]
        ]));
        gl.uniform1f(uEmissive, o.emissive || 0);
        gl.uniform1f(uAlpha, currentAlpha);
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buf);
        gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 36, 0);
        gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, 36, 12);
        gl.vertexAttribPointer(aColor, 3, gl.FLOAT, false, 36, 24);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
    }

    window.PortfolioBackground3DCore = {
        gl: gl, canvas: canvas, container: container,
        TAU: TAU, PI: PI,
        mat4: mat4, T: T, S: S, RX: RX, RY: RY, RZ: RZ, chain: chain, smooth: smooth,
        boxVerts: boxVerts, cylinderVerts: cylinderVerts, sphereVerts: sphereVerts,
        makeMesh: makeMesh, draw: draw,
        setPass(vp, alpha) { currentVP = vp; currentAlpha = alpha; }
    };
}());
