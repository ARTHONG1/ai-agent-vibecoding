// 41–44 · 인천 AIEP 공식 자료 슬라이드 인터랙션 (실제 공식 영상 임베드 · 탭 전환 · 풀스크린 라이트박스 · 이탈 시 자동 정지)
(() => {
  const SLIDE_IDS = ['s-aiep-intro', 's-aiep-step1', 's-aiep-step2', 's-aiep-step3'];

  // 1. 공용 풀스크린 라이트박스 (실제 이미지 / QR 확대)
  let lb = document.getElementById('aiepLightbox');
  if (!lb) {
    lb = document.createElement('div');
    lb.id = 'aiepLightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = `
      <div class="aiep-lb-box">
        <button type="button" class="aiep-lb-close" aria-label="닫기">×</button>
        <img class="aiep-lb-img" alt="">
        <div class="aiep-lb-caption"></div>
        <div class="aiep-lb-sub"></div>
      </div>`;
    document.body.appendChild(lb);
  }
  const lbBox = lb.querySelector('.aiep-lb-box');
  const lbImg = lb.querySelector('.aiep-lb-img');
  const lbCap = lb.querySelector('.aiep-lb-caption');
  const lbSub = lb.querySelector('.aiep-lb-sub');
  const lbClose = lb.querySelector('.aiep-lb-close');

  function openLightbox({ src, caption, sub, isQr = false }) {
    lbBox.classList.toggle('qr-mode', !!isQr);
    lbImg.src = src;
    lbImg.alt = caption || '';
    lbCap.textContent = caption || '';
    lbSub.textContent = sub || '';
    lbSub.style.display = sub ? 'block' : 'none';
    lb.classList.add('open');
  }
  function closeLightbox() {
    lb.classList.remove('open');
  }
  lbClose.addEventListener('click', closeLightbox);
  lb.addEventListener('click', (e) => {
    if (e.target === lb) closeLightbox();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lb.classList.contains('open')) {
      e.stopPropagation();
      closeLightbox();
    }
  }, true);

  // 2. YouTube 공식 영상 지연 임베드 (클릭 시 iframe 생성, 이탈 시 제거)
  function stopVideos(scope) {
    scope.querySelectorAll('.aiep-yt-wrap').forEach((wrap) => {
      const iframe = wrap.querySelector('iframe.aiep-yt-iframe');
      if (iframe) iframe.remove();
    });
  }

  function playVideo(wrap) {
    if (wrap.querySelector('iframe.aiep-yt-iframe')) return;
    const vid = wrap.dataset.ytId;
    const start = parseInt(wrap.dataset.ytStart || '0', 10);
    const title = wrap.dataset.ytTitle || 'AIEP 공식 영상';
    if (!vid) return;

    const params = new URLSearchParams({
      autoplay: '1',
      rel: '0',
      modestbranding: '1',
      playsinline: '1'
    });
    if (start > 0) params.set('start', String(start));

    const iframe = document.createElement('iframe');
    iframe.className = 'aiep-yt-iframe';
    iframe.src = `https://www.youtube.com/embed/${vid}?${params.toString()}`;
    iframe.title = title;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    wrap.appendChild(iframe);
  }

  // 3. 각 AIEP 슬라이드 초기화
  function initSlide(slide) {
    if (!slide) return;

    // 탭 전환 (영상 ↔ 실제 이미지)
    const tabs = [...slide.querySelectorAll('.aiep-tab')];
    const panes = [...slide.querySelectorAll('.aiep-pane')];
    const footText = slide.querySelector('.aiep-foot-text');
    const ytExtLink = slide.querySelector('.aiep-yt-ext');
    const zoomFootBtn = slide.querySelector('.aiep-zoom-foot');

    function activateTab(idx) {
      stopVideos(slide);
      tabs.forEach((b, i) => b.classList.toggle('on', i === idx));
      panes.forEach((p, i) => p.classList.toggle('on', i === idx));
      const activePane = panes[idx];
      if (!activePane) return;

      if (footText && activePane.dataset.source) {
        footText.textContent = activePane.dataset.source;
      }
      const ytWrap = activePane.querySelector('.aiep-yt-wrap');
      const imgWrap = activePane.querySelector('.aiep-img-wrap');
      if (ytExtLink) {
        if (ytWrap && ytWrap.dataset.ytId) {
          const st = parseInt(ytWrap.dataset.ytStart || '0', 10);
          ytExtLink.href = `https://www.youtube.com/watch?v=${ytWrap.dataset.ytId}${st > 0 ? `&t=${st}s` : ''}`;
          ytExtLink.style.display = 'inline-flex';
        } else {
          ytExtLink.style.display = 'none';
        }
      }
      if (zoomFootBtn) {
        zoomFootBtn.style.display = imgWrap ? 'inline-flex' : 'none';
      }
    }

    tabs.forEach((btn, idx) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        activateTab(idx);
      });
    });

    // 영상 클릭 재생
    slide.querySelectorAll('.aiep-yt-wrap').forEach((wrap) => {
      wrap.addEventListener('click', (e) => {
        e.stopPropagation();
        playVideo(wrap);
      });
    });

    // 실제 이미지 클릭 확대
    slide.querySelectorAll('.aiep-img-wrap').forEach((wrap) => {
      wrap.addEventListener('click', (e) => {
        e.stopPropagation();
        const img = wrap.querySelector('img');
        if (!img) return;
        openLightbox({
          src: img.src,
          caption: wrap.dataset.caption || img.alt,
          sub: wrap.dataset.sub || ''
        });
      });
    });

    if (zoomFootBtn) {
      zoomFootBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const activeImg = slide.querySelector('.aiep-pane.on .aiep-img-wrap');
        if (activeImg) activeImg.click();
      });
    }

    // QR 카드 클릭 시 대형 스캔 모달
    slide.querySelectorAll('.aiep-qr-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        e.stopPropagation();
        openLightbox({
          src: card.dataset.qrSrc,
          caption: card.dataset.qrTitle,
          sub: card.dataset.qrUrl,
          isQr: true
        });
      });
    });

    // 상단 스텝 버튼 & 미니 플로우 클릭 시 해당 슬라이드로 이동
    slide.querySelectorAll('[data-jump-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetId = btn.dataset.jumpId;
        const all = [...document.querySelectorAll('#stage .slide')];
        const targetIdx = all.findIndex((s) => s.id === targetId);
        if (targetIdx >= 0 && window.deck && typeof window.deck.go === 'function') {
          window.deck.go(targetIdx);
        }
      });
    });

    activateTab(0);
  }

  window.HOOKS = window.HOOKS || {};
  SLIDE_IDS.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    initSlide(el);
    window.HOOKS[id] = {
      enter() {},
      leave(s) {
        stopVideos(s);
        closeLightbox();
      }
    };
  });
})();
