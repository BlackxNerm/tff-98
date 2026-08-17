document.addEventListener('DOMContentLoaded', () => {
  class RetroSoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    init() {
      if (!this.ctx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
          this.ctx = new AudioContext();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    playStartup() {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const notes = [92.50, 138.59, 185.00, 233.08, 277.18, 349.23, 415.30];

      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.06, now + 0.1 + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + idx * 0.04);
        osc.stop(now + 3.0);
      });
    }

    playErrorChord() {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const freqs = [130.81, 185.00, 261.63, 369.99];

      freqs.forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.7);
      });
    }

    playDing() {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, now);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.5);
    }

    playClick() {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.03);

      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.04);
    }

    playSwoosh(isMaximize = true) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      if (isMaximize) {
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.18);
      } else {
        osc.frequency.setValueAtTime(700, now);
        osc.frequency.exponentialRampToValueAtTime(250, now + 0.18);
      }

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.22);
    }
  }

  const sound = new RetroSoundEngine();

  const triggerFirstAudio = () => {
    sound.init();
    sound.playStartup();
    window.removeEventListener('click', triggerFirstAudio);
    window.removeEventListener('keydown', triggerFirstAudio);
  };
  window.addEventListener('click', triggerFirstAudio, { once: true });
  window.addEventListener('keydown', triggerFirstAudio, { once: true });

  let highestZ = 200;
  const windows = document.querySelectorAll('.win98-window');
  const taskbarTasks = document.getElementById('taskbarTasks');

  function bringToFront(win) {
    highestZ += 2;
    win.style.zIndex = highestZ;

    windows.forEach(w => w.classList.remove('active'));
    win.classList.add('active');

    const winId = win.id;
    const taskBtns = document.querySelectorAll('.taskbar-task-btn');
    taskBtns.forEach(btn => {
      if (btn.dataset.window === winId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  function openWindow(winId) {
    const win = document.getElementById(winId);
    if (!win) return;

    sound.playClick();

    if (win.classList.contains('minimized')) {
      win.classList.remove('minimized');
    }

    win.classList.add('open');
    bringToFront(win);
    updateTaskbar();
  }

  function closeWindow(winId) {
    const win = document.getElementById(winId);
    if (!win) return;
    sound.playClick();
    win.classList.remove('open');
    win.classList.remove('active');
    updateTaskbar();
  }

  function minimizeWindow(winId) {
    const win = document.getElementById(winId);
    if (!win) return;
    sound.playSwoosh(false);
    win.classList.add('minimized');
    win.classList.remove('active');
    updateTaskbar();
  }

  function toggleMaximizeWindow(winId) {
    const win = document.getElementById(winId);
    if (!win) return;

    const maxBtn = win.querySelector('.btn-max');
    const isMax = win.classList.contains('maximized');

    if (isMax) {
      sound.playSwoosh(false);
      win.classList.remove('maximized');
      win.style.top = win.dataset.prevTop || '100px';
      win.style.left = win.dataset.prevLeft || '100px';
      win.style.width = win.dataset.prevWidth || '600px';
      win.style.height = win.dataset.prevHeight || '420px';
      if (maxBtn) {
        maxBtn.textContent = '';
        maxBtn.title = 'Maximize';
      }
    } else {
      sound.playSwoosh(true);
      win.dataset.prevTop = win.style.top || `${win.offsetTop}px`;
      win.dataset.prevLeft = win.style.left || `${win.offsetLeft}px`;
      win.dataset.prevWidth = win.style.width || `${win.offsetWidth}px`;
      win.dataset.prevHeight = win.style.height || `${win.offsetHeight}px`;

      win.classList.add('maximized');
      if (maxBtn) {
        maxBtn.textContent = '';
        maxBtn.title = 'Restore';
      }
    }
    bringToFront(win);
  }

  function updateTaskbar() {
    taskbarTasks.innerHTML = '';
    windows.forEach(win => {
      if (win.classList.contains('open')) {
        const titleText = win.querySelector('.titlebar-text')?.textContent || 'Window';
        const taskBtn = document.createElement('button');
        taskBtn.className = `taskbar-task-btn ${win.classList.contains('active') && !win.classList.contains('minimized') ? 'active' : ''}`;
        taskBtn.dataset.window = win.id;
        const iconSrc = win.id === 'win-trinitas' ? 'assets/help-book.png' : (win.id === 'win-trailer' ? 'assets/tff-logo.png' : 'assets/computer.png');
        taskBtn.innerHTML = `
          <img src="${iconSrc}" style="width:16px;height:16px;image-rendering:pixelated;" alt="" />
          <span>${titleText}</span>
        `;

        taskBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          sound.playClick();
          if (win.classList.contains('minimized')) {
            win.classList.remove('minimized');
            bringToFront(win);
          } else if (win.classList.contains('active')) {
            minimizeWindow(win.id);
          } else {
            bringToFront(win);
          }
          updateTaskbar();
        });

        taskbarTasks.appendChild(taskBtn);
      }
    });
  }

  windows.forEach(win => {
    const titlebar = win.querySelector('.window-titlebar');
    const minBtn = win.querySelector('.btn-min');
    const maxBtn = win.querySelector('.btn-max');
    const closeBtn = win.querySelector('.btn-close');

    win.addEventListener('mousedown', () => bringToFront(win));

    if (minBtn) minBtn.addEventListener('click', (e) => { e.stopPropagation(); minimizeWindow(win.id); });
    if (maxBtn) maxBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleMaximizeWindow(win.id); });
    if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closeWindow(win.id); });

    if (titlebar) {
      titlebar.addEventListener('dblclick', (e) => {
        if (!e.target.closest('.win-ctrl-btn')) {
          toggleMaximizeWindow(win.id);
        }
      });
    }

    if (titlebar) {
      let isDragging = false;
      let startX = 0;
      let startY = 0;
      let initialLeft = 0;
      let initialTop = 0;

      const onMouseDown = (e) => {
        if (e.target.closest('.win-ctrl-btn')) return;
        if (win.classList.contains('maximized')) return;

        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        initialLeft = win.offsetLeft;
        initialTop = win.offsetTop;

        bringToFront(win);
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
        e.preventDefault();
      };

      const onMouseMove = (e) => {
        if (!isDragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        let newLeft = initialLeft + dx;
        let newTop = initialTop + dy;

        const maxLeft = window.innerWidth - 60;
        const maxTop = window.innerHeight - 60;
        newLeft = Math.max(0, Math.min(newLeft, maxLeft));
        newTop = Math.max(0, Math.min(newTop, maxTop));

        win.style.left = `${newLeft}px`;
        win.style.top = `${newTop}px`;
      };

      const onMouseUp = () => {
        isDragging = false;
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
      };

      titlebar.addEventListener('mousedown', onMouseDown);
    }
  });

  const desktopIcons = document.querySelectorAll('.desktop-icon');

  desktopIcons.forEach(icon => {
    const targetWin = icon.dataset.target;

    icon.addEventListener('click', (e) => {
      e.stopPropagation();
      desktopIcons.forEach(i => i.classList.remove('selected'));
      icon.classList.add('selected');
      sound.playClick();
      openWindow(targetWin);
    });

    icon.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        desktopIcons.forEach(i => i.classList.remove('selected'));
        icon.classList.add('selected');
        openWindow(targetWin);
      }
    });
  });

  const desktopSurface = document.getElementById('desktop-surface');
  let errorCascadeCount = 0;

  function spawnErrorDialog(clickX, clickY) {
    sound.playErrorChord();

    errorCascadeCount++;
    const cascadeOffset = (errorCascadeCount % 8) * 24;

    const dialog = document.createElement('div');
    dialog.className = 'win98-error-dialog';

    const defaultX = Math.max(20, Math.min(clickX - 180, window.innerWidth - 460));
    const defaultY = Math.max(40, Math.min(clickY - 80, window.innerHeight - 260));

    dialog.style.left = `${defaultX + cascadeOffset}px`;
    dialog.style.top = `${defaultY + cascadeOffset}px`;
    highestZ += 5;
    dialog.style.zIndex = highestZ;

    dialog.innerHTML = `
      <div class="window-titlebar">
        <div class="titlebar-left">
          <svg class="titlebar-icon" viewBox="0 0 36 36"><use href="#icon-error-stop"/></svg>
          <span class="titlebar-text">Explorer - Unauthorized Desktop Access</span>
        </div>
        <div class="titlebar-controls">
          <button class="win-ctrl-btn btn-close-err" title="Close">✕</button>
        </div>
      </div>
      <div class="error-body-container">
        <svg class="error-icon-graphic" viewBox="0 0 36 36"><use href="#icon-error-stop"/></svg>
        <div class="error-text-content">
          <div class="error-msg-bold">This program has performed an illegal operation and will be contained.</div>
          <div>Direct background desktop clicking is prohibited by system security policy.</div>
          <div style="margin-top: 6px; color: var(--win-navy); font-weight: bold;">
            Please interact exclusively with the 4 center workstation icons: [About], [TFF Cinema], [Schedule], or [Whitebook].
          </div>
        </div>
      </div>
      <div class="error-details-pane" id="errDetailsPane">
EXPLORER caused a general protection fault in module USER.EXE at 0004:00002871.
Registers:
EAX=00000000 CS=015f EIP=bff768a3 EFLGS=00000246
EBX=0058f9d0 SS=0167 ESP=0058f844 EBP=0058f868
ECX=00000000 DS=0167 ESI=81655b38 FS=2aef
EDX=bff76855 ES=0167 EDI=0058f9fc GS=0000
Stack dump:
0058f868  bff768a3  00000000  0058f9d0  81655b38  0058f888  bff76855
      </div>
      <div class="error-button-row">
        <button class="win98-button primary btn-err-ok">OK</button>
        <button class="win98-button btn-err-cancel">Cancel</button>
        <button class="win98-button btn-err-details">Details &gt;&gt;</button>
      </div>
    `;

    document.getElementById('desktop').appendChild(dialog);

    const titlebar = dialog.querySelector('.window-titlebar');
    let isDragging = false;
    let startX = 0, startY = 0, initialLeft = 0, initialTop = 0;

    titlebar.addEventListener('mousedown', (e) => {
      if (e.target.closest('.win-ctrl-btn')) return;
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      initialLeft = dialog.offsetLeft;
      initialTop = dialog.offsetTop;
      highestZ += 2;
      dialog.style.zIndex = highestZ;

      const onMove = (ev) => {
        if (!isDragging) return;
        dialog.style.left = `${initialLeft + (ev.clientX - startX)}px`;
        dialog.style.top = `${initialTop + (ev.clientY - startY)}px`;
      };
      const onUp = () => {
        isDragging = false;
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
      };
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
      e.preventDefault();
    });

    const closeDialog = () => {
      sound.playClick();
      dialog.remove();
    };

    dialog.querySelector('.btn-close-err').addEventListener('click', closeDialog);
    dialog.querySelector('.btn-err-ok').addEventListener('click', closeDialog);
    dialog.querySelector('.btn-err-cancel').addEventListener('click', closeDialog);

    const detailsBtn = dialog.querySelector('.btn-err-details');
    const detailsPane = dialog.querySelector('#errDetailsPane');
    detailsBtn.addEventListener('click', () => {
      sound.playClick();
      const isVisible = detailsPane.classList.toggle('visible');
      detailsBtn.textContent = isVisible ? '<< Details' : 'Details >>';
    });
  }

  if (desktopSurface) {
    desktopSurface.addEventListener('click', (e) => {
      desktopIcons.forEach(i => i.classList.remove('selected'));
      closeStartMenu();
      spawnErrorDialog(e.clientX, e.clientY);
    });
  }

  const clearErrorsBtn = document.getElementById('trayErrorClear');
  if (clearErrorsBtn) {
    clearErrorsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.playClick();
      document.querySelectorAll('.win98-error-dialog').forEach(d => d.remove());
    });
  }

  const aboutTabs = document.querySelectorAll('.about-tab');
  aboutTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      sound.playClick();
      aboutTabs.forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      const targetPane = document.getElementById(tab.dataset.tab);
      if (targetPane) targetPane.classList.add('active');
    });
  });

  document.getElementById('btn-sound-startup')?.addEventListener('click', () => sound.playStartup());
  document.getElementById('btn-sound-error')?.addEventListener('click', () => sound.playErrorChord());
  document.getElementById('btn-sound-ding')?.addEventListener('click', () => sound.playDing());
  document.getElementById('btn-trigger-cascade')?.addEventListener('click', () => {
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        spawnErrorDialog(250 + i * 30, 150 + i * 30);
      }, i * 150);
    }
  });

  // --- TFF Cinema '98 (Movie Browser / Netflix 98) Logic ---
  const TFF_MOVIES = [
    {
      id: 'movie-1',
      title: 'Neon Metropolis: 1998',
      year: 1998,
      genre: 'scifi',
      genreLabel: 'Retro Sci-Fi',
      tags: ['Cyberpunk', 'Sci-Fi', 'Premiere', 'Mystery'],
      badge: 'Official Premiere',
      runtime: '1h 45m',
      rating: 4.9,
      ratingStars: '★★★★★',
      match: 98,
      ageRating: 'PG-13',
      award: '🏆 Winner: Best Cinematography',
      tagline: 'In 1998, the forgotten frequency began transmitting across the rain grid.',
      synopsis: 'In a rain-soaked retro future, a renegade data hacker discovers a rogue artificial intelligence transmitting lost broadcast tapes across the city\'s neon grid. Pursued by cyber-police and shadowy corporate agents, he must broadcast the signal across the dial-up network before midnight.',
      director: 'Aris Thorne',
      writers: 'Aris Thorne, Marcus Sterling',
      cast: 'Kaelen Voss (Zero), Maya Lin (Dr. Cipher), David Rex (Chief Vance)',
      screening: 'Auditorium Hall A • Aug 20, 16:30',
      format: '35mm Optical • Dolby Stereo 44.1kHz',
      icon: '🏙️',
      colorGrad: 'linear-gradient(135deg, #0b1e36 0%, #340c4a 50%, #050b14 100%)',
      posterGrad: 'linear-gradient(180deg, #102a45 0%, #300f40 60%, #080f1a 100%)',
      featured: true,
      audioTrack: 'Synthwave Premiere Reel',
      episodes: [
        { num: 1, title: 'Reel 1: The Midnight Carrier', runtime: '26m', synopsis: 'A low-frequency intercept over Channel 98 causes strange glitches across metropolitan monitors.' },
        { num: 2, title: 'Reel 2: Sub-Level 4 Relay', runtime: '28m', synopsis: 'Zero infiltrates the decommissioned telephone exchange beneath Asia Afrika Boulevard.' },
        { num: 3, title: 'Reel 3: The Cipher Protocol', runtime: '32m', synopsis: 'Dr. Cipher assists Zero in unlocking the hidden analog cryptographic audio keys.' },
        { num: 4, title: 'Reel 4: Global Transmission', runtime: '19m', synopsis: 'The final confrontation as the broadcast tower illuminates the rainy horizon.' }
      ],
      extras: [
        { title: 'Official 1998 Trailer (MPEG-1)', desc: 'Original theatrical trailer in 35mm scan.', runtime: '1m 45s' },
        { title: 'Director Audio Commentary Reel', desc: 'Aris Thorne discusses 90s cyber aesthetics.', runtime: '16m' },
        { title: 'Behind the Grid: VFX Secrets', desc: 'Miniatures, CRT tube filming, and synth scoring.', runtime: '12m' }
      ]
    },
    {
      id: 'movie-2',
      title: 'Trinitas: Behind The Lens',
      year: 2026,
      genre: 'documentary',
      genreLabel: 'Documentary',
      tags: ['Documentary', 'Festival Feature', 'Spotlight', 'School Life'],
      badge: 'Festival Spotlight',
      runtime: '52m',
      rating: 5.0,
      ratingStars: '★★★★★',
      match: 99,
      ageRating: 'G',
      award: '⭐ Opening Night Special Feature',
      tagline: 'The passion, late nights, and creative brilliance of Trinitas student filmmakers.',
      synopsis: 'An exclusive insider documentary chronicling the tireless student directors, cinematographers, sound designers, and organizers building the greatest high school film festival of the decade at SMA Trinitas.',
      director: 'SMA Trinitas Film Crew',
      writers: 'Documentary Production Committee',
      cast: 'Festival Committee Chairs, Senior Student Directors, Faculty Mentors',
      screening: 'Main Theater • Aug 19, 19:00',
      format: '4K Master • 16-Bit Studio Audio',
      icon: '📽️',
      colorGrad: 'linear-gradient(135deg, #1c1503 0%, #422d05 50%, #0d0a02 100%)',
      posterGrad: 'linear-gradient(180deg, #2b1f06 0%, #543a07 60%, #120e03 100%)',
      featured: true,
      audioTrack: 'Festival Soundtrack Suite',
      episodes: [
        { num: 1, title: 'Chapter 1: The Spark & Idea', runtime: '14m', synopsis: 'How a group of passionate high schoolers envisioned a vintage Windows 98 cinema experience.' },
        { num: 2, title: 'Chapter 2: Production Frenzy', runtime: '18m', synopsis: 'Filming across Bandung, editing past midnight, and overcoming render glitches.' },
        { num: 3, title: 'Chapter 3: Opening Night Lights', runtime: '20m', synopsis: 'The curtain rises and the auditorium seats fill for the premiere screenings.' }
      ],
      extras: [
        { title: 'Festival Anthem & Credits', desc: 'Full orchestral and synth musical theme.', runtime: '3m 20s' },
        { title: 'Blooper Reel: Behind the Cameras', desc: 'Hilarious outtakes from the student crew.', runtime: '8m' }
      ]
    },
    {
      id: 'movie-3',
      title: 'The Midnight Cassette',
      year: 1997,
      genre: 'drama',
      genreLabel: 'Drama & Mystery',
      tags: ['Thriller', 'Mystery', 'Top Rated', 'Analog'],
      badge: 'Top Mystery',
      runtime: '1h 28m',
      rating: 4.8,
      ratingStars: '★★★★★',
      match: 96,
      ageRating: 'TV-14',
      award: '🏆 Jury Choice Award',
      tagline: 'Some tapes were never meant to be rewound.',
      synopsis: 'When a high school audiovisual club finds an unlabelled magnetic tape in the basement archives, strange encrypted broadcasts start taking over the town\'s televisions, revealing a mystery forgotten since 1978.',
      director: 'Helena Vance',
      writers: 'Helena Vance, Arthur Pendelton',
      cast: 'Sarah Jenkins (Evelyn), Tom Miller (Lucas), Gary O\'Connor (Archivist)',
      screening: 'Cinema Room 2 • Aug 21, 14:00',
      format: 'VHS Tape Scan • Hi-Fi Stereo',
      icon: '📼',
      colorGrad: 'linear-gradient(135deg, #260517 0%, #4d0a28 50%, #0f020a 100%)',
      posterGrad: 'linear-gradient(180deg, #3d0724 0%, #610d33 60%, #17030e 100%)',
      featured: true,
      audioTrack: 'Analog Distortion Theme',
      episodes: [
        { num: 1, title: 'Side A: Static in the Audio Booth', runtime: '22m', synopsis: 'Evelyn finds an unmarked magnetic tape wedged behind the AV room switcher.' },
        { num: 2, title: 'Side B: Ghost Frequency', runtime: '24m', synopsis: 'The tape begins auto-rewinding whenever a thunderstorm hits the radio mast.' },
        { num: 3, title: 'Side C: The Lost Voice', runtime: '26m', synopsis: 'Lucas decodes the hidden waveform to reveal a warning message from 1978.' },
        { num: 4, title: 'Side D: Eject', runtime: '16m', synopsis: 'The final revelation before the magnetic tape burns in the machine.' }
      ],
      extras: [
        { title: 'Theatrical Analog Teaser', desc: 'Grainy CRT master trailer.', runtime: '1m 30s' },
        { title: 'Sound Design Breakdown', desc: 'Creating vintage synth tape hiss and distortion.', runtime: '10m' }
      ]
    },
    {
      id: 'movie-4',
      title: 'Bandung Cyberpunk 2098',
      year: 1998,
      genre: 'scifi',
      genreLabel: 'Retro Sci-Fi',
      tags: ['Action', 'Cyberpunk', 'Fan Favorite', 'Futuristic'],
      badge: 'Fan Favorite',
      runtime: '1h 35m',
      rating: 4.9,
      ratingStars: '★★★★★',
      match: 97,
      ageRating: 'PG-13',
      award: '🏆 Best Visual Effects Nominee',
      tagline: 'Neon hovercrafts and rebel hackers on the streets of West Java.',
      synopsis: 'High-speed hovercraft chases down Asia Afrika Street as a crew of young tech rebels race against time to restore the city\'s power grid before dawn, battling corrupt automated megacorporations.',
      director: 'Raditya Pratama',
      writers: 'Raditya Pratama, Surya Saputra',
      cast: 'Arya Surya (Raka), Dina Kusuma (Laras), Hendra Wijaya (Kiper)',
      screening: 'Auditorium Hall A • Aug 21, 18:30',
      format: 'MPEG-2 Enhanced • Dolby Pro Logic',
      icon: '⚡',
      colorGrad: 'linear-gradient(135deg, #022329 0%, #06474f 50%, #011214 100%)',
      posterGrad: 'linear-gradient(180deg, #053b42 0%, #0a5f6b 60%, #031c21 100%)',
      featured: true,
      audioTrack: 'Cyberpunk Chase Theme',
      episodes: [
        { num: 1, title: 'Chapter 1: Neon Pasirkaliki', runtime: '25m', synopsis: 'Raka and Laras evade security drones along the neon-lit overpasses.' },
        { num: 2, title: 'Chapter 2: The Grid Blackout', runtime: '30m', synopsis: 'A massive EMP pulse shuts down the central power relay across the plateau.' },
        { num: 3, title: 'Chapter 3: Dawn over Tangkuban', runtime: '40m', synopsis: 'The final high-altitude race to deploy the reboot mainframe.' }
      ],
      extras: [
        { title: 'Hovercraft Chase Sequence (Raw Cut)', desc: 'Extended 8-minute stunt choreography.', runtime: '8m' },
        { title: 'Gamelan Synth OST Showcase', desc: 'Live electronic gamelan performance.', runtime: '7m' }
      ]
    },
    {
      id: 'movie-5',
      title: 'Echoes of Dago',
      year: 2026,
      genre: 'student',
      genreLabel: 'Student Short',
      tags: ['Student Film', 'Romance', 'Drama', 'Indie'],
      badge: 'Student Showcase',
      runtime: '44m',
      rating: 4.7,
      ratingStars: '★★★★☆',
      match: 94,
      ageRating: 'PG',
      award: '⭐ Best Student Screenplay',
      tagline: 'Two scripts, one rainy evening in Bandung.',
      synopsis: 'Two aspiring filmmakers collide at a vintage coffee shop on the slopes of Dago, discovering that their conflicting scripts tell halves of the exact same true story from two decades ago.',
      director: 'Clara Setiawan',
      writers: 'Clara Setiawan, Nadia Putri',
      cast: 'Nadia Putri (Alia), Kevin Tan (Bima), Ibu Ratna (Cafe Owner)',
      screening: 'Hall B • Aug 20, 13:15',
      format: 'Digital Master • Stereo',
      icon: '☕',
      colorGrad: 'linear-gradient(135deg, #1b2612 0%, #394f27 50%, #0b1206 100%)',
      posterGrad: 'linear-gradient(180deg, #2a3c1c 0%, #466330 60%, #0f1709 100%)',
      featured: false,
      audioTrack: 'Acoustic Rain Variations',
      episodes: [
        { num: 1, title: 'Part 1: The Rainy Afternoon', runtime: '22m', synopsis: 'Alia works on her script draft while listening to the storm rolling over Dago hills.' },
        { num: 2, title: 'Part 2: The Missing Pages', runtime: '22m', synopsis: 'Bima realizes the characters in his play match Alia\'s exact dialogue word for word.' }
      ],
      extras: [
        { title: 'Acoustic Coffeehouse Sessions', desc: 'Guitar melodies recorded on set.', runtime: '5m' }
      ]
    },
    {
      id: 'movie-6',
      title: 'Pixelated Dreams',
      year: 1998,
      genre: 'animation',
      genreLabel: 'Animation',
      tags: ['Animation', '16-Bit', 'Nostalgia', 'Pixel Art'],
      badge: 'Best Animation',
      runtime: '38m',
      rating: 4.8,
      ratingStars: '★★★★★',
      match: 96,
      ageRating: 'G',
      award: '🏆 Best Animated Short',
      tagline: 'A 16-bit hero in a 32-bit operating system.',
      synopsis: 'A young 16-bit video game sprite wakes up inside an abandoned Windows 98 workstation and embarks on a whimsical journey across desktop folders, screensavers, and recycled bins.',
      director: 'Kenji Sato',
      writers: 'Kenji Sato, Taro Tanaka',
      cast: 'Pixel Sprite (Pip), Dr. Recycle (Vox), 3D Maze Guide',
      screening: 'Cinema Room 1 • Aug 20, 11:00',
      format: 'Direct VGA Color • Chiptune 8-Bit',
      icon: '👾',
      colorGrad: 'linear-gradient(135deg, #1f0b36 0%, #441775 50%, #0d0417 100%)',
      posterGrad: 'linear-gradient(180deg, #321257 0%, #561d94 60%, #150624 100%)',
      featured: true,
      audioTrack: 'Chiptune Overture',
      episodes: [
        { num: 1, title: 'Level 1: C:\\Windows\\System', runtime: '12m', synopsis: 'Pip escapes a corrupt DLL file into the main desktop directory.' },
        { num: 2, title: 'Level 2: The Flying Toaster Canyon', runtime: '14m', synopsis: 'Navigating through iconic 90s screensavers while avoiding disk defrag.' },
        { num: 3, title: 'Level 3: The Master Disk', runtime: '12m', synopsis: 'Finding a home on a 3.5" floppy disk saved forever.' }
      ],
      extras: [
        { title: '8-Bit Chiptune Soundboard', desc: 'All retro sound effects and synthesizer themes.', runtime: '4m' }
      ]
    },
    {
      id: 'movie-7',
      title: 'The Last Projectionist',
      year: 1996,
      genre: 'documentary',
      genreLabel: 'Documentary',
      tags: ['Documentary', 'Heritage', 'Cinema History'],
      badge: 'Heritage Award',
      runtime: '1h 15m',
      rating: 4.9,
      ratingStars: '★★★★★',
      match: 95,
      ageRating: 'G',
      award: '🏆 Grand Jury Documentary Prize',
      tagline: 'When 35mm film carried the dreams of an entire generation.',
      synopsis: 'A moving portrait of the final 35mm film projectionist in an old art-deco cinema in West Java as digital projection begins to sweep the world.',
      director: 'Budi Santoso',
      writers: 'Budi Santoso',
      cast: 'Pak Harun (Chief Projectionist), Cinema Guild Archivists',
      screening: 'Main Theater • Aug 21, 16:00',
      format: '35mm Film Print • Mono Optical',
      icon: '🎞️',
      colorGrad: 'linear-gradient(135deg, #2b1a0e 0%, #52331d 50%, #120b06 100%)',
      posterGrad: 'linear-gradient(180deg, #3d2514 0%, #694226 60%, #170e07 100%)',
      featured: false,
      audioTrack: 'Projector Whir & Strings',
      episodes: [
        { num: 1, title: 'Reel 1: Carbon Arcs & Sprockets', runtime: '25m', synopsis: 'The morning ritual of threading 35mm film reels into massive projectors.' },
        { num: 2, title: 'Reel 2: The Glow on the Velvet Seats', runtime: '28m', synopsis: 'Memories of golden-era moviegoers filling the grand balcony.' },
        { num: 3, title: 'Reel 3: The Final Fade to Black', runtime: '22m', synopsis: 'A warm tribute to an art form that shaped modern cinema.' }
      ],
      extras: [
        { title: 'Projection Booth Tour', desc: 'Detailed mechanical walkthrough of 1950s gear.', runtime: '11m' }
      ]
    },
    {
      id: 'movie-8',
      title: 'Signal 98: Deep Space',
      year: 1998,
      genre: 'scifi',
      genreLabel: 'Retro Sci-Fi',
      tags: ['Sci-Fi', 'Cosmic Horror', 'Cult Classic', 'Space'],
      badge: 'Cult Classic',
      runtime: '1h 50m',
      rating: 4.6,
      ratingStars: '★★★★☆',
      match: 92,
      ageRating: 'R',
      award: '⭐ Midnight Screening Highlight',
      tagline: 'Deep space is never truly silent.',
      synopsis: 'Deep within an orbital research satellite, scientists intercept a low-frequency analog radio transmission containing audio frequencies that alter human perception.',
      director: 'Marcus Sterling',
      writers: 'Marcus Sterling, Elena Ross',
      cast: 'Elena Ross (Dr. Vance), Samuel Vance (Commander Hayes)',
      screening: 'Auditorium Hall A • Aug 21, 21:00',
      format: 'Surround 5.1 • 70mm Panavision',
      icon: '🛰️',
      colorGrad: 'linear-gradient(135deg, #05162b 0%, #0d2f59 50%, #020a14 100%)',
      posterGrad: 'linear-gradient(180deg, #0a2545 0%, #13427d 60%, #04101e 100%)',
      featured: false,
      audioTrack: 'Deep Space Frequency',
      episodes: [
        { num: 1, title: 'Orbit 1: The Echo', runtime: '35m', synopsis: 'Telemetry arrays lock onto a transmission originating beyond Pluto.' },
        { num: 2, title: 'Orbit 2: Hallucination Protocol', runtime: '40m', synopsis: 'The crew begins hearing voices matching childhood radio broadcasts.' },
        { num: 3, title: 'Orbit 3: The Beacon', runtime: '35m', synopsis: 'A spacewalk to the satellite dish reveals the origin was inside the ship.' }
      ],
      extras: [
        { title: 'Deep Space Audio Stems', desc: 'Pure analog synthesized cosmic drone recordings.', runtime: '15m' }
      ]
    },
    {
      id: 'movie-9',
      title: 'Curtain Call at Twilight',
      year: 2026,
      genre: 'student',
      genreLabel: 'Student Short',
      tags: ['Student Film', 'Drama', 'Theater', 'Youth'],
      badge: 'Student Drama',
      runtime: '32m',
      rating: 4.7,
      ratingStars: '★★★★☆',
      match: 93,
      ageRating: 'PG',
      award: '⭐ Best Director: Student Division',
      tagline: 'The spotlight waits for no one.',
      synopsis: 'On the eve of opening night for the school auditorium festival, the lead actress and director must resolve an unspoken past to deliver a performance of a lifetime.',
      director: 'Joshua Alexander',
      writers: 'Joshua Alexander, Felicia Gomez',
      cast: 'Felicia Gomez (Maya), Ryan Lee (Julian)',
      screening: 'Hall B • Aug 20, 15:00',
      format: 'HD Digital • Stereo 48kHz',
      icon: '🎭',
      colorGrad: 'linear-gradient(135deg, #261603 0%, #4f2d06 50%, #120a01 100%)',
      posterGrad: 'linear-gradient(180deg, #3d2305 0%, #633908 60%, #170d02 100%)',
      featured: false,
      audioTrack: 'Twilight Piano Waltz',
      episodes: [
        { num: 1, title: 'Act 1: Rehearsal at 5 PM', runtime: '16m', synopsis: 'Tensions peak when Julian cuts Maya\'s key monologue.' },
        { num: 2, title: 'Act 2: Standing Ovation', runtime: '16m', synopsis: 'The stage lights ignite for a heart-stopping live improvisation.' }
      ],
      extras: [
        { title: 'Stage Lighting Timelapse', desc: 'Lighting rig setup in the school hall.', runtime: '4m' }
      ]
    },
    {
      id: 'movie-10',
      title: 'The Glitch in Sector 7',
      year: 1998,
      genre: 'premiere',
      genreLabel: 'Festival Premiere',
      tags: ['Cyber Thriller', 'Premiere', 'BBS Net', 'Hacker'],
      badge: 'World Premiere',
      runtime: '1h 10m',
      rating: 4.8,
      ratingStars: '★★★★★',
      match: 97,
      ageRating: 'PG-13',
      award: '🏆 Festival Opening Selection',
      tagline: 'Beyond the dial-up tone lies another realm.',
      synopsis: 'An IT technician investigating strange data corruption on dial-up BBS networks uncovers a hidden virtual world operating in plain sight across government servers.',
      director: 'Maya Lin',
      writers: 'Maya Lin, David Chen',
      cast: 'David Chen (Evan), Amanda Wright (Admin Alpha)',
      screening: 'Main Theater • Aug 19, 21:00',
      format: 'MPEG-1 Stream • 44.1kHz',
      icon: '💾',
      colorGrad: 'linear-gradient(135deg, #022619 0%, #054f34 50%, #01120c 100%)',
      posterGrad: 'linear-gradient(180deg, #053b27 0%, #096b47 60%, #021a11 100%)',
      featured: true,
      audioTrack: 'Dialup Modem Fugue',
      episodes: [
        { num: 1, title: 'Node 1: Connect 28800', runtime: '22m', synopsis: 'A dial-in connection triggers an unauthorized root exploit.' },
        { num: 2, title: 'Node 2: The Ghost Terminal', runtime: '24m', synopsis: 'Commands typing themselves in green phosphor text.' },
        { num: 3, title: 'Node 3: SysAdmin Override', runtime: '24m', synopsis: 'The final race to pull the physical phone line from the wall.' }
      ],
      extras: [
        { title: 'Authentic 90s Modem Sounds Reel', desc: 'High-definition recordings of 14.4k, 28.8k, and 56k modems.', runtime: '3m' }
      ]
    },
    {
      id: 'movie-11',
      title: 'Rhythms of Parahyangan',
      year: 2025,
      genre: 'documentary',
      genreLabel: 'Documentary',
      tags: ['Documentary', 'Musical', 'Culture', 'Sundanese'],
      badge: 'Music Spotlight',
      runtime: '58m',
      rating: 4.9,
      ratingStars: '★★★★★',
      match: 96,
      ageRating: 'G',
      award: '🏆 Best Sound Design Winner',
      tagline: 'Where ancient Sundanese instruments meet 90s analog synthesizers.',
      synopsis: 'A sonically vibrant exploration blending traditional Sundanese gamelan rhythms with 90s vintage synthesizers and modern cinematic orchestrations across West Java.',
      director: 'Dewi Lestari',
      writers: 'Dewi Lestari, Kang Asep',
      cast: 'Parahyangan Ensemble, Master Kendang Players',
      screening: 'Cinema Room 1 • Aug 21, 11:30',
      format: 'High-Res Audio • Spatial Stereo',
      icon: '🎵',
      colorGrad: 'linear-gradient(135deg, #260a1e 0%, #521641 50%, #12040e 100%)',
      posterGrad: 'linear-gradient(180deg, #3d1030 0%, #6b1c55 60%, #170613 100%)',
      featured: false,
      audioTrack: 'Gamelan Synth Fusion',
      episodes: [
        { num: 1, title: 'Movement 1: Mountain Winds', runtime: '18m', synopsis: 'Bamboo suling flutes echoing across the tea plantations.' },
        { num: 2, title: 'Movement 2: Bronze & Voltage', runtime: '20m', synopsis: 'Sampling metallophones through vintage analog Roland filters.' },
        { num: 3, title: 'Movement 3: The Grand Suite', runtime: '20m', synopsis: 'Full 40-piece live concert performance in Bandung.' }
      ],
      extras: [
        { title: 'Studio Mixing Masterclass', desc: 'Isolating 16-track gamelan recordings.', runtime: '14m' }
      ]
    },
    {
      id: 'movie-12',
      title: 'The Final Reel',
      year: 1998,
      genre: 'premiere',
      genreLabel: 'Festival Premiere',
      tags: ['Noir', 'Mystery', 'Premiere', 'Classic'],
      badge: 'Closing Premiere',
      runtime: '1h 22m',
      rating: 4.7,
      ratingStars: '★★★★☆',
      match: 95,
      ageRating: 'PG-13',
      award: '⭐ Closing Night Gala Film',
      tagline: 'In the city of shadows, the camera never lies.',
      synopsis: 'A private investigator is hired to find a legendary lost film print rumored to hold the key to an unsolved 1950s bank robbery, only to find the killers are still watching the screen.',
      director: 'Adrian Cross',
      writers: 'Adrian Cross, Victor Scott',
      cast: 'Victor Scott (Detective Cole), Clara Novak (Vera Sterling)',
      screening: 'Main Theater • Aug 21, 20:00',
      format: '35mm Film • Stereo Sound',
      icon: '🕵️‍♂️',
      colorGrad: 'linear-gradient(135deg, #1c1c1c 0%, #3b3b3b 50%, #0a0a0a 100%)',
      posterGrad: 'linear-gradient(180deg, #2b2b2b 0%, #4a4a4a 60%, #121212 100%)',
      featured: true,
      audioTrack: 'Noir Brass & Shadows',
      episodes: [
        { num: 1, title: 'Case 1: The Nitrate Clue', runtime: '26m', synopsis: 'Cole receives a scorched canister delivered in a brown paper bag.' },
        { num: 2, title: 'Case 2: Shadow in the Darkroom', runtime: '28m', synopsis: 'Developing silver gelatin prints while someone cuts the telephone wire.' },
        { num: 3, title: 'Case 3: Projection Booth Standoff', runtime: '28m', synopsis: 'The final confrontation as the lost film flickers onto the silver screen.' }
      ],
      extras: [
        { title: 'Noir Film Black & White Suite', desc: 'Original trumpet and saxophone soundtrack recordings.', runtime: '9m' }
      ]
    }
  ];

  let activeMovie = TFF_MOVIES[0];
  let currentGenreFilter = 'all';
  let searchQuery = '';
  let currentSort = 'featured';
  const watchlist = new Set();

  // Views
  const catalogViewEl = document.getElementById('tffCatalogView');
  const detailViewEl = document.getElementById('tffDetailView');
  const btnBackToBrowse = document.getElementById('btnBackToBrowse');
  const btnOpenDetailsHero = document.getElementById('btnOpenDetailsHero');

  // Browse Elements
  const movieGridEl = document.getElementById('tffMovieGrid');
  const emptyStateEl = document.getElementById('tffEmptyState');
  const searchInputEl = document.getElementById('tffSearchInput');
  const searchClearEl = document.getElementById('tffSearchClear');
  const sortSelectEl = document.getElementById('tffSortSelect');
  const categoryPills = document.querySelectorAll('.tff-pill-btn');
  const countAllEl = document.getElementById('countAll');
  const catalogCountEl = document.getElementById('tffCatalogCount');
  const statusSelectedEl = document.getElementById('tffStatusSelected');
  const statusCountEl = document.getElementById('tffStatusCount');

  // Browse Hero Elements
  const heroSectionEl = document.getElementById('tffHeroSection');
  const heroBackdropEl = document.getElementById('tffHeroBackdrop');
  const heroFloatBadgeEl = document.getElementById('tffHeroFloatBadge');
  const heroArtIconEl = document.getElementById('tffHeroArtIcon');
  const heroArtTitleEl = document.getElementById('tffHeroArtTitle');
  const heroRuntimeEl = document.getElementById('tffHeroRuntime');
  const heroGenreTagEl = document.getElementById('tffHeroGenreTag');
  const heroRatingTagEl = document.getElementById('tffHeroRatingTag');
  const heroAwardTagEl = document.getElementById('tffHeroAwardTag');
  const heroTitleEl = document.getElementById('tffHeroTitle');
  const heroSynopsisEl = document.getElementById('tffHeroSynopsis');
  const heroDirectorEl = document.getElementById('tffHeroDirector');
  const heroCastEl = document.getElementById('tffHeroCast');
  const heroScreeningEl = document.getElementById('tffHeroScreening');
  const heroFormatEl = document.getElementById('tffHeroFormat');
  const btnPlayTrailerHero = document.getElementById('btnPlayTrailerHero');
  const btnQueueMovie = document.getElementById('btnQueueMovie');
  const queueIconEl = document.getElementById('queueIcon');
  const queueTextEl = document.getElementById('queueText');
  const btnScheduleMovie = document.getElementById('btnScheduleMovie');

  // Player Elements
  const heroPlayerWrap = document.getElementById('tffHeroPlayerWrap');
  const btnClosePlayer = document.getElementById('btnClosePlayer');
  const canvas = document.getElementById('media-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const playerTime = document.getElementById('playerTime');
  const playerSeek = document.getElementById('playerSeek');
  const trailerSelect = document.getElementById('trailerSelect');
  const playerStatus = document.getElementById('playerStatus');
  const screenHud = document.getElementById('screenHud');

  // Detail View Elements
  const detailScrollEl = document.getElementById('tffDetailScroll');
  const detailBreadcrumbGenre = document.getElementById('detailBreadcrumbGenre');
  const detailBreadcrumbTitle = document.getElementById('detailBreadcrumbTitle');
  const detailMatchRate = document.getElementById('detailMatchRate');
  const detailHeroBackdrop = document.getElementById('detailHeroBackdrop');
  const detailHeroBadge = document.getElementById('detailHeroBadge');
  const detailAwardBadge = document.getElementById('detailAwardBadge');
  const detailHeroIcon = document.getElementById('detailHeroIcon');
  const detailBannerFormat = document.getElementById('detailBannerFormat');
  const detailHeroTitle = document.getElementById('detailHeroTitle');
  const detailHeroTagline = document.getElementById('detailHeroTagline');
  const detailMatchScore = document.getElementById('detailMatchScore');
  const detailYear = document.getElementById('detailYear');
  const detailAgeRating = document.getElementById('detailAgeRating');
  const detailRuntime = document.getElementById('detailRuntime');
  const detailQualityBadge = document.getElementById('detailQualityBadge');
  const detailAudioBadge = document.getElementById('detailAudioBadge');
  const btnDetailPlay = document.getElementById('btnDetailPlay');
  const btnDetailQueue = document.getElementById('btnDetailQueue');
  const detailQueueIcon = document.getElementById('detailQueueIcon');
  const detailQueueText = document.getElementById('detailQueueText');
  const btnDetailRate = document.getElementById('btnDetailRate');
  const detailRateText = document.getElementById('detailRateText');
  const btnDetailSchedule = document.getElementById('btnDetailSchedule');
  const detailSynopsisText = document.getElementById('detailSynopsisText');
  const detailTagsWrap = document.getElementById('detailTagsWrap');
  const detailDirector = document.getElementById('detailDirector');
  const detailWriters = document.getElementById('detailWriters');
  const detailCast = document.getElementById('detailCast');
  const detailGenres = document.getElementById('detailGenres');
  const detailScreening = document.getElementById('detailScreening');
  const detailFormat = document.getElementById('detailFormat');
  const detailTrailersCount = document.getElementById('detailTrailersCount');
  const detailExtrasGrid = document.getElementById('detailExtrasGrid');
  const detailMoreLikeThis = document.getElementById('detailMoreLikeThis');

  let isPlaying = true;
  let animFrameId = null;
  let visTime = 0;
  let visMode = 0;

  function updateHeroBanner(movie) {
    if (!movie) return;
    activeMovie = movie;

    if (heroBackdropEl) heroBackdropEl.style.background = movie.colorGrad;
    if (heroFloatBadgeEl) heroFloatBadgeEl.textContent = movie.badge;
    if (heroArtIconEl) heroArtIconEl.textContent = movie.icon;
    if (heroArtTitleEl) heroArtTitleEl.textContent = movie.title;
    if (heroRuntimeEl) heroRuntimeEl.textContent = `${movie.runtime} • ${movie.year}`;

    if (heroGenreTagEl) heroGenreTagEl.textContent = movie.genreLabel;
    if (heroRatingTagEl) heroRatingTagEl.textContent = `⭐ ${movie.rating.toFixed(1)} / 5.0`;
    if (heroAwardTagEl) heroAwardTagEl.textContent = movie.award;

    if (heroTitleEl) heroTitleEl.textContent = movie.title;
    if (heroSynopsisEl) heroSynopsisEl.textContent = movie.synopsis;
    if (heroDirectorEl) heroDirectorEl.textContent = movie.director;
    if (heroCastEl) heroCastEl.textContent = movie.cast;
    if (heroScreeningEl) heroScreeningEl.textContent = movie.screening;
    if (heroFormatEl) heroFormatEl.textContent = movie.format;

    if (statusSelectedEl) statusSelectedEl.textContent = `Selected: ${movie.title} (${movie.year})`;

    // Update Watchlist button state
    const inQueue = watchlist.has(movie.id);
    if (queueIconEl) queueIconEl.textContent = inQueue ? '✓' : '➕';
    if (queueTextEl) queueTextEl.textContent = inQueue ? 'In Watchlist' : 'Add to Watchlist';
    if (btnQueueMovie) btnQueueMovie.classList.toggle('pressed', inQueue);

    // Update player track title
    if (trailerSelect && trailerSelect.options.length > 0) {
      trailerSelect.options[0].text = `${movie.title} - Official Trailer (MPEG-1)`;
    }
    if (playerStatus) playerStatus.textContent = `Playing: ${movie.title} - 56k Stream`;
    if (screenHud) screenHud.textContent = `ACTIVE MOVIE 98 // ${movie.title.toUpperCase()} // STEREO`;
  }

  // --- Netflix-Style Full Page Detail View Controller ---
  function openMovieDetailPage(movie) {
    if (!movie) return;
    activeMovie = movie;
    sound.playSwoosh(true);

    if (catalogViewEl) catalogViewEl.style.display = 'none';
    if (detailViewEl) detailViewEl.style.display = 'flex';

    // 1. Populate Breadcrumbs & Top Meta
    if (detailBreadcrumbGenre) detailBreadcrumbGenre.textContent = movie.genreLabel;
    if (detailBreadcrumbTitle) detailBreadcrumbTitle.textContent = movie.title;
    if (detailMatchRate) detailMatchRate.textContent = `${movie.match || 98}% Match`;

    // 2. Populate Top Landscape Artwork Banner
    if (detailHeroBackdrop) detailHeroBackdrop.style.background = movie.colorGrad;
    if (detailHeroBadge) detailHeroBadge.textContent = movie.badge;
    if (detailAwardBadge) detailAwardBadge.textContent = movie.award;
    if (detailHeroIcon) detailHeroIcon.textContent = movie.icon;
    if (detailBannerFormat) detailBannerFormat.textContent = `${movie.format} • Direct Stream`;

    // 3. Populate Title Card (Below Banner, Above Storyline)
    if (detailHeroTitle) detailHeroTitle.textContent = movie.title;
    if (detailHeroTagline) detailHeroTagline.textContent = `"${movie.tagline}"`;
    if (detailMatchScore) detailMatchScore.textContent = `${movie.match || 98}% Match`;
    if (detailYear) detailYear.textContent = movie.year;
    if (detailAgeRating) detailAgeRating.textContent = movie.ageRating || 'PG-13';
    if (detailRuntime) detailRuntime.textContent = movie.runtime;
    if (detailQualityBadge) detailQualityBadge.textContent = 'HD 35mm Scan';
    if (detailAudioBadge) detailAudioBadge.textContent = movie.format.includes('Dolby') ? 'Dolby Stereo' : 'Stereo 44.1kHz';

    // 4. Populate Storyline & Overview
    if (detailSynopsisText) detailSynopsisText.textContent = movie.synopsis;
    if (detailDirector) detailDirector.textContent = movie.director;
    if (detailWriters) detailWriters.textContent = movie.writers || movie.director;
    if (detailCast) detailCast.textContent = movie.cast;
    if (detailGenres) detailGenres.textContent = movie.tags.join(', ');
    if (detailScreening) detailScreening.textContent = movie.screening;
    if (detailFormat) detailFormat.textContent = movie.format;

    // Tags
    if (detailTagsWrap) {
      detailTagsWrap.innerHTML = '';
      movie.tags.forEach(tag => {
        const pill = document.createElement('span');
        pill.className = 'tff-tag-pill tff-tag-genre';
        pill.textContent = tag;
        detailTagsWrap.appendChild(pill);
      });
    }

    // Queue button in detail view
    const inQueue = watchlist.has(movie.id);
    if (detailQueueIcon) detailQueueIcon.textContent = inQueue ? '✓' : '➕';
    if (detailQueueText) detailQueueText.textContent = inQueue ? 'In My List' : 'Add to My List';
    if (btnDetailQueue) btnDetailQueue.classList.toggle('pressed', inQueue);
    if (detailRateText) detailRateText.textContent = `Rate: ${movie.rating.toFixed(1)} / 5.0`;

    // 5. Populate Trailers & Bonus Material Spotlight (The Main Spotlight!)
    if (detailExtrasGrid) {
      detailExtrasGrid.innerHTML = '';
      const extras = movie.extras || [
        { title: 'Official Festival Trailer (MPEG-1)', desc: 'Theatrical promo reel in full analog stereo.', runtime: '1m 45s' },
        { title: 'Director Audio Commentary Reel', desc: 'In-depth scene analysis and cinematography review.', runtime: '15m' },
        { title: 'Behind the Scenes & Production Archives', desc: 'Rare footage from the student production set.', runtime: '10m' }
      ];

      if (detailTrailersCount) {
        detailTrailersCount.textContent = `${extras.length} Videos Available`;
      }

      extras.forEach((extra, idx) => {
        const card = document.createElement('div');
        card.className = 'tff-spotlight-trailer-card';
        const badgeLabel = idx === 0 ? 'Official Trailer' : idx === 1 ? 'Audio Commentary' : 'Bonus Featurette';

        card.innerHTML = `
          <div class="tff-spotlight-thumb">
            <div class="tff-spotlight-thumb-scanlines"></div>
            <div class="tff-spotlight-thumb-badge">${badgeLabel}</div>
            <div class="tff-spotlight-thumb-icon">${movie.icon}</div>
            <div class="tff-spotlight-play-overlay">▶</div>
            <div class="tff-spotlight-thumb-runtime">${extra.runtime}</div>
          </div>
          <div class="tff-spotlight-card-body">
            <div class="tff-spotlight-title-row">
              <span class="tff-spotlight-title">${extra.title}</span>
            </div>
            <div class="tff-spotlight-desc">${extra.desc}</div>
            <button class="win98-button primary tff-spotlight-play-btn">▶ Watch Video</button>
          </div>
        `;

        card.addEventListener('click', () => {
          sound.playClick();
          startTrailerPlayback();
          if (screenHud) screenHud.textContent = `ACTIVE MOVIE 98 // ${movie.title.toUpperCase()} // ${extra.title.toUpperCase()}`;
        });

        detailExtrasGrid.appendChild(card);
      });
    }

    // 6. Populate "More Like This" Recommendations Grid
    if (detailMoreLikeThis) {
      detailMoreLikeThis.innerHTML = '';
      const recommendations = TFF_MOVIES.filter(m => m.id !== movie.id && (m.genre === movie.genre || m.featured)).slice(0, 5);

      recommendations.forEach(recom => {
        const card = document.createElement('div');
        card.className = 'tff-movie-card';
        card.innerHTML = `
          <div class="tff-card-poster-frame" style="background: ${recom.posterGrad};">
            <div class="tff-poster-badge">${recom.badge}</div>
            <div class="tff-poster-center">
              <div class="tff-poster-icon">${recom.icon}</div>
              <div class="tff-poster-title-art">${recom.title}</div>
            </div>
            <div class="tff-poster-bottom-row">
              <span>${recom.runtime}</span>
              <span>${recom.year}</span>
            </div>
          </div>
          <div class="tff-card-info">
            <div class="tff-card-title" title="${recom.title}">${recom.title}</div>
            <div class="tff-card-meta">
              <span>${recom.genreLabel}</span>
              <span class="tff-card-rating">★ ${recom.rating.toFixed(1)}</span>
            </div>
          </div>
        `;

        card.addEventListener('click', () => {
          openMovieDetailPage(recom);
        });

        detailMoreLikeThis.appendChild(card);
      });
    }

    // Scroll to top of detail view
    if (detailScrollEl) detailScrollEl.scrollTop = 0;
    if (statusSelectedEl) statusSelectedEl.textContent = `Browsing Title: ${movie.title} (${movie.year})`;
  }

  function closeMovieDetailPage() {
    sound.playClick();
    if (detailViewEl) detailViewEl.style.display = 'none';
    if (catalogViewEl) catalogViewEl.style.display = 'flex';
    updateHeroBanner(activeMovie);
    renderMovieGrid();
  }

  btnBackToBrowse?.addEventListener('click', () => {
    closeMovieDetailPage();
  });

  btnOpenDetailsHero?.addEventListener('click', () => {
    openMovieDetailPage(activeMovie);
  });

  btnDetailPlay?.addEventListener('click', () => {
    startTrailerPlayback();
  });

  btnDetailQueue?.addEventListener('click', () => {
    if (!activeMovie) return;
    sound.playDing();
    if (watchlist.has(activeMovie.id)) {
      watchlist.delete(activeMovie.id);
    } else {
      watchlist.add(activeMovie.id);
    }
    const inQueue = watchlist.has(activeMovie.id);
    if (detailQueueIcon) detailQueueIcon.textContent = inQueue ? '✓' : '➕';
    if (detailQueueText) detailQueueText.textContent = inQueue ? 'In My List' : 'Add to My List';
    if (btnDetailQueue) btnDetailQueue.classList.toggle('pressed', inQueue);
  });

  btnDetailRate?.addEventListener('click', () => {
    sound.playDing();
    alert(`Thank you for rating "${activeMovie.title}" (5.0 / 5.0)! Saved to Trinitas Audience Poll.`);
  });

  btnDetailSchedule?.addEventListener('click', () => {
    sound.playClick();
    openWindow('win-schedule');
  });

  function getFilteredMovies() {
    return TFF_MOVIES.filter(movie => {
      // Category match
      const matchCategory = currentGenreFilter === 'all' ||
        movie.genre === currentGenreFilter ||
        (currentGenreFilter === 'premiere' && (movie.genre === 'premiere' || movie.badge.toLowerCase().includes('premiere')));

      // Search match
      const q = searchQuery.toLowerCase().trim();
      const matchSearch = !q ||
        movie.title.toLowerCase().includes(q) ||
        movie.synopsis.toLowerCase().includes(q) ||
        movie.director.toLowerCase().includes(q) ||
        movie.cast.toLowerCase().includes(q) ||
        movie.genreLabel.toLowerCase().includes(q) ||
        String(movie.year).includes(q);

      return matchCategory && matchSearch;
    }).sort((a, b) => {
      if (currentSort === 'rating-desc') return b.rating - a.rating;
      if (currentSort === 'year-desc') return b.year - a.year;
      if (currentSort === 'title-asc') return a.title.localeCompare(b.title);
      // featured default
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return 0;
    });
  }

  function renderMovieGrid() {
    if (!movieGridEl) return;

    const filtered = getFilteredMovies();
    movieGridEl.innerHTML = '';

    if (filtered.length === 0) {
      movieGridEl.style.display = 'none';
      if (emptyStateEl) emptyStateEl.style.display = 'block';
      if (catalogCountEl) catalogCountEl.textContent = '0 titles found';
      if (statusCountEl) statusCountEl.textContent = '0 Titles Found';
      return;
    }

    movieGridEl.style.display = 'grid';
    if (emptyStateEl) emptyStateEl.style.display = 'none';
    if (catalogCountEl) catalogCountEl.textContent = `Showing ${filtered.length} of ${TFF_MOVIES.length} titles`;
    if (statusCountEl) statusCountEl.textContent = `${filtered.length} Titles Online`;

    filtered.forEach(movie => {
      const card = document.createElement('div');
      card.className = `tff-movie-card ${activeMovie && activeMovie.id === movie.id ? 'active' : ''}`;
      card.dataset.id = movie.id;
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `Select ${movie.title}`);

      card.innerHTML = `
        <div class="tff-card-poster-frame" style="background: ${movie.posterGrad};">
          <div class="tff-poster-badge">${movie.badge}</div>
          <div class="tff-poster-center">
            <div class="tff-poster-icon">${movie.icon}</div>
            <div class="tff-poster-title-art">${movie.title}</div>
          </div>
          <div class="tff-poster-bottom-row">
            <span>${movie.runtime}</span>
            <span>${movie.year}</span>
          </div>
        </div>
        <div class="tff-card-info">
          <div class="tff-card-title" title="${movie.title}">${movie.title}</div>
          <div class="tff-card-meta">
            <span>${movie.genreLabel}</span>
            <span class="tff-card-rating">★ ${movie.rating.toFixed(1)}</span>
          </div>
        </div>
      `;

      card.addEventListener('click', () => {
        sound.playClick();
        updateHeroBanner(movie);
        document.querySelectorAll('.tff-movie-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');

        // Scroll hero smoothly into view if scrolled down
        heroSectionEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          openMovieDetailPage(movie);
        } else if (e.key === ' ') {
          e.preventDefault();
          sound.playClick();
          updateHeroBanner(movie);
          document.querySelectorAll('.tff-movie-card').forEach(c => c.classList.remove('active'));
          card.classList.add('active');
        }
      });

      // Double-click opens full Netflix Title Detail Page!
      card.addEventListener('dblclick', () => {
        openMovieDetailPage(movie);
      });

      movieGridEl.appendChild(card);
    });
  }

  // Keyboard shortcut: Escape returns to Browse if in Detail View
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && detailViewEl && detailViewEl.style.display === 'flex') {
      closeMovieDetailPage();
    }
  });

  function startTrailerPlayback() {
    if (heroPlayerWrap && heroBackdropEl) {
      sound.playSwoosh(true);
      heroBackdropEl.style.display = 'none';
      heroPlayerWrap.style.display = 'flex';
      isPlaying = true;
      if (screenHud) screenHud.textContent = `ACTIVE MOVIE 98 // ${activeMovie.title.toUpperCase()} // PLAYING`;
    }
  }

  function closeTrailerPlayback() {
    if (heroPlayerWrap && heroBackdropEl) {
      sound.playClick();
      heroPlayerWrap.style.display = 'none';
      heroBackdropEl.style.display = 'flex';
      isPlaying = false;
    }
  }

  btnPlayTrailerHero?.addEventListener('click', () => {
    startTrailerPlayback();
  });

  btnClosePlayer?.addEventListener('click', () => {
    closeTrailerPlayback();
  });

  btnQueueMovie?.addEventListener('click', () => {
    if (!activeMovie) return;
    sound.playDing();
    if (watchlist.has(activeMovie.id)) {
      watchlist.delete(activeMovie.id);
    } else {
      watchlist.add(activeMovie.id);
    }
    updateHeroBanner(activeMovie);
  });

  btnScheduleMovie?.addEventListener('click', () => {
    sound.playClick();
    openWindow('win-schedule');
  });

  // Search input handler
  if (searchInputEl) {
    searchInputEl.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      if (searchClearEl) {
        searchClearEl.classList.toggle('visible', searchQuery.length > 0);
      }
      renderMovieGrid();
    });
  }

  searchClearEl?.addEventListener('click', () => {
    sound.playClick();
    if (searchInputEl) {
      searchInputEl.value = '';
      searchQuery = '';
      searchClearEl.classList.remove('visible');
      searchInputEl.focus();
      renderMovieGrid();
    }
  });

  document.getElementById('btnResetSearch')?.addEventListener('click', () => {
    sound.playClick();
    if (searchInputEl) searchInputEl.value = '';
    searchQuery = '';
    currentGenreFilter = 'all';
    categoryPills.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.genre === 'all');
    });
    if (searchClearEl) searchClearEl.classList.remove('visible');
    renderMovieGrid();
  });

  // Genre category pills filter
  categoryPills.forEach(pill => {
    pill.addEventListener('click', () => {
      sound.playClick();
      categoryPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      currentGenreFilter = pill.dataset.genre || 'all';
      renderMovieGrid();
    });
  });

  // Sort selector
  sortSelectEl?.addEventListener('change', (e) => {
    sound.playClick();
    currentSort = e.target.value;
    renderMovieGrid();
  });

  if (countAllEl) countAllEl.textContent = TFF_MOVIES.length;

  // Initialize initial banner and grid
  updateHeroBanner(TFF_MOVIES[0]);
  renderMovieGrid();

  // Media Visualizer Canvas Engine
  function drawMediaVisualizer() {
    if (!ctx) return;
    visTime += 0.04;

    ctx.fillStyle = '#050b14';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (visMode === 0) {
      ctx.strokeStyle = '#008080';
      ctx.lineWidth = 1;
      const horizon = canvas.height * 0.45;

      for (let x = -canvas.width; x < canvas.width * 2; x += 40) {
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, horizon);
        ctx.lineTo(x + Math.sin(visTime * 0.5) * 40, canvas.height);
        ctx.stroke();
      }

      for (let i = 0; i < 12; i++) {
        const y = horizon + Math.pow(i / 12, 2.2) * (canvas.height - horizon);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      ctx.strokeStyle = '#00ff66';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x < canvas.width; x += 4) {
        const y = horizon * 0.5 + Math.sin(x * 0.03 + visTime * 4) * 20 * (isPlaying ? 1 : 0.1)
          + Math.cos(x * 0.015 - visTime * 2) * 10;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = '#ffaa00';
      ctx.beginPath();
      ctx.arc(canvas.width / 2, horizon - 5, 28, Math.PI, 0, false);
      ctx.fill();

    } else if (visMode === 1) {
      const bars = 32;
      const barWidth = canvas.width / bars - 4;
      for (let i = 0; i < bars; i++) {
        const heightMultiplier = isPlaying ? Math.abs(Math.sin(i * 0.3 + visTime * 5)) : 0.05;
        const barHeight = heightMultiplier * (canvas.height * 0.75);
        const x = i * (barWidth + 4) + 4;
        const y = canvas.height - barHeight - 10;

        const grad = ctx.createLinearGradient(0, y, 0, canvas.height);
        grad.addColorStop(0, '#ff0055');
        grad.addColorStop(0.5, '#ffff00');
        grad.addColorStop(1, '#00ff66');

        ctx.fillStyle = grad;
        ctx.fillRect(x, y, barWidth, barHeight);
      }
    } else {
      for (let i = 0; i < 70; i++) {
        const angle = (i * 137.5) * (Math.PI / 180);
        const speed = (i % 5 + 1) * 0.8;
        const dist = ((visTime * speed * 25 + i * 15) % 200);
        const x = canvas.width / 2 + Math.cos(angle) * dist;
        const y = canvas.height / 2 + Math.sin(angle) * dist;
        const size = Math.max(1, (dist / 200) * 3.5);

        ctx.fillStyle = i % 3 === 0 ? '#00ffff' : (i % 2 === 0 ? '#ff00ff' : '#ffffff');
        ctx.fillRect(x, y, size, size);
      }
    }

    if (isPlaying && playerSeek && playerTime) {
      const cur = parseInt(playerSeek.value, 10);
      const next = (cur + 1) % 106;
      playerSeek.value = next;
      const mins = String(Math.floor(next / 60)).padStart(2, '0');
      const secs = String(next % 60).padStart(2, '0');
      playerTime.textContent = `${mins}:${secs} / 01:45`;
    }

    animFrameId = requestAnimationFrame(drawMediaVisualizer);
  }
  drawMediaVisualizer();

  document.getElementById('btn-player-play')?.addEventListener('click', () => {
    sound.playClick();
    isPlaying = true;
    if (screenHud) screenHud.textContent = `ACTIVE MOVIE 98 // ${activeMovie ? activeMovie.title.toUpperCase() : 'TRAILER'} // PLAYING`;
  });

  document.getElementById('btn-player-pause')?.addEventListener('click', () => {
    sound.playClick();
    isPlaying = false;
    if (screenHud) screenHud.textContent = 'ACTIVE MOVIE 98 // PAUSED';
  });

  document.getElementById('btn-player-stop')?.addEventListener('click', () => {
    sound.playClick();
    isPlaying = false;
    if (playerSeek) playerSeek.value = 0;
    if (playerTime) playerTime.textContent = '00:00 / 01:45';
    if (screenHud) screenHud.textContent = 'ACTIVE MOVIE 98 // STOPPED';
  });

  document.getElementById('btn-vis-mode')?.addEventListener('click', (e) => {
    sound.playClick();
    visMode = (visMode + 1) % 3;
    const names = ['Mode: 3D Grid', 'Mode: Spectrum', 'Mode: Starfield'];
    e.target.textContent = names[visMode];
  });

  if (trailerSelect) {
    trailerSelect.addEventListener('change', () => {
      sound.playClick();
      const selectedName = trailerSelect.options[trailerSelect.selectedIndex].text;
      if (playerStatus) playerStatus.textContent = `Playing: ${selectedName} (56k Stream)`;
    });
  }

  const miniCalGrid = document.getElementById('miniCalGrid');
  if (miniCalGrid) {
    const today = new Date();
    const curDate = today.getDate();
    for (let d = 1; d <= 31; d++) {
      const dayEl = document.createElement('div');
      dayEl.className = `day ${d === curDate ? 'today' : ''}`;
      dayEl.textContent = d;
      dayEl.addEventListener('click', () => {
        sound.playClick();
        miniCalGrid.querySelectorAll('.day').forEach(el => el.classList.remove('today'));
        dayEl.classList.add('today');
      });
      miniCalGrid.appendChild(dayEl);
    }
  }

  const tasksTable = document.getElementById('tasksTable');
  const taskCountStatus = document.getElementById('taskCountStatus');

  function updateTaskCounters() {
    if (!tasksTable) return;
    const rows = tasksTable.querySelectorAll('tbody tr');
    let completed = 0;
    rows.forEach(r => {
      const cb = r.querySelector('input[type="checkbox"]');
      if (cb && cb.checked) {
        completed++;
        r.classList.add('completed');
      } else {
        r.classList.remove('completed');
      }
    });
    if (taskCountStatus) {
      taskCountStatus.textContent = `${rows.length} Tasks in schedule (${completed} Completed)`;
    }
  }

  tasksTable?.addEventListener('change', (e) => {
    if (e.target.matches('input[type="checkbox"]')) {
      sound.playClick();
      updateTaskCounters();
    }
  });

  const addTaskForm = document.getElementById('addTaskForm');
  const newTaskInput = document.getElementById('newTaskInput');
  const tasksBody = document.getElementById('tasksBody');

  if (addTaskForm && newTaskInput && tasksBody) {
    addTaskForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = newTaskInput.value.trim();
      if (!val) return;
      sound.playClick();

      const newRow = document.createElement('tr');
      newRow.innerHTML = `
        <td><input type="checkbox"></td>
        <td></td>
        <td>${val}</td>
        <td>Aug 20, 14:00</td>
        <td><span style="color:#000080;">Custom</span></td>
      `;
      tasksBody.appendChild(newRow);
      newTaskInput.value = '';
      updateTaskCounters();
    });
  }

  const docSheet = document.getElementById('docSheet');
  const docWordCount = document.getElementById('docWordCount');
  const tocItems = document.querySelectorAll('.toc-item');

  function updateWordCount() {
    if (!docSheet || !docWordCount) return;
    const text = docSheet.innerText || '';
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const chars = text.length;
    docWordCount.textContent = `Words: ${words} | Chars: ${chars}`;
  }

  docSheet?.addEventListener('input', updateWordCount);

  tocItems.forEach(item => {
    item.addEventListener('click', () => {
      sound.playClick();
      tocItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      const secId = item.dataset.sec;
      const targetEl = document.getElementById(secId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  document.getElementById('btn-doc-bold')?.addEventListener('click', () => {
    sound.playClick();
    document.execCommand('bold', false, null);
  });
  document.getElementById('btn-doc-italic')?.addEventListener('click', () => {
    sound.playClick();
    document.execCommand('italic', false, null);
  });
  document.getElementById('btn-doc-underline')?.addEventListener('click', () => {
    sound.playClick();
    document.execCommand('underline', false, null);
  });

  document.getElementById('fontSelector')?.addEventListener('change', (e) => {
    sound.playClick();
    if (docSheet) docSheet.style.fontFamily = e.target.value;
  });

  document.getElementById('fontSizeSelector')?.addEventListener('change', (e) => {
    sound.playClick();
    if (docSheet) docSheet.style.fontSize = e.target.value;
  });

  document.getElementById('btn-doc-save')?.addEventListener('click', () => {
    sound.playDing();
    alert('Whitebook.doc successfully saved to C:\\My Documents\\Whitebook.doc');
  });

  document.getElementById('btn-doc-print')?.addEventListener('click', () => {
    sound.playDing();
    window.print();
  });

  const startBtn = document.getElementById('startBtn');
  const startMenu = document.getElementById('startMenu');

  function toggleStartMenu() {
    sound.playClick();
    const isOpen = startMenu.classList.toggle('open');
    startBtn.classList.toggle('pressed', isOpen);
    startBtn.setAttribute('aria-expanded', isOpen);
  }

  function closeStartMenu() {
    if (startMenu && startMenu.classList.contains('open')) {
      startMenu.classList.remove('open');
      startBtn?.classList.remove('pressed');
      startBtn?.setAttribute('aria-expanded', 'false');
    }
  }

  startBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleStartMenu();
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#startMenu') && !e.target.closest('#startBtn')) {
      closeStartMenu();
    }
  });

  document.querySelectorAll('.start-menu-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.playClick();
      closeStartMenu();

      const action = item.dataset.action;
      if (action === 'open-about') openWindow('win-about');
      else if (action === 'open-trailer') openWindow('win-trailer');
      else if (action === 'open-schedule') openWindow('win-schedule');
      else if (action === 'open-whitebook') openWindow('win-whitebook');
      else if (action === 'open-trinitas') openWindow('win-trinitas');
      else if (action === 'toggle-crt') {
        document.body.classList.toggle('crt-active');
      } else if (action === 'cascade-errors') {
        for (let i = 0; i < 4; i++) {
          setTimeout(() => spawnErrorDialog(300 + i * 25, 180 + i * 25), i * 120);
        }
      } else if (action === 'shutdown') {
        sound.playErrorChord();
        const confirmShut = confirm('Shut down Microsoft Windows 98 Workstation?');
        if (confirmShut) {
          document.body.innerHTML = `
            <div style="width:100vw;height:100vh;background:#000;color:#ff9900;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Courier New', monospace;text-align:center;">
              <h1 style="font-size:26px;margin-bottom:12px;">It's now safe to turn off your computer.</h1>
              <p style="font-size:14px;color:#888;">(Click anywhere to restart Windows 98)</p>
            </div>
          `;
          document.body.addEventListener('click', () => window.location.reload(), { once: true });
        }
      }
    });
  });

  const clockEl = document.getElementById('systemClock');
  function updateClock() {
    if (!clockEl) return;
    const now = new Date();
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    clockEl.textContent = `${hours}:${minutes} ${ampm}`;
  }
  updateClock();
  setInterval(updateClock, 1000);

  const traySoundToggle = document.getElementById('traySoundToggle');
  if (traySoundToggle) {
    traySoundToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isMuted = sound.toggleMute();
      traySoundToggle.style.opacity = isMuted ? '0.3' : '1';
      traySoundToggle.title = isMuted ? 'Sound Muted (Click to enable)' : 'Sound Enabled (Click to mute)';
      if (!isMuted) sound.playDing();
    });
  }

  const trayCrtToggle = document.getElementById('trayCrtToggle');
  if (trayCrtToggle) {
    trayCrtToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.playClick();
      document.body.classList.toggle('crt-active');
    });
  }

  document.getElementById('btn-ie-reload')?.addEventListener('click', () => {
    sound.playClick();
    const iframe = document.getElementById('trinitasIframe');
    if (iframe) iframe.src = 'https://www.smatrinitas.sch.id/';
  });

  document.getElementById('btn-ie-home')?.addEventListener('click', () => {
    sound.playClick();
    const iframe = document.getElementById('trinitasIframe');
    if (iframe) iframe.src = 'https://www.smatrinitas.sch.id/';
  });

  document.getElementById('btn-ie-back')?.addEventListener('click', () => {
    sound.playClick();
    const iframe = document.getElementById('trinitasIframe');
    if (iframe && iframe.contentWindow) {
      try { iframe.contentWindow.history.back(); } catch (err) { iframe.src = 'https://www.smatrinitas.sch.id/'; }
    }
  });

  document.getElementById('btn-ie-forward')?.addEventListener('click', () => {
    sound.playClick();
    const iframe = document.getElementById('trinitasIframe');
    if (iframe && iframe.contentWindow) {
      try { iframe.contentWindow.history.forward(); } catch (err) { }
    }
  });
});
