// ═══════════════════════════════════════════════════════════
// CUBIC SHARD WAVE — Segment 4 → Vault Transition
//
// 1. Captures Segment 4 via html2canvas as a real texture
// 2. Maps it onto a seamless 20×12 cube grid
// 3. Diagonal wave animation: cubes explode outward to reveal vault
//
// No opacity fading — cubes physically move away to reveal the vault.
//
// REQUIRES: Three.js + html2canvas loaded globally
// ═══════════════════════════════════════════════════════════

(function initShardWave() {
  'use strict';

  if (typeof THREE === 'undefined') { console.error('[ShardWave] THREE missing'); return; }

  var canvas = document.getElementById('rift-canvas');
  if (!canvas) return;

  var COLS = 20;
  var ROWS = 12;
  var COUNT = COLS * ROWS;
  var DEPTH = 0.04;

  // ─── RENDERER ───
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  var scene = new THREE.Scene();
  var camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.z = 10;

  // ─── STATE ───
  var cubes = [];
  var cubeData = [];
  var progress = 0;
  var isVisible = false;
  var needsRender = false;
  var textureReady = false;
  var capturedTexture = null;
  var captureInProgress = false;

  // Fragment dimensions in NDC space (-1 to 1)
  var fragW = 2.0 / COLS;
  var fragH = 2.0 / ROWS;

  // Shared material for cube sides and back (matches vault dark color)
  var sideMat = new THREE.MeshBasicMaterial({ color: 0x1b031f });

  // ─── BUILD SEAMLESS CUBE GRID ───
  function buildGrid() {
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        // Seamless: factor = 1.0, no gaps between cubes
        var geo = new THREE.BoxGeometry(fragW, fragH, DEPTH);

        // Front face material (placeholder sepia, replaced when texture arrives)
        var frontMat = new THREE.MeshBasicMaterial({ color: 0xfcf1d5 });

        // BoxGeometry materials: [+x, -x, +y, -y, +z (front), -z (back)]
        var cube = new THREE.Mesh(geo, [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]);

        // Position in NDC space: top-left = (-1, 1), bottom-right = (1, -1)
        var x = -1 + fragW * c + fragW / 2;
        var y = 1 - fragH * r - fragH / 2;
        cube.position.set(x, y, 0);
        cube.visible = false;
        scene.add(cube);
        cubes.push(cube);

        // ── Diagonal position: 0 = top-left, 1 = bottom-right ──
        var diag = (c / COLS + r / ROWS) * 0.5;

        // ── Explosion vector: radial outward from center ──
        var dx = x; // center is 0,0
        var dy = y;
        var angle = Math.atan2(dy, dx);

        // Add randomness to angle for organic feel
        var randAngle = angle + (Math.random() - 0.5) * 0.7;
        // Distance scaled by how far from center the cube is + random
        var distFromCenter = Math.sqrt(dx * dx + dy * dy);
        var explodeDist = 2.0 + distFromCenter * 1.5 + Math.random() * 1.5;

        cubeData.push({
          homeX: x,
          homeY: y,
          // Explosion targets
          explodeX: x + Math.cos(randAngle) * explodeDist,
          explodeY: y + Math.sin(randAngle) * explodeDist,
          explodeZ: -1.0 - Math.random() * 2.5,
          // Rotation amounts (random tumbling)
          rotX: (Math.random() - 0.5) * Math.PI * 5,
          rotY: (Math.random() - 0.5) * Math.PI * 4,
          rotZ: (Math.random() - 0.5) * Math.PI * 3,
          // Wave properties
          diag: diag,
          frontMat: frontMat
        });
      }
    }
  }

  buildGrid();

  // ─── PRE-APPLY TEXTURE IMMEDIATELY ON file:// ───
  // On file:// protocol, html2canvas output is ALWAYS tainted by WebGL.
  // Pre-generate the procedural texture now so cubes are ready before scroll reaches them.
  if (window.location.protocol === 'file:') {
    applyTextureToCubes(createNewspaperTexture());
    console.log('[ShardWave] Pre-applied procedural texture (file:// protocol)');
  }

  // ─── GENERATE PROCEDURAL NEWSPAPER TEXTURE (fallback) ───
  function createNewspaperTexture() {
    var texCanvas = document.createElement('canvas');
    texCanvas.width = 1920;
    texCanvas.height = 1080;
    var ctx = texCanvas.getContext('2d');

    // Base sepia background matching Segment 4
    ctx.fillStyle = '#fcf1d5';
    ctx.fillRect(0, 0, 1920, 1080);

    // Paper grain/noise
    for (var i = 0; i < 25000; i++) {
      var nx = Math.random() * 1920;
      var ny = Math.random() * 1080;
      var shade = 200 + Math.random() * 40;
      ctx.fillStyle = 'rgba(' + Math.floor(shade) + ',' + Math.floor(shade * 0.9) + ',' + Math.floor(shade * 0.75) + ',0.12)';
      ctx.fillRect(nx, ny, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }

    // Column dividers (3-column newspaper)
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(640, 120); ctx.lineTo(640, 1000);
    ctx.moveTo(1280, 120); ctx.lineTo(1280, 1000);
    ctx.stroke();

    // Thick horizontal rules
    ctx.strokeStyle = 'rgba(26, 26, 26, 0.6)';
    ctx.lineWidth = 2.5;
    var rules = [100, 350, 620];
    for (var ri = 0; ri < rules.length; ri++) {
      ctx.beginPath();
      ctx.moveTo(60, rules[ri]);
      ctx.lineTo(1860, rules[ri]);
      ctx.stroke();
    }

    // Headline text blocks (large dark bars)
    ctx.fillStyle = 'rgba(26, 26, 26, 0.75)';
    ctx.font = 'bold italic 42px "Playfair Display", "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE LEAP THAT PUT EVERYTHING ON THE LINE', 960, 85);

    // Sub-headline
    ctx.font = 'bold italic 36px "Playfair Display", "Times New Roman", serif';
    ctx.fillText('A DECADE OF EXPERIENCE BROUGHT', 960, 660);
    ctx.fillText('TO EVERY ATHELETE', 960, 700);

    // Sidebar heading
    ctx.textAlign = 'right';
    ctx.font = 'bold italic 30px "Playfair Display", "Times New Roman", serif';
    ctx.fillText('Conditioning', 1800, 380);
    ctx.fillText('First Teams', 1800, 415);

    // Simulated body text lines across all columns
    ctx.fillStyle = 'rgba(40, 35, 28, 0.18)';
    ctx.textAlign = 'left';
    var colStarts = [80, 680, 1300];
    var colWidths = [520, 560, 500];
    for (var col = 0; col < 3; col++) {
      var startY = col === 0 ? 130 : (col === 1 ? 380 : 130);
      var endY = col === 1 ? 600 : 1000;
      for (var lineY = startY; lineY < endY; lineY += 18) {
        var lw = colWidths[col] * (0.6 + Math.random() * 0.4);
        ctx.fillRect(colStarts[col], lineY, lw, 3 + Math.random() * 2);
        // Word gaps
        for (var g = 0; g < 6; g++) {
          var gapX = colStarts[col] + Math.random() * lw;
          ctx.fillStyle = '#fcf1d5';
          ctx.fillRect(gapX, lineY, 8 + Math.random() * 20, 5);
          ctx.fillStyle = 'rgba(40, 35, 28, 0.18)';
        }
      }
    }

    // Image placeholders (dark rectangles where photos would be)
    ctx.fillStyle = 'rgba(60, 45, 30, 0.25)';
    ctx.strokeStyle = 'rgba(24, 24, 22, 0.7)';
    ctx.lineWidth = 2;
    // Left column image
    ctx.fillRect(80, 140, 200, 400);
    ctx.strokeRect(80, 140, 200, 400);
    // Center column image
    ctx.fillRect(680, 130, 540, 220);
    ctx.strokeRect(680, 130, 540, 220);
    // Right column image
    ctx.fillRect(1300, 600, 500, 400);
    ctx.strokeRect(1300, 600, 500, 400);
    // Bottom-left image
    ctx.fillRect(80, 700, 160, 280);
    ctx.strokeRect(80, 700, 160, 280);

    // Subtle age stains
    for (var s = 0; s < 8; s++) {
      var cx = Math.random() * 1920;
      var cy = Math.random() * 1080;
      var gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 60 + Math.random() * 100);
      gradient.addColorStop(0, 'rgba(180, 150, 100, 0.06)');
      gradient.addColorStop(1, 'rgba(180, 150, 100, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(cx - 120, cy - 120, 240, 240);
    }

    // Vignette
    var vignette = ctx.createRadialGradient(960, 540, 300, 960, 540, 1100);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(139, 69, 19, 0.12)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, 1920, 1080);

    var texture = new THREE.CanvasTexture(texCanvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    return texture;
  }

  // ─── APPLY TEXTURE TO ALL CUBES ───
  function applyTextureToCubes(texture) {
    for (var i = 0; i < COUNT; i++) {
      var col = i % COLS;
      var row = Math.floor(i / COLS);
      var cd = cubeData[i];

      var cubeTex = texture.clone();
      cubeTex.needsUpdate = true;
      cubeTex.offset.set(col / COLS, 1 - (row + 1) / ROWS);
      cubeTex.repeat.set(1 / COLS, 1 / ROWS);

      cd.frontMat.map = cubeTex;
      cd.frontMat.color.setHex(0xffffff);
      cd.frontMat.needsUpdate = true;
    }
    textureReady = true;
    needsRender = true;
  }

  // ─── CAPTURE SOURCE ELEMENT AS TEXTURE ───
  function captureSource(selector) {
    if (textureReady || captureInProgress) return; // Already textured (e.g. pre-applied above)
    captureInProgress = true;

    // On file:// protocol, html2canvas output is ALWAYS tainted by WebGL.
    // Skip it entirely to avoid black textures.
    var isFileProtocol = window.location.protocol === 'file:';

    var element = document.querySelector(selector);
    if (!element || typeof html2canvas === 'undefined' || isFileProtocol) {
      console.log('[ShardWave] Using procedural newspaper texture' + (isFileProtocol ? ' (file:// protocol)' : ''));
      applyTextureToCubes(createNewspaperTexture());
      captureInProgress = false;
      return;
    }

    html2canvas(element, {
      scale: window.devicePixelRatio || 2,
      useCORS: true,
      backgroundColor: '#fcf1d5',
      logging: false,
      onclone: function(doc) {
        var hole = doc.querySelector('.hole-punch');
        if (hole) hole.style.display = 'none';
      }
    }).then(function(capturedCanvas) {
      try {
        capturedTexture = new THREE.CanvasTexture(capturedCanvas);
        capturedTexture.minFilter = THREE.LinearFilter;
        capturedTexture.magFilter = THREE.LinearFilter;
        
        // Force an upload to detect taint early
        renderer.initTexture(capturedTexture);
        
        applyTextureToCubes(capturedTexture);
        captureInProgress = false;
        console.log('[ShardWave] Live texture captured & mapped to', COUNT, 'cubes');
      } catch (securityErr) {
        console.warn('[ShardWave] WebGL taint detected — using procedural texture');
        applyTextureToCubes(createNewspaperTexture());
        captureInProgress = false;
      }
    }).catch(function(err) {
      console.warn('[ShardWave] Capture failed — using procedural texture:', err);
      applyTextureToCubes(createNewspaperTexture());
      captureInProgress = false;
    });
  }

  // ─── PROGRESS DRIVER (0 → 1, scroll-driven) ───
  function setProgress(p) {
    progress = Math.max(0, Math.min(1, p));
    needsRender = true;

    // Canvas visibility — instantly visible when progress > 0
    if (progress > 0 && !isVisible) {
      canvas.style.opacity = '1';
      isVisible = true;
    } else if (progress <= 0 && isVisible) {
      canvas.style.opacity = '0';
      isVisible = false;
    }

    // Phase 1: 0.00 → 0.40  — Wave reveals cubes (slight separation)
    // Phase 2: 0.40 → 1.00  — Wave explodes

    var revealPhase = Math.min(1, Math.max(0, progress / 0.40));
    var explodePhase = Math.max(0, (progress - 0.40) / 0.60);

    for (var i = 0; i < COUNT; i++) {
      var cd = cubeData[i];
      var cube = cubes[i];

      // Cubes are always visible once progress > 0
      cube.visible = true;

      var waveDelay = cd.diag; // 0..1

      // ── REVEAL WAVE ──
      var localReveal = Math.max(0, Math.min(1, (revealPhase * 1.5 - waveDelay) / 0.5));
      var easedReveal = 1 - Math.pow(1 - localReveal, 2); // Ease out
      
      // ── EXPLODE WAVE ──
      var localExplode = Math.max(0, Math.min(1, (explodePhase * 1.5 - waveDelay) / 0.5));
      var easedExplode = 1 - Math.pow(1 - localExplode, 3); // Cubic ease out

      if (easedExplode > 0.001) {
        // Explode phase
        cube.position.set(
          cd.homeX + (cd.explodeX - cd.homeX) * easedExplode,
          cd.homeY + (cd.explodeY - cd.homeY) * easedExplode,
          cd.explodeZ * easedExplode
        );
        cube.rotation.set(
          cd.rotX * easedExplode,
          cd.rotY * easedExplode,
          cd.rotZ * easedExplode
        );
        var s = (1 - easedReveal * 0.05) * (1 - easedExplode * 0.35);
        cube.scale.set(s, s, s);
      } else if (easedReveal > 0.001) {
        // Reveal phase: separate slightly to show cube outlines
        cube.position.set(cd.homeX, cd.homeY, 0);
        cube.rotation.set(0, 0, 0);
        var s = 1 - easedReveal * 0.05; // Shrink by 5% to reveal gaps
        cube.scale.set(s, s, s);
      } else {
        // Home position: perfectly seamless
        cube.position.set(cd.homeX, cd.homeY, 0);
        cube.rotation.set(0, 0, 0);
        cube.scale.set(1, 1, 1);
      }
    }
  }

  // ─── RESIZE ───
  window.addEventListener('resize', function() {
    renderer.setSize(window.innerWidth, window.innerHeight);
    needsRender = true;
  });

  // ─── RENDER LOOP (only renders when dirty) ───
  function animate() {
    requestAnimationFrame(animate);
    if (needsRender) {
      renderer.render(scene, camera);
      needsRender = false;
    }
  }
  animate();

  // ─── PUBLIC API ───
  window.riftTransition = {
    setProgress: setProgress,
    getProgress: function() { return progress; },
    captureSource: captureSource
  };

  console.log('[ShardWave] Built', COUNT, 'seamless cubes — texture ' + (textureReady ? 'READY' : 'pending'));
})();
