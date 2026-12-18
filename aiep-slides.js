// 41–44 · 인천 AIEP 공식 자료 슬라이드 인터랙션 (실제 공식 영상 임베드 · 탭 전환 · 풀스크린 라이트박스 · 이탈 시 자동 정지)
(() => {
  const SLIDE_IDS = ['s-aiep-intro', 's-aiep-step1', 's-aiep-step2', 's-aiep-step3', 's-aiep-edutech', 's-aiep-math', 's-aiep-math-tools'];
  let selectMathTab = null;
  let selectMathToolTab = null;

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

    // 45쪽 전용: 5종 수학 에듀테크 탭 + 좌측 미디어/우측 상세 연동
    const mathTabs = [...slide.querySelectorAll('.aiep-math-tab')];
    if (mathTabs.length) {
      const mathMediaGroups = [...slide.querySelectorAll('.aiep-math-media')];
      const mathPanels = [...slide.querySelectorAll('.aiep-math-panel')];

      function activateMathTool(toolIdx) {
        stopVideos(slide);
        mathTabs.forEach((b, i) => b.classList.toggle('on', i === toolIdx));
        mathPanels.forEach((p, i) => p.classList.toggle('on', i === toolIdx));
        mathMediaGroups.forEach((g, i) => {
          g.style.display = i === toolIdx ? 'flex' : 'none';
        });
        const grp = mathMediaGroups[toolIdx];
        if (grp && typeof grp._activateSub === 'function') grp._activateSub(0);
      }

      mathMediaGroups.forEach((grp) => {
        const subTabs = [...grp.querySelectorAll('.aiep-tab')];
        const subPanes = [...grp.querySelectorAll('.aiep-pane')];
        const gFoot = grp.querySelector('.aiep-foot-text');
        const gYt = grp.querySelector('.aiep-yt-ext');
        const gZoom = grp.querySelector('.aiep-zoom-foot');

        function activateSub(sIdx) {
          stopVideos(grp);
          subTabs.forEach((b, i) => b.classList.toggle('on', i === sIdx));
          subPanes.forEach((p, i) => p.classList.toggle('on', i === sIdx));
          const pane = subPanes[sIdx];
          if (!pane) return;
          if (gFoot && pane.dataset.source) gFoot.textContent = pane.dataset.source;
          const ytWrap = pane.querySelector('.aiep-yt-wrap');
          const imgWrap = pane.querySelector('.aiep-img-wrap');
          if (gYt) {
            if (ytWrap && ytWrap.dataset.ytId) {
              const st = parseInt(ytWrap.dataset.ytStart || '0', 10);
              gYt.href = `https://www.youtube.com/watch?v=${ytWrap.dataset.ytId}${st > 0 ? `&t=${st}s` : ''}`;
              gYt.style.display = 'inline-flex';
            } else {
              gYt.style.display = 'none';
            }
          }
          if (gZoom) gZoom.style.display = imgWrap ? 'inline-flex' : 'none';
        }

        grp._activateSub = activateSub;
        subTabs.forEach((b, i) => b.addEventListener('click', (e) => { e.stopPropagation(); activateSub(i); }));
        if (gZoom) {
          gZoom.addEventListener('click', (e) => {
            e.stopPropagation();
            const activeImg = grp.querySelector('.aiep-pane.on .aiep-img-wrap');
            if (activeImg) activeImg.click();
          });
        }
        activateSub(0);
      });

      mathTabs.forEach((btn, idx) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          activateMathTool(idx);
        });
      });

      if (slide.id === 's-aiep-math') selectMathTab = activateMathTool;
      if (slide.id === 's-aiep-math-tools') selectMathToolTab = activateMathTool;
      activateMathTool(0);
    } else if (slide.id === 's-aiep-edutech') {
      // 45쪽 전용: 전체 보기 vs 수학 특화 강조 토글 + 수학/수업도구 클릭 시 46·47쪽 해당 탭 점프
      const segBtns = [...slide.querySelectorAll('.aiep-seg-btn')];
      segBtns.forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const mode = btn.dataset.mode;
          segBtns.forEach((b) => b.classList.toggle('on', b === btn));
          slide.classList.toggle('only-math', mode === 'math');
        });
      });

      slide.querySelectorAll('[data-jump-math]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = parseInt(btn.dataset.jumpMath || '0', 10);
          const all = [...document.querySelectorAll('#stage .slide')];
          const targetIdx = all.findIndex((s) => s.id === 's-aiep-math');
          if (targetIdx >= 0 && window.deck && typeof window.deck.go === 'function') {
            window.deck.go(targetIdx);
            if (typeof selectMathTab === 'function') selectMathTab(idx);
          }
        });
      });

      slide.querySelectorAll('[data-jump-tool]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = parseInt(btn.dataset.jumpTool || '0', 10);
          const all = [...document.querySelectorAll('#stage .slide')];
          const targetIdx = all.findIndex((s) => s.id === 's-aiep-math-tools');
          if (targetIdx >= 0 && window.deck && typeof window.deck.go === 'function') {
            window.deck.go(targetIdx);
            if (typeof selectMathToolTab === 'function') selectMathToolTab(idx);
          }
        });
      });
    } else {
      activateTab(0);
    }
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
