/* Realistic animated background for the 4-card home page.
   Uses real photos of the same person with slow camera motion (Ken Burns),
   crossfades, mouse parallax and a click-to-change scene button. */
(function () {
    'use strict';

    const container = document.getElementById('backgroundContainer');
    const bg = document.getElementById('realisticBg');
    const button = document.getElementById('sceneToggle');
    const label = document.getElementById('sceneToggleText');
    const soundButton = document.getElementById('soundToggle');
    const soundLabel = document.getElementById('soundToggleText');
    if (!container || !bg) return;

    const layers = [
        bg.querySelector('[data-rb-layer="0"]'),
        bg.querySelector('[data-rb-layer="1"]')
    ];
    if (!layers[0] || !layers[1]) return;
    const video = document.getElementById('rbVideo');
    let videoReady = false;

    // Phones and tablets get a smaller video file to save mobile data.
    const SMALL_SCREEN_MAX = 900;
    const smallScreen = window.matchMedia
        ? window.matchMedia('(max-width: ' + SMALL_SCREEN_MAX + 'px)').matches
        : window.innerWidth <= SMALL_SCREEN_MAX;
    const VIDEO_DESKTOP = 'assets/bg/home-background.mp4';
    const VIDEO_MOBILE = 'assets/bg/home-background-mobile.mp4';
    if (video) {
        video.src = smallScreen ? VIDEO_MOBILE : VIDEO_DESKTOP;
        video.load();
    }

    const scenes = [
        {
            name: 'Coding',
            image: 'assets/bg/coding.jpg',
            position: '50% 40%',
            zoom: [1.06, 1.16],
            pan: [[-1.2, 0.4], [1.2, -0.6]]
        },
        {
            name: 'Hiking',
            image: 'assets/bg/hiking.jpg',
            position: '50% 45%',
            zoom: [1.08, 1.18],
            pan: [[1.2, 0.4], [-1.2, -0.6]]
        },
        {
            name: 'Photography',
            image: 'assets/bg/photography.jpg',
            position: '50% 40%',
            zoom: [1.06, 1.17],
            pan: [[-1.0, 0.5], [1.0, -0.5]]
        }
    ];

    // Only use scenes whose image file is present (kept in scene order).
    // The fallback photos are loaded only when the video fails or is not ready,
    // so visitors with a working video do not download them (saves about 4.8 MB).
    const available = [];
    const loaded = [];
    let pending = 0;
    let fallbackStarted = false;
    function checkDone() {
        pending--;
        if (pending === 0) {
            loaded.sort((a, b) => a - b).forEach((i) => available.push(i));
            finishSetup();
        }
    }
    function ensureFallbackScenes() {
        if (fallbackStarted) return;
        fallbackStarted = true;
        pending = scenes.length;
        scenes.forEach((scene, index) => {
            const img = new Image();
            img.onload = () => { loaded.push(index); checkDone(); };
            img.onerror = checkDone;
            img.src = scene.image;
        });
    }

    const reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const reduced = !!(reduceQuery && reduceQuery.matches);
    const touchQuery = window.matchMedia ? window.matchMedia('(hover: none)') : null;
    // Parallax on the video is only for desktop mice. On touch screens it
    // makes the video stutter and soft, so it stays off there.
    const videoParallax = !smallScreen && !(touchQuery && touchQuery.matches);
    const pointer = {x: 0, y: 0, tx: 0, ty: 0};

    const SCENE_MS = 14000;
    const FADE_MS = 1400;
    let active = false;
    let started = false;
    let ready = false;
    let current = 0;          // index inside available[]
    let front = 0;            // which layer is in front
    let layerState = [
        {sceneIndex: -1, startTime: 0},
        {sceneIndex: -1, startTime: 0}
    ];
    let sceneStart = 0;
    let rafId = null;
    let lastTime = 0;

    function sceneOf(pos) {
        return scenes[available[pos]];
    }

    function updateButton() {
        if (!label || !button) return;
        const scene = ready ? sceneOf(current) : scenes[0];
        label.textContent = 'Scene: ' + scene.name;
        button.setAttribute('aria-label', 'Change background scene. Current: ' + scene.name);
    }

    // ---- video background (used when the video file loads) ----
    let retryBound = false;
    let playBlocked = false;
    function bindPlayRetry() {
        if (retryBound) return;
        retryBound = true;
        const retry = function (e) {
            if (!active || !videoReady || !video || !playBlocked) return;
            // Taps on the sound button use its own click handler.
            if (soundButton && e.target && soundButton.contains(e.target)) return;
            playBlocked = false;
            startVideo();
        };
        ['pointerdown', 'touchstart', 'click'].forEach(function (name) {
            document.addEventListener(name, retry, {passive: true});
        });
    }
    function startVideo() {
        if (!video || reduced) return;
        playBlocked = false;
        video.muted = !soundOn;
        const p = video.play();
        if (p && typeof p.catch === 'function') {
            p.catch(function () {
                // The browser blocked sound. Play muted, then unmute on the next tap.
                if (!video.muted) {
                    video.muted = true;
                    const p2 = video.play();
                    if (p2 && typeof p2.catch === 'function') p2.catch(function () {});
                }
                playBlocked = true;
                bindPlayRetry();
            });
        }
    }
    function pauseVideo() {
        if (video && !video.paused) video.pause();
    }
    // ---- video sound (on by default, the visitor can switch it off) ----
    let soundOn = true;
    function updateSoundButton() {
        if (!soundButton) return;
        const icon = soundButton.querySelector('i');
        soundButton.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
        soundButton.setAttribute('aria-label', soundOn ? 'Mute background video sound' : 'Turn on background video sound');
        soundButton.title = soundOn ? 'Mute video sound' : 'Turn on video sound';
        if (icon) icon.className = 'fas ' + (soundOn ? 'fa-volume-high' : 'fa-volume-xmark');
        if (soundLabel) soundLabel.textContent = soundOn ? 'Sound: On' : 'Sound: Off';
    }
    function showSoundButton(show) {
        if (!soundButton) return;
        soundButton.style.display = (show && !reduced) ? 'inline-flex' : 'none';
    }
    function setSound(on) {
        soundOn = !!on;
        if (video) {
            video.muted = !soundOn;
            if (soundOn && video.volume === 0) video.volume = 1;
        }
        updateSoundButton();
    }
    let lastVideoTransform = '';
    function applyVideoParallax() {
        if (!video || reduced || !videoParallax) return;
        const px = pointer.x * 12, py = pointer.y * 8;
        const next = 'translate3d(' + px.toFixed(2) + 'px,' + py.toFixed(2) + 'px,0) scale(1.04)';
        if (next === lastVideoTransform) return;
        lastVideoTransform = next;
        video.style.transform = next;
    }
    function enableVideoMode() {
        if (videoReady) return;
        if (!video || !video.videoWidth) return;
        videoReady = true;
        if (active) {
            container.classList.add('video-mode');
            if (button) button.style.display = 'none';
            showSoundButton(true);
            startVideo();
            if (reduced) applyVideoParallax(); else startLoop();
        }
    }
    function disableVideoMode() {
        if (!videoReady) return;
        videoReady = false;
        container.classList.remove('video-mode');
        showSoundButton(false);
        ensureFallbackScenes();
        if (active) {
            if (ready) {
                started = true;
                showScene(0, true);
                if (button) button.style.display = 'inline-flex';
                if (!reduced) startLoop();
            }
        }
    }
    if (video) {
        if (video.readyState >= 2 && video.videoWidth > 0) enableVideoMode();
        video.addEventListener('loadeddata', enableVideoMode);
        video.addEventListener('canplay', enableVideoMode);
        video.addEventListener('error', disableVideoMode);
        const source = video.querySelector('source');
        if (source) source.addEventListener('error', disableVideoMode);
    }

    function applyLayer(layer, state, now) {
        const scene = scenes[state.sceneIndex];
        if (!scene) return;
        const duration = SCENE_MS + FADE_MS + 1000;
        const p = reduced ? 0.4 : Math.min(1, Math.max(0, (now - state.startTime) / duration));
        const ease = p * p * (3 - 2 * p);
        const zoom = scene.zoom[0] + (scene.zoom[1] - scene.zoom[0]) * ease;
        const panX = scene.pan[0][0] + (scene.pan[1][0] - scene.pan[0][0]) * ease;
        const panY = scene.pan[0][1] + (scene.pan[1][1] - scene.pan[0][1]) * ease;
        const px = reduced ? 0 : pointer.x * 14;
        const py = reduced ? 0 : pointer.y * 10;
        layer.style.transform = 'translate3d(' + (panX + px).toFixed(2) + 'px,' + (panY + py).toFixed(2) + 'px,0) scale(' + zoom.toFixed(4) + ')';
    }

    function showScene(pos, instant) {
        if (!ready) return;
        pos = ((pos % available.length) + available.length) % available.length;
        const scene = sceneOf(pos);
        const now = performance.now();
        const nextFront = instant ? front : 1 - front;
        const nextLayer = layers[nextFront];
        const prevFront = front;

        nextLayer.style.backgroundImage = "url('" + scene.image + "')";
        nextLayer.style.backgroundPosition = scene.position;
        layerState[nextFront] = {sceneIndex: available[pos], startTime: now};
        applyLayer(nextLayer, layerState[nextFront], now);

        if (instant) {
            nextLayer.classList.add('active');
            layers[1 - nextFront].classList.remove('active');
        } else {
            // Force the browser to see opacity 0 before fading in.
            nextLayer.classList.remove('active');
            void nextLayer.offsetWidth;
            nextLayer.classList.add('active');
            layers[prevFront].classList.remove('active');
        }

        front = nextFront;
        current = pos;
        sceneStart = now;
        updateButton();
    }

    function nextScene() {
        showScene(current + 1, false);
    }

    function tick(now) {
        if (!active || !(videoReady || ready)) { rafId = null; return; }
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 5);
        pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 5);

        if (videoReady) {
            if (!videoParallax) { rafId = null; return; }
            applyVideoParallax();
        } else {
            applyLayer(layers[0], layerState[0], now);
            applyLayer(layers[1], layerState[1], now);
            if (!reduced && available.length > 1 && now - sceneStart > SCENE_MS) {
                showScene(current + 1, false);
            }
        }
        rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
        if (reduced || rafId !== null) return;
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
    }

    function stopLoop() {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function setView(view) {
        const wantsHome = view === 'home';
        if (wantsHome) {
            if (active) return;
            active = true;
            container.classList.add('realistic-active');
            if (videoReady) {
                container.classList.add('video-mode');
                if (button) button.style.display = 'none';
                showSoundButton(true);
                startVideo();
                if (reduced) applyVideoParallax(); else startLoop();
            } else {
                // Load the fallback photos only if the video is not ready.
                ensureFallbackScenes();
                if (button) button.style.display = 'inline-flex';
                if (ready && !started) {
                    started = true;
                    showScene(0, true);
                }
                if (reduced) {
                    layers.forEach((layer, i) => applyLayer(layer, layerState[i], performance.now()));
                } else {
                    startLoop();
                }
            }
        } else {
            if (!active) return;
            active = false;
            container.classList.remove('realistic-active');
            pauseVideo();
            showSoundButton(false);
            if (button) button.style.display = 'none';
            stopLoop();
        }
    }

    function finishSetup() {
        ready = available.length > 0;
        updateButton();
        if (!ready) {
            if (!videoReady) {
                // Fallback: let the old photo backgrounds work everywhere.
                container.classList.remove('realistic-active');
                if (button) button.style.display = 'none';
            }
            return;
        }
        if (active && !started && !videoReady) {
            started = true;
            showScene(0, true);
            if (!reduced) startLoop();
        }
    }

    if (button) {
        button.addEventListener('click', function () {
            if (active && ready && !videoReady) nextScene();
        });
    }
    if (soundButton) {
        soundButton.addEventListener('click', function () {
            if (playBlocked) {
                // First tap after a blocked autoplay: turn the sound on, do not switch it off.
                playBlocked = false;
                soundOn = true;
                updateSoundButton();
                if (active && videoReady && !reduced) startVideo();
                return;
            }
            setSound(!soundOn);
            if (active && videoReady && video) {
                if (!reduced && video.paused) startVideo();
            }
        });
    }
    updateSoundButton();
    window.addEventListener('pointermove', function (e) {
        pointer.tx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
        pointer.ty = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1));
    }, {passive: true});
    document.addEventListener('pointerleave', function () { pointer.tx = 0; pointer.ty = 0; });

    // Pause when the tab is hidden and resume when it is visible again.
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
            pauseVideo();
        } else if (active && videoReady && !reduced) {
            startVideo();
        }
    });

    if (button) button.style.display = 'none';

    window.PortfolioRealisticBackground = {
        isEnabled: function () { return ready || videoReady || pending > 0; },
        setView: setView,
        next: nextScene,
        setScene: function (i) { showScene(i, false); },
        currentName: function () { return ready ? sceneOf(current).name : ''; }
    };
}());
