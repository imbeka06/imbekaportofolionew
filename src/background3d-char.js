/* 3D background — character meshes and poses (same person in every scene). */
(function () {
    'use strict';

    const core = window.PortfolioBackground3DCore;
    if (!core) return;

    const T = core.T, S = core.S, RX = core.RX, RY = core.RY, RZ = core.RZ, chain = core.chain, PI = core.PI;
    const draw = core.draw;

    const C = {
        skin: [0.48, 0.29, 0.17],
        hair: [0.035, 0.03, 0.035],
        hoodie: [0.9, 0.64, 0.19],
        hoodieDark: [0.7, 0.47, 0.12],
        pants: [0.14, 0.16, 0.23],
        shoe: [0.86, 0.87, 0.9],
        white: [0.93, 0.95, 0.98],
        black: [0.06, 0.065, 0.08]
    };

    const m = {};
    const addBox = (name, w, h, d, color) => { m[name] = core.makeMesh(core.boxVerts(w, h, d, color)); };
    const addCyl = (name, rt, rb, h, seg, color) => { m[name] = core.makeMesh(core.cylinderVerts(rt, rb, h, seg, color)); };
    const addSph = (name, r, lat, lon, color) => { m[name] = core.makeMesh(core.sphereVerts(r, lat, lon, color)); };

    // ---- person ----
    addBox('torso', 0.44, 0.52, 0.27, C.hoodie);
    addBox('hood', 0.34, 0.16, 0.16, C.hoodieDark);
    addBox('pelvis', 0.38, 0.22, 0.26, C.pants);
    addBox('upperArm', 0.115, 0.32, 0.115, C.hoodie);
    addBox('forearm', 0.10, 0.30, 0.10, C.hoodie);
    addBox('hand', 0.105, 0.105, 0.105, C.skin);
    addCyl('neck', 0.07, 0.075, 0.15, 10, C.skin);
    addBox('thigh', 0.15, 0.36, 0.16, C.pants);
    addBox('shin', 0.13, 0.34, 0.13, C.pants);
    addBox('shoe', 0.14, 0.10, 0.26, C.shoe);
    addSph('head', 0.165, 8, 12, C.skin);
    addSph('hair', 0.19, 8, 12, C.hair);
    addBox('eyeWhite', 0.045, 0.05, 0.02, C.white);
    addBox('pupil', 0.022, 0.03, 0.012, [0.02, 0.02, 0.025]);
    addBox('smile', 0.065, 0.014, 0.012, [0.16, 0.07, 0.05]);
    addCyl('earCup', 0.068, 0.068, 0.075, 10, C.black);
    addBox('band', 0.47, 0.055, 0.085, C.black);
    addBox('backpack', 0.36, 0.44, 0.17, [0.18, 0.34, 0.24]);
    addBox('backpackPocket', 0.24, 0.16, 0.06, [0.12, 0.25, 0.18]);
    addBox('stick', 0.04, 1.05, 0.04, [0.3, 0.2, 0.12]);
    addBox('cameraBody', 0.24, 0.16, 0.12, [0.06, 0.06, 0.08]);
    addBox('cameraTop', 0.10, 0.05, 0.10, [0.06, 0.06, 0.08]);
    addCyl('lens', 0.075, 0.065, 0.13, 12, [0.16, 0.17, 0.21]);
    addBox('flash', 0.05, 0.035, 0.02, [0.95, 0.95, 1]);

    function drawEyes(headBase, pointer, t) {
        const blink = 1 - 0.92 * Math.pow(Math.max(0, Math.sin(t * 1.75 + 0.5)), 70);
        const ox = pointer.x * 0.02, oy = -pointer.y * 0.008;
        [-1, 1].forEach((side) => {
            const base = chain(headBase, T(side * 0.062, 0.022, 0.148), S(1, Math.max(0.1, blink), 1));
            draw(m.eyeWhite, base, {emissive: 0.4});
            draw(m.pupil, chain(base, T(ox, oy, 0.012)));
        });
    }

    function drawHead(root, y, pointer, t, tilt) {
        const headBase = chain(root, T(0, y, 0.02), RY(pointer.x * 0.32), RX((tilt || 0) - pointer.y * 0.1));
        draw(m.neck, chain(root, T(0, y - 0.19, 0)));
        draw(m.head, headBase);
        draw(m.hair, chain(headBase, T(0, 0.075, -0.055), S(1.1, 1.0, 1.02)));
        drawEyes(headBase, pointer, t);
        draw(m.smile, chain(headBase, T(0, -0.075, 0.142)));
        return headBase;
    }

    // Seated at a desk, typing.
    function drawCodingFigure(t, pointer) {
        draw(m.chairSeat, T(0, 0.55, -0.14));
        draw(m.chairBack, chain(T(0, 1.02, -0.45), RX(-0.12)));
        draw(m.chairPost, T(0, 0.26, -0.14));
        draw(m.chairBase, T(0, 0.04, -0.14));

        const root = chain(T(0, 0, 0), RY(-0.3));
        const breathe = Math.sin(t * 1.6) * 0.006;
        draw(m.pelvis, chain(root, T(0, 0.68, -0.02)));
        draw(m.torso, chain(root, T(0, 1.04 + breathe, 0)));
        draw(m.hood, chain(root, T(0, 1.3 + breathe, -0.13)));

        [-1, 1].forEach((side) => {
            const hip = chain(root, T(side * 0.12, 0.72, 0.0));
            draw(m.thigh, chain(hip, RX(-1.45), T(0, -0.18, 0)));
            const knee = chain(hip, RX(-1.45), T(0, -0.36, 0));
            const shinBase = chain(knee, RX(1.45));
            draw(m.shin, chain(shinBase, T(0, -0.17, 0)));
            draw(m.shoe, chain(shinBase, T(0, -0.37, 0.06)));
        });

        const headBase = drawHead(root, 1.54 + breathe, pointer, t, -0.03);
        draw(m.band, chain(headBase, T(0, 0.255, 0.0)));
        draw(m.earCup, chain(headBase, T(-0.215, 0.02, 0.0), RZ(PI / 2)));
        draw(m.earCup, chain(headBase, T(0.215, 0.02, 0.0), RZ(PI / 2)));

        [-1, 1].forEach((side) => {
            const shoulder = chain(root, T(side * 0.28, 1.24, 0.0), RZ(-side * 0.14), RX(-0.95 + 0.03 * Math.sin(t * 1.3 + side)));
            draw(m.upperArm, chain(shoulder, T(0, -0.16, 0)));
            const elbow = chain(shoulder, T(0, -0.32, 0));
            const active = Math.sin(t * 1.05 + side * 2.2) > -0.35;
            const tap = active ? Math.sin(t * 11 + side * 1.7) * 0.11 : 0;
            const foreBase = chain(elbow, RX(-0.55 + tap));
            draw(m.forearm, chain(foreBase, T(0, -0.15, 0)));
            draw(m.hand, chain(foreBase, T(0, -0.335, 0), S(1.15, 0.75, 1.25)));
        });
    }

    // Walking on a trail with a backpack and a stick.
    function drawHikingFigure(t, pointer) {
        const stride = Math.sin(t * 3.0);
        const bob = Math.abs(stride) * 0.045;
        const root = chain(T(0, bob, 0.55), RY(-0.15));
        draw(m.backpack, chain(root, T(0, 1.18, -0.22)));
        draw(m.backpackPocket, chain(root, T(0, 1.09, -0.315)));
        draw(m.pelvis, chain(root, T(0, 0.78, 0)));
        draw(m.torso, chain(root, T(0, 1.12, 0)));
        draw(m.hood, chain(root, T(0, 1.38, -0.11)));

        [-1, 1].forEach((side) => {
            const swing = stride * 0.5 * side;
            const hip = chain(root, T(side * 0.12, 0.76, 0));
            const thighBase = chain(hip, RX(swing));
            draw(m.thigh, chain(thighBase, T(0, -0.18, 0)));
            const knee = chain(thighBase, T(0, -0.36, 0));
            const shinBase = chain(knee, RX(Math.max(0, -swing) * 1.2 + 0.08));
            draw(m.shin, chain(shinBase, T(0, -0.17, 0)));
            draw(m.shoe, chain(shinBase, T(0, -0.37, 0.05)));
        });

        [-1, 1].forEach((side) => {
            const swing = -stride * 0.42 * side;
            const shoulder = chain(root, T(side * 0.28, 1.32, 0), RZ(-side * 0.1), RX(swing));
            draw(m.upperArm, chain(shoulder, T(0, -0.16, 0)));
            const elbow = chain(shoulder, T(0, -0.32, 0));
            const foreBase = chain(elbow, RX(-0.35));
            draw(m.forearm, chain(foreBase, T(0, -0.15, 0)));
            draw(m.hand, chain(foreBase, T(0, -0.33, 0)));
            if (side === 1) {
                draw(m.stick, chain(foreBase, T(0, -0.34, 0.02), RX(0.12), T(0, -0.45, 0)));
            }
        });

        drawHead(root, 1.58, pointer, t, 0);
    }

    // Standing and holding a camera up to take a photo.
    function drawPhotoFigure(t, pointer) {
        const sway = Math.sin(t * 1.2) * 0.012;
        const root = chain(T(-0.15, sway, 0.55), RY(0.16));
        draw(m.pelvis, chain(root, T(0, 0.78, 0)));
        draw(m.torso, chain(root, T(0, 1.12, 0)));
        draw(m.hood, chain(root, T(0, 1.38, -0.11)));

        [-1, 1].forEach((side) => {
            const hip = chain(root, T(side * 0.13, 0.76, 0), RZ(-side * 0.05));
            draw(m.thigh, chain(hip, T(0, -0.18, 0)));
            const knee = chain(hip, T(0, -0.36, 0));
            draw(m.shin, chain(knee, T(0, -0.17, 0)));
            draw(m.shoe, chain(knee, T(0, -0.37, 0.05)));
        });

        [-1, 1].forEach((side) => {
            const shoulder = chain(root, T(side * 0.28, 1.32, 0), RZ(-side * 0.25), RX(-1.3 + sway * 2));
            draw(m.upperArm, chain(shoulder, T(0, -0.16, 0)));
            const elbow = chain(shoulder, T(0, -0.32, 0));
            const foreBase = chain(elbow, RX(-1.0));
            draw(m.forearm, chain(foreBase, T(0, -0.15, 0)));
            draw(m.hand, chain(foreBase, T(0, -0.33, 0)));
        });

        const camBase = chain(root, T(0, 1.43, 0.5));
        draw(m.cameraBody, camBase);
        draw(m.cameraTop, chain(camBase, T(0, 0.105, -0.01)));
        draw(m.lens, chain(camBase, T(0, 0, 0.125), RX(PI / 2)));
        draw(m.flash, chain(camBase, T(0.07, 0.085, 0.062)), {emissive: 0.9});

        drawHead(root, 1.58, pointer, t, 0.08);
    }

    window.PortfolioBackground3DChar = {
        C: C, m: m, addBox: addBox, addCyl: addCyl, addSph: addSph,
        drawCodingFigure: drawCodingFigure,
        drawHikingFigure: drawHikingFigure,
        drawPhotoFigure: drawPhotoFigure
    };
}());
