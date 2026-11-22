// Học phần 08: Phòng Thi Thử Vấn Đáp (Random Quiz, Đồng hồ bấm giờ, Flashcard & Checklist)
window.VivaTrainer = (function () {
  const STORAGE_KEY = 'hanoi_explorer_study_mastered_v1';

  let masteredIds = new Set();
  let currentPool = [];
  let currentIndex = 0;
  let answerRevealed = false;
  let timerSeconds = 60;
  let timerHandle = null;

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
    if (txt) txt.textContent = `${count} / ${total} (${pct}%)`;
    if (fill) fill.style.width = `${pct}%`;
  }

  function buildPool(filterCat, filterOwner, onlyUnmastered) {
    const all = window.APP_DATA.vivaQuestions || [];
    currentPool = all.filter((item) => {
      if (filterCat !== 'all' && item.category !== filterCat) return false;
      if (filterOwner !== 'all' && item.owner !== filterOwner) return false;
      if (onlyUnmastered && masteredIds.has(item.id)) return false;
      return true;
    });
    if (currentPool.length === 0) currentPool = [...all];
    for (let i = currentPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [currentPool[i], currentPool[j]] = [currentPool[j], currentPool[i]];
    }
    currentIndex = 0;
    answerRevealed = false;
  }

  function mount(container) {
    loadMastered();
    updateProgressBar();
    buildPool('all', 'all', false);

    const catOptions = (window.APP_DATA.vivaCategories || [])
      .map((c) => `<option value="${c.id}">${c.label}</option>`)
      .join('');

    container.innerHTML = `
      <div class="sim-box">
        <h3 style="margin-top:0;">Phòng thi thử vấn đáp &amp; Flashcard tương tác</h3>
        <div class="sim-controls">
          <select id="tr-cat-filter" class="member-select">${catOptions}</select>
          <select id="tr-owner-filter" class="member-select">
            <option value="all">Hỏi tất cả câu (Cả nhóm)</option>
            <option value="binh">Tập trung phần Lê Phú Bình</option>
            <option value="huan">Tập trung phần Phạm Ngọc Huân</option>
            <option value="thieu">Tập trung phần Hà Trung Hiếu</option>
            <option value="dhieu">Tập trung phần Lê Duy Hiếu</option>
          </select>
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

      <div class="card">
        <h3>Checklist 8 điểm bắt buộc nhớ trước giờ thuyết trình (07/12/2026 · Phòng 508-T5)</h3>
        <div class="grid-2" style="margin-top:10px; font-size:13.5px;">
          <div>
            <ul style="margin:0; padding-left:18px;">
              <li><strong>Đúng con số dữ liệu:</strong> 298 URL (1.375 quán ăn/nước) + 25 URL (317 điểm vui chơi/di tích) = 1.692 bản ghi thô $\\rightarrow$ khử 1 trùng $\\rightarrow$ <strong>1.691 địa điểm chuẩn 14 trường</strong>.</li>
              <li><strong>Đúng 7 mã danh mục &amp; 12 quận:</strong> <code>an-uong</code> (1.077), <code>ca-phe</code> (303), <code>tam-linh</code> (83), <code>ngoai-troi</code> (73), <code>di-tich</code> (71), <code>giai-tri</code> (64), <code>the-thao</code> (20).</li>
              <li><strong>Đúng 17 xung đột thể loại:</strong> Quán trên phố mang tên tâm linh ("Chùa Láng"...) được <code>data_loader</code> sửa về <code>normalized_category_code</code> và phạt <code>x 0.95</code> ở Recommender.</li>
              <li><strong>Đúng giới hạn minh bạch:</strong> <code>coordinates_verified = False</code> toàn tập $\\rightarrow$ <code>itinerary = null</code>; <code>/api/weather = unavailable</code>; 776 quán địa chỉ chỉ tới cấp quận.</li>
            </ul>
          </div>
          <div>
            <ul style="margin:0; padding-left:18px;">
              <li><strong>Đúng thông số Vector &amp; RAG:</strong> Model <code>paraphrase-multilingual-MiniLM-L12-v2</code> (384d, $L_2$-norm), ChromaDB HNSW cosine, truy xuất $k=50$, xếp hạng top-5, prompt Gemini top-3 (<code>temp=0.2</code>).</li>
              <li><strong>Đúng công thức trọng số:</strong> $(0.40, 0.25, 0.20, 0.15)$ tái chuẩn hóa theo tiêu chí đang bật; khóa sắp xếp ưu tiên <code>Khớp tên địa điểm</code>.</li>
              <li><strong>Đúng số liệu 187 ca:</strong> 120 baseline (92 dev + 28 holdout) + 67 unittest = <strong>183 Đạt, 0 Lỗi, 4 Skip có chủ đích</strong> (GG-13..15, RT-19). 22 lỗi ban đầu đã sửa hết.</li>
              <li><strong>Đúng lý do Precision@5 = 0,2000:</strong> Vì là bài toán tìm 1 đích danh trong top 5 nên $0,2000 = 1/5$ chính là trần tuyệt đối ($Recall@5=1,0000$, $NDCG@5=0,9692$).</li>
            </ul>
          </div>
        </div>
      </div>
    `;

    bindEvents(container);
    renderCard();
  }

  function bindEvents(container) {
    const refreshPool = () => {
      const cat = container.querySelector('#tr-cat-filter').value;
      const owner = container.querySelector('#tr-owner-filter').value;
      const unm = container.querySelector('#tr-only-unmastered').checked;
      buildPool(cat, owner, unm);
      resetTimer();
      renderCard();
    };
    container.querySelector('#tr-cat-filter').addEventListener('change', refreshPool);
    container.querySelector('#tr-owner-filter').addEventListener('change', refreshPool);
    container.querySelector('#tr-only-unmastered').addEventListener('change', refreshPool);
    container.querySelector('#tr-shuffle-btn').addEventListener('click', refreshPool);

    container.querySelector('#tr-flip-btn').addEventListener('click', () => {
      answerRevealed = !answerRevealed;
      renderCard();
    });
    container.querySelector('#tr-next-btn').addEventListener('click', () => {
      currentIndex = (currentIndex + 1) % currentPool.length;
      answerRevealed = false;
      resetTimer();
      renderCard();
    });
    container.querySelector('#tr-prev-btn').addEventListener('click', () => {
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
    if (!stage || currentPool.length === 0) return;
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
          <div>
            <span class="block-label" style="color:var(--ok);">Trả lời trực diện 30 giây</span>
            <div style="font-size:14px;">${fmt(q.ans30s)}</div>
          </div>
          <div class="editorial-col-side">
            <span class="block-label block-label-accent">Đào sâu bản chất 2 phút (Công thức + Code + Số liệu)</span>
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
        ]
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

  return { mount, isMastered, toggleMastered, updateProgressBar };
})();
