(() => {
  // Inject minimal styles for recruiter mode & command palette items without altering styles.css
  const extraStyle = document.createElement('style');
  extraStyle.textContent = `
    .bounce-card, .hobby-card {
      transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s, border-color 0.3s;
    }
    .playing.paused .greenline {
      animation-play-state: paused !important;
      transform: scaleY(0.2);
    }
    .play-btn.playing {
      color: var(--spotify-green);
    }
    .command-item {
      width: 100%;
      text-align: left;
      background: transparent;
      border: 1px solid transparent;
      color: #ffffff;
      font-family: var(--font-sans);
      font-size: 0.9rem;
      padding: 10px 12px;
      border-radius: 8px;
      cursor: pointer;
      display: block;
    }
    .command-item:hover,
    .command-item.active {
      background: rgba(115, 23, 207, 0.22);
      border-color: rgba(115, 23, 207, 0.55);
    }
    body.recruiter-mode .canvas-cont,
    body.recruiter-mode #particles-container,
    body.recruiter-mode .music-player-container,
    body.recruiter-mode .typing-cursor {
      display: none !important;
    }
    body.recruiter-mode .section {
      padding: 72px 5% !important;
      min-height: auto !important;
    }
    body.recruiter-mode .bounce-cards-container,
    body.recruiter-mode .hobby-cards-container {
      display: flex !important;
      flex-wrap: wrap !important;
      justify-content: center !important;
      align-items: stretch !important;
      gap: 18px !important;
      height: auto !important;
      max-width: 100% !important;
      margin-left: auto !important;
      margin-right: auto !important;
      padding-bottom: 0 !important;
    }
    body.recruiter-mode .bounce-card,
    body.recruiter-mode .hobby-card {
      position: relative !important;
      transform: none !important;
      scale: 1 !important;
      z-index: 1 !important;
    }
  `;
  document.head.appendChild(extraStyle);

  // 1. Card Fanning (Projects & Hobbies)
  const bounceCards = Array.from(document.querySelectorAll('#bounceCards .bounce-card'));
  const hobbyCards = Array.from(document.querySelectorAll('#hobbyCards .hobby-card'));

  function getCardConfigs(isMobile) {
    if (isMobile) {
      return {
        bounce: [
          { rot: 5, x: -34, z: 3 },
          { rot: 0, x: 0, z: 2 },
          { rot: -5, x: 34, z: 1 }
        ],
        hobby: [
          { rot: -4, x: -30, z: 3 },
          { rot: -1, x: 0, z: 2 },
          { rot: 4, x: 30, z: 1 }
        ]
      };
    }
    return {
      bounce: [
        { rot: 10, x: -120, z: 3 },
        { rot: 0, x: 0, z: 2 },
        { rot: -8, x: 100, z: 1 }
      ],
      hobby: [
        { rot: -8, x: -80, z: 3 },
        { rot: -2, x: -20, z: 2 },
        { rot: 5, x: 60, z: 1 }
      ]
    };
  }

  function applyRestTransforms() {
    if (document.body.classList.contains('recruiter-mode')) return;
    const isMobile = window.innerWidth <= 768;
    const cfg = getCardConfigs(isMobile);

    bounceCards.forEach((card, i) => {
      const c = cfg.bounce[i];
      if (!c) return;
      card.style.transform = `rotate(${c.rot}deg) translate(${c.x}px)`;
      card.style.scale = '1';
      card.style.zIndex = String(c.z);
    });

    hobbyCards.forEach((card, i) => {
      const c = cfg.hobby[i];
      if (!c) return;
      card.style.transform = `rotate(${c.rot}deg) translate(${c.x}px)`;
      card.style.scale = '1';
      card.style.zIndex = String(c.z);
    });
  }

  bounceCards.forEach((card, idx) => {
    card.addEventListener('mouseenter', () => {
      if (document.body.classList.contains('recruiter-mode')) return;
      const isMobile = window.innerWidth <= 768;
      const cfg = getCardConfigs(isMobile).bounce;
      bounceCards.forEach((other, j) => {
        const c = cfg[j];
        if (j === idx) {
          other.style.transform = `rotate(0deg) translate(${c.x}px) scale(1.06)`;
          other.style.zIndex = '10';
        } else {
          const push = j < idx ? -25 : 25;
          other.style.transform = `rotate(${c.rot}deg) translate(${c.x + push}px)`;
          other.style.zIndex = String(c.z);
        }
      });
    });

    card.addEventListener('mouseleave', applyRestTransforms);

    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      selectTimelineProject(idx);
    });
  });

  hobbyCards.forEach((card, idx) => {
    card.addEventListener('mouseenter', () => {
      if (document.body.classList.contains('recruiter-mode')) return;
      const isMobile = window.innerWidth <= 768;
      const cfg = getCardConfigs(isMobile).hobby;
      hobbyCards.forEach((other, j) => {
        const c = cfg[j];
        if (j === idx) {
          other.style.transform = `translate(${c.x}px, 0px) scale(1.15)`;
          other.style.zIndex = '10';
        } else {
          const push = j < idx ? -45 : 65;
          other.style.transform = `translate(${c.x + push}px, 0px) rotate(${c.rot}deg) scale(0.92)`;
          other.style.zIndex = '5';
        }
      });
    });

    card.addEventListener('mouseleave', applyRestTransforms);
  });

  window.addEventListener('resize', applyRestTransforms);
  applyRestTransforms();

  // 2. Build Timeline Tabs & Impact Snapshot
  const timelineProjects = [
    {
      title: 'Orbit-AI 2.0 Impact Snapshot',
      summary: 'Converts natural-language goals into structured task DAGs with multi-agent execution.',
      metrics: ['Google ADK + Gemini', 'DAG task orchestration', 'Human-in-the-loop gates'],
      next: [
        'Add real-time DAG progress visualization in the Streamlit dashboard.',
        'Expand deterministic Python and Pandas data analysis tools.',
        'Support persistent mission replay and benchmark metrics.'
      ],
      visibleIndices: [0, 1]
    },
    {
      title: 'ScamShield Impact Snapshot',
      summary: 'AI-powered scam analysis for suspicious messages and screenshots using Gemini.',
      metrics: ['Message + image analysis', 'Heuristic risk scoring', 'FastAPI + Python'],
      next: [
        'Add browser extension support for instant phishing link checks.',
        'Support multi-language scam pattern detection.',
        'Export shareable safety reports for users.'
      ],
      visibleIndices: [2, 3]
    },
    {
      title: 'Forest Adventure Impact Snapshot',
      summary: 'A Python 3 adventure game featuring both CLI and Tkinter GUI editions.',
      metrics: ['CLI + Tkinter GUI', 'Monster combat system', 'Score & health tracking'],
      next: [
        'Add save/load game state persistence.',
        'Introduce inventory items, power-ups, and boss encounters.',
        'Add sound effects and animated Tkinter sprites.'
      ],
      visibleIndices: [4, 5]
    }
  ];

  const timelineTabs = Array.from(document.querySelectorAll('#timelineTabs .timeline-tab'));
  const timelineItems = Array.from(document.querySelectorAll('#timelineTrack .timeline-item'));
  const impactTitle = document.getElementById('impact-title');
  const impactSummary = document.getElementById('impact-summary');
  const impactMetrics = [
    document.getElementById('impact-metric-1'),
    document.getElementById('impact-metric-2'),
    document.getElementById('impact-metric-3')
  ];
  const impactNext = [
    document.getElementById('impact-next-1'),
    document.getElementById('impact-next-2'),
    document.getElementById('impact-next-3')
  ];

  function selectTimelineProject(index) {
    const data = timelineProjects[index];
    if (!data) return;

    timelineTabs.forEach((tab, i) => {
      tab.classList.toggle('active', i === index);
    });

    bounceCards.forEach((card, i) => {
      card.classList.toggle('synced-active', i === index);
    });

    if (impactTitle) impactTitle.textContent = data.title;
    if (impactSummary) impactSummary.textContent = data.summary;
    impactMetrics.forEach((el, i) => {
      if (el && data.metrics[i]) el.textContent = data.metrics[i];
    });
    impactNext.forEach((el, i) => {
      if (el && data.next[i]) el.textContent = data.next[i];
    });

    timelineItems.forEach((item, i) => {
      item.hidden = !data.visibleIndices.includes(i);
    });
  }

  timelineTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => selectTimelineProject(idx));
  });

  // 3. Recruiter Mode Toggle
  const recruiterToggle = document.getElementById('recruiter-toggle');
  function setRecruiterMode(enabled) {
    document.body.classList.toggle('recruiter-mode', enabled);
    if (recruiterToggle) {
      recruiterToggle.textContent = enabled ? 'Recruiter Mode: On' : 'Recruiter Mode: Off';
      recruiterToggle.setAttribute('aria-pressed', String(enabled));
    }
    try {
      localStorage.setItem('recruiterMode', enabled ? '1' : '0');
    } catch (_) {}
    if (!enabled) {
      applyRestTransforms();
    }
  }

  if (recruiterToggle) {
    recruiterToggle.addEventListener('click', () => {
      const next = !document.body.classList.contains('recruiter-mode');
      setRecruiterMode(next);
    });
    try {
      if (localStorage.getItem('recruiterMode') === '1') {
        setRecruiterMode(true);
      }
    } catch (_) {}
  }

  // 4. Command Palette (Ctrl/Cmd + K)
  const paletteOverlay = document.getElementById('command-palette-overlay');
  const commandInput = document.getElementById('command-input');
  const commandList = document.getElementById('command-list');

  const commands = [
    { label: 'Go to Hero', run: () => document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' }) },
    { label: 'Go to Projects', run: () => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' }) },
    { label: 'Go to Hobbies', run: () => document.getElementById('hobbies')?.scrollIntoView({ behavior: 'smooth' }) },
    { label: 'Go to Timeline', run: () => document.getElementById('timeline')?.scrollIntoView({ behavior: 'smooth' }) },
    { label: 'Show Orbit-AI 2.0 Timeline', run: () => { selectTimelineProject(0); document.getElementById('timeline')?.scrollIntoView({ behavior: 'smooth' }); } },
    { label: 'Show ScamShield Timeline', run: () => { selectTimelineProject(1); document.getElementById('timeline')?.scrollIntoView({ behavior: 'smooth' }); } },
    { label: 'Show Forest Adventure Timeline', run: () => { selectTimelineProject(2); document.getElementById('timeline')?.scrollIntoView({ behavior: 'smooth' }); } },
    { label: 'Go to Contact', run: () => document.querySelector('footer')?.scrollIntoView({ behavior: 'smooth' }) },
    { label: 'Open GitHub', run: () => window.open('https://github.com/airafjawed369-cpu', '_blank', 'noopener') },
    { label: 'Open LinkedIn', run: () => window.open('https://www.linkedin.com/in/mohammad-airaf-jawed-2229413a2/', '_blank', 'noopener') },
    { label: 'Email Me', run: () => { window.location.href = 'mailto:mohammadairaf369@gmail.com'; } },
    { label: 'Download Resume', run: () => document.getElementById('resume-footer-trigger')?.click() },
    { label: 'Toggle Recruiter Mode', run: () => recruiterToggle?.click() }
  ];

  let filteredCommands = [...commands];
  let activeCommandIndex = 0;

  function renderCommands() {
    if (!commandList) return;
    commandList.innerHTML = '';
    filteredCommands.forEach((cmd, i) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'command-item' + (i === activeCommandIndex ? ' active' : '');
      btn.textContent = cmd.label;
      btn.addEventListener('click', () => {
        closePalette();
        cmd.run();
      });
      li.appendChild(btn);
      commandList.appendChild(li);
    });
  }

  function openPalette() {
    if (!paletteOverlay) return;
    paletteOverlay.hidden = false;
    filteredCommands = [...commands];
    activeCommandIndex = 0;
    if (commandInput) {
      commandInput.value = '';
      commandInput.focus();
    }
    renderCommands();
  }

  function closePalette() {
    if (!paletteOverlay) return;
    paletteOverlay.hidden = true;
  }

  if (commandInput) {
    commandInput.addEventListener('input', () => {
      const q = commandInput.value.trim().toLowerCase();
      filteredCommands = commands.filter((c) => c.label.toLowerCase().includes(q));
      activeCommandIndex = 0;
      renderCommands();
    });
  }

  if (paletteOverlay) {
    paletteOverlay.addEventListener('click', (e) => {
      if (e.target === paletteOverlay) closePalette();
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (paletteOverlay && paletteOverlay.hidden) openPalette();
      else closePalette();
      return;
    }
    if (!paletteOverlay || paletteOverlay.hidden) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filteredCommands.length) {
        activeCommandIndex = (activeCommandIndex + 1) % filteredCommands.length;
        renderCommands();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filteredCommands.length) {
        activeCommandIndex = (activeCommandIndex - 1 + filteredCommands.length) % filteredCommands.length;
        renderCommands();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const cmd = filteredCommands[activeCommandIndex];
      if (cmd) {
        closePalette();
        cmd.run();
      }
    }
  });

  // 5. Music Player Controls
  const playBtn = document.getElementById('play-btn');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const playingAnim = document.getElementById('playing-animation');
  const progressBar = document.getElementById('progress-bar');
  const currentTimeEl = document.getElementById('current-time');
  const timeTrack = document.querySelector('.music-player-container .time');
  const audioPlayer = document.getElementById('audio-player');

  const TOTAL_SECONDS = 173; // 2:53
  let currentSeconds = 0;
  let isPlaying = false;
  let playTimer = null;

  if (playingAnim) playingAnim.classList.add('paused');

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? '0' : ''}${rem}`;
  }

  function updateProgressUI() {
    const pct = Math.min(100, Math.max(0, (currentSeconds / TOTAL_SECONDS) * 100));
    if (progressBar) progressBar.style.width = `${pct}%`;
    if (currentTimeEl) currentTimeEl.textContent = formatTime(currentSeconds);
  }

  function togglePlay() {
    isPlaying = !isPlaying;
    if (playBtn) playBtn.classList.toggle('playing', isPlaying);
    if (playingAnim) playingAnim.classList.toggle('paused', !isPlaying);

    if (audioPlayer && audioPlayer.src) {
      if (isPlaying) {
        audioPlayer.play().catch(() => {});
      } else {
        audioPlayer.pause();
      }
    }

    clearInterval(playTimer);
    if (isPlaying) {
      playTimer = setInterval(() => {
        if (currentSeconds < TOTAL_SECONDS) {
          currentSeconds += 1;
          updateProgressUI();
        } else {
          currentSeconds = 0;
          updateProgressUI();
        }
      }, 1000);
    }
  }

  if (playBtn) playBtn.addEventListener('click', togglePlay);

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      currentSeconds = Math.min(TOTAL_SECONDS, currentSeconds + 10);
      if (audioPlayer && !isNaN(audioPlayer.duration)) {
        audioPlayer.currentTime = currentSeconds;
      }
      updateProgressUI();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      currentSeconds = Math.max(0, currentSeconds - 10);
      if (audioPlayer && !isNaN(audioPlayer.duration)) {
        audioPlayer.currentTime = currentSeconds;
      }
      updateProgressUI();
    });
  }

  if (timeTrack) {
    timeTrack.addEventListener('click', (e) => {
      const rect = timeTrack.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      currentSeconds = Math.round(ratio * TOTAL_SECONDS);
      if (audioPlayer && !isNaN(audioPlayer.duration)) {
        audioPlayer.currentTime = currentSeconds;
      }
      updateProgressUI();
    });
  }

  // 6. Resume Download Trigger
  const resumeTrigger = document.getElementById('resume-footer-trigger');
  const resumeStatus = document.getElementById('resume-footer-status');
  const resumeLink = document.getElementById('resume-link');

  if (resumeTrigger) {
    resumeTrigger.addEventListener('click', () => {
      resumeTrigger.setAttribute('data-state', 'loading');
      if (resumeStatus) resumeStatus.textContent = 'Preparing resume...';

      if (resumeLink) {
        const a = document.createElement('a');
        a.href = resumeLink.getAttribute('href') || 'assets/resume.pdf';
        a.download = 'Mohammad-Airaf-Jawed-Resume.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
      }

      setTimeout(() => {
        resumeTrigger.setAttribute('data-state', 'done');
        if (resumeStatus) resumeStatus.textContent = 'Resume downloaded. Check your Downloads folder.';
      }, 350);
    });
  }

  // 7. Background Starfield & 3D-Shaded Ringed Saturn Canvas
  const particlesImg = document.getElementById('particles-canvas');
  const canvas3dImg = document.getElementById('canvas3d');
  if (particlesImg) particlesImg.style.display = 'none';
  if (canvas3dImg) canvas3dImg.style.display = 'none';

  const particlesContainer = document.getElementById('particles-container');
  const canvasCont = document.querySelector('.canvas-cont');

  if (particlesContainer && canvasCont) {
    const starCanvas = document.createElement('canvas');
    starCanvas.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;';
    particlesContainer.appendChild(starCanvas);
    const sCtx = starCanvas.getContext('2d');

    const saturnCanvas = document.createElement('canvas');
    saturnCanvas.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;';
    canvasCont.appendChild(saturnCanvas);
    const pCtx = saturnCanvas.getContext('2d');

    let w = window.innerWidth;
    let h = window.innerHeight;
    const isMobileInit = window.matchMedia('(max-width: 768px)').matches;

    // 2D drifting & mouse-repelled particles (#particles-canvas)
    const particleCount = isMobileInit ? 32 : 72;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: Math.random() * 1.6 + 0.9,
      alpha: Math.random() * 0.3 + 0.22,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28
    }));

    // Companion rotating 3D starfields (#canvas3d layer)
    const starFieldCount = isMobileInit ? 340 : 760;
    const starFieldSlowCount = isMobileInit ? 140 : 300;
    function make3DStars(count, radiusMin, radiusMax) {
      return Array.from({ length: count }, () => {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = radiusMin + Math.random() * (radiusMax - radiusMin);
        return {
          x: r * Math.sin(phi) * Math.cos(theta),
          y: r * Math.sin(phi) * Math.sin(theta),
          z: r * Math.cos(phi)
        };
      });
    }
    const starField = make3DStars(starFieldCount, 18, 55);
    const starFieldSlow = make3DStars(starFieldSlowCount, 22, 65);
    let rotY1 = 0;
    let rotY2 = 0;

    let mouseX = 0;
    let mouseY = 0;
    let pointerNormX = 0;
    let pointerNormY = 0;
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      pointerNormX = (e.clientX / Math.max(1, w) - 0.5) * 2;
      pointerNormY = (e.clientY / Math.max(1, h) - 0.5) * 2;
    });

    function resizeCanvases() {
      w = window.innerWidth;
      h = window.innerHeight;
      starCanvas.width = w;
      starCanvas.height = h;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      saturnCanvas.width = w * dpr;
      saturnCanvas.height = h * dpr;
      saturnCanvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCanvases();
    window.addEventListener('resize', resizeCanvases);

    function draw3DStarLayer(ctx, stars3d, rotY, tiltX, tiltY, size, color) {
      const cosY = Math.cos(rotY + tiltX * 0.08);
      const sinY = Math.sin(rotY + tiltX * 0.08);
      const cosX = Math.cos(tiltY * 0.05);
      const sinX = Math.sin(tiltY * 0.05);
      const fov = Math.min(w, h) * 0.85;
      ctx.fillStyle = color;
      for (const s of stars3d) {
        const x1 = s.x * cosY - s.z * sinY;
        const z1 = s.x * sinY + s.z * cosY;
        const y2 = s.y * cosX - z1 * sinX;
        const z2 = s.y * sinX + z1 * cosX + 45;
        if (z2 <= 1) continue;
        const scale = fov / z2;
        const sx = w * 0.5 + x1 * scale;
        const sy = h * 0.5 + y2 * scale;
        if (sx < -4 || sx > w + 4 || sy < -4 || sy > h + 4) continue;
        ctx.beginPath();
        ctx.arc(sx, sy, size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawFrame() {
      // Update and draw drifting 2D particles
      sCtx.clearRect(0, 0, w, h);
      for (const p of particles) {
        if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
          p.x = Math.random() * w;
          p.y = Math.random() * h;
        }
        p.x += p.vx;
        p.y += p.vy;

        const dx = mouseX - p.x;
        const dy = mouseY - p.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0.001 && distance < 120) {
          const force = (120 - distance) / 120;
          p.x -= (dx / distance) * force * 1.35;
          p.y -= (dy / distance) * force * 1.35;
        }

        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;

        sCtx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
        sCtx.beginPath();
        sCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        sCtx.fill();
      }

      // Draw rotating 3D starfields + Saturn based on scroll progress
      pCtx.clearRect(0, 0, w, h);
      rotY1 += 0.00015;
      rotY2 -= 0.0001;
      draw3DStarLayer(pCtx, starFieldSlow, rotY2, pointerNormX, pointerNormY, isMobileInit ? 0.9 : 1.25, 'rgba(184, 212, 255, 0.2)');
      draw3DStarLayer(pCtx, starField, rotY1, pointerNormX, pointerNormY, isMobileInit ? 0.7 : 0.95, 'rgba(255, 255, 255, 0.6)');
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - h);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      // Interpolate position, radius, and tilt across sections
      const isMobile = w <= 768;
      let cx, cy, radius, tiltDeg, ringPitch;
      if (progress < 0.25) {
        const t = progress / 0.25;
        cx = w * ((isMobile ? 0.62 : 0.62) + t * ((isMobile ? 0.5 : 0.42) - (isMobile ? 0.62 : 0.62)));
        cy = h * (0.48 + t * (0.5 - 0.48));
        radius = (isMobile ? 68 : 112) * (1 - t * 0.22);
        tiltDeg = -28 + t * 20;
        ringPitch = 0.28 - t * 0.1;
      } else if (progress < 0.55) {
        const t = (progress - 0.25) / 0.3;
        cx = w * ((isMobile ? 0.5 : 0.42) + t * (0.5 - (isMobile ? 0.5 : 0.42)));
        cy = h * 0.5;
        radius = (isMobile ? 53 : 87) * (1 - t * 0.08);
        tiltDeg = -8 + t * 6;
        ringPitch = 0.18 - t * 0.06;
      } else {
        const t = (progress - 0.55) / 0.45;
        cx = w * 0.5;
        cy = h * 0.52;
        radius = (isMobile ? 49 : 80);
        tiltDeg = -2 + t * 4;
        ringPitch = 0.12;
      }

      pCtx.save();
      pCtx.translate(cx, cy);
      pCtx.rotate((tiltDeg * Math.PI) / 180);

      // Back half of rings
      pCtx.save();
      pCtx.scale(1, ringPitch);
      for (let i = 0; i < 3; i++) {
        pCtx.beginPath();
        pCtx.arc(0, 0, radius * (1.45 + i * 0.24), Math.PI, Math.PI * 2);
        pCtx.strokeStyle = i === 1 ? 'rgba(145, 110, 195, 0.32)' : 'rgba(190, 175, 220, 0.22)';
        pCtx.lineWidth = radius * (i === 1 ? 0.14 : 0.09);
        pCtx.stroke();
      }
      pCtx.restore();

      // Planet sphere
      const grad = pCtx.createRadialGradient(-radius * 0.32, -radius * 0.32, radius * 0.1, 0, 0, radius);
      grad.addColorStop(0, '#f3e7dc');
      grad.addColorStop(0.45, '#c9b3c8');
      grad.addColorStop(0.8, '#53356d');
      grad.addColorStop(1, '#181024');
      pCtx.beginPath();
      pCtx.arc(0, 0, radius, 0, Math.PI * 2);
      pCtx.fillStyle = grad;
      pCtx.fill();

      // Subtle atmospheric bands
      pCtx.save();
      pCtx.beginPath();
      pCtx.arc(0, 0, radius, 0, Math.PI * 2);
      pCtx.clip();
      pCtx.fillStyle = 'rgba(255, 240, 230, 0.08)';
      pCtx.fillRect(-radius, -radius * 0.35, radius * 2, radius * 0.14);
      pCtx.fillStyle = 'rgba(115, 23, 207, 0.12)';
      pCtx.fillRect(-radius, radius * 0.08, radius * 2, radius * 0.18);
      pCtx.restore();

      // Front half of rings
      pCtx.save();
      pCtx.scale(1, ringPitch);
      for (let i = 0; i < 3; i++) {
        pCtx.beginPath();
        pCtx.arc(0, 0, radius * (1.45 + i * 0.24), 0, Math.PI);
        pCtx.strokeStyle = i === 1 ? 'rgba(165, 130, 215, 0.42)' : 'rgba(210, 195, 235, 0.28)';
        pCtx.lineWidth = radius * (i === 1 ? 0.14 : 0.09);
        pCtx.stroke();
      }
      pCtx.restore();

      pCtx.restore();
      requestAnimationFrame(drawFrame);
    }
    requestAnimationFrame(drawFrame);
  }
})();
