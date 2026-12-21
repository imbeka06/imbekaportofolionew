/* 3D background — scenes (Coding, Hiking, Photography) and render loop. */
(function () {
    'use strict';

    const core = window.PortfolioBackground3DCore;
    const ch = window.PortfolioBackground3DChar;
    if (!core || !ch) return;

    const gl = core.gl;
    const container = core.container;
    const T = core.T, S = core.S, RX = core.RX, RY = core.RY, RZ = core.RZ, chain = core.chain, PI = core.PI, TAU = core.TAU;
    const draw = core.draw;
    const m = ch.m;
    const addBox = ch.addBox, addCyl = ch.addCyl, addSph = ch.addSph;

    // ---------- environment meshes ----------
    addBox('floor', 34, 0.2, 34, [0.05, 0.065, 0.11]);
    addBox('wall', 18, 6, 0.2, [0.06, 0.08, 0.135]);
    addBox('windowGlass', 3.4, 1.9, 0.06, [0.05, 0.12, 0.26]);
    addSph('moon', 0.34, 8, 12, [0.95, 0.93, 0.82]);
    addBox('star', 0.055, 0.055, 0.055, [0.9, 0.94, 1]);
    addBox('deskTop', 2.7, 0.10, 0.95, [0.17, 0.12, 0.09]);
    addBox('deskLeg', 0.09, 0.92, 0.09, [0.10, 0.08, 0.07]);
    addBox('keyboard', 0.95, 0.05, 0.32, [0.14, 0.15, 0.2]);
    addBox('keyboardGlow', 0.85, 0.012, 0.22, [0.15, 0.45, 0.6]);
    addCyl('mug', 0.075, 0.07, 0.15, 12, [0.9, 0.9, 0.88]);
    addCyl('plantPot', 0.11, 0.08, 0.18, 10, [0.45, 0.22, 0.12]);
    addSph('plantLeaf', 0.14, 6, 8, [0.1, 0.42, 0.18]);
    addBox('monitorFrame', 1.25, 0.78, 0.06, [0.06, 0.07, 0.10]);
    addBox('monitorScreen', 1.14, 0.66, 0.02, [0.02, 0.06, 0.13]);
    addBox('monitorStand', 0.08, 0.32, 0.08, [0.08, 0.09, 0.12]);
    addBox('monitorBase', 0.4, 0.04, 0.24, [0.08, 0.09, 0.12]);
    addBox('rowCyan', 1, 1, 1, [0.35, 0.85, 1.0]);
    addBox('rowGold', 1, 1, 1, [1.0, 0.78, 0.3]);
    addBox('rowGreen', 1, 1, 1, [0.4, 0.92, 0.55]);
    addBox('rowWhite', 1, 1, 1, [0.85, 0.9, 1.0]);
    addBox('rowPink', 1, 1, 1, [1.0, 0.5, 0.75]);
    addBox('cursor', 1, 1, 1, [0.85, 0.97, 1.0]);
    addBox('floaterCyan', 0.1, 0.1, 0.1, [0.3, 0.8, 1.0]);
    addBox('floaterGold', 0.1, 0.1, 0.1, [1.0, 0.75, 0.25]);
    addBox('floaterPurple', 0.1, 0.1, 0.1, [0.7, 0.45, 1.0]);
    addBox('floorGlow', 3.2, 0.025, 0.05, [0.12, 0.5, 0.65]);
    addCyl('lampBase', 0.1, 0.12, 0.04, 10, [0.1, 0.1, 0.12]);
    addBox('lampPole', 0.04, 0.5, 0.04, [0.12, 0.12, 0.14]);
    addCyl('lampShade', 0.07, 0.17, 0.22, 10, [0.85, 0.68, 0.32]);
    addSph('lampBulb', 0.06, 6, 8, [1.0, 0.9, 0.65]);
    addBox('chairSeat', 0.58, 0.1, 0.58, [0.08, 0.08, 0.11]);
    addBox('chairBack', 0.58, 0.85, 0.1, [0.08, 0.08, 0.11]);
    addCyl('chairPost', 0.04, 0.04, 0.5, 8, [0.12, 0.12, 0.15]);
    addCyl('chairBase', 0.32, 0.32, 0.05, 12, [0.1, 0.1, 0.13]);

    addBox('ground', 34, 0.3, 34, [0.07, 0.17, 0.09]);
    addBox('meadow', 34, 0.3, 34, [0.09, 0.18, 0.08]);
    addBox('trail', 2.2, 0.03, 16, [0.3, 0.22, 0.14]);
    addCyl('mountain1', 0, 3.4, 4.8, 9, [0.2, 0.22, 0.31]);
    addCyl('snow1', 0, 1.15, 1.4, 9, [0.92, 0.94, 0.98]);
    addCyl('mountain2', 0, 4.4, 6, 10, [0.18, 0.2, 0.29]);
    addCyl('snow2', 0, 1.45, 1.7, 10, [0.92, 0.94, 0.98]);
    addCyl('mountain3', 0, 5, 7, 10, [0.14, 0.16, 0.24]);
    addSph('sun', 0.9, 8, 12, [1.0, 0.62, 0.26]);
    addSph('cloud', 1, 6, 8, [0.36, 0.31, 0.44]);
    addCyl('trunk', 0.12, 0.16, 1.2, 8, [0.22, 0.14, 0.09]);
    addCyl('leaves1', 0, 0.85, 1.6, 8, [0.07, 0.32, 0.15]);
    addCyl('leaves2', 0, 0.62, 1.35, 8, [0.09, 0.38, 0.18]);
    addBox('rock', 0.55, 0.35, 0.45, [0.3, 0.3, 0.35]);
    addBox('birdWing', 0.5, 0.04, 0.07, [0.08, 0.06, 0.1]);
    addBox('firefly', 0.07, 0.07, 0.07, [1.0, 0.88, 0.35]);
    addBox('flowerStem', 0.035, 0.34, 0.035, [0.1, 0.35, 0.15]);
    addBox('flowerPink', 0.11, 0.08, 0.11, [1.0, 0.45, 0.65]);
    addBox('flowerYellow', 0.11, 0.08, 0.11, [1.0, 0.85, 0.3]);
    addBox('flowerWhite', 0.11, 0.08, 0.11, [0.95, 0.95, 0.92]);
    addCyl('tripodLeg', 0.03, 0.03, 1.45, 6, [0.16, 0.17, 0.2]);
    addBox('tripodMount', 0.18, 0.1, 0.16, [0.1, 0.1, 0.13]);
    addBox('tripodHead', 0.14, 0.12, 0.12, [0.22, 0.22, 0.26]);

    function makeRnd(seed) {
        let s = seed >>> 0;
        return function () {
            s = (s * 1664525 + 1013904223) >>> 0;
            return s / 4294967296;
        };
    }

    // ---------- scene 1: coding at night ----------
    function buildCodingScene() {
        const rnd = makeRnd(11);
        const stars = [];
        for (let i = 0; i < 26; i++) {
            stars.push({x: -3.9 + rnd() * 3.0, y: 1.9 + rnd() * 1.5, ph: rnd() * 6.28});
        }
        const floaters = [];
        for (let i = 0; i < 16; i++) {
            floaters.push({
                x: (rnd() - 0.5) * 7, y0: rnd() * 3.2, z: -3 + rnd() * 4.5,
                sp: 0.2 + rnd() * 0.35, ph: rnd() * 6.28, s: 0.6 + rnd() * 0.8
            });
        }
        const codeRows = [
            {mesh: 'rowCyan', y: 0.86, segs: [{dx: 0.00, w: 0.42}, {dx: 0.50, w: 0.16}]},
            {mesh: 'rowGold', y: 0.79, segs: [{dx: 0.06, w: 0.30}, {dx: 0.46, w: 0.20}]},
            {mesh: 'rowWhite', y: 0.72, segs: [{dx: 0.12, w: 0.46}, {dx: 0.66, w: 0.12}]},
            {mesh: 'rowGreen', y: 0.65, segs: [{dx: 0.12, w: 0.24}]},
            {mesh: 'rowPink', y: 0.58, segs: [{dx: 0.24, w: 0.34}, {dx: 0.66, w: 0.14}]},
            {mesh: 'rowCyan', y: 0.51, segs: [{dx: 0.12, w: 0.38}, {dx: 0.58, w: 0.18}]},
            {mesh: 'rowGold', y: 0.44, segs: [{dx: 0.00, w: 0.28}, {dx: 0.36, w: 0.24}]},
            {mesh: 'rowWhite', y: 0.37, segs: [{dx: 0.00, w: 0.50}]}
        ];
        const cam = {eye: [0.55, 1.95, 5.7], target: [0, 1.25, 0], sway: 0.65, fov: 0.92};
        return {
            name: 'Coding', clear: [0.02, 0.03, 0.055], cam: cam,
            draw: function (t, viewProj, pointer, alpha) {
                core.setPass(viewProj, alpha);
                draw(m.floor, T(0, -0.12, 0));
                draw(m.wall, T(0, 2.6, -4.35));
                draw(m.windowGlass, T(-2.4, 2.6, -4.16), {emissive: 0.35});
                draw(m.moon, T(-2.85, 2.98, -4.06), {emissive: 0.95});
                stars.forEach((s, i) => {
                    const tw = 0.65 + 0.35 * Math.sin(t * 2 + s.ph);
                    draw(m.star, chain(T(s.x, s.y, -4.08), S(tw, tw, tw)), {emissive: 0.85});
                });
                draw(m.floorGlow, T(0, 0.02, -0.95), {emissive: 0.85});
                draw(m.deskTop, T(0, 0.95, 0.64));
                [-1.15, 1.15].forEach((x) => {
                    draw(m.deskLeg, T(x, 0.47, 0.24));
                    draw(m.deskLeg, T(x, 0.47, 1.04));
                });
                draw(m.keyboard, T(0, 1.00, 0.64));
                draw(m.keyboardGlow, T(0, 1.03, 0.64), {emissive: 0.55});
                draw(m.mug, T(0.92, 1.08, 0.72));
                draw(m.plantPot, T(1.18, 1.06, 0.4));
                draw(m.plantLeaf, chain(T(1.18, 1.26, 0.4), S(1, 1.15, 1)));
                draw(m.plantLeaf, chain(T(1.07, 1.21, 0.42), S(0.7, 0.8, 0.7)));
                draw(m.plantLeaf, chain(T(1.29, 1.22, 0.44), S(0.65, 0.75, 0.65)));
                draw(m.lampBase, T(0.62, 1.03, 0.36));
                draw(m.lampPole, chain(T(0.62, 1.3, 0.36), RZ(0.18)));
                draw(m.lampShade, chain(T(0.56, 1.58, 0.36), RZ(0.18)), {emissive: 0.3});
                draw(m.lampBulb, T(0.55, 1.52, 0.38), {emissive: 1});

                const mb = chain(T(-0.88, 1.0, 0.42), RY(0.4));
                draw(m.monitorBase, mb);
                draw(m.monitorStand, chain(mb, T(0, 0.17, 0)));
                draw(m.monitorFrame, chain(mb, T(0, 0.62, 0)));
                draw(m.monitorScreen, chain(mb, T(0, 0.62, 0.04)), {emissive: 0.55});
                codeRows.forEach((row, i) => {
                    const speed = 0.45 + (i % 3) * 0.12;
                    const factor = 0.7 + 0.3 * (0.5 + 0.5 * Math.sin(t * speed + i * 1.1));
                    row.segs.forEach((seg) => {
                        const w = Math.max(0.04, seg.w * factor);
                        const x = -0.48 + seg.dx;
                        draw(m[row.mesh], chain(mb, T(x + w / 2, row.y, 0.062), S(w, 0.042, 0.012)), {emissive: 0.95});
                    });
                });
                const cRow = codeRows[Math.floor(t * 0.9) % codeRows.length];
                const cSeg = cRow.segs[cRow.segs.length - 1];
                const curOn = Math.sin(t * 9) > -0.2 ? 1 : 0.1;
                draw(m.cursor, chain(mb, T(-0.48 + cSeg.dx + cSeg.w + 0.035, cRow.y, 0.064), S(0.045, 0.055 * curOn, 0.014)), {emissive: 1});

                floaters.forEach((f, i) => {
                    const y = 0.4 + ((f.y0 + t * f.sp) % 3.4);
                    const name = ['floaterCyan', 'floaterGold', 'floaterPurple'][i % 3];
                    draw(m[name], chain(T(f.x + Math.sin(t * f.sp + f.ph) * 0.25, y, f.z), RY(t * 0.7 + f.ph), RX(t * 0.45 + i), S(f.s * 0.09, f.s * 0.09, f.s * 0.09)), {emissive: 0.8});
                });
                ch.drawCodingFigure(t, pointer);
            }
        };
    }

    // ---------- scene 2: hiking ----------
    function buildHikingScene() {
        const rnd = makeRnd(23);
        const trees = [
            {x: -4.2, z: -1.2, s: 1.15}, {x: -3.1, z: -3.4, s: 0.95},
            {x: -5.2, z: -4.6, s: 1.3}, {x: 3.6, z: -1.6, s: 1.05},
            {x: 4.6, z: -3.8, s: 1.25}, {x: 2.7, z: -5.2, s: 0.9}
        ];
        const clouds = [
            {x: -4.5, y: 5.4, z: -9.5, s: 1.2}, {x: 1.5, y: 5.9, z: -10, s: 1.5},
            {x: 5.5, y: 5.2, z: -8.5, s: 1.0}
        ];
        const birds = [
            {x: -5, y: 5.2, z: -5.5, ph: 0}, {x: 2.2, y: 5.7, z: -6.5, ph: 1.7},
            {x: 5, y: 4.9, z: -5, ph: 3.1}
        ];
        const fireflies = [];
        for (let i = 0; i < 14; i++) {
            fireflies.push({x: (rnd() - 0.5) * 7, y: 0.4 + rnd() * 1.6, z: -1 + rnd() * 3, ph: rnd() * 6.28, sp: 0.4 + rnd() * 0.6});
        }
        const cam = {eye: [0.5, 1.95, 5.4], target: [0, 1.35, 0], sway: 0.6, fov: 0.95};
        return {
            name: 'Hiking', clear: [0.1, 0.075, 0.14], cam: cam,
            draw: function (t, viewProj, pointer, alpha) {
                core.setPass(viewProj, alpha);
                draw(m.sun, T(-3.4, 5.4, -9.2), {emissive: 0.95});
                clouds.forEach((c, i) => {
                    const cx = c.x + Math.sin(t * 0.12 + i) * 0.5;
                    draw(m.cloud, chain(T(cx, c.y, c.z), S(c.s * 1.8, c.s * 0.55, c.s * 0.8)));
                });
                draw(m.mountain3, T(-0.8, 3.5, -12.5));
                draw(m.mountain1, T(-5.0, 2.4, -8.2));
                draw(m.snow1, T(-5.0, 4.1, -8.2));
                draw(m.mountain2, T(4.6, 3.0, -10.4));
                draw(m.snow2, T(4.6, 5.15, -10.4));
                draw(m.ground, T(0, -0.15, 0));
                draw(m.trail, chain(T(0, 0.012, -1.2), RY(0.18)));
                trees.forEach((tr, i) => {
                    const sway = Math.sin(t * 0.8 + i) * 0.02;
                    const base = chain(T(tr.x, 0, tr.z), RY(i * 0.9), S(tr.s, tr.s, tr.s));
                    draw(m.trunk, chain(base, T(0, 0.6, 0)));
                    draw(m.leaves1, chain(base, T(0, 1.5, 0), RZ(sway)));
                    draw(m.leaves2, chain(base, T(0, 2.2, 0), RZ(sway * 1.4)));
                });
                draw(m.rock, chain(T(2.1, 0.16, 1.4), RY(0.6)));
                draw(m.rock, chain(T(-2.6, 0.12, 2.2), RY(1.1), S(0.7, 0.7, 0.7)));
                birds.forEach((b) => {
                    const bx = ((b.x + t * 0.55 + 9) % 18) - 9;
                    const flap = Math.sin(t * 6 + b.ph) * 0.55;
                    const base = T(bx, b.y + Math.sin(t * 1.1 + b.ph) * 0.15, b.z);
                    draw(m.birdWing, chain(base, RZ(flap)));
                    draw(m.birdWing, chain(base, RZ(-flap)));
                });
                fireflies.forEach((f) => {
                    const fx = f.x + Math.sin(t * f.sp + f.ph) * 0.5;
                    const fy = f.y + Math.sin(t * f.sp * 1.4 + f.ph) * 0.25;
                    const glow = 0.65 + 0.35 * Math.sin(t * 2.5 + f.ph);
                    draw(m.firefly, chain(T(fx, fy, f.z), S(glow, glow, glow)), {emissive: 1});
                });
                ch.drawHikingFigure(t, pointer);
            }
        };
    }

    // ---------- scene 3: photography ----------
    function buildPhotoScene() {
        const rnd = makeRnd(37);
        const flowers = [];
        for (let i = 0; i < 22; i++) {
            const side = rnd() < 0.5 ? -1 : 1;
            flowers.push({
                x: side * (0.9 + rnd() * 3.2), z: -0.8 + rnd() * 3.0,
                h: 0.75 + rnd() * 0.6, c: i % 3, ph: rnd() * 6.28
            });
        }
        const clouds = [
            {x: -4.2, y: 5.2, z: -9.5, s: 1.1}, {x: 2.4, y: 5.8, z: -10, s: 1.4}
        ];
        const birds = [{x: -4, y: 5.4, z: -6, ph: 0.4}, {x: 3, y: 5.0, z: -5.5, ph: 2.2}];
        const cam = {eye: [-0.35, 1.85, 5.2], target: [0, 1.3, 0], sway: 0.55, fov: 0.95};
        return {
            name: 'Photography', clear: [0.12, 0.08, 0.13], cam: cam,
            draw: function (t, viewProj, pointer, alpha) {
                core.setPass(viewProj, alpha);
                draw(m.sun, T(-3.2, 5.3, -9.2), {emissive: 0.95});
                clouds.forEach((c, i) => {
                    const cx = c.x + Math.sin(t * 0.12 + i) * 0.5;
                    draw(m.cloud, chain(T(cx, c.y, c.z), S(c.s * 1.8, c.s * 0.55, c.s * 0.8)));
                });
                draw(m.mountain3, T(-0.8, 3.5, -12.5));
                draw(m.mountain1, T(-5.0, 2.4, -8.2));
                draw(m.snow1, T(-5.0, 4.1, -8.2));
                draw(m.mountain2, T(4.6, 3.0, -10.4));
                draw(m.snow2, T(4.6, 5.15, -10.4));
                draw(m.meadow, T(0, -0.15, 0));

                // tripod
                const top = [1.55, 1.42, 0.32];
                for (let k = 0; k < 3; k++) {
                    const ang = k * TAU / 3 + 0.4;
                    const legBase = chain(T(top[0], top[1], top[2]), RY(ang), RZ(0.24));
                    draw(m.tripodLeg, chain(legBase, T(0, -0.7, 0)));
                }
                draw(m.tripodMount, T(top[0], top[1] + 0.02, top[2]));
                draw(m.tripodHead, T(top[0], top[1] + 0.12, top[2]));

                flowers.forEach((f) => {
                    const sway = Math.sin(t * 1.5 + f.ph) * 0.04;
                    draw(m.flowerStem, chain(T(f.x, 0.17 * f.h, f.z), RZ(sway), S(1, f.h, 1)));
                    const headName = ['flowerPink', 'flowerYellow', 'flowerWhite'][f.c];
                    draw(m[headName], chain(T(f.x + sway * 0.3, 0.36 * f.h, f.z), S(f.h, f.h, f.h)), {emissive: 0.35});
                });
                birds.forEach((b) => {
                    const bx = ((b.x + t * 0.5 + 9) % 18) - 9;
                    const flap = Math.sin(t * 6 + b.ph) * 0.55;
                    const base = T(bx, b.y + Math.sin(t * 1.1 + b.ph) * 0.15, b.z);
                    draw(m.birdWing, chain(base, RZ(flap)));
                    draw(m.birdWing, chain(base, RZ(-flap)));
                });
                // warm sparkle dust
                for (let i = 0; i < 10; i++) {
                    const fx = Math.sin(i * 2.3) * 3.2 + Math.sin(t * 0.4 + i) * 0.4;
                    const fy = 0.5 + (i % 5) * 0.35 + Math.sin(t * 0.7 + i) * 0.12;
                    const fz = -0.5 + Math.cos(i * 1.7) * 1.5;
                    draw(m.firefly, chain(T(fx, fy, fz), S(0.6, 0.6, 0.6)), {emissive: 0.8});
                }
                ch.drawPhotoFigure(t, pointer);
            }
        };
    }

    // ---------- renderer / interactions ----------
    const scenes = [buildCodingScene(), buildHikingScene(), buildPhotoScene()];
    container.classList.add('has-3d');

    const reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const reduced = !!(reduceQuery && reduceQuery.matches);
    const pointer = {x: 0, y: 0, tx: 0, ty: 0};
    let current = 0, nextScene = -1, transition = 1;
    let sceneStart = performance.now();
    let aspect = 1;
    const TRANSITION = 1.4;
    const CYCLE_MS = 14000;

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const w = Math.max(1, Math.floor(window.innerWidth * dpr));
        const h = Math.max(1, Math.floor(window.innerHeight * dpr));
        if (core.canvas.width !== w || core.canvas.height !== h) {
            core.canvas.width = w;
            core.canvas.height = h;
        }
        gl.viewport(0, 0, core.canvas.width, core.canvas.height);
    }

    function sceneVP(scene, t) {
        const cam = scene.cam;
        const eye = [
            cam.eye[0] + pointer.x * cam.sway + Math.sin(t * 0.35) * 0.1,
            cam.eye[1] - pointer.y * cam.sway * 0.45 + Math.sin(t * 0.5) * 0.03,
            cam.eye[2]
        ];
        const view = core.mat4.lookAt(eye, cam.target);
        const proj = core.mat4.perspective(cam.fov, aspect, 0.1, 150);
        return core.mat4.mul(proj, view);
    }

    function drawScene(scene, t, alpha) {
        const vp = sceneVP(scene, t);
        core.setPass(vp, alpha);
        scene.draw(t, vp, pointer, alpha);
    }

    function updateButton() {
        const label = document.getElementById('sceneToggleText');
        const btn = document.getElementById('sceneToggle');
        if (!label || !btn) return;
        const idx = nextScene >= 0 ? nextScene : current;
        const name = scenes[idx].name;
        label.textContent = '3D scene: ' + name;
        btn.setAttribute('aria-label', 'Change 3D background scene. Current: ' + name);
    }

    function switchTo(index) {
        const target = ((index % scenes.length) + scenes.length) % scenes.length;
        if (reduced) {
            current = target; nextScene = -1; transition = 1;
            sceneStart = performance.now();
            updateButton();
            renderFrame(sceneStart, 0.016);
            return;
        }
        if (target === current && nextScene < 0) {
            sceneStart = performance.now();
            updateButton();
            return;
        }
        if (target === nextScene) return;
        nextScene = target;
        transition = 0;
        sceneStart = performance.now();
        updateButton();
    }

    function renderFrame(now, dt) {
        const t = now / 1000;
        pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 5);
        pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 5);

        if (transition < 1 && nextScene >= 0) {
            transition = Math.min(1, transition + dt / TRANSITION);
            if (transition >= 1) {
                current = nextScene;
                nextScene = -1;
                sceneStart = now;
            }
        }

        aspect = window.innerWidth / Math.max(1, window.innerHeight);
        gl.disable(gl.BLEND);
        gl.enable(gl.DEPTH_TEST);
        gl.clearColor(1, 1, 1, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        const cur = scenes[current];
        gl.clearColor(cur.clear[0], cur.clear[1], cur.clear[2], 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        drawScene(cur, t, 1);

        if (transition < 1 && nextScene >= 0) {
            gl.clear(gl.DEPTH_BUFFER_BIT);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
            drawScene(scenes[nextScene], t, core.smooth(transition));
            gl.disable(gl.BLEND);
        }

        if (!reduced && transition >= 1 && nextScene < 0 && now - sceneStart > CYCLE_MS) {
            switchTo((current + 1) % scenes.length);
        }
    }

    resize();
    window.addEventListener('resize', function () {
        resize();
        if (reduced) renderFrame(performance.now(), 0.016);
    });
    window.addEventListener('pointermove', function (e) {
        pointer.tx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
        pointer.ty = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1));
    }, {passive: true});
    document.addEventListener('pointerleave', function () { pointer.tx = 0; pointer.ty = 0; });

    const toggleBtn = document.getElementById('sceneToggle');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', function () {
            const base = nextScene >= 0 ? nextScene : current;
            switchTo((base + 1) % scenes.length);
        });
    }

    window.PortfolioBackground3D = {
        next: function () {
            const base = nextScene >= 0 ? nextScene : current;
            switchTo((base + 1) % scenes.length);
        },
        setScene: switchTo,
        setSceneForView: function (view) {
            let idx = 0;
            if (view === 'adventure' || view === 'blog-post-karura') idx = 1;
            else if (view === 'photography' || view === 'blog-post-photography') idx = 2;
            switchTo(idx);
        },
        scenes: scenes.map(function (s) { return s.name; }),
        isActive: true
    };

    updateButton();
    if (reduced) {
        renderFrame(performance.now(), 0.016);
    } else {
        let last = performance.now();
        function loop(now) {
            const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
            last = now;
            renderFrame(now, dt);
            if (!document.hidden) requestAnimationFrame(loop);
            else setTimeout(function () { requestAnimationFrame(loop); }, 250);
        }
        requestAnimationFrame(loop);
    }
}());
