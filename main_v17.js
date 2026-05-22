/**
 * main.js — Mo Brucelee Hero Section
 * Full Cinematic GSAP Animation Engine
 * 
 * Sequence:
 * 1. Preloader animation (counter + bar + text)
 * 2. Preloader exit (curtain reveal)
 * 3. Background blobs & line art fade in
 * 4. Headline scales/fades in (power4.out)
 * 5. Portrait rises from bottom (expo.out)
 * 6. UI elements stagger in (nav, signature, spec-box, side-tab)
 * 7. Continuous ambient animations (blob float, line art draw)
 * 8. Mouse-reactive parallax (portrait, headline, blobs)
 * 9. Film grain texture overlay
 * 10. Custom cursor
 * 11. Signature frame-by-frame writing animation
 */

(function () {
  'use strict';

  // ══════════════════════════════════════════════
  // FILM GRAIN GENERATOR
  // ══════════════════════════════════════════════
  function initGrain() {
    const canvas = document.getElementById('grain-overlay');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function renderGrain() {
      const w = canvas.width;
      const h = canvas.height;
      const imageData = ctx.createImageData(w, h);
      const data = imageData.data;

      for (let i = 0; i < data.length; i += 4) {
        const v = Math.random() * 255;
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 255;
      }

      ctx.putImageData(imageData, 0, 0);
      requestAnimationFrame(renderGrain);
    }

    renderGrain();
  }

  // ══════════════════════════════════════════════
  // CUSTOM CURSOR
  // ══════════════════════════════════════════════
  function initCursor() {
    // Only on desktop
    if (window.innerWidth < 768) return () => {};

    const fluidLayer = document.getElementById('fluid-layer');
    if (!fluidLayer) return () => {};

    let virtualMouse = { x: -1000, y: -1000 };
    let lastMouseX = virtualMouse.x;
    let lastMouseY = virtualMouse.y;
    let radiusMult = 0;
    
    let isAutonomous = true; // Auto-showcase defaults to true
    let idleTimeout;

    // Random sharp short strokes generator
    function launchAutoStroke() {
      if (!isAutonomous) return;
      
      // Shooting Star Generator: Starts completely off-screen and violently streaks across the center text
      const isLeftToRight = Math.random() > 0.5;
      const startX = isLeftToRight ? -300 : window.innerWidth + 300;
      const destX = isLeftToRight ? window.innerWidth + 300 : -300;
      
      const startY = (window.innerHeight / 2) + (Math.random() - 0.5) * 400;
      const destY = (window.innerHeight / 2) + (Math.random() - 0.5) * 400;

      // Teleport the virtual cursor to the starting edge bounds instantly 
      // This prevents dragging the fluid out of the idle position, forming a pure star streak
      virtualMouse.x = startX;
      virtualMouse.y = startY;
      
      gsap.to(virtualMouse, {
        x: destX,
        y: destY,
        duration: gsap.utils.random(0.5, 0.9), // Fast, intense shooting star burst
        ease: "power2.inOut",
        onComplete: () => {
          setTimeout(() => {
            if (isAutonomous) launchAutoStroke();
          }, gsap.utils.random(5000, 10000)); // 5-10 seconds rest time between strokes
        }
      });
    }

    // Launch showcase automatically after entry delay
    setTimeout(launchAutoStroke, 10000);

    // We store the exact mouse coordinates globally so the parallax engine can also use them
    window.mousePos = { x: virtualMouse.x, y: virtualMouse.y };

    // Initialize 5 trailing points directly onto variables
    let points = [];
    for (let i = 0; i < 5; i++) {
      points.push({ x: virtualMouse.x, y: virtualMouse.y });
    }

    // Base radii for the teardrop tail (massively scaled up surface area)
    const baseRadii = [200, 170, 140, 110, 80];

    document.addEventListener('mousemove', (e) => {
      // User touched mouse: instantly seize control back from autonomous mode
      isAutonomous = false;
      gsap.killTweensOf(virtualMouse);
      
      virtualMouse.x = e.clientX;
      virtualMouse.y = e.clientY;
      window.mousePos = { x: virtualMouse.x, y: virtualMouse.y };

      // After 10s (10000ms) of static idle, release control back to autonomous showcase mode
      clearTimeout(idleTimeout);
      idleTimeout = setTimeout(() => {
        isAutonomous = true;
        launchAutoStroke();
      }, 10000);
    });

    // Provide empty showCursor since visibility is now strictly mask-controlled instantly
    function showCursor() {}

    function updateCursor() {
      // Calculate cursor velocity (whether physical or autonomous) to drive radius expansion
      const dx = virtualMouse.x - lastMouseX;
      const dy = virtualMouse.y - lastMouseY;
      const vel = Math.sqrt(dx*dx + dy*dy);
      lastMouseX = virtualMouse.x;
      lastMouseY = virtualMouse.y;
      
      // If moving, expand to 1. If static, collapse to 0.
      const targetMult = vel > 1.5 ? 1 : 0;
      radiusMult += (targetMult - radiusMult) * 0.12;

      // Lead point strictly follows virtual mouse with moderate lag
      points[0].x += (virtualMouse.x - points[0].x) * 0.25;
      points[0].y += (virtualMouse.y - points[0].y) * 0.25;
      
      // Subsequent points mathematically follow the point directly ahead of them
      for (let i = 1; i < points.length; i++) {
        points[i].x += (points[i-1].x - points[i].x) * 0.45;
        points[i].y += (points[i-1].y - points[i].y) * 0.45;
      }

      // Sync computed coordinates and dynamic radii directly into the CSS custom properties
      points.forEach((p, i) => {
        fluidLayer.style.setProperty(`--x${i}`, `${p.x}px`);
        fluidLayer.style.setProperty(`--y${i}`, `${p.y}px`);
        fluidLayer.style.setProperty(`--r${i}`, `${baseRadii[i] * radiusMult}px`);
      });

      requestAnimationFrame(updateCursor);
    }

    updateCursor();
    return showCursor;
  }

  // ══════════════════════════════════════════════
  // SIGNATURE FRAME ANIMATION
  // ══════════════════════════════════════════════
  const SIGNATURE_TOTAL_FRAMES = 167;
  let signatureFrames = [];
  let signatureFramesLoaded = false;

  function preloadSignatureFrames() {
    return new Promise((resolve) => {
      let loaded = 0;
      for (let i = 1; i <= SIGNATURE_TOTAL_FRAMES; i++) {
        const img = new Image();
        const num = String(i).padStart(3, '0');
        img.src = `./frames/ffout${num}.gif`;
        img.onload = img.onerror = () => {
          loaded++;
          if (loaded === SIGNATURE_TOTAL_FRAMES) {
            signatureFramesLoaded = true;
            resolve();
          }
        };
        signatureFrames.push(img);
      }
    });
  }

  function playSignatureAnimation(canvasId = 'signature-canvas') {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !signatureFramesLoaded || signatureFrames.length === 0) return;
    const ctx = canvas.getContext('2d');
    
    // Dynamically lock internal canvas resolution to the exact aspect ratio of the raw GIF frames.
    // This prevents the stretching that happens when forced into a square.
    canvas.width = signatureFrames[0].naturalWidth;
    canvas.height = signatureFrames[0].naturalHeight;
    
    let currentFrame = 0;
    const interval = 16; // Approx 60hz base tick rate

    function drawFrame() {
      if (currentFrame >= SIGNATURE_TOTAL_FRAMES) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(signatureFrames[currentFrame], 0, 0, canvas.width, canvas.height);
      
      // Frame skipping: By jumping 5 frames per 60hz tick, we simulate ~300 FPS (10x original 30 FPS).
      currentFrame += 5;
      setTimeout(drawFrame, interval);
    }

    drawFrame();
  }

  // ══════════════════════════════════════════════
  // PRELOADER ANIMATION
  // ══════════════════════════════════════════════
  function runPreloader(onComplete) {
    const preloader = document.getElementById('preloader');
    const preloaderText = document.querySelector('.preloader-text');
    const preloaderBar = document.querySelector('.preloader-bar');
    const preloaderBarFill = document.querySelector('.preloader-bar-fill');
    const preloaderCounter = document.querySelector('.preloader-counter');

    if (!preloader) {
      onComplete();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        // Exit preloader
        const exitTl = gsap.timeline({
          onComplete: () => {
            preloader.style.display = 'none';
            onComplete();
          }
        });

        exitTl
          .to([preloaderText, preloaderBar, preloaderCounter], {
            opacity: 0,
            y: -20,
            duration: 0.4,
            stagger: 0.05,
            ease: 'power2.in'
          })
          .to(preloader, {
            yPercent: -100,
            duration: 0.9,
            ease: 'power4.inOut'
          }, '-=0.1');
      }
    });

    // Preloader entrance
    tl.to(preloaderText, {
      opacity: 1,
      duration: 0.5,
      ease: 'power2.out'
    })
    .to(preloaderBar, {
      opacity: 1,
      duration: 0.3,
      ease: 'power2.out'
    }, '-=0.2')
    .to(preloaderCounter, {
      opacity: 1,
      duration: 0.3,
      ease: 'power2.out'
    }, '-=0.2');

    // Counter animation
    const counterObj = { val: 0 };
    tl.to(counterObj, {
      val: 100,
      duration: 1.8,
      ease: 'power2.inOut',
      onUpdate: () => {
        const v = Math.round(counterObj.val);
        preloaderCounter.textContent = v + '%';
        preloaderBarFill.style.width = v + '%';
      }
    }, '-=0.3');

    // Pulse the text
    tl.to(preloaderText, {
      scale: 1.02,
      duration: 0.3,
      yoyo: true,
      repeat: 1,
      ease: 'power2.inOut'
    }, '-=0.6');
  }

  // ══════════════════════════════════════════════
  // HERO ENTRY TIMELINE
  // ══════════════════════════════════════════════
  function runHeroEntry() {
    const master = gsap.timeline({ defaults: { ease: 'power3.out' } });

    // STEP 1: Background blobs fade in + float up slightly
    // Removed bg-blob-1

    // STEP 2: Line art fades in
    master.to('#line-art', {
      opacity: 1,
      duration: 1.2,
      ease: 'power2.out'
    }, '-=1.0');

    // STEP 3: Headline types into existence letter by letter
    master.set('#hero-headline', { opacity: 1 });
    master.fromTo('.hero-letter', {
      opacity: 0,
      y: 20
    }, {
      opacity: 1,
      y: 0,
      duration: 0.08,
      stagger: 0.06,
      ease: 'power2.out'
    });

    // STEP 4: Portrait pops up from underneath after headline is done
    // Lifts him up by 13vh natively so his belly button is visible on page load!
    master.fromTo('#mo-portrait', {
      xPercent: -50,
      yPercent: -50,
      opacity: 0,
      scale: 0.9,
      y: 150
    }, {
      xPercent: -50,
      yPercent: -50,
      opacity: 1,
      scale: 0.85,
      y: "-13vh", // Resting state for Phase 1
      duration: 1.2,
      ease: 'expo.out'
    }, '+=0.1');

    // STEP 5: UI elements stagger in
    master.fromTo('#signature-logo', {
      opacity: 0,
      x: -30
    }, {
      opacity: 1,
      x: 0,
      duration: 0.8,
      ease: 'power3.out',
      onComplete: playSignatureAnimation
    }, '-=0.6');

    // Nav container becomes visible, then links stagger
    master.to('#hero-nav', {
      opacity: 1,
      duration: 0.1
    }, '-=0.7');

    // Scroll Down Icon pops in
    master.fromTo('#scroll-down-icon', {
      opacity: 0,
      y: -20
    }, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out'
    }, '-=0.5');

    master.fromTo('.nav-link', {
      opacity: 0,
      y: -15
    }, {
      opacity: 1,
      y: 0,
      duration: 0.6,
      stagger: 0.08,
      ease: 'power3.out'
    }, '-=0.6');

    master.fromTo('#spec-box', {
      opacity: 0,
      y: 30
    }, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out'
    }, '-=0.5');

    master.fromTo('#side-tab', {
      opacity: 0,
      x: 52
    }, {
      opacity: 1,
      x: 0,
      duration: 0.7,
      ease: 'power3.out'
    }, '-=0.5');

    return master;
  }

  // ══════════════════════════════════════════════
  // AMBIENT BLOB FLOAT ANIMATION
  // ══════════════════════════════════════════════
  function initAmbientAnimations() {
    // Blob 1: Slow organic float
    // Removed bg-blob-1

    // Line art subtle shimmer
    gsap.to('.line-path', {
      opacity: (i) => 0.15 + (i * 0.03),
      duration: 3,
      stagger: {
        each: 0.8,
        yoyo: true,
        repeat: -1
      },
      ease: 'sine.inOut'
    });

    // Segment 2 Organic Drift
    gsap.to('.seg2-flow-cluster', {
      x: 'random(-40, 40)',
      y: 'random(-40, 40)',
      rotation: 'random(-4, 4)',
      scale: 'random(0.95, 1.05)',
      duration: 'random(8, 12)',
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      repeatRefresh: true,
      transformOrigin: "50% 50%",
      stagger: 0.15
    });
  }

  // ══════════════════════════════════════════════
  // MOUSE-REACTIVE PARALLAX
  // ══════════════════════════════════════════════
  function initMouseParallax() {
    if (window.innerWidth < 768) return;

    const hero = document.getElementById('hero-section');
    if (!hero) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      // Normalize to -1 to 1
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    });

    function updateParallax() {
      // Smooth interpolation
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;

      // Portrait: subtle shift
      gsap.set('#mo-portrait', {
        xPercent: -50,
        x: currentX * -8
      });

      // Headline: opposite shift for depth
      gsap.set('#hero-headline', {
        x: currentX * 12,
        y: currentY * 8
      });

      // New Dynamic Background Patterns
      gsap.set('.dynamic-path-1', { x: currentX * 22, y: currentY * 18 });
      gsap.set('.dynamic-path-2', { x: currentX * -14, y: currentY * -10 });
      gsap.set('.dynamic-path-3', { x: currentX * 30, y: currentY * -20 });

      // Segment 2 Topographical Liquid Parallax
      gsap.utils.toArray('.seg2-flow-cluster').forEach((cluster, i) => {
        // Compute cascading depth per concentric cluster to simulate a 3D topographic terrain map
        const depth = (i + 1) * 6;
        gsap.set(cluster, {
          x: currentX * depth,
          y: currentY * depth,
        });
      });

      // Blobs: deeper shift for parallax depth
      // Removed bg-blob-1

      requestAnimationFrame(updateParallax);
    }

    updateParallax();
  }

  // ══════════════════════════════════════════════
  // HEADLINE TEXT SPLIT (Letter-level animation prep)
  // ══════════════════════════════════════════════
  function splitHeadlineLetters() {
    const headline = document.getElementById('hero-headline');
    if (!headline) return;

    const text = headline.textContent.trim();
    headline.textContent = '';

    text.split('').forEach((char) => {
      const span = document.createElement('span');
      span.textContent = char === ' ' ? '\u00A0' : char;
      span.style.display = 'inline-block';
      span.classList.add('hero-letter');
      headline.appendChild(span);
    });
  }

  // ══════════════════════════════════════════════
  // SCROLL TRANSITION ARCHITECTURE (SEGMENT 2)
  // ══════════════════════════════════════════════
  function initScrollTransition() {


    // 1) Prepare the giant signature canvas for the scroll physics (frames are preloaded)
    const giantCanvas = document.getElementById('giant-signature-canvas');
    let giantCtx = null;
    if (giantCanvas) {
      giantCtx = giantCanvas.getContext('2d');
      // Dimension locked to GIF resolution when frames are loaded
      if (signatureFrames.length > 0 && signatureFrames[0]) {
        giantCanvas.width = signatureFrames[0].naturalWidth;
        giantCanvas.height = signatureFrames[0].naturalHeight;
      }
    }
    const signaturePlayhead = { frame: 0 };

    // 2) Establish the Scroll Engine tied to the Window
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: "#master-pin",
        start: "top top",
        end: "+=30000",
        scrub: 1,      // 1-second physics lag behind the scrollwheel input
        pin: true,
      }
    });

    // ── PHASE 1: The Departure ──
    // Disable fluid tracking overlay visibility instantly as soon as we scroll
    tl.to('#fluid-layer', { opacity: 0, duration: 0.1 }, 0);
    
    // Smoothly evacuate the major Hero UI upwards into the void
    tl.to(['#hero-nav', '#hero-headline', '#spec-box', '#scroll-down-icon'], {
      y: -80,
      opacity: 0,
      stagger: 0.05,
      duration: 1.5,
      ease: "power2.in"
    }, 0);

    // Minimize the custom scroll thumb text by squashing its width down drastically
    tl.to('#side-tab', {
      width: 8,
      duration: 1.5,
      ease: "power3.out"
    }, 0);
    
    // Explicitly vanish the text so it cleanly disappears alongside the shrinking thumb
    tl.to('#side-tab-text', {
      opacity: 0,
      duration: 0.4,
      ease: "power2.out"
    }, 0);

    // Physically lock the dynamic frame proxy to exact percentage centers to safely support direct width/height manipulation
    gsap.set('#dynamic-border', { xPercent: -50, yPercent: -50 });

    // ── PHASE 2 & 3: The Constriction & Portrait Filter Shift ──
    // We statically clamp the hero background from full-viewport to a smaller, sharper box
    let cardWidth = 350;
    let cardHeight = 200;
    let topInset = (window.innerHeight - cardHeight) / 2;
    let leftInset = (window.innerWidth - cardWidth) / 2;

    // Compute exact scale so the card perfectly fills the viewport edge-to-edge
    const zoomScale = Math.max(window.innerWidth / cardWidth, window.innerHeight / cardHeight);

    tl.fromTo('#hero-section', 
      { clipPath: 'inset(0px 0px 0px 0px round 0px)' },
      {
        clipPath: `inset(${topInset}px ${leftInset}px ${topInset}px ${leftInset}px round 0px)`,
        duration: 4,
        ease: "power3.inOut"
      }, 1
    );

    // Physically bind the hidden picture frame underlay using strict width/height
    // Offset by 8px completely outside the clip-path bounds so the golden margin is permanently revealed
    const frameOffset = 16;
    tl.to('#dynamic-border', {
      width: `${cardWidth + frameOffset}px`,
      height: `${cardHeight + frameOffset}px`,
      duration: 4,
      ease: "power3.inOut"
    }, 1);

    tl.fromTo('#bg-canvas', 
      { filter: 'grayscale(0%)' },
      {
        filter: 'grayscale(100%)',
        duration: 4,
        ease: "power3.inOut"
      }, 1
    );

    // Slowly shrink the portrait physically into the tighter frame and desaturate to match the background
    tl.to('#mo-portrait', {
      scale: 0.5,
      y: "0px", // Keep it perfectly centered natively to prevent downward drift during zooms
      filter: "grayscale(100%)",
      duration: 4,
      ease: "power3.inOut"
    }, 1);


    // ── PHASE 4: Reveal Topographic 2nd Segment Data ──
    // Topo overlay fades to a sharp 0.4
    tl.to('#seg2-topo', { opacity: 0.4, duration: 2 }, 1.5);
    
    // Scale and fade the dual Marquees for a cinematic entrance
    tl.fromTo(['#marquee-top-wrapper', '#marquee-bottom-wrapper'], 
      { opacity: 0, scale: 1.15 }, 
      { opacity: 1, scale: 1, duration: 2, ease: "power2.out" }, 
    2);

    // Fade in Segment 2 absolute nav and signature
    tl.to('#seg2-nav', { opacity: 1, x: -20, duration: 1.5, ease: "power2.out" }, 3);

    // Activate the custom cursor when Segment 2 is fully revealed
    tl.to('#seg2-cursor-wrapper', { opacity: 1, duration: 0.5 }, 3);
    
    tl.to('#seg2-signature', { 
      opacity: 1, 
      duration: 1.5, 
      ease: "power2.out",
      onStart: () => {
        // Just draw the final frame so it matches the completed state of the hero section signature
        const sc = document.getElementById('seg2-signature-canvas');
        if (sc && signatureFramesLoaded && signatureFrames.length > 0) {
          sc.width = signatureFrames[0].naturalWidth;
          sc.height = signatureFrames[0].naturalHeight;
          const sCtx = sc.getContext('2d');
          sCtx.drawImage(signatureFrames[signatureFrames.length - 1], 0, 0, sc.width, sc.height);
        }
      }
    }, 3);

    // ── PHASE 5: The Giant Canvas Signature Scrub ──
    tl.to('#giant-signature-canvas', { opacity: 1, duration: 0.5 }, 4);
    
    // Use the ScrollTrigger timeline to organically animate a playhead object mapped to the Total Frames
    // The onUpdate hook manually re-paints the preloaded hardware canvas array perfectly synced strictly to scroll!
    if (giantCanvas && signatureFramesLoaded) {
      tl.to(signaturePlayhead, {
        frame: SIGNATURE_TOTAL_FRAMES - 1,
        snap: "frame",
        duration: 4.5,
        ease: "power1.inOut",
        onUpdate: () => {
          if (!signatureFrames[signaturePlayhead.frame]) return;
          
          giantCtx.clearRect(0, 0, giantCanvas.width, giantCanvas.height);
          giantCtx.drawImage(signatureFrames[signaturePlayhead.frame], 0, 0, giantCanvas.width, giantCanvas.height);
          
          // CSS feColorMatrix handles the transparency and coloring securely over the file:/// protocol offline.
        }
      }, 4);
    }

    // ── INFINITE MARQUEE LOOPS ──
    // Unbound entirely from the scroll trigger, looping natively continuously behind the structure
    gsap.fromTo('.seg2-marquee-top',
      { xPercent: -50 },
      { xPercent: 0, repeat: -1, duration: 35, ease: "none" }
    );
    
    gsap.to('.seg2-marquee-bottom', {
      xPercent: -50,
      repeat: -1,
      duration: 50,
      ease: "none"
    });

    // ══════════════════════════════════════════════
    // PHASE 6: The Departure from Segment 2
    // ══════════════════════════════════════════════
    // The giant signature gradually fades out as the transition begins
    tl.to('#giant-signature-canvas', { opacity: 0, duration: 3, ease: 'power2.inOut' }, 10);

    // Fade out Seg2 marquees, topo, nav, signature
    tl.to(['#marquee-top-wrapper', '#marquee-bottom-wrapper'], {
      opacity: 0,
      duration: 0.8,
      ease: "power2.in"
    }, 13);

    tl.to('#seg2-topo', { opacity: 0, duration: 0.8 }, 13);
    tl.to('#seg2-nav', { opacity: 0, duration: 0.6 }, 13);
    tl.to('#seg2-signature', { opacity: 0, duration: 0.6 }, 13);
    // Kept cursor visible for all subsequent sections


    // ══════════════════════════════════════════════
    // PHASE 7: True Physical Unroll Transition into Segment 3
    // ══════════════════════════════════════════════
    // We DO NOT fade out segment-2 or the hero elements. They get covered by the unravelling of the scroll.
    
    // 1. Prepare segment-3: clip to center line, fully visible
    tl.set('#segment-3', { zIndex: 105, opacity: 1, y: '0vh', clipPath: 'polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)' }, 10);
    
    // Set both newspaper rolls off-screen right, rotated diagonally
    tl.set(['#scroll-edge-left', '#scroll-edge-right'], { x: '100vw', xPercent: 0, rotation: 15, opacity: 1 }, 10);

    // 2. Rolls fly into the middle of the screen together to form one closed cylinder
    tl.to('#scroll-edge-left', { x: '50vw', xPercent: -100, rotation: 0, duration: 1.5, ease: "power4.out" }, 10);
    tl.to('#scroll-edge-right', { x: '50vw', xPercent: 0, rotation: 0, duration: 1.5, ease: "power4.out" }, 10);
    
    // 3. Rolls physically pull apart to unroll the paper!
    tl.to('#scroll-edge-left', { x: '0vw', xPercent: -100, duration: 2, ease: "power3.inOut" }, 11.5);
    tl.to('#scroll-edge-right', { x: '100vw', xPercent: 0, duration: 2, ease: "power3.inOut" }, 11.5);
    
    // As the rolls pull apart, segment-3 unclips from center outwards
    tl.to('#segment-3', { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 2, ease: "power3.inOut" }, 11.5);
    
    // 4. Hide the rolled edges after they leave the screen
    tl.set(['#scroll-edge-left', '#scroll-edge-right'], { opacity: 0 }, 13.5);

    // Disable pointer events on covered sections
    tl.set('#hero-section', { zIndex: 1, pointerEvents: 'none' }, 14.0);
    tl.set('#segment-2', { pointerEvents: 'none' }, 14.0);

    // 9. Draw Seg3 signature canvases on reveal
    tl.add(() => {
      ['seg3-signature-canvas', 'seg3-title-signature'].forEach(id => {
        const sc = document.getElementById(id);
        if (sc && signatureFramesLoaded && signatureFrames.length > 0) {
          sc.width = signatureFrames[0].naturalWidth;
          sc.height = signatureFrames[0].naturalHeight;
          const sCtx = sc.getContext('2d');
          sCtx.drawImage(signatureFrames[signatureFrames.length - 1], 0, 0, sc.width, sc.height);
        }
      });
    }, 12);

    // 10. All segment-3 content is fully visible immediately — no stagger animation
    
    // Independent image parallax triggers that listen to the segment-3 local scroll
    tl.add(() => {
      gsap.utils.toArray("#segment-3 .seg3-img-container img").forEach(img => {
        gsap.fromTo(img, 
          { scale: 1.1 }, 
          {
            scale: 1, 
            duration: 1.5,
            scrollTrigger: {
              trigger: img,
              scroller: "#segment-3",
              start: "top 80%"
            }
          }
        );
      });
    }, 13);
    
    // ══════════════════════════════════════════════
    // PHASE 8: Vertical Scroll (Newspaper Continuation)
    // ══════════════════════════════════════════════
    
    // 1. Prepare Segment 4 right below the viewport
    tl.set('#segment-4', { zIndex: 104, opacity: 1, y: '100vh' }, 14.8);

    // 2. Slide Segment 3 up, and Segment 4 up simultaneously to mimic native scrolling
    tl.to('#segment-3', { y: '-100vh', duration: 4, ease: 'none' }, 15);
    tl.to('#segment-4', { y: '0vh', duration: 4, ease: 'none' }, 15);
    
    // 3. Draw signature canvas on seg4 reveal
    tl.add(() => {
      const sc = document.getElementById('seg4-signature-canvas');
      if (sc && signatureFramesLoaded && signatureFrames.length > 0) {
        sc.width = signatureFrames[0].naturalWidth;
        sc.height = signatureFrames[0].naturalHeight;
        const sCtx = sc.getContext('2d');
        sCtx.drawImage(signatureFrames[signatureFrames.length - 1], 0, 0, sc.width, sc.height);
      }
      console.log('[Mo Brucelee] Timeline Part 2 — Revealed via Vertical Scroll.');
    }, 15);

    // 4. Clean up visibility to save performance
    tl.set('#segment-3', { opacity: 0, pointerEvents: 'none' }, 19);
    tl.set('#segment-4', { zIndex: 106 }, 19);

    // ══════════════════════════════════════════════
    // PHASE 9: "Elemental Explosion" — Native DOM Shatter Transition
    // ══════════════════════════════════════════════

    // 1. Prepare Segment 4 to allow elements to slide off-screen
    tl.set('#segment-4', {
      overflow: 'visible' 
    }, 19.0);

    // 2. Prepare Segment 5 (Vault) underneath, ready to be revealed
    tl.set('#segment-5', { 
      opacity: 1, 
      zIndex: 103, // Must be strictly behind Segment 4 (104), but above Segment 2 (5)
      y: '0vh',  // Sit directly underneath
      scale: 1,
      clipPath: 'none',
      webkitClipPath: 'none'
    }, 19.5);

    // 2.5 Draw signature canvas on seg5 reveal
    tl.add(() => {
      const sc = document.getElementById('seg5-signature-canvas');
      if (sc && signatureFramesLoaded && signatureFrames.length > 0) {
        sc.width = signatureFrames[0].naturalWidth;
        sc.height = signatureFrames[0].naturalHeight;
        const sCtx = sc.getContext('2d');
        sCtx.drawImage(signatureFrames[signatureFrames.length - 1], 0, 0, sc.width, sc.height);
      }
    }, 19.5);

    // 3. Prepare the Bottom Scroll Edge
    tl.set('#scroll-edge-bottom', { y: '0vh', opacity: 1 }, 19.5);

    // Explicitly prepare Segment 4 for the closing clip-path (starts fully visible)
    tl.set('#segment-4', {
      clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
      webkitClipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
      zIndex: 104
    }, 19.5);

    // 4. The Scroll Rolls Upwards (20.0 to 23.0)
    // The bottom cylinder rolls up to the top of the screen
    tl.to('#scroll-edge-bottom', { y: '-100vh', duration: 3.0, ease: "power2.inOut" }, 20.0);
    
    // The paper's bottom edge clips upwards in sync with the cylinder
    tl.to('#segment-4', { 
      clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)', 
      webkitClipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)', 
      duration: 3.0, 
      ease: "power2.inOut" 
    }, 20.0);

    // 5. Cleanup Segment 4 and reset edge
    tl.set('#segment-4', { opacity: 0 }, 23.5);
    tl.set('#scroll-edge-bottom', { opacity: 0 }, 23.5);

    // 6. Vault Elements Entrance Animation
    // Animate the card and certificates precisely as the cylinder rolls over their position
    // Cylinder rolls from 20.0 to 23.0. At 21.5, the center of the screen is revealed.
    tl.fromTo('.legendary-card-wrapper', 
      { scale: 0.8, opacity: 0 }, 
      { scale: 1, opacity: 1, duration: 1.2, ease: 'back.out(1.5)' }, 
      21.0
    );

    tl.fromTo('#segment-5 .left-stack .gold-logo-wrapper', 
      { x: -80, opacity: 0 },
      { x: 0, opacity: 1, duration: 1.0, stagger: 0.15, ease: 'back.out(1.2)' }, 
      21.5
    );

    tl.fromTo('#segment-5 .right-stack .gold-logo-wrapper', 
      { x: 80, opacity: 0 },
      { x: 0, opacity: 1, duration: 1.0, stagger: 0.15, ease: 'back.out(1.2)' }, 
      21.5
    );

    // ══════════════════════════════════════════════════════════════
    // PHASE A: Certificate Collapse (t=24.0 → t=25.5)
    // Certificates slide inward and disappear into the center card
    // ══════════════════════════════════════════════════════════════

    // Left stack slides right and fades
    tl.to('#segment-5 .left-stack .gold-logo-wrapper', {
      x: 400,
      opacity: 0,
      scale: 0.3,
      duration: 1.5,
      stagger: 0.1,
      ease: 'power3.in'
    }, 24.0);

    // Right stack slides left and fades
    tl.to('#segment-5 .right-stack .gold-logo-wrapper', {
      x: -400,
      opacity: 0,
      scale: 0.3,
      duration: 1.5,
      stagger: 0.1,
      ease: 'power3.in'
    }, 24.0);

    // Hide only the certificate columns, NOT the container (Brucelee card lives there)
    tl.set('.credentials-column', { opacity: 0, pointerEvents: 'none' }, 25.5);

    // ══════════════════════════════════════════════════════════════
    // PHASE B: Unified Carousel Entrance (t=25.5 → t=27.5)
    // 4 cards come out from behind the golden brucelee card (2 left, 2 right).
    // ══════════════════════════════════════════════════════════════

    const allCards = gsap.utils.toArray('.legendary-card-wrapper, .athlete-card, .platinum-card');
    const totalCards = allCards.length; // exactly 12 cards (1 golden + 10 athletes + 1 platinum)

    // Helper: compute position for an athlete card based on current scroll step
    // The deck shifts by 1 card per step to the left.
    function getCardProps(index, step) {
      let relIndex = (index - step) % totalCards;
      if (relIndex < 0) relIndex += totalCards;

      if (relIndex === 0) {
        return { x: 0, y: -25, scale: 1.15, opacity: 1, zIndex: 50, rotateZ: 0, filter: "brightness(1) blur(0px) drop-shadow(0px 15px 35px rgba(212, 176, 122, 0.7))", pointerEvents: "auto" }; // Center (Main Focus)
      } else if (relIndex === 1) {
        return { x: 260, y: 12, scale: 0.95, opacity: 1, zIndex: 49, rotateZ: 5, filter: "brightness(0.6) blur(2px) drop-shadow(0px 0px 0px rgba(212, 176, 122, 0))", pointerEvents: "none" }; // Near Right
      } else if (relIndex === 2) {
        return { x: 480, y: 24, scale: 0.9, opacity: 1, zIndex: 48, rotateZ: 10, filter: "brightness(0.4) blur(4px) drop-shadow(0px 0px 0px rgba(212, 176, 122, 0))", pointerEvents: "none" }; // Far Right
      } else if (relIndex === totalCards - 1) {
        return { x: -260, y: 12, scale: 0.95, opacity: 1, zIndex: 49, rotateZ: -5, filter: "brightness(0.6) blur(2px) drop-shadow(0px 0px 0px rgba(212, 176, 122, 0))", pointerEvents: "none" }; // Near Left
      } else if (relIndex === totalCards - 2) {
        return { x: -480, y: 24, scale: 0.9, opacity: 1, zIndex: 48, rotateZ: -10, filter: "brightness(0.4) blur(4px) drop-shadow(0px 0px 0px rgba(212, 176, 122, 0))", pointerEvents: "none" }; // Far Left
      } else if (relIndex >= 3 && relIndex <= 5) {
        return { x: 1200, y: 20, scale: 0.6, opacity: 0, zIndex: 30, rotateZ: 0, filter: "brightness(0.2) blur(6px) drop-shadow(0px 0px 0px rgba(212, 176, 122, 0))", pointerEvents: "none" }; // Off-screen Right
      } else {
        return { x: -1200, y: 20, scale: 0.6, opacity: 0, zIndex: 30, rotateZ: 0, filter: "brightness(0.2) blur(6px) drop-shadow(0px 0px 0px rgba(212, 176, 122, 0))", pointerEvents: "none" }; // Off-screen Left
      }
    }

    // Initial state: ALL athlete cards start COMPLETELY BEHIND the Golden Card in the center
    allCards.forEach((card, i) => {
      // Apply exact mathematical centering 
      gsap.set(card, { left: "50%", top: "50%", xPercent: -50, yPercent: -50 });
      if (i !== 0) { // Keep Golden Card as is (it's already at x:0, scale:1)
        gsap.set(card, { x: 0, y: 0, scale: 0.6, opacity: 0, zIndex: 30, rotateZ: 0 });
      }
    });

    const platinumIdx = allCards.length - 1; // last card (index 11)
    const goldenIdx = 0;
    const offScreenProps = { x: 1200, y: 20, scale: 0.6, opacity: 0, zIndex: 30, rotateZ: 0, filter: "brightness(0.2) blur(6px) drop-shadow(0px 0px 0px rgba(212, 176, 122, 0))", pointerEvents: "none" };

    // Animate the initial 4 cards fanning out from the center
    allCards.forEach((card, i) => {
      // Step 0 is the initial fan-out layout
      const props = getCardProps(i, 0);
      const startTime = 25.5 + (i * 0.05);

      // Keep platinum card completely hidden during fan-out
      if (i === platinumIdx) {
        tl.to(card, {
          ...offScreenProps,
          duration: 1.5,
          ease: 'power3.out',
        }, startTime);
      } else {
        tl.to(card, {
          x: props.x,
          y: props.y,
          scale: props.scale,
          opacity: props.opacity,
          zIndex: props.zIndex,
          rotation: props.rotateZ,
          filter: props.filter,
          pointerEvents: props.pointerEvents,
          duration: 1.5,
          ease: 'power3.out',
        }, startTime);
      }
    });

    // ══════════════════════════════════════════════════════════════
    // PHASE C: Scroll-Driven Shift-by-1 Sequence (t=28.0 → t=37.0)
    // ══════════════════════════════════════════════════════════════

    const swipeStart = 28.0;
    // 11 scroll steps: ends with platinum card in center
    const totalSteps = 11; 
    const swipeDuration = 9.0 / totalSteps; // Spread evenly across remaining time

    for (let step = 1; step <= totalSteps; step++) {
      const t = swipeStart + ((step - 1) * swipeDuration);

      allCards.forEach((card, i) => {
        const props = getCardProps(i, step);

        // Keep platinum hidden until it's about to enter from the right (step >= 9)
        if (i === platinumIdx && step < 9) {
          tl.to(card, {
            ...offScreenProps,
            duration: swipeDuration,
            ease: 'power2.inOut'
          }, t);
          return;
        }

        tl.to(card, {
          x: props.x,
          y: props.y,
          scale: props.scale,
          opacity: props.opacity,
          zIndex: props.zIndex,
          rotation: props.rotateZ,
          filter: props.filter,
          pointerEvents: props.pointerEvents,
          duration: swipeDuration,
          ease: 'power2.inOut'
        }, t);
      });
    }

    // Auto-trigger onboarding overlay when the user scrolls past the last card
    tl.add(() => {
      if (tl.scrollTrigger && tl.scrollTrigger.direction > 0) {
        if (typeof window.openOnboarding === 'function') {
          window.openOnboarding();
        }
      }
    }, 37.0);
  }

  // ══════════════════════════════════════════════
  // VAULT 3D INTERACTIONS
  // ══════════════════════════════════════════════
  function initVaultInteractions() {
    const vaultElements = document.querySelectorAll('.legendary-card-wrapper, .gold-logo-wrapper, .athlete-card');
    
    vaultElements.forEach(el => {
      // Set initial perspective on the element
      gsap.set(el, { transformPerspective: 1000, transformStyle: "preserve-3d" });

      const isCard = el.classList.contains('legendary-card-wrapper') || el.classList.contains('athlete-card');

      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left; 
        const y = e.clientY - rect.top;  
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Max rotation 15 degrees
        const rotateX = ((y - centerY) / centerY) * -15; 
        const rotateY = ((x - centerX) / centerX) * 15;

        gsap.to(el, {
          rotateX: rotateX,
          rotateY: rotateY,
          scale: isCard ? 1 : 1.15,
          z: 50,
          duration: 0.4,
          ease: "power2.out",
          overwrite: "auto"
        });
      });

      el.addEventListener('mouseleave', () => {
        gsap.to(el, {
          rotateX: 0,
          rotateY: 0,
          scale: 1,
          z: 0,
          duration: 0.8,
          ease: "elastic.out(1, 0.4)",
          overwrite: "auto"
        });
      });
    });
  }

  // ══════════════════════════════════════════════
  // MASTER INIT
  // ══════════════════════════════════════════════
  function init() {
    gsap.registerPlugin(ScrollTrigger);

    // Force scroll to top on every page load to prevent Chrome from restoring
    // a previous scroll position, which would cause ScrollTrigger's pinned
    // timeline to apply partial transforms (shifting everything upward)
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    // Initialize grain texture
    initGrain();

    // Initialize custom cursor
    const showCursor = initCursor();

    // Initialize portrait particles
    initPortraitParticles();

    // Initialize Vault Reactive Elements
    initVaultInteractions();
    
    // ══════════════════════════════════════════════
    // CONTINUOUS BACKGROUND FLUCTUATION
    // ══════════════════════════════════════════════
    const bgCanvas = document.getElementById('bg-canvas');
    const fluidLayer = document.getElementById('fluid-layer');
    
    // Apply endless, organic drifting to ALL blob and line elements across both layers
    // The fluid layer's SVG clones are already baked into the HTML with gold strokes
    const allBgs = gsap.utils.toArray('.blob-shape, .line-path');

    allBgs.forEach((el) => {
      gsap.to(el, {
        x: 'random(-50, 50)',
        y: 'random(-50, 50)',
        rotation: 'random(-8, 8)',
        scale: 'random(0.92, 1.08)',
        duration: 'random(6, 14)',
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        repeatRefresh: true,
        transformOrigin: "50% 50%"
      });
    });

    // Split headline into letters for animation
    splitHeadlineLetters();

    // Preload signature frames
    preloadSignatureFrames();

    // Run preloader, then hero entry
    runPreloader(() => {
      // Hero entry sequence
      const heroTimeline = runHeroEntry();

      heroTimeline.eventCallback('onComplete', () => {
        // Start ambient animations after entry completes
        initAmbientAnimations();

        // Start mouse parallax
        initMouseParallax();

        // Show custom cursor
        if (showCursor) showCursor();

        // ── INIT PHASE 2 SCROLL SEQUENCE ──
        initScrollTransition();

        // ── INIT CUSTOM SCROLL THUMB ──
        // Animates the TRANSFORM NOW bar down the length of the viewport exactly proportionally to the max scroll depth
        gsap.to('#side-tab', {
          y: () => window.innerHeight - document.getElementById('side-tab').offsetHeight,
          ease: "none",
          scrollTrigger: {
            trigger: document.body,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true
          }
        });

        console.log('[Mo Brucelee] Hero Section — Fully Loaded & Animated.');
        
        // ── INIT ONBOARDING OVERLAY ──
        initOnboardingOverlay();
      });
    });
  }

  // ══════════════════════════════════════════════
  // ONBOARDING OVERLAY INTEGRATION
  // ══════════════════════════════════════════════
  function initOnboardingOverlay() {
    const overlay = document.getElementById('onboarding-overlay');
    if (!overlay) return;

    const iframe = overlay.querySelector('iframe');

    function openOnboarding() {
      // Safeguard: Do not re-open or reload iframe if it's already active/visible
      if (overlay.style.display === 'block') return;

      if (iframe) {
        iframe.src = './onboarding.html';
      }
      gsap.killTweensOf(overlay);
      gsap.set(overlay, { display: 'block', opacity: 0 });
      gsap.to(overlay, {
        opacity: 1,
        duration: 0.6,
        ease: 'power2.out'
      });
    }

    function closeOnboarding() {
      gsap.killTweensOf(overlay);
      gsap.to(overlay, {
        opacity: 0,
        duration: 0.5,
        ease: 'power2.inOut',
        onComplete: () => {
          gsap.set(overlay, { display: 'none' });
          if (iframe) {
            iframe.src = 'about:blank';
          }
        }
      });
    }

    // Expose functions globally to support GSAP ScrollTrigger timeline callbacks
    window.openOnboarding = openOnboarding;
    window.closeOnboarding = closeOnboarding;

    // Bind click events
    const platinumCard = document.querySelector('.platinum-card');
    if (platinumCard) {
      platinumCard.addEventListener('click', openOnboarding);
    }

    const sideTab = document.getElementById('side-tab');
    if (sideTab) {
      sideTab.style.cursor = 'pointer';
      sideTab.addEventListener('click', openOnboarding);
    }

    // Listen to message from iframe
    window.addEventListener('message', (event) => {
      if (event.data && event.data.action === 'closeOnboarding') {
        closeOnboarding();
      }
    });
  }

  // Wait for DOM and all assets
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // ── SEGMENT 2 CUSTOM CURSOR TRACKING LOGIC ──
  let cMouseX = window.innerWidth / 2;
  let cMouseY = window.innerHeight / 2;
  let tRingX = cMouseX;
  let tRingY = cMouseY;
  
  window.addEventListener('mousemove', (e) => {
    cMouseX = e.clientX;
    cMouseY = e.clientY;
    const dot = document.getElementById('seg2-cursor-dot');
    if (dot) {
      dot.style.left = cMouseX + 'px';
      dot.style.top = cMouseY + 'px';
    }
  });

  function renderSeg2Cursor() {
    // Apply highly smoothed lerp physics to the trailing ring for that cinematic UI drag
    tRingX += (cMouseX - tRingX) * 0.15;
    tRingY += (cMouseY - tRingY) * 0.15;
    const ring = document.getElementById('seg2-cursor-ring');
    if (ring) {
      ring.style.left = tRingX + 'px';
      ring.style.top = tRingY + 'px';
    }
    requestAnimationFrame(renderSeg2Cursor);
  }
  renderSeg2Cursor();

  // Activate hover physics for all interactive elements to make the cursor 'reactive'
  document.querySelectorAll('a, button, .hover-scale, .gold-logo-wrapper, .timeline-item, .cert-thumb, .seg3-img-container, .seg4-img-container, .seg3-text, .seg4-text').forEach(el => {
    el.addEventListener('mouseenter', () => {
      const dot = document.getElementById('seg2-cursor-dot');
      const ring = document.getElementById('seg2-cursor-ring');
      if (dot) dot.style.transform = 'translate(-50%, -50%) rotate(90deg) scale(0.8)';
      if (ring) {
        ring.style.width = '64px';
        ring.style.height = '64px';
        ring.style.backgroundColor = 'rgba(212, 176, 122, 0.15)';
      }
    });
    
    el.addEventListener('mouseleave', () => {
      const dot = document.getElementById('seg2-cursor-dot');
      const ring = document.getElementById('seg2-cursor-ring');
      if (dot) dot.style.transform = 'translate(-50%, -50%) rotate(0deg) scale(1)';
      if (ring) {
        ring.style.width = '44px';
        ring.style.height = '44px';
        ring.style.backgroundColor = 'transparent';
      }
    });
  });

  // ══════════════════════════════════════════════
  // PORTRAIT PARTICLES (Segment 3)
  // ══════════════════════════════════════════════
  function initPortraitParticles() {
    const canvas = document.getElementById('portrait-particles');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let width, height;
    let lines = [];
    let mouse = { x: -1000, y: -1000 };

    function resize() {
      // Use offsetWidth/Height so it matches the container perfectly
      width = canvas.parentElement.offsetWidth;
      height = canvas.parentElement.offsetHeight;
      canvas.width = width;
      canvas.height = height;
      initLines();
    }

    class Point {
      constructor(x, y) {
        this.baseX = x;
        this.baseY = y;
        this.x = x;
        this.y = y;
        this.angle = x * 0.01 + y * 0.02; // Staggered phase for organic wave flow
        this.speed = 0.02;
      }
      
      update() {
        // Natural flowing wave motion
        this.angle += this.speed;
        let targetY = this.baseY + Math.sin(this.angle) * 12;
        let targetX = this.baseX + Math.cos(this.angle) * 8;
        
        // Mouse interaction (repel)
        if (mouse.x !== -1000) {
          const rect = canvas.getBoundingClientRect();
          const mx = mouse.x - rect.left;
          const my = mouse.y - rect.top;
          
          let dx = mx - this.x;
          let dy = my - this.y;
          let distance = Math.hypot(dx, dy);
          let maxDistance = 100;
          
          if (distance < maxDistance) {
            let force = (maxDistance - distance) / maxDistance;
            // Push away from mouse
            targetX -= (dx / distance) * force * 35;
            targetY -= (dy / distance) * force * 35;
          }
        }
        
        // Smooth interpolation
        this.x += (targetX - this.x) * 0.1;
        this.y += (targetY - this.y) * 0.1;
      }
    }

    function initLines() {
      lines = [];
      const numLines = 26; // Number of horizontal lines behind him
      const pointsPerLine = Math.floor(width / 35); // Resolution of the curves
      
      for (let i = 0; i < numLines; i++) {
        let linePoints = [];
        let yPos = (height / (numLines + 1)) * (i + 1);
        for (let j = 0; j <= pointsPerLine; j++) {
          let xPos = (width / pointsPerLine) * j;
          linePoints.push(new Point(xPos, yPos));
        }
        lines.push(linePoints);
      }
    }

    function animate() {
      // Clear canvas entirely for crisp lines
      ctx.clearRect(0, 0, width, height);
      
      // Draw smooth flowing lines
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(124, 53, 36, 0.45)'; // Dark red #7C3524 with opacity
      
      for (let i = 0; i < lines.length; i++) {
        let line = lines[i];
        
        ctx.beginPath();
        ctx.moveTo(line[0].x, line[0].y);
        
        for (let j = 0; j < line.length; j++) {
          line[j].update();
          
          if (j > 0) {
            // Smooth bezier curve connecting points
            let xc = (line[j - 1].x + line[j].x) / 2;
            let yc = (line[j - 1].y + line[j].y) / 2;
            ctx.quadraticCurveTo(line[j - 1].x, line[j - 1].y, xc, yc);
          }
        }
        // Connect to the final point
        ctx.lineTo(line[line.length - 1].x, line[line.length - 1].y);
        ctx.stroke();
      }
      
      requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      mouse.x = e.x;
      mouse.y = e.y;
    });
    canvas.parentElement.addEventListener('mouseleave', () => {
      mouse.x = -1000;
      mouse.y = -1000;
    });
    
    resize();
    animate();
  }

})();
