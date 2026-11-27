// Phòng Thi Thử Vấn Đáp (Đồng bộ bộ lọc Thành viên toàn cục, Bấm giờ 60s & Flashcard theo 6 Mảng)
window.VivaTrainer = (function () {
  const STORAGE_KEY = 'hanoi_explorer_study_mastered_v1';
  const MEMBER_NAMES = {
    binh: 'Lê Phú Bình',
    huan: 'Phạm Ngọc Huân',
    thieu: 'Hà Trung Hiếu',
    dhieu: 'Lê Duy Hiếu'
  };

  let masteredIds = new Set();
  let ownerFilter = 'all';
  let currentPool = [];
  let currentIndex = 0;
  let answerRevealed = false;
  let timerSeconds = 60;
  let timerHandle = null;
  let rootContainer = null;

  function loadMastered() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) masteredIds = new Set(arr);
      }
    } catch (_) {
      masteredIds = new Set();
    }
  }

  function saveMastered() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...masteredIds]));
    } catch (_) {}
    updateProgressBar();
  }

  function updateProgressBar() {
    const total = (window.APP_DATA && window.APP_DATA.vivaQuestions) ? window.APP_DATA.vivaQuestions.length : 0;
    const count = masteredIds.size;
    const pct = total ? Math.round((count / total) * 100) : 0;
    const txt = document.getElementById('viva-progress-text');
    const fill = document.getElementById('viva-progress-fill');
    if (txt) txt.textContent = `${count} / ${total} câu (${pct}%)`;
    if (fill) fill.style.width = `${pct}%`;
  }

  function buildPool(filterCat, onlyUnmastered) {
    const all = window.APP_DATA.vivaQuestions || [];
    currentPool = all.filter((item) => {
      if (filterCat !== 'all' && item.category !== filterCat) return false;
      if (ownerFilter !== 'all' && item.owner !== ownerFilter) return false;
      if (onlyUnmastered && masteredIds.has(item.id)) return false;
      return true;
    });
    for (let i = currentPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [currentPool[i], currentPool[j]] = [currentPool[j], currentPool[i]];
    }
    currentIndex = 0;
    answerRevealed = false;
  }

  function updateOwnerBadge() {
    const badge = document.getElementById('tr-owner-badge');
    if (!badge) return;
    if (ownerFilter === 'all') {
      badge.innerHTML = `<span class="tech-pill">Đang ôn: Cả nhóm aespa</span>`;
    } else {
      badge.innerHTML = `<span class="m-chip m-${ownerFilter}"><span class="m-dot"></span>Đang lọc theo: ${MEMBER_NAMES[ownerFilter] || ownerFilter}</span>`;
    }
  }

  function mount(container) {
    rootContainer = container;
    loadMastered();
    updateProgressBar();
    buildPool('all', false);

    const catOptions = (window.APP_DATA.vivaCategories || [])
      .map((c) => `<option value="${c.id}">${c.label}</option>`)
      .join('');

    container.innerHTML = `
      <div class="sim-box">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:8px;">
          <h3 style="margin:0;">Phòng thi thử vấn đáp &amp; Flashcard 60 giây</h3>
          <div id="tr-owner-badge"></div>
        </div>
        <div class="sim-controls">
          <select id="tr-cat-filter" class="member-select" aria-label="Chọn Mảng để ôn thi thử">${catOptions}</select>
          <label style="font-size:13px; font-weight:500;">
            <input type="checkbox" id="tr-only-unmastered" /> Chỉ bốc câu chưa thuộc
          </label>
          <button type="button" class="btn btn-primary" id="tr-shuffle-btn">Bốc bộ đề mới</button>
        </div>

        <div class="flashcard-stage" id="tr-stage"></div>

        <div class="sim-controls" style="margin-top:14px; justify-content:space-between;">
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn" id="tr-prev-btn">Câu trước</button>
            <button type="button" class="btn btn-accent" id="tr-flip-btn">Mở / Ẩn đáp án mẫu</button>
            <button type="button" class="btn btn-primary" id="tr-next-btn">Câu tiếp</button>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <span id="tr-timer-display" class="num-tabular" style="font-family:var(--font-mono); font-weight:600; font-size:13.5px; padding:6px 12px; border-radius:8px; background:var(--surface-alt); border:1px solid var(--hairline);">60s</span>
            <button type="button" class="btn" id="tr-timer-start">Bấm giờ 60s</button>
            <button type="button" class="btn" id="tr-mark-btn">Đánh dấu đã thuộc</button>
          </div>
        </div>
      </div>
    `;

    updateOwnerBadge();
    bindEvents(container);
    renderCard();
  }

  function refreshFromControls() {
    if (!rootContainer) return;
    const catEl = rootContainer.querySelector('#tr-cat-filter');
    const unmEl = rootContainer.querySelector('#tr-only-unmastered');
    const cat = catEl ? catEl.value : 'all';
    const unm = unmEl ? unmEl.checked : false;
    updateOwnerBadge();
    buildPool(cat, unm);
    resetTimer();
    renderCard();
  }

  function bindEvents(container) {
    container.querySelector('#tr-cat-filter').addEventListener('change', refreshFromControls);
    container.querySelector('#tr-only-unmastered').addEventListener('change', refreshFromControls);
    container.querySelector('#tr-shuffle-btn').addEventListener('click', refreshFromControls);

    container.querySelector('#tr-flip-btn').addEventListener('click', () => {
      if (currentPool.length === 0) return;
      answerRevealed = !answerRevealed;
      renderCard();
    });
    container.querySelector('#tr-next-btn').addEventListener('click', () => {
      if (currentPool.length === 0) return;
      currentIndex = (currentIndex + 1) % currentPool.length;
      answerRevealed = false;
      resetTimer();
      renderCard();
    });
    container.querySelector('#tr-prev-btn').addEventListener('click', () => {
      if (currentPool.length === 0) return;
      currentIndex = (currentIndex - 1 + currentPool.length) % currentPool.length;
      answerRevealed = false;
      resetTimer();
      renderCard();
    });
    container.querySelector('#tr-mark-btn').addEventListener('click', () => {
      const item = currentPool[currentIndex];
      if (!item) return;
      if (masteredIds.has(item.id)) masteredIds.delete(item.id);
      else masteredIds.add(item.id);
      saveMastered();
      renderCard();
      if (window.refreshVivaMasteredBadges) window.refreshVivaMasteredBadges();
    });
    container.querySelector('#tr-timer-start').addEventListener('click', toggleTimer);
  }

  function resetTimer() {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
    timerSeconds = 60;
    const disp = document.getElementById('tr-timer-display');
    const btn = document.getElementById('tr-timer-start');
    if (disp) {
      disp.textContent = '60s';
      disp.style.color = '';
    }
    if (btn) btn.textContent = 'Bấm giờ 60s';
  }

  function toggleTimer() {
    const disp = document.getElementById('tr-timer-display');
    const btn = document.getElementById('tr-timer-start');
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
      btn.textContent = 'Tiếp tục';
      return;
    }
    btn.textContent = 'Tạm dừng';
    timerHandle = setInterval(() => {
      timerSeconds -= 1;
      if (timerSeconds <= 0) {
        clearInterval(timerHandle);
        timerHandle = null;
        disp.textContent = 'Hết giờ (0s)';
        disp.style.color = 'var(--danger)';
        btn.textContent = 'Đặt lại 60s';
        return;
      }
      disp.textContent = `${timerSeconds}s`;
      if (timerSeconds <= 15) disp.style.color = 'var(--warn)';
    }, 1000);
  }

  function renderCard() {
    const stage = document.getElementById('tr-stage');
    const markBtn = document.getElementById('tr-mark-btn');
    if (!stage) return;

    if (currentPool.length === 0) {
      if (markBtn) {
        markBtn.textContent = 'Đánh dấu đã thuộc';
        markBtn.classList.remove('btn-accent');
      }
      stage.innerHTML = `
        <div style="text-align:center; padding:18px 12px;">
          <p style="margin:0 0 12px; color:var(--text-secondary);">
            Không còn câu hỏi nào khớp bộ lọc hiện tại (theo Mảng đang chọn, thành viên hoặc mục "Chỉ bốc câu chưa thuộc").
          </p>
          <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="tr-reset-cat-btn">Xem tất cả Mảng của thành viên này</button>
            <button type="button" class="btn" id="tr-reset-all-btn">Bỏ lọc &amp; ôn cả 28 câu</button>
          </div>
        </div>
      `;
      const rCat = stage.querySelector('#tr-reset-cat-btn');
      const rAll = stage.querySelector('#tr-reset-all-btn');
      if (rCat && rootContainer) {
        rCat.addEventListener('click', () => {
          rootContainer.querySelector('#tr-cat-filter').value = 'all';
          rootContainer.querySelector('#tr-only-unmastered').checked = false;
          refreshFromControls();
        });
      }
      if (rAll && rootContainer) {
        rAll.addEventListener('click', () => {
          rootContainer.querySelector('#tr-cat-filter').value = 'all';
          rootContainer.querySelector('#tr-only-unmastered').checked = false;
          if (window.setActiveMember) window.setActiveMember('all');
          else {
            ownerFilter = 'all';
            refreshFromControls();
          }
        });
      }
      return;
    }

    const q = currentPool[currentIndex];
    const isMastered = masteredIds.has(q.id);
    if (markBtn) {
      markBtn.textContent = isMastered ? 'Đã thuộc (Bỏ đánh dấu)' : 'Đánh dấu đã thuộc';
      markBtn.classList.toggle('btn-accent', isMastered);
    }

    const fmt = window.formatRich || ((t) => t);
    stage.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="lvl-badge ${q.level === 'basic' ? 'lvl-basic' : q.level === 'trap' ? 'lvl-trap' : 'lvl-deep'}">${q.levelLabel}</span>
          <span class="m-chip m-${q.owner}"><span class="m-dot"></span>${q.ownerName}</span>
          ${isMastered ? '<span class="lvl-badge lvl-basic">Đã thuộc</span>' : ''}
        </div>
        <span class="num-tabular" style="font-family:var(--font-mono); font-size:12.5px; color:var(--text-muted);">Thẻ ${currentIndex + 1} / ${currentPool.length}</span>
      </div>
      <h3 style="font-size:17px; font-weight:600; margin:6px 0 14px;">${fmt(q.q)}</h3>
      ${answerRevealed ? `
        <div class="editorial-split" style="gap:16px; border-top:1px solid var(--hairline); padding-top:14px;">
          <div class="layer-analogy" style="margin:0;">
            <span class="layer-title">Trả lời trực diện 30 giây</span>
            <div style="font-size:14px;">${fmt(q.ans30s)}</div>
          </div>
          <div class="layer-deep" style="margin:0;">
            <span class="layer-title">Đào sâu bản chất 2 phút (Công thức + Code + Số liệu)</span>
            <div style="font-size:13.5px; color:var(--text-secondary);">${fmt(q.ans2m)}</div>
          </div>
        </div>
      ` : `
        <div style="padding:20px; text-align:center; background:var(--surface-alt); border:1px dashed var(--hairline-strong); border-radius:var(--radius-md); color:var(--text-muted); font-size:13.5px;">
          Tự trình bày câu trả lời trước, sau đó bấm <strong>Mở / Ẩn đáp án mẫu</strong> để đối chiếu.
        </div>
      `}
    `;
    if (window.renderMathInElement) {
      window.renderMathInElement(stage, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }
  }

  function isMastered(id) {
    return masteredIds.has(id);
  }

  function toggleMastered(id) {
    if (masteredIds.has(id)) masteredIds.delete(id);
    else masteredIds.add(id);
    saveMastered();
  }

  function setOwnerFilter(memberId) {
    ownerFilter = memberId || 'all';
    refreshFromControls();
  }

  return { mount, isMastered, toggleMastered, setOwnerFilter, updateProgressBar };
})();
