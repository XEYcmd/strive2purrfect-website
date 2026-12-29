/* 猫二杯 · STRIVE "2" PURRFECT — interactions */
(() => {
  const doc = document;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Sticky header ---------- */
  const header = doc.querySelector<HTMLElement>('.site-header');
  const onScroll = (): void => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 16);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Deep-link anchor: jump straight to the target on load ---------- */
  if (window.location.hash.length > 1) {
    let anchorTarget: HTMLElement | null = null;
    try {
      anchorTarget = doc.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    } catch {
      anchorTarget = null;
    }
    if (anchorTarget) {
      const root = doc.documentElement;
      const previousBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      anchorTarget.scrollIntoView({ block: 'start' });
      // 深链落点已经在视口内，跳过入场过渡，避免首屏停在透明状态。
      const instantReveals: HTMLElement[] = [];
      doc.querySelectorAll<HTMLElement>('.reveal').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          el.classList.add('reveal--instant', 'is-visible');
          instantReveals.push(el);
        }
      });
      window.requestAnimationFrame(() => {
        root.style.scrollBehavior = previousBehavior;
        instantReveals.forEach((el) => el.classList.remove('reveal--instant'));
      });
      onScroll();
    }
  }

  /* ---------- Mobile navigation ---------- */
  const navToggle = doc.querySelector<HTMLButtonElement>('.nav-toggle');
  const siteNav = doc.querySelector<HTMLElement>('#site-nav');
  const mobileNav = window.matchMedia('(max-width: 980px)');

  function syncNavInert(): void {
    if (!siteNav) return;
    siteNav.inert = mobileNav.matches && !doc.body.classList.contains('nav-open');
  }

  function setNav(open: boolean): void {
    if (!navToggle || !siteNav) return;
    doc.body.classList.toggle('nav-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    syncNavInert();
    if (open) {
      const first = siteNav.querySelector<HTMLAnchorElement>('a');
      if (first) {
        window.requestAnimationFrame(() => {
          if (doc.body.classList.contains('nav-open')) first.focus({ preventScroll: true });
        });
      }
    }
  }

  if (navToggle && siteNav) {
    syncNavInert();

    navToggle.addEventListener('click', () => {
      setNav(!doc.body.classList.contains('nav-open'));
    });

    siteNav.addEventListener('click', (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (target?.closest('a')) setNav(false);
    });

    doc.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key === 'Escape' && doc.body.classList.contains('nav-open')) {
        setNav(false);
        navToggle.focus();
      }
    });

    mobileNav.addEventListener('change', () => {
      setNav(false);
    });
  }

  /* ---------- Stage BGM ---------- */
  interface TrackConfig {
    title: string;
    artist: string;
    src: string;
  }
  interface StageConfig {
    tracks: Record<string, TrackConfig>;
    labels: Record<string, string>;
    windows: Array<{ stage: string; start: string | null; end: string | null }>;
  }

  const audioDock = doc.querySelector<HTMLElement>('[data-audio-dock]');
  const audioEl = audioDock?.querySelector<HTMLAudioElement>('[data-audio-el]');
  const audioToggle = audioDock?.querySelector<HTMLButtonElement>('[data-audio-toggle]');
  const audioStageEl = audioDock?.querySelector<HTMLElement>('[data-audio-stage]');
  const audioTitleEl = audioDock?.querySelector<HTMLElement>('[data-audio-title]');
  const audioArtistEl = audioDock?.querySelector<HTMLElement>('[data-audio-artist]');
  const stageConfigEl = doc.getElementById('stage-config');

  let stageConfig: StageConfig | null = null;
  try {
    stageConfig = stageConfigEl?.textContent ? (JSON.parse(stageConfigEl.textContent) as StageConfig) : null;
  } catch {
    stageConfig = null;
  }

  const BGM_KEY = 's2p-bgm';
  const BGM_TIME_KEY = 's2p-bgm-time';
  const BGM_TRACK_KEY = 's2p-bgm-track';
  const BGM_VOLUME = 0.32;
  const BGM_DUCK_VOLUME = 0.06;

  let bgmStage = 'pre';
  let bgmPlaying = false;
  let bgmShouldPlay = true;
  let bgmDucked = false;
  let bgmFade: number | null = null;
  let lastBgmSave = 0;
  let pendingResumeTime = 0;

  function bgmPref(): boolean {
    try {
      return window.localStorage.getItem(BGM_KEY) !== 'off';
    } catch {
      return true;
    }
  }

  function setBgmPref(on: boolean): void {
    try {
      window.localStorage.setItem(BGM_KEY, on ? 'on' : 'off');
    } catch {
      /* localStorage can be unavailable; playback still works. */
    }
  }

  function saveBgmTime(): void {
    if (!audioEl) return;
    try {
      window.sessionStorage.setItem(BGM_TIME_KEY, String(audioEl.currentTime || 0));
      window.sessionStorage.setItem(BGM_TRACK_KEY, audioEl.currentSrc || audioEl.src);
    } catch {
      /* ignore */
    }
  }

  function resolveStage(now = Date.now()): string {
    if (!stageConfig) return 'pre';
    const windows = (stageConfig.windows || [])
      .filter((item) => item.start)
      .map((item) => ({
        stage: item.stage,
        start: Date.parse(item.start as string),
        end: item.end ? Date.parse(item.end) : Number.POSITIVE_INFINITY,
      }))
      .filter((item) => Number.isFinite(item.start))
      .sort((a, b) => a.start - b.start);

    for (const item of windows) {
      if (now >= item.start && now < item.end) return item.stage;
    }
    if (windows.length) {
      const lastEnd = Math.max(...windows.map((item) => item.end));
      if (Number.isFinite(lastEnd) && now >= lastEnd) return 'after';
    }
    return 'pre';
  }

  function trackFor(stage: string): TrackConfig | null {
    return stageConfig?.tracks?.[stage] ?? stageConfig?.tracks?.pre ?? null;
  }

  function updateAudioLabels(): void {
    const label = stageConfig?.labels?.[bgmStage] ?? '开始前';
    const track = trackFor(bgmStage);
    if (audioStageEl) audioStageEl.textContent = label;
    if (audioTitleEl && track) audioTitleEl.textContent = track.title;
    if (audioArtistEl && track) audioArtistEl.textContent = track.artist;
    if (audioToggle) {
      const action = bgmPlaying ? '暂停' : '播放';
      audioToggle.setAttribute(
        'aria-label',
        track ? `${action}背景音乐：${label} · ${track.title} - ${track.artist}` : `${action}背景音乐`
      );
      audioToggle.setAttribute('aria-pressed', String(bgmPlaying));
    }
    audioDock?.classList.toggle('is-playing', bgmPlaying);
  }

  function loadBgmTrack(stage: string, resumeTime = 0): void {
    if (!audioEl) return;
    const track = trackFor(stage);
    if (!track) return;
    bgmStage = stage;
    pendingResumeTime = resumeTime > 1 ? resumeTime : 0;
    audioEl.preload = bgmPref() ? 'auto' : 'metadata';
    audioEl.src = track.src;
    audioEl.load();
    updateAudioLabels();
  }

  function whenBgmMetadataReady(): Promise<void> {
    if (!audioEl || audioEl.readyState >= 1) return Promise.resolve();
    return new Promise((resolve) => {
      const target = audioEl;
      const done = (): void => {
        target.removeEventListener('loadedmetadata', done);
        target.removeEventListener('error', done);
        resolve();
      };
      target.addEventListener('loadedmetadata', done);
      target.addEventListener('error', done);
    });
  }

  function fadeBgmVolume(target: number, duration = 400): void {
    if (!audioEl) return;
    if (bgmFade) window.cancelAnimationFrame(bgmFade);
    const start = audioEl.volume;
    const startedAt = performance.now();
    const step = (now: number): void => {
      const progress = Math.min(1, (now - startedAt) / duration);
      audioEl.volume = Math.max(0, Math.min(1, start + (target - start) * progress));
      if (progress < 1) bgmFade = window.requestAnimationFrame(step);
      else bgmFade = null;
    };
    bgmFade = window.requestAnimationFrame(step);
  }

  function showPausedUi(): void {
    audioDock?.classList.remove('is-playing');
    audioToggle?.setAttribute('aria-pressed', 'false');
    updateAudioLabels();
  }

  async function playBgm(): Promise<void> {
    if (!audioEl) return;
    bgmShouldPlay = true;
    audioEl.preload = 'auto';
    try {
      if (pendingResumeTime > 0) {
        await whenBgmMetadataReady();
        if (!bgmShouldPlay) return;
        if (pendingResumeTime > 0) {
          const resumeAt = pendingResumeTime;
          pendingResumeTime = 0;
          try {
            const duration = Number.isFinite(audioEl.duration) ? audioEl.duration : 0;
            audioEl.currentTime = duration ? Math.min(resumeAt, Math.max(0, duration - 1)) : resumeAt;
          } catch {
            /* seeking can fail before the file is ready */
          }
        }
      }
      await audioEl.play();
      if (!bgmShouldPlay) {
        audioEl.pause();
        return;
      }
      bgmPlaying = true;
      audioEl.volume = bgmDucked ? BGM_DUCK_VOLUME : BGM_VOLUME;
      updateAudioLabels();
      removeBgmUnlock();
    } catch {
      bgmPlaying = false;
      showPausedUi();
    }
  }

  function pauseBgm(): void {
    if (!audioEl) return;
    bgmShouldPlay = false;
    bgmPlaying = false;
    audioEl.pause();
    setBgmPref(false);
    showPausedUi();
  }

  function duckBgm(): void {
    bgmDucked = true;
    if (bgmPlaying) fadeBgmVolume(BGM_DUCK_VOLUME, 500);
  }

  function unduckBgm(): void {
    bgmDucked = false;
    if (bgmPlaying) fadeBgmVolume(BGM_VOLUME, 800);
  }

  let bgmUnlockAttached = false;
  function attachBgmUnlock(): void {
    if (bgmUnlockAttached) return;
    bgmUnlockAttached = true;
    doc.addEventListener('pointerdown', bgmUnlock);
    doc.addEventListener('keydown', bgmUnlock);
  }
  function removeBgmUnlock(): void {
    if (!bgmUnlockAttached) return;
    bgmUnlockAttached = false;
    doc.removeEventListener('pointerdown', bgmUnlock);
    doc.removeEventListener('keydown', bgmUnlock);
  }
  function bgmUnlock(): void {
    if (bgmShouldPlay && !bgmPlaying) void playBgm();
  }

  if (audioDock && audioEl && audioToggle && stageConfig) {
    audioEl.volume = BGM_VOLUME;
    bgmStage = resolveStage();

    let resumeTime = 0;
    try {
      const savedTrack = window.sessionStorage.getItem(BGM_TRACK_KEY);
      const savedTime = Number(window.sessionStorage.getItem(BGM_TIME_KEY) || '0');
      const track = trackFor(bgmStage);
      if (track && savedTrack === new URL(track.src, window.location.href).href && savedTime > 1) {
        resumeTime = savedTime;
      }
    } catch {
      /* ignore */
    }

    const allowPreload = bgmPref();
    audioEl.preload = allowPreload ? 'auto' : 'metadata';
    loadBgmTrack(bgmStage, resumeTime);
    bgmShouldPlay = allowPreload;

    audioToggle.addEventListener('click', () => {
      if (bgmPlaying) {
        pauseBgm();
      } else {
        setBgmPref(true);
        void playBgm();
      }
    });

    audioEl.addEventListener('timeupdate', () => {
      const now = Date.now();
      if (now - lastBgmSave < 1200) return;
      lastBgmSave = now;
      saveBgmTime();
    });
    window.addEventListener('pagehide', saveBgmTime);

    audioEl.addEventListener('error', () => {
      audioDock.classList.add('is-error');
      if (audioTitleEl) audioTitleEl.textContent = 'BGM 暂不可用';
      if (audioArtistEl) audioArtistEl.textContent = '请稍后再试';
    });

    if (bgmShouldPlay) {
      void playBgm();
      attachBgmUnlock();
    } else {
      showPausedUi();
    }

    const hasStageSchedule = (stageConfig.windows || []).some((item) => item.start);
    if (hasStageSchedule) {
      window.setInterval(() => {
        const next = resolveStage();
        if (next === bgmStage) return;
        const wasPlaying = bgmPlaying;
        const shouldPlay = wasPlaying && bgmShouldPlay;
        audioEl.pause();
        bgmPlaying = false;
        loadBgmTrack(next);
        if (shouldPlay) void playBgm();
        else showPausedUi();
      }, 60_000);
    }
  }

  /* ---------- Ambient room tone + announcement dialog ---------- */
  let ambientCtx: AudioContext | null = null;
  let ambientMaster: GainNode | null = null;
  let ambientNodes: AudioScheduledSourceNode[] = [];

  function startAmbient(): void {
    duckBgm();
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!ambientCtx) ambientCtx = new Ctx();
    const ctx = ambientCtx;
    void ctx.resume();

    stopAmbient(false);
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 1.4);
    master.connect(ctx.destination);
    ambientMaster = master;

    const length = Math.floor(ctx.sampleRate * 3);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 420;
    lowpass.Q.value = 0.7;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.5;
    noise.connect(lowpass).connect(noiseGain).connect(master);
    noise.start();
    ambientNodes.push(noise);

    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.14;
    droneGain.connect(master);
    [55, 82.5, 110.01].forEach((frequency, index) => {
      const osc = ctx.createOscillator();
      osc.type = index === 2 ? 'triangle' : 'sine';
      osc.frequency.value = frequency;
      const gain = ctx.createGain();
      gain.gain.value = [1, 0.55, 0.16][index];
      osc.connect(gain).connect(droneGain);
      osc.start();
      ambientNodes.push(osc);
    });

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.18;
    lfo.connect(lfoGain).connect(noiseGain.gain);
    lfo.start();
    ambientNodes.push(lfo);
  }

  function stopAmbient(restoreBgm = true): void {
    if (restoreBgm) unduckBgm();
    if (!ambientCtx || !ambientMaster) return;
    const ctx = ambientCtx;
    const master = ambientMaster;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7);
    const nodes = ambientNodes;
    ambientNodes = [];
    ambientMaster = null;
    window.setTimeout(() => {
      nodes.forEach((node) => {
        try {
          node.stop();
        } catch {
          /* already stopped */
        }
      });
      try {
        master.disconnect();
      } catch {
        /* already disconnected */
      }
    }, 800);
  }

  const newsDialog = doc.getElementById('news-dialog') as HTMLDialogElement | null;
  const newsTriggers = doc.querySelectorAll<HTMLButtonElement>('[data-news-open]');
  if (newsDialog && newsTriggers.length && typeof newsDialog.showModal === 'function') {
    const newsImage = newsDialog.querySelector<HTMLImageElement>('[data-news-dialog-image]');
    const newsDate = newsDialog.querySelector<HTMLElement>('[data-news-dialog-date]');
    newsImage?.addEventListener('load', () => newsImage.classList.add('is-loaded'));
    newsImage?.addEventListener('error', () => newsImage.classList.add('is-loaded'));
    const newsTag = newsDialog.querySelector<HTMLElement>('[data-news-dialog-tag]');
    const newsTitle = newsDialog.querySelector<HTMLElement>('[data-news-dialog-title]');
    const newsBody = newsDialog.querySelector<HTMLElement>('[data-news-dialog-body]');
    const newsClose = newsDialog.querySelector<HTMLButtonElement>('.dialog-close');
    let newsReturnFocus: HTMLElement | null = null;

    const closeNews = (): void => {
      if (newsDialog.open) newsDialog.close();
    };

    newsTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        newsReturnFocus = trigger;
        if (newsTitle) newsTitle.textContent = trigger.dataset.newsTitle || '';
        if (newsDate) newsDate.textContent = trigger.dataset.newsDate || '';
        if (newsTag) newsTag.textContent = trigger.dataset.newsTag || '公告';
        if (newsImage) {
          // 直接复用卡片上已经加载好的图，避免灯箱再等一张大图，
          // 也避免切换时短暂显示上一张公告的图。
          const thumb =
            trigger.querySelector<HTMLImageElement>('img')?.currentSrc ||
            trigger.dataset.newsImage ||
            '';
          newsImage.classList.remove('is-loaded');
          newsImage.removeAttribute('srcset');
          newsImage.removeAttribute('sizes');
          newsImage.src = thumb;
          newsImage.alt = trigger.dataset.newsAlt || '';
          if (newsImage.complete) newsImage.classList.add('is-loaded');
        }
        if (newsBody) {
          let paragraphs: string[] = [];
          try {
            paragraphs = JSON.parse(trigger.dataset.newsBody || '[]') as string[];
          } catch {
            paragraphs = [];
          }
          newsBody.replaceChildren(
            ...paragraphs.map((text) => {
              const paragraph = doc.createElement('p');
              paragraph.textContent = text;
              return paragraph;
            })
          );
        }
        if (!newsDialog.open) newsDialog.showModal();
        doc.body.classList.add('dialog-open');
        startAmbient();
      });
    });

    newsClose?.addEventListener('click', closeNews);
    newsDialog.addEventListener('click', (event) => {
      if (event.target === newsDialog) closeNews();
    });
    newsDialog.addEventListener('close', () => {
      doc.body.classList.remove('dialog-open');
      stopAmbient();
      newsReturnFocus?.focus();
    });
  }

  /* ---------- QR dialog ---------- */
  const qrDialog = doc.getElementById('qr-dialog') as HTMLDialogElement | null;
  const qrTriggers = doc.querySelectorAll<HTMLButtonElement>('[data-qr-open]');
  if (qrDialog && qrTriggers.length && typeof qrDialog.showModal === 'function') {
    const qrImage = qrDialog.querySelector<HTMLImageElement>('[data-qr-dialog-image]');
    const qrKicker = qrDialog.querySelector<HTMLElement>('[data-qr-dialog-kicker]');
    const qrTitle = qrDialog.querySelector<HTMLElement>('[data-qr-dialog-title]');
    const qrIdLabel = qrDialog.querySelector<HTMLElement>('[data-qr-dialog-id-label]');
    const qrId = qrDialog.querySelector<HTMLElement>('[data-qr-dialog-id]');
    const qrAction = qrDialog.querySelector<HTMLElement>('[data-qr-dialog-action]');
    const qrHint = qrDialog.querySelector<HTMLElement>('[data-qr-dialog-hint]');
    const qrLink = qrDialog.querySelector<HTMLAnchorElement>('[data-qr-dialog-link]');
    const qrClose = qrDialog.querySelector<HTMLButtonElement>('[data-qr-close]');
    const defaultQrHint = qrHint?.textContent || '';
    let qrReturnFocus: HTMLElement | null = null;

    const markQrImageLoaded = (): void => {
      qrImage?.classList.add('is-loaded');
    };
    qrImage?.addEventListener('load', markQrImageLoaded);
    qrImage?.addEventListener('error', markQrImageLoaded);

    const closeQr = (): void => {
      if (qrDialog.open) qrDialog.close();
    };

    qrTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        qrReturnFocus = trigger;
        const data = trigger.dataset;
        if (qrKicker) qrKicker.textContent = data.qrKicker || '';
        if (qrTitle) qrTitle.textContent = data.qrTitle || '';
        if (qrIdLabel) qrIdLabel.textContent = data.qrIdLabel || '';
        if (qrId) qrId.textContent = data.qrId || '';
        if (qrAction) qrAction.textContent = data.qrAction || '打开链接';
        if (qrHint) qrHint.textContent = data.qrHint || defaultQrHint;
        if (qrLink) qrLink.href = data.qrUrl || '#';
        if (qrImage) {
          qrImage.classList.remove('is-loaded');
          qrImage.removeAttribute('srcset');
          qrImage.removeAttribute('sizes');
          qrImage.alt = data.qrAlt || '';
          qrImage.src = data.qrSrc || '';
          if (qrImage.complete && qrImage.naturalWidth > 0) markQrImageLoaded();
        }
        if (!qrDialog.open) qrDialog.showModal();
        doc.body.classList.add('dialog-open');
      });
    });

    qrClose?.addEventListener('click', closeQr);
    qrDialog.addEventListener('click', (event) => {
      if (event.target === qrDialog) closeQr();
    });
    qrDialog.addEventListener('close', () => {
      doc.body.classList.remove('dialog-open');
      qrReturnFocus?.focus();
    });
  }

  /* ---------- Registration form ---------- */
  const entryForm = doc.querySelector<HTMLFormElement>('[data-entry-form]');
  if (entryForm) {
    const formStatus = entryForm.querySelector<HTMLElement>('.form-status');
    const formSubmit = entryForm.querySelector<HTMLButtonElement>('button[type="submit"]');
    const formReady = entryForm.dataset.ready === 'true';
    const formState = entryForm.dataset.state || '';
    const ajaxUrl = entryForm.dataset.ajax || '';
    const qqField = entryForm.querySelector<HTMLInputElement>('input[name="QQ"]');
    const emailField = entryForm.querySelector<HTMLInputElement>('input[name="邮箱"]');
    const CONTACT_REQUIRED = '请至少填写 QQ 或邮箱其中一项，方便赛事组联系你。';

    const syncContactValidity = (): void => {
      if (!qqField) return;
      const missing = !qqField.value.trim() && !emailField?.value.trim();
      qqField.setCustomValidity(missing ? CONTACT_REQUIRED : '');
    };

    syncContactValidity();
    qqField?.addEventListener('input', syncContactValidity);
    emailField?.addEventListener('input', syncContactValidity);

    const setFormStatus = (message: string, state: 'pending' | 'success' | 'error'): void => {
      if (!formStatus) return;
      formStatus.textContent = message;
      formStatus.classList.remove('is-pending', 'is-success', 'is-error');
      formStatus.classList.add(`is-${state}`);
    };

    entryForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!formReady || !ajaxUrl) {
        if (formState === 'closed') {
          setFormStatus('报名通道尚未开启，正式报名开始后即可提交。', 'pending');
        } else {
          setFormStatus('报名邮箱还在确认，暂时不能提交。可以先发邮件联系我们。', 'error');
        }
        return;
      }
      syncContactValidity();
      if (!entryForm.reportValidity()) return;

      const honey = entryForm.querySelector<HTMLInputElement>('input[name="_honey"]');
      if (honey?.value) {
        setFormStatus('提交成功。我们已经收到，会尽快联系你。', 'success');
        entryForm.reset();
        return;
      }

      formSubmit?.setAttribute('disabled', '');
      entryForm.setAttribute('aria-busy', 'true');
      setFormStatus('正在发送…可能需要几秒，请不要关闭页面。', 'pending');

      const payload = new FormData(entryForm);
      payload.delete('_next');

      fetch(ajaxUrl, {
        method: 'POST',
        body: payload,
        headers: { Accept: 'application/json' },
      })
        .then(async (response) => {
          // FormSubmit 的 AJAX 响应头是 text/html，正文却是 JSON，不能按 Content-Type 判断。
          const raw = (await response.text().catch(() => '')).replace(/^\uFEFF/, '').trim();
          let result: { success?: string | boolean; message?: string } | null = null;
          try {
            result = raw
              ? (JSON.parse(raw) as { success?: string | boolean; message?: string })
              : null;
          } catch {
            result = null;
          }
          const succeeded = response.ok && (result?.success === true || result?.success === 'true');
          if (!succeeded) {
            throw new Error(result?.message || '发送失败');
          }
          entryForm.reset();
          setFormStatus('提交成功。我们已经收到，会尽快通过 QQ 或邮箱联系你。', 'success');
        })
        .catch(() => {
          setFormStatus('发送失败。请稍后再试，或直接发邮件给赛事组。', 'error');
        })
        .finally(() => {
          entryForm.removeAttribute('aria-busy');
          formSubmit?.removeAttribute('disabled');
        });
    });

    // 通知页面内联兜底脚本：表单已由主脚本接管。
    entryForm.dataset.ajaxBound = '1';
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = doc.querySelectorAll<HTMLElement>('.reveal');
  if (reveals.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      reveals.forEach((el) => {
        el.classList.add('is-visible');
      });
    } else {
      let revealObserver: IntersectionObserver;
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );
      reveals.forEach((el) => {
        revealObserver.observe(el);
      });
    }
  }

  // Reveal handling is ready, so the inline fallback timer is no longer needed.
  const revealFallback = (window as unknown as { __s2pRevealFallback?: number }).__s2pRevealFallback;
  if (typeof revealFallback === 'number') {
    window.clearTimeout(revealFallback);
    delete (window as unknown as { __s2pRevealFallback?: number }).__s2pRevealFallback;
  }

  /* ---------- Cold mode easter egg ---------- */
  const coldButtons = doc.querySelectorAll<HTMLButtonElement>('[data-cold-toggle]');
  const storageKey = 's2p-cold';

  function getCold(): boolean {
    try {
      return window.localStorage.getItem(storageKey) === '1';
    } catch {
      return false;
    }
  }

  function applyCold(cold: boolean): void {
    coldButtons.forEach((button) => {
      button.classList.toggle('is-cold', cold);
      button.setAttribute('aria-pressed', String(cold));
      button.setAttribute(
        'aria-label',
        cold ? '赛事状态：冰冷筹备中，点击切换' : '赛事状态：火热筹备中，点击切换'
      );
    });
  }

  if (coldButtons.length) {
    applyCold(getCold());
    coldButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const next = !button.classList.contains('is-cold');
        applyCold(next);
        try {
          window.localStorage.setItem(storageKey, next ? '1' : '0');
        } catch {
          /* localStorage can be unavailable; the page still works. */
        }
      });
    });
  }

  /* ---------- Page table of contents ---------- */
  const tocLinks = doc.querySelectorAll<HTMLAnchorElement>(
    ".toc a[href^='#'], .page-toc a[href^='#']"
  );
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const sections: Array<{ link: HTMLAnchorElement; section: HTMLElement }> = [];
    tocLinks.forEach((link) => {
      const id = link.getAttribute('href')?.slice(1);
      if (!id) return;
      const section = doc.getElementById(id);
      if (section) sections.push({ link, section });
    });

    if (sections.length) {
      const tocObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            sections.forEach((item) => {
              item.link.classList.toggle('is-active', item.section === entry.target);
            });
          });
        },
        { rootMargin: '-18% 0px -68% 0px', threshold: 0 }
      );
      sections.forEach((item) => {
        tocObserver.observe(item.section);
      });
    }
  }

  /* ---------- Subtle hero mark parallax ---------- */
  const mark = doc.querySelector<HTMLElement>('.lockup-mark');
  const hero = doc.querySelector<HTMLElement>('.hero');
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  if (mark && hero && finePointer && !reduceMotion) {
    let raf: number | null = null;
    hero.addEventListener('mousemove', (event: MouseEvent) => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        mark.style.transform = `translate(${x * 12}px, ${y * 10}px)`;
        raf = null;
      });
    });
    hero.addEventListener('mouseleave', () => {
      mark.style.transform = '';
    });
  }

  /* ---------- Anchor links: close mobile nav after jump ---------- */
  doc.addEventListener('click', (event: MouseEvent) => {
    const target = event.target as Element | null;
    const anchor = target?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (anchor && doc.body.classList.contains('nav-open')) setNav(false);
  });
})();
