/**
 * SHE BUILDS — IN THE MAKING
 * Painterly wind-swept cherry blossoms, swaying meadow grass, and flying butterflies
 * seen through a refined Three.js micro-pixelated architectural glass shader.
 */

(function () {
  'use strict';

  const glassCanvas = document.getElementById('pixelGlassCanvas');
  if (!glassCanvas) return;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function createRng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // =========================================================================
  // 1. PAINTERLY BOTANICAL WORLD (OFFSCREEN 960x540 -> THREE.CanvasTexture)
  // =========================================================================
  const BW = 960;
  const BH = 540;
  const botCanvas = document.createElement('canvas');
  botCanvas.width = BW;
  botCanvas.height = BH;
  const bctx = botCanvas.getContext('2d', { alpha: false });

  const rng = createRng(20270101);
  const world = {
    time: 0,
    wind: 0.45,
    windPhase: 0,
  };

  // Pre-bake lush multi-blossom sakura bouquet sprites (layered notched petals + soft depth glow)
  function createSakuraBouquetSprite(seed, size) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    const rLocal = createRng(seed);
    const cx = size / 2;
    const cy = size / 2;

    // Soft atmospheric pink underglow so clusters feel volumetric
    const bgGlow = g.createRadialGradient(cx, cy, 4, cx, cy, size * 0.46);
    bgGlow.addColorStop(0, 'rgba(232, 92, 134, 0.38)');
    bgGlow.addColorStop(0.65, 'rgba(255, 168, 194, 0.18)');
    bgGlow.addColorStop(1, 'rgba(255, 168, 194, 0)');
    g.fillStyle = bgGlow;
    g.beginPath();
    g.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
    g.fill();

    // Paint 14 overlapping delicate 5-petal sakura blossoms inside each cluster
    const palettes = [
      ['#C94872', '#F1789C', '#FFE3EC'],
      ['#E25E86', '#FF9EBA', '#FFF0F5'],
      ['#F27EA0', '#FFC0D3', '#FFF7FA'],
    ];

    for (let b = 0; b < 14; b++) {
      const a = rLocal() * Math.PI * 2;
      const dist = Math.sqrt(rLocal()) * (size * 0.30);
      const bx = cx + Math.cos(a) * dist;
      const by = cy + Math.sin(a) * dist;
      const rad = 5 + rLocal() * 6.5;
      const rot = rLocal() * Math.PI * 2;
      const pal = palettes[Math.floor(rLocal() * palettes.length)];
      const baseCol = by > cy + 4 ? pal[0] : pal[1];

      for (let p = 0; p < 5; p++) {
        const pa = rot + (p * Math.PI * 2) / 5;
        g.save();
        g.translate(bx, by);
        g.rotate(pa);
        g.fillStyle = baseCol;
        g.globalAlpha = 0.88;
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(rad * 0.65, -rad * 0.55, rad, -rad * 0.14);
        g.lineTo(rad * 0.84, 0);
        g.lineTo(rad, rad * 0.14);
        g.quadraticCurveTo(rad * 0.65, rad * 0.55, 0, 0);
        g.fill();
        g.restore();
      }

      // Soft petal highlight & warm golden stamen center
      g.globalAlpha = 0.92;
      g.fillStyle = pal[2];
      g.beginPath();
      g.arc(bx, by, rad * 0.22, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = '#F7C97E';
      g.beginPath();
      g.arc(bx, by, rad * 0.10, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    return c;
  }

  const bouquetSprites = [
    createSakuraBouquetSprite(101, 92),
    createSakuraBouquetSprite(202, 86),
    createSakuraBouquetSprite(303, 98),
    createSakuraBouquetSprite(404, 80),
  ];

  // Organic tapered curved branch helper
  function drawTaperedBranch(pts, wStart, wEnd, sway) {
    const steps = 18;
    bctx.fillStyle = '#361A24';
    bctx.beginPath();
    const leftPts = [];
    const rightPts = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const inv = 1 - t;
      const x =
        inv * inv * pts[0] +
        2 * inv * t * (pts[2] + sway * 0.38) +
        t * t * (pts[4] + sway);
      const y =
        inv * inv * pts[1] +
        2 * inv * t * (pts[3] + sway * 0.15) +
        t * t * (pts[5] + sway * 0.35);

      const nextT = Math.min(1, t + 0.02);
      const nInv = 1 - nextT;
      const nx =
        nInv * nInv * pts[0] +
        2 * nInv * nextT * (pts[2] + sway * 0.38) +
        nextT * nextT * (pts[4] + sway);
      const ny =
        nInv * nInv * pts[1] +
        2 * nInv * nextT * (pts[3] + sway * 0.15) +
        nextT * nextT * (pts[5] + sway * 0.35);

      const angle = Math.atan2(ny - y, nx - x) + Math.PI / 2;
      const halfW = (wStart + (wEnd - wStart) * t) * 0.5;
      leftPts.push([x + Math.cos(angle) * halfW, y + Math.sin(angle) * halfW]);
      rightPts.push([x - Math.cos(angle) * halfW, y - Math.sin(angle) * halfW]);
    }

    bctx.moveTo(leftPts[0][0], leftPts[0][1]);
    for (let i = 1; i < leftPts.length; i++) bctx.lineTo(leftPts[i][0], leftPts[i][1]);
    for (let i = rightPts.length - 1; i >= 0; i--) bctx.lineTo(rightPts[i][0], rightPts[i][1]);
    bctx.closePath();
    bctx.fill();
  }

  // Place sculpted sakura foliage along upper-left & upper-right boughs
  const clusters = [];
  function placeFoliageArc(x0, y0, x1, y1, count, spread) {
    for (let i = 0; i < count; i++) {
      const t = i / Math.max(1, count - 1);
      clusters.push({
        x: x0 + (x1 - x0) * t + (rng() - 0.5) * spread,
        y: y0 + (y1 - y0) * t + (rng() - 0.5) * spread * 0.65,
        sprite: bouquetSprites[Math.floor(rng() * bouquetSprites.length)],
        scale: 0.72 + rng() * 0.55,
        phase: rng() * Math.PI * 2,
      });
    }
  }
  placeFoliageArc(-15, 50, 295, 130, 18, 64);
  placeFoliageArc(15, 135, 225, 195, 11, 52);
  placeFoliageArc(655, 42, 985, 115, 20, 66);
  placeFoliageArc(715, 128, 965, 190, 13, 52);

  // Drifting sakura petals
  const petals = [];
  for (let i = 0; i < 46; i++) {
    petals.push({
      x: rng() * BW,
      y: rng() * BH,
      vx: 26 + rng() * 34,
      vy: 15 + rng() * 20,
      size: 4 + rng() * 4.5,
      rot: rng() * Math.PI * 2,
      rotSpeed: (rng() - 0.5) * 2.2,
      phase: rng() * Math.PI * 2,
      col: rng() > 0.35 ? '#FFA4BE' : '#FFD8E4',
    });
  }

  // Lush layered meadow grass blades
  const grassBlades = [];
  const grassPalette = ['#415338', '#586E4B', '#738A61', '#95AA7C', '#CBB67E'];
  for (let i = 0; i < 310; i++) {
    const gx = (i / 310) * BW + (rng() - 0.5) * 10;
    const hillBase = BH - 56 + Math.sin((gx / BW) * Math.PI * 1.45) * 20;
    const gy = hillBase + rng() * 72;
    grassBlades.push({
      x: gx,
      y: gy,
      h: 36 + rng() * 62,
      w: 2.0 + rng() * 2.2,
      phase: gx * 0.014 + rng() * 0.8,
      col: grassPalette[Math.floor(rng() * grassPalette.length)],
    });
  }

  // Graceful flying butterflies (framed around the typography & over the meadow)
  const butterflies = [
    { cx: 195, cy: 292, rx: 68, ry: 40, speed: 0.52, phase: 0.4, scale: 1.15, colA: '#C31311', colB: '#FF9B6B' },
    { cx: 765, cy: 268, rx: 72, ry: 42, speed: 0.46, phase: 1.9, scale: 1.25, colA: '#D92B2B', colB: '#FFAE6E' },
    { cx: 480, cy: 398, rx: 115, ry: 24, speed: 0.60, phase: 3.3, scale: 1.0, colA: '#E24B7D', colB: '#FFD0DF' },
    { cx: 155, cy: 396, rx: 68, ry: 28, speed: 0.68, phase: 4.8, scale: 0.95, colA: '#E88854', colB: '#FFE09E' },
    { cx: 810, cy: 368, rx: 75, ry: 32, speed: 0.55, phase: 2.5, scale: 1.05, colA: '#C31311', colB: '#FFB088' },
  ];

  function drawButterfly(b, t) {
    const a = t * b.speed + b.phase;
    const x = b.cx + Math.sin(a) * b.rx + Math.cos(a * 0.5) * 18;
    const y = b.cy + Math.sin(a * 1.7 + 0.6) * b.ry;
    const dx = Math.cos(a) * b.rx * b.speed;
    const dy = Math.cos(a * 1.7 + 0.6) * b.ry * 1.7 * b.speed;
    const heading = Math.atan2(dy, dx) * 0.32;
    const flap = Math.abs(Math.sin(t * 7.2 + b.phase * 2));
    const wingW = 7 + flap * 13;

    bctx.save();
    bctx.translate(x, y);
    bctx.rotate(heading);
    bctx.scale(b.scale, b.scale);

    const glow = bctx.createRadialGradient(0, 0, 2, 0, 0, 26);
    glow.addColorStop(0, 'rgba(255, 196, 130, 0.38)');
    glow.addColorStop(1, 'rgba(255, 196, 130, 0)');
    bctx.fillStyle = glow;
    bctx.beginPath();
    bctx.arc(0, 0, 26, 0, Math.PI * 2);
    bctx.fill();

    for (const dir of [-1, 1]) {
      bctx.fillStyle = b.colA;
      bctx.beginPath();
      bctx.ellipse(dir * wingW * 0.55, -5, wingW * 0.65, 8, dir * 0.35, 0, Math.PI * 2);
      bctx.fill();

      bctx.fillStyle = b.colB;
      bctx.beginPath();
      bctx.ellipse(dir * wingW * 0.48, 5, wingW * 0.48, 6, -dir * 0.25, 0, Math.PI * 2);
      bctx.fill();
    }

    bctx.fillStyle = '#2B1117';
    bctx.beginPath();
    bctx.ellipse(0, 0, 2, 7.5, 0, 0, Math.PI * 2);
    bctx.fill();
    bctx.restore();
  }

  function renderBotanicalWorld(dt) {
    world.time += dt;
    const t = world.time;
    const gust = 0.5 + 0.5 * Math.sin(t * 0.42);
    world.wind = 0.4 + gust * 0.55;
    world.windPhase += dt * (1.3 + world.wind * 1.4);

    // 1. Warm editorial sunlit sky
    const skyGrad = bctx.createLinearGradient(0, 0, 0, BH);
    skyGrad.addColorStop(0, '#FCF2EE');
    skyGrad.addColorStop(0.52, '#FADAD4');
    skyGrad.addColorStop(0.85, '#F5BFB9');
    skyGrad.addColorStop(1, '#EDA9A2');
    bctx.fillStyle = skyGrad;
    bctx.fillRect(0, 0, BW, BH);

    // Golden sunlight bloom behind center-top
    const sunGrad = bctx.createRadialGradient(BW * 0.5, BH * 0.35, 24, BW * 0.5, BH * 0.35, 360);
    sunGrad.addColorStop(0, 'rgba(255, 246, 228, 0.90)');
    sunGrad.addColorStop(0.55, 'rgba(255, 212, 194, 0.35)');
    sunGrad.addColorStop(1, 'rgba(255, 212, 194, 0)');
    bctx.fillStyle = sunGrad;
    bctx.fillRect(0, 0, BW, BH);

    // 2. Sculpted organic sakura boughs + layered blossom clusters
    const swayL = Math.sin(world.windPhase) * (4 + world.wind * 5);
    const swayR = Math.sin(world.windPhase + 1.0) * (4 + world.wind * 5);

    drawTaperedBranch([-20, 48, 130, 82, 295, 132], 18, 3, swayL);
    drawTaperedBranch([40, 128, 145, 158, 232, 196], 10, 2, swayL * 0.8);
    drawTaperedBranch([BW + 20, 32, 825, 76, 675, 118], 17, 3, swayR);
    drawTaperedBranch([BW - 20, 118, 845, 152, 740, 188], 9, 2, swayR * 0.8);

    for (let i = 0; i < clusters.length; i++) {
      const c = clusters[i];
      const sx = Math.sin(world.windPhase + c.phase) * (3 + world.wind * 4.5);
      const sy = Math.cos(world.windPhase * 0.8 + c.phase) * 2;
      const w = c.sprite.width * c.scale;
      const h = c.sprite.height * c.scale;
      bctx.drawImage(c.sprite, c.x + sx - w / 2, c.y + sy - h / 2, w, h);
    }

    // 3. Rich rolling meadow hill
    const hillGrad = bctx.createLinearGradient(0, BH - 110, 0, BH);
    hillGrad.addColorStop(0, '#8FA373');
    hillGrad.addColorStop(0.5, '#647951');
    hillGrad.addColorStop(1, '#3D4F33');
    bctx.fillStyle = hillGrad;
    bctx.beginPath();
    bctx.moveTo(0, BH);
    for (let x = 0; x <= BW; x += 24) {
      const y = BH - 58 + Math.sin((x / BW) * Math.PI * 1.45) * 20;
      bctx.lineTo(x, y);
    }
    bctx.lineTo(BW, BH);
    bctx.closePath();
    bctx.fill();

    // 4. Wind-swept grass blades
    for (let i = 0; i < grassBlades.length; i++) {
      const g = grassBlades[i];
      const lean = Math.sin(world.windPhase + g.phase) * (8 + world.wind * 15) + world.wind * 9;
      bctx.strokeStyle = g.col;
      bctx.lineWidth = g.w;
      bctx.lineCap = 'round';
      bctx.beginPath();
      bctx.moveTo(g.x, g.y);
      bctx.quadraticCurveTo(g.x + lean * 0.45, g.y - g.h * 0.55, g.x + lean, g.y - g.h);
      bctx.stroke();
    }

    // 5. Flying butterflies
    for (let i = 0; i < butterflies.length; i++) {
      drawButterfly(butterflies[i], t);
    }

    // 6. Drifting cherry blossom petals
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.x += (p.vx + world.wind * 36) * dt;
      p.y += (p.vy + Math.sin(t * 2.1 + p.phase) * 9) * dt;
      p.rot += p.rotSpeed * dt;
      if (p.x > BW + 16 || p.y > BH + 16) {
        p.x = -12 + rng() * (BW * 0.55);
        p.y = -12;
      }
      bctx.save();
      bctx.translate(p.x, p.y);
      bctx.rotate(p.rot);
      bctx.fillStyle = p.col;
      bctx.beginPath();
      bctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      bctx.fill();
      bctx.restore();
    }
  }

  // =========================================================================
  // 2. THREE.JS MICRO-PIXELATED ARCHITECTURAL GLASS SHADER
  // =========================================================================
  let three = null;
  const pointer = { x: 0.5, y: 0.5, active: 0 };

  function initThreePixelatedGlass() {
    if (typeof window.THREE === 'undefined') return false;
    try {
      const THREE = window.THREE;
      const renderer = new THREE.WebGLRenderer({
        canvas: glassCanvas,
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight, false);

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      const botTexture = new THREE.CanvasTexture(botCanvas);
      botTexture.minFilter = THREE.LinearFilter;
      botTexture.magFilter = THREE.LinearFilter;
      botTexture.generateMipmaps = false;

      const uniforms = {
        uTex: { value: botTexture },
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uMouseActive: { value: 0.0 },
        uTime: { value: 0.0 },
        uTileSize: { value: 8.0 },
      };

      const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D uTex;
          uniform vec2 uResolution;
          uniform vec2 uMouse;
          uniform float uMouseActive;
          uniform float uTime;
          uniform float uTileSize;
          varying vec2 vUv;

          float hash21(vec2 p) {
            p = fract(p * vec2(123.34, 456.21));
            p += dot(p, p + 45.32);
            return fract(p.x * p.y);
          }

          void main() {
            vec2 px = vUv * uResolution;
            vec2 cell = floor(px / uTileSize);
            vec2 local = fract(px / uTileSize);
            vec2 cellCenterUv = (cell + 0.5) * uTileSize / uResolution;

            // Smooth interactive clarity lens around cursor
            float distMouse = length((vUv - uMouse) * vec2(uResolution.x / uResolution.y, 1.0));
            float clarity = smoothstep(0.24, 0.02, distMouse) * uMouseActive;

            // Real architectural pixelated glass: blends real botanical detail with subtle per-tile crystal refraction
            float h = hash21(cell);
            vec2 tileOffset = vec2(
              sin(h * 6.2831 + uTime * 0.4) * 0.0028,
              cos(h * 6.2831 - uTime * 0.35) * 0.0028
            );
            vec2 bevelRefract = (local - 0.5) * 0.0075 * (1.0 - clarity * 0.8);
            vec2 baseUv = mix(cellCenterUv, vUv, mix(0.46, 0.94, clarity));
            vec2 sampleUv = clamp(baseUv + tileOffset * (1.0 - clarity * 0.8) + bevelRefract, 0.002, 0.998);

            // Ultra-subtle optical dispersion (never rainbow glitch)
            float disp = 0.00055 * (1.0 - clarity * 0.75);
            vec3 glassColor = vec3(
              texture2D(uTex, sampleUv + vec2(disp, 0.0)).r,
              texture2D(uTex, sampleUv).g,
              texture2D(uTex, sampleUv - vec2(disp, 0.0)).b
            );

            // Delicate crystal facet curvature + crisp glass bevel glint
            float facetSlope = (1.0 - local.x * 0.5 - local.y * 0.5) * 0.024;
            float edgeTop = smoothstep(0.11, 0.0, local.y);
            float edgeLeft = smoothstep(0.11, 0.0, local.x);
            float edgeBottom = smoothstep(0.89, 1.0, local.y);
            float edgeRight = smoothstep(0.89, 1.0, local.x);

            glassColor += vec3(1.0, 0.985, 0.975) * (facetSlope + edgeTop * 0.065 + edgeLeft * 0.048) * (1.0 - clarity * 0.75);
            glassColor -= vec3(0.04, 0.05, 0.06) * (edgeBottom * 0.035 + edgeRight * 0.025) * (1.0 - clarity * 0.75);

            // Soft warm architectural glass tint
            glassColor = mix(glassColor, vec3(0.985, 0.96, 0.945), 0.05 * (1.0 - clarity * 0.6));

            gl_FragColor = vec4(clamp(glassColor, 0.0, 1.0), 1.0);
          }
        `,
      });

      const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
      scene.add(quad);

      window.addEventListener('resize', () => {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
      });

      three = { renderer, scene, camera, botTexture, uniforms };
      return true;
    } catch (_err) {
      return false;
    }
  }

  // =========================================================================
  // 3. GSAP EDITORIAL ENTRANCE & POINTER LENS
  // =========================================================================
  function initGsapCinematics() {
    if (typeof window.gsap === 'undefined' || prefersReducedMotion) return;
    const gsap = window.gsap;

    gsap.from('.editorial-header', {
      y: -14,
      opacity: 0,
      duration: 0.85,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    gsap.from(['.making-kicker', '.making-title', '.making-status-line'], {
      y: 18,
      opacity: 0,
      duration: 0.95,
      stagger: 0.1,
      delay: 0.12,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    gsap.from('.making-footer', {
      y: 10,
      opacity: 0,
      duration: 0.85,
      delay: 0.35,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    const setMx = gsap.quickTo(pointer, 'x', { duration: 0.5, ease: 'power2.out' });
    const setMy = gsap.quickTo(pointer, 'y', { duration: 0.5, ease: 'power2.out' });
    const setMa = gsap.quickTo(pointer, 'active', { duration: 0.45, ease: 'power2.out' });

    window.addEventListener(
      'pointermove',
      (e) => {
        setMx(e.clientX / window.innerWidth);
        setMy(1 - e.clientY / window.innerHeight);
        setMa(1);
      },
      { passive: true }
    );
  }

  // =========================================================================
  // 4. MAIN LOOP
  // =========================================================================
  let rafId = null;
  let lastNow = 0;
  let hasWebGL = false;

  function renderOnce(dt) {
    renderBotanicalWorld(dt);
    if (hasWebGL && three) {
      three.botTexture.needsUpdate = true;
      three.uniforms.uTime.value = world.time;
      three.uniforms.uMouse.value.set(pointer.x, pointer.y);
      three.uniforms.uMouseActive.value = pointer.active;
      three.renderer.render(three.scene, three.camera);
    } else {
      const fctx = glassCanvas.getContext('2d');
      if (fctx) {
        glassCanvas.width = 160;
        glassCanvas.height = 90;
        fctx.imageSmoothingEnabled = true;
        fctx.drawImage(botCanvas, 0, 0, 160, 90);
      }
    }
  }

  function animate(now) {
    if (document.hidden) {
      rafId = null;
      return;
    }
    if (!lastNow) lastNow = now;
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    renderOnce(dt);
    rafId = requestAnimationFrame(animate);
  }

  function init() {
    hasWebGL = initThreePixelatedGlass();
    initGsapCinematics();

    if (prefersReducedMotion) {
      renderOnce(0.5);
      return;
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && rafId === null) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    });

    rafId = requestAnimationFrame(animate);
  }

  init();
})();
