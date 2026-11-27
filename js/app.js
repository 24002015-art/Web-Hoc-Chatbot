// Bộ điều phối Học Theo 6 Mảng Chính × 3 Giai Đoạn Tiến Trình
(function () {
  const PILLAR_STORAGE_KEY = 'hanoi_explorer_pillars_done_v1';
  const SVG_FILE_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`;
  const SVG_MOON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  const SVG_SUN = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;

  const MEMBER_META = {
    binh: { name: 'Lê Phú Bình', badgeClass: 'm-binh' },
    huan: { name: 'Phạm Ngọc Huân', badgeClass: 'm-huan' },
    thieu: { name: 'Hà Trung Hiếu', badgeClass: 'm-thieu' },
    dhieu: { name: 'Lê Duy Hiếu', badgeClass: 'm-dhieu' }
  };

  let activeStage = '1'; // '1' | '2' | '3' | 'all'
  let activeMember = 'all';
  let selectedStage1Pillar = 'm4';
  let activePillar = 'm1';
  let cameFromStage1 = false;
  let stage2Search = '';
  let showAllFilesDrawer = false;
  let allFilesTreeFilter = '';
  let allFilesSelectedPath = 'project/bot/src/chatbot/chatbot.py';
  let selectedDocPath = 'README.md';
  let selectedFileByPillar = {};
  let expandedLessonProbes = new Set();
  let forceShowAllPillarFiles = false;

  let activeDeepPillar = 'all';
  let activeVivaCategory = 'all';

  let completedPillars = new Set();

  function loadCompletedPillars() {
    try {
      const raw = localStorage.getItem(PILLAR_STORAGE_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          completedPillars = new Set(arr.filter((id) => /^m[1-6]$/.test(id)));
        }
      }
    } catch (_) {
      completedPillars = new Set();
    }
  }

  function saveCompletedPillars() {
    try {
      localStorage.setItem(PILLAR_STORAGE_KEY, JSON.stringify([...completedPillars]));
    } catch (_) {}
    updatePillarProgressBar();
  }

  function updatePillarProgressBar() {
    const count = completedPillars.size;
    const total = (window.APP_DATA.pillars || []).length || 6;
    const pct = total ? Math.round((count / total) * 100) : 0;
    const txt = document.getElementById('pillar-progress-text');
    const fill = document.getElementById('pillar-progress-fill');
    if (txt) txt.textContent = `${count} / ${total} Mảng`;
    if (fill) fill.style.width = `${pct}%`;
  }

  function formatRich(text) {
    if (!text) return '';
    const tokens = [];
    const stash = (html) => {
      const idx = tokens.length;
      tokens.push(html);
      return `@@TOK_${idx}@@`;
    };
    let s = String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    s = s.replace(/`([^`]+)`/g, (_, inner) => stash(`<code>${inner}</code>`));
    s = s.replace(/\$\$[\s\S]+?\$\$/g, (m) => stash(m));
    s = s.replace(/\$[^$\n]+\$/g, (m) => stash(m));
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(?<!\w)\*([^*\n]+)\*(?!\w)/g, '<em>$1</em>');
    s = s.replace(/\n/g, '<br>');
    s = s.replace(/@@TOK_(\d+)@@/g, (_, idx) => tokens[Number(idx)]);
    return s;
  }
  window.formatRich = formatRich;

  function renderMath(root) {
    if (window.renderMathInElement && root) {
      window.renderMathInElement(root, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }
  }

  function matchesMember(itemOrOwner) {
    if (activeMember === 'all') return true;
    if (!itemOrOwner) return false;
    if (typeof itemOrOwner === 'string') return itemOrOwner === activeMember;
    if (Array.isArray(itemOrOwner.owners) && itemOrOwner.owners.includes(activeMember)) return true;
    return itemOrOwner.owner === activeMember;
  }

  function fileLabel(rawPath) {
    if (rawPath.includes('&')) {
      return rawPath
        .split('&')
        .map((part) => {
          const clean = part.trim().replace(/\/+$/, '');
          const seg = clean.split('/').pop();
          return part.trim().endsWith('/') ? `${seg}/` : seg;
        })
        .join(' & ');
    }
    const clean = rawPath.replace(/\/+$/, '');
    return clean.split('/').pop() || rawPath;
  }

  function getFlatFiles() {
    const out = [];
    (window.APP_DATA.fileGroups || []).forEach((g) => {
      g.files.forEach((f) => out.push({ ...f, groupName: g.groupName }));
    });
    return out;
  }

  function getPillarById(id) {
    return (window.APP_DATA.pillars || []).find((p) => p.id === id) || window.APP_DATA.pillars[0];
  }

  function goToStage(stageVal, sectionId) {
    activeStage = String(stageVal);
    document.documentElement.setAttribute('data-stage', activeStage);

    document.querySelectorAll('.stage-card').forEach((card) => {
      card.classList.toggle('active', card.dataset.pickStage === activeStage);
    });
    const showAllBtn = document.getElementById('show-all-stages-btn');
    if (showAllBtn) {
      showAllBtn.classList.toggle('active', activeStage === 'all');
      showAllBtn.textContent = activeStage === 'all' ? 'Đang hiện cả 3 giai đoạn' : 'Xem cả 3 giai đoạn';
    }

    if (sectionId) {
      document.querySelectorAll('#sidebar-nav .nav-item').forEach((link) => {
        link.classList.toggle('active', link.dataset.section === sectionId);
      });
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      const firstNav = document.querySelector(`#sidebar-nav .nav-item[data-stage-target="${activeStage === 'all' ? '1' : activeStage}"]`);
      document.querySelectorAll('#sidebar-nav .nav-item').forEach((link) => link.classList.toggle('active', link === firstNav));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
  window.goToStage = goToStage;

  function openPillarInStage2(pillarId, opts = {}) {
    activePillar = pillarId || 'm1';
    cameFromStage1 = Boolean(opts.fromStage1);
    forceShowAllPillarFiles = false;
    if (opts.filePath) {
      selectedFileByPillar[activePillar] = opts.filePath;
    }
    renderStage2Workspace();
    goToStage('2', opts.targetSection || 'sec-s2-pillars');
  }

  function renderActiveMemberBanner() {
    const banner = document.getElementById('active-member-banner');
    if (!banner) return;
    if (activeMember === 'all') {
      banner.classList.add('hidden');
      banner.innerHTML = '';
      return;
    }
    const memberObj = (window.APP_DATA.members || []).find((m) => m.id === activeMember);
    const meta = MEMBER_META[activeMember] || { name: activeMember, badgeClass: '' };
    const ownedPillars = (memberObj && memberObj.pillars ? memberObj.pillars : [])
      .map((pid) => {
        const p = getPillarById(pid);
        return p ? `<span class="pillar-chip ${p.accentClass}">${p.shortLabel}</span>` : '';
      })
      .join(' ');

    banner.classList.remove('hidden');
    banner.innerHTML = `
      <div style="display:flex; align-items:center; flex-wrap:wrap; gap:8px;">
        <strong>Đang lọc nội dung theo:</strong>
        <span class="m-chip ${meta.badgeClass}"><span class="m-dot"></span>${meta.name}</span>
        <span style="color:var(--text-secondary);">Phụ trách chính:</span>
        ${ownedPillars}
      </div>
      <button type="button" class="btn" id="clear-member-filter-btn" style="height:32px; font-size:12.5px;">Xem lại toàn bộ cả nhóm</button>
    `;
    const resetBtn = banner.querySelector('#clear-member-filter-btn');
    if (resetBtn) resetBtn.addEventListener('click', () => setActiveMember('all'));
  }

  // ==================== GIAI ĐOẠN 1: TỔNG QUAN & SƠ ĐỒ 6 MẢNG ====================
  function renderStage1Overview() {
    const mount = document.getElementById('s1-overview-mount');
    const data = window.APP_DATA.overview;
    const members = window.APP_DATA.members;

    mount.innerHTML = `
      <div class="grid-4" style="margin-bottom:16px;">
        ${data.kpis.map((k) => `
          <div class="kpi-card">
            <div class="kpi-value">${k.value}</div>
            <div class="kpi-label">${k.label}</div>
            <div class="kpi-sub">${k.sub}</div>
          </div>
        `).join('')}
      </div>

      <div class="card">
        <h3>Hiểu nhanh đồ án trong 4 ô màu (Chưa cần biết lập trình)</h3>
        <div class="grid-2" style="margin-top:10px;">
          <div class="color-tile tile-blue">
            <h4>1. Bài toán cần giải</h4>
            <p style="margin:0; font-size:13.5px;">Khách du lịch hoặc sinh viên ở Hà Nội muốn hỏi kiểu tự nhiên: <em>"Trời mưa tìm quán cháo sườn ở Cầu Giấy dưới 50k"</em> thay vì tự đi đọc hàng chục bài blog rải rác.</p>
          </div>
          <div class="color-tile tile-amber">
            <h4>2. Sao không hỏi thẳng ChatGPT / Gemini?</h4>
            <p style="margin:0; font-size:13.5px;">Các mô hình AI thông thường dễ tự bịa ra tên quán không có thật, nhớ sai địa chỉ hoặc đoán bừa giá tiền (gọi là <strong>Ảo giác</strong>).</p>
          </div>
          <div class="color-tile tile-green">
            <h4>3. Cách làm của nhóm aespa</h4>
            <p style="margin:0; font-size:13.5px;">Nhóm tự thu thập <strong>1.691 địa điểm thật</strong>. Khi bạn hỏi, máy tự lọc đúng quận/giá/món từ kho thật trước, rồi mới đưa tối đa <strong>3 quán thật</strong> nhờ Gemini viết lại cho tự nhiên.</p>
          </div>
          <div class="color-tile tile-purple">
            <h4>4. Dùng được cả khi mất kết nối AI</h4>
            <p style="margin:0; font-size:13.5px;">Phần hiểu tiếng Việt, tìm kiếm và chấm điểm chạy ngay trên máy chủ Python. Nếu Gemini bận hoặc mất mạng, bot tự dùng câu trả lời dự phòng từ dữ liệu thật.</p>
          </div>
        </div>
      </div>

      <div class="card">
        <h3>4 thành viên làm gì &amp; phụ trách Mảng nào?</h3>
        <p style="font-size:13px; color:var(--text-muted); margin-top:0;">Bấm nút lọc trên từng thẻ để chỉ xem phần việc của riêng bạn đó xuyên suốt cả 3 giai đoạn.</p>
        <div class="grid-2">
          ${members.map((m) => `
            <div class="member-card member-card-${m.id}" style="${activeMember === m.id ? 'box-shadow:var(--shadow-md);' : ''}">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
                <span class="m-chip ${m.badgeClass}"><span class="m-dot"></span>${m.name} · ${m.studentId}</span>
                <code>@${m.github}</code>
              </div>
              <div style="margin-bottom:8px; display:flex; align-items:center; flex-wrap:wrap; gap:6px;">
                <span style="font-size:12.5px; font-weight:700; color:var(--text-secondary);">Phụ trách:</span>
                ${(m.pillars || []).map((pid) => {
                  const p = getPillarById(pid);
                  return p ? `<span class="pillar-chip ${p.accentClass}">${p.shortLabel}</span>` : '';
                }).join('')}
              </div>
              <ul style="margin:0 0 10px; padding-left:16px; font-size:13px;">
                ${(m.plainWork || []).map((line) => `<li style="margin-bottom:3px;">${line}</li>`).join('')}
              </ul>
              <div style="margin-bottom:10px;">
                ${(m.plainTools || []).map((t) => `<span class="tech-pill">${t}</span>`).join('')}
              </div>
              <button type="button" class="btn ${activeMember === m.id ? 'btn-primary' : ''}" data-pick-member="${m.id}">
                ${activeMember === m.id ? 'Đang lọc theo bạn này (Xem cả nhóm)' : 'Lọc web theo phần bạn này'}
              </button>
            </div>
          `).join('')}
        </div>

        <div style="margin-top:16px;">
          <strong style="font-size:13.5px;">4 người ghép việc vào 6 Mảng của hệ thống như thế nào?</strong>
          <div class="handoff-chain">
            <div class="handoff-step tile-amber">
              <strong>Mảng 1 · Trung Hiếu, Duy Hiếu &amp; Bình</strong><br>
              Cào 323 trang web $\rightarrow$ gộp 1.692 bản $\rightarrow$ làm sạch thành <strong>1.691 địa điểm chuẩn</strong>.
            </div>
            <div class="handoff-step tile-green">
              <strong>Mảng 2 · Ngọc Huân</strong><br>
              Biến 1.691 quán thành kho tìm kiếm thông minh <strong>ChromaDB</strong> chạy sẵn trước.
            </div>
            <div class="handoff-step tile-blue">
              <strong>Mảng 3, 4, 5 · Ngọc Huân &amp; Phú Bình</strong><br>
              Làm <strong>Web chat + Bộ nhớ</strong>, hiểu câu tiếng Việt, lọc thép &amp; chọn Top-5 quán.
            </div>
            <div class="handoff-step tile-purple">
              <strong>Mảng 6 · Phú Bình &amp; Duy Hiếu</strong><br>
              Nhờ Gemini viết câu trả lời an toàn (chống bịa) &amp; chạy kiểm thử <strong>187 kịch bản</strong>.
            </div>
          </div>
        </div>
      </div>
    `;

    mount.querySelectorAll('[data-pick-member]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.pickMember;
        setActiveMember(activeMember === id ? 'all' : id);
      });
    });
    renderMath(mount);
  }

  function renderPillarCardHTML(p) {
    const isSel = selectedStage1Pillar === p.id;
    const isDimmed = activeMember !== 'all' && !(p.owners || []).includes(activeMember);
    const ownersChips = (p.owners || [])
      .map((oid) => {
        const mm = MEMBER_META[oid];
        return mm ? `<span class="m-chip ${mm.badgeClass}" style="font-size:11px; padding:1px 7px;"><span class="m-dot"></span>${mm.name.split(' ').slice(-2).join(' ')}</span>` : '';
      })
      .join(' ');
    return `
      <button type="button" class="pillar-map-card ${p.accentClass} ${isSel ? 'selected' : ''} ${isDimmed ? 'dimmed' : ''}" data-s1-pillar="${p.id}">
        <div style="display:flex; justify-content:space-between; align-items:center; width:100%; gap:6px;">
          <span class="pillar-chip ${p.accentClass}">${p.shortLabel}</span>
          <span style="font-size:11px; font-weight:600; color:var(--text-muted);">${isSel ? 'Đang xem' : 'Bấm xem'}</span>
        </div>
        <div class="pillar-map-title">${p.title.replace(/^Mảng \d+\s*[·-]\s*/i, '')}</div>
        <div class="pillar-map-desc">${p.simpleDesc}</div>
        <div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:auto; padding-top:4px;">${ownersChips}</div>
      </button>
    `;
  }

  function renderStage1Arch() {
    const mount = document.getElementById('s1-arch-mount');
    const pillars = window.APP_DATA.pillars || [];
    const offlinePillars = pillars.filter((p) => p.phase === 'offline');
    const onlinePillars = pillars.filter((p) => p.phase === 'online');
    const activeInfo = getPillarById(selectedStage1Pillar);

    mount.innerHTML = `
      <div class="arch-svg-panel">
        <div style="display:flex; justify-content:space-between; align-items:baseline; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
          <h3 style="margin:0;">Sơ đồ 6 Mảng chính của hệ thống (Khung học xuyên suốt cả Web)</h3>
          <span style="font-size:12px; color:var(--text-muted);">Bấm vào bất kỳ Mảng nào để đọc nhanh luồng Vào $\rightarrow$ Ra</span>
        </div>

        <div class="pillar-phase-band">
          <div class="phase-band-head" style="color:var(--s2);">PHA 1 — CHUẨN BỊ KHO DỮ LIỆU TRƯỚC KHI MỞ WEB (OFFLINE)</div>
          <div class="pillar-row-offline">
            ${offlinePillars.map(renderPillarCardHTML).join('')}
          </div>
        </div>

        <div class="pillar-connector-note">
          <strong>Kết nối giữa 2 pha:</strong> Kho 1.691 địa điểm chuẩn từ <strong>Mảng 1</strong> và chỉ mục tìm kiếm thông minh của <strong>Mảng 2</strong> luôn nằm sẵn trên máy chủ để <strong>Mảng 5</strong> dùng ngay mỗi khi khách gửi tin nhắn.
        </div>

        <div class="pillar-phase-band">
          <div class="phase-band-head" style="color:var(--s1);">PHA 2 — XỬ LÝ TỨC THÌ KHI KHÁCH CHAT TRÊN WEB (ONLINE)</div>
          <div class="pillar-row-online">
            ${onlinePillars.map(renderPillarCardHTML).join('')}
          </div>
        </div>

        <div id="arch-pillar-inspector" class="layer-code" style="margin-top:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:8px;">
            <div>
              <span class="pillar-chip ${activeInfo.accentClass}" style="margin-right:6px;">${activeInfo.shortLabel}</span>
              <strong style="font-size:15px;">${activeInfo.title}</strong>
              <div style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">Phụ trách: <strong>${activeInfo.ownerLabel}</strong></div>
            </div>
            <button type="button" class="btn btn-primary" data-jump-pillar="${activeInfo.id}">Học chi tiết ${activeInfo.shortLabel} ở Giai đoạn 2 →</button>
          </div>

          <div class="pillar-handoff-strip">
            <div class="handoff-cell"><strong>1. Nhận vào:</strong><br>${activeInfo.inputPlain}</div>
            <div class="handoff-cell"><strong>2. Xử lý việc gì:</strong><br>${activeInfo.processPlain}</div>
            <div class="handoff-cell"><strong>3. Đưa ra tiếp:</strong><br>${activeInfo.outputPlain}</div>
          </div>

          <div style="margin-top:8px; font-size:13px; color:var(--text-secondary);">
            <strong>Vì sao phải có ${activeInfo.shortLabel}?</strong> ${activeInfo.keyTakeaway}
          </div>
        </div>
      </div>
    `;

    mount.querySelectorAll('[data-s1-pillar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedStage1Pillar = btn.dataset.s1Pillar;
        renderStage1Arch();
      });
    });

    mount.querySelectorAll('[data-jump-pillar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openPillarInStage2(btn.dataset.jumpPillar, { fromStage1: true, targetSection: 'sec-s2-pillars' });
      });
    });
    renderMath(mount);
  }

  // ==================== GIAI ĐOẠN 2: HỌC TỪNG MẢNG (LÝ THUYẾT + FILE CODE CÙNG CHỖ) ====================
  function renderStage2Workspace() {
    const returnMount = document.getElementById('s2-return-banner');
    const stepperMount = document.getElementById('s2-pillar-stepper');
    const workspaceMount = document.getElementById('s2-pillar-workspace');
    if (!returnMount || !stepperMount || !workspaceMount) return;

    const pillars = window.APP_DATA.pillars || [];
    const lessons = window.APP_DATA.stage2Lessons || [];
    const allFiles = getFlatFiles();
    const curPillar = getPillarById(activePillar);
    const curIdx = pillars.findIndex((p) => p.id === curPillar.id);

    if (cameFromStage1) {
      returnMount.innerHTML = `
        <div class="return-context-bar">
          <span>Bạn vừa bấm sang <strong>${curPillar.shortLabel} · ${curPillar.title}</strong> từ Sơ đồ tổng quan ở Giai đoạn 1.</span>
          <button type="button" class="btn btn-soft" id="s2-back-to-s1-btn">← Quay lại Sơ đồ 6 Mảng (Giai đoạn 1)</button>
        </div>
      `;
      const backBtn = returnMount.querySelector('#s2-back-to-s1-btn');
      if (backBtn) {
        backBtn.addEventListener('click', () => {
          cameFromStage1 = false;
          renderStage2Workspace();
          goToStage('1', 'sec-s1-flow');
        });
      }
    } else {
      returnMount.innerHTML = '';
    }

    stepperMount.innerHTML = `
      <div class="pillar-stepper">
        ${pillars.map((p) => {
          const pLessons = lessons.filter((l) => l.pillar === p.id);
          const pFiles = allFiles.filter((f) => f.pillar === p.id);
          const isDone = completedPillars.has(p.id);
          const isActive = p.id === curPillar.id;
          const isDimmed = activeMember !== 'all' && !(p.owners || []).includes(activeMember);
          return `
            <button type="button" class="pillar-tab ${isActive ? 'active' : ''} ${isDimmed ? 'dimmed' : ''}" data-select-pillar="${p.id}">
              <div class="pillar-tab-top">
                <span class="pillar-chip ${p.accentClass}">${p.shortLabel}</span>
                ${isDone ? '<span class="pillar-done-badge">✓ Đã học</span>' : ''}
              </div>
              <div class="pillar-tab-title">${p.title}</div>
              <div class="pillar-tab-meta">${pLessons.length} bài · ${pFiles.length} file</div>
            </button>
          `;
        }).join('')}
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between; margin-bottom:14px;">
        <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; flex:1;">
          <input id="s2-inline-search" class="inline-search-input" style="flex:1; min-width:220px; max-width:440px;" type="text"
                 value="${stage2Search.replace(/"/g, '&quot;')}"
                 placeholder="Tìm nhanh bài học hoặc tên file trong 6 Mảng..." />
          ${stage2Search.trim() ? '<button type="button" class="btn" id="s2-clear-search-btn">Xóa tìm kiếm</button>' : ''}
        </div>
        <span style="font-size:12.5px; color:var(--text-muted);">Mỗi Mảng gom sẵn cả <strong>kiến thức dễ hiểu</strong> lẫn <strong>file code</strong> của riêng Mảng đó</span>
      </div>
    `;

    stepperMount.querySelectorAll('[data-select-pillar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stage2Search = '';
        openPillarInStage2(btn.dataset.selectPillar, { fromStage1: cameFromStage1, scrollToWorkspace: false });
      });
    });

    const s2SearchInput = stepperMount.querySelector('#s2-inline-search');
    if (s2SearchInput) {
      s2SearchInput.addEventListener('input', (e) => {
        stage2Search = e.target.value;
        const caret = e.target.selectionStart;
        renderStage2Workspace();
        const fresh = document.getElementById('s2-inline-search');
        if (fresh) {
          fresh.focus();
          fresh.setSelectionRange(caret, caret);
        }
      });
    }
    const clearSearchBtn = stepperMount.querySelector('#s2-clear-search-btn');
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => {
        stage2Search = '';
        renderStage2Workspace();
      });
    }

    // If user typed a Stage 2 search query, show cross-pillar matches right here
    const qLower = stage2Search.trim().toLowerCase();
    if (qLower) {
      const lessonHits = lessons.filter((l) => matchesMember(l) && `${l.title} ${l.oneLiner} ${l.beginner} ${l.codeRef}`.toLowerCase().includes(qLower));
      const fileHits = allFiles.filter((f) => matchesMember(f) && `${f.path} ${f.purpose} ${f.functions.join(' ')}`.toLowerCase().includes(qLower));
      workspaceMount.innerHTML = `
        <div class="card">
          <h3>Kết quả tìm kiếm trong Giai đoạn 2 cho "${stage2Search.replace(/</g, '&lt;')}" (${lessonHits.length} bài học · ${fileHits.length} file)</h3>
          ${lessonHits.length === 0 && fileHits.length === 0 ? '<p style="color:var(--text-muted);">Không tìm thấy bài học hay file nào khớp từ khóa.</p>' : ''}
          ${lessonHits.length ? `
            <h4 style="margin-top:12px;">Bài học phù hợp</h4>
            ${lessonHits.map((l) => {
              const p = getPillarById(l.pillar);
              return `
                <div class="layer-analogy" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                  <div>
                    <span class="pillar-chip ${p.accentClass}" style="margin-right:6px;">${p.shortLabel}</span>
                    <strong>${formatRich(l.title)}</strong>
                    <div style="font-size:13px; color:var(--text-secondary);">${formatRich(l.oneLiner)}</div>
                  </div>
                  <button type="button" class="btn btn-primary" data-jump-search-pillar="${p.id}" data-jump-lesson="${l.id}">Mở trong ${p.shortLabel} →</button>
                </div>
              `;
            }).join('')}
          ` : ''}
          ${fileHits.length ? `
            <h4 style="margin-top:14px;">File mã nguồn phù hợp</h4>
            ${fileHits.map((f) => {
              const p = f.pillar === 'docs' ? null : getPillarById(f.pillar);
              return `
                <div class="layer-code" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                  <div>
                    <span class="pillar-chip ${p ? p.accentClass : 'p1'}" style="margin-right:6px;">${p ? p.shortLabel : 'Tài liệu nhóm'}</span>
                    <code>${f.path}</code>
                    <div style="font-size:13px; color:var(--text-secondary);">${formatRich(f.purpose)}</div>
                  </div>
                  ${f.pillar === 'docs'
                    ? `<button type="button" class="btn btn-primary" data-jump-doc="${f.path}">Xem ở mục Tài liệu chung ↓</button>`
                    : `<button type="button" class="btn btn-primary" data-jump-search-pillar="${f.pillar}" data-jump-file="${f.path}">Mở file ở ${p.shortLabel} →</button>`
                  }
                </div>
              `;
            }).join('')}
          ` : ''}
        </div>
      `;
      workspaceMount.querySelectorAll('[data-jump-search-pillar]').forEach((btn) => {
        btn.addEventListener('click', () => {
          stage2Search = '';
          const pid = btn.dataset.jumpSearchPillar;
          const fpath = btn.dataset.jumpFile;
          const lid = btn.dataset.jumpLesson;
          openPillarInStage2(pid, { filePath: fpath, scrollToWorkspace: false });
          if (lid) {
            setTimeout(() => {
              const el = document.getElementById(lid);
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 60);
          } else if (fpath) {
            setTimeout(() => {
              const el = document.getElementById('s2-pillar-files-section');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 60);
          }
        });
      });
      workspaceMount.querySelectorAll('[data-jump-doc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          stage2Search = '';
          selectedDocPath = btn.dataset.jumpDoc;
          renderStage2Workspace();
          renderRepoDocsSection();
          const el = document.getElementById('sec-s2-repo-docs');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
      renderMath(workspaceMount);
      return;
    }

    // Active Pillar Full Workspace (Part A: Lessons + Part B: Files)
    const pillarLessonsAll = lessons.filter((l) => l.pillar === curPillar.id);
    const pillarLessons = pillarLessonsAll.filter((l) => matchesMember(l));

    const pillarFilesAll = allFiles.filter((f) => f.pillar === curPillar.id);
    const pillarFilesFiltered = forceShowAllPillarFiles
      ? pillarFilesAll
      : pillarFilesAll.filter((f) => matchesMember(f));
    const displayFiles = pillarFilesFiltered;

    if (displayFiles.length > 0 && !displayFiles.some((f) => f.path === selectedFileByPillar[curPillar.id])) {
      selectedFileByPillar[curPillar.id] = displayFiles[0].path;
    }
    const activeFile = displayFiles.find((f) => f.path === selectedFileByPillar[curPillar.id]) || displayFiles[0];
    const isPillarDone = completedPillars.has(curPillar.id);

    const prevPillar = curIdx > 0 ? pillars[curIdx - 1] : null;
    const nextPillar = curIdx < pillars.length - 1 ? pillars[curIdx + 1] : null;
    const ownedFirstPillar = activeMember !== 'all'
      ? ((window.APP_DATA.members.find((m) => m.id === activeMember) || {}).pillars || [])[0]
      : null;

    workspaceMount.innerHTML = `
      <div class="pillar-banner ${curPillar.accentClass}">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px;">
          <div>
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:4px;">
              <span class="pillar-chip ${curPillar.accentClass}">${curPillar.shortLabel}</span>
              <span style="font-size:12px; font-weight:700; color:var(--text-muted);">${curPillar.phaseLabel}</span>
            </div>
            <h3 style="margin:0 0 4px; font-size:20px;">${curPillar.title}</h3>
            <div style="font-size:13px; color:var(--text-secondary);">Phụ trách chính: <strong>${curPillar.ownerLabel}</strong></div>
          </div>
          <button type="button" class="btn ${isPillarDone ? 'btn-accent' : 'btn-soft'}" id="toggle-pillar-done-btn">
            ${isPillarDone ? `✓ Đã hiểu ${curPillar.shortLabel} (Bấm để bỏ)` : `✓ Đánh dấu đã hiểu ${curPillar.shortLabel}`}
          </button>
        </div>

        <p style="margin:10px 0 0; font-size:14px;">${curPillar.simpleDesc}</p>

        <div class="pillar-handoff-strip">
          <div class="handoff-cell"><strong>Đầu vào:</strong><br>${curPillar.inputPlain}</div>
          <div class="handoff-cell"><strong>Xử lý chính:</strong><br>${curPillar.processPlain}</div>
          <div class="handoff-cell"><strong>Bàn giao tiếp:</strong><br>${curPillar.outputPlain}</div>
        </div>
      </div>

      <div class="pillar-subhead">
        <h3>Phần A — Kiến thức cốt lõi của ${curPillar.shortLabel} (${pillarLessons.length} bài dễ hiểu)</h3>
        <span style="font-size:12.5px; color:var(--text-muted);">Chưa đưa công thức Toán nặng — muốn xem sâu chỉ cần bấm sang Giai đoạn 3</span>
      </div>

      ${pillarLessons.length === 0 ? `
        <div class="card">
          <p style="margin:0 0 10px;">Thành viên <strong>${(MEMBER_META[activeMember] || {}).name || activeMember}</strong> không phụ trách chính bài học nào trong <strong>${curPillar.shortLabel}</strong>.</p>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${ownedFirstPillar ? `<button type="button" class="btn btn-primary" id="jump-member-pillar-btn">Chuyển sang ${getPillarById(ownedFirstPillar).shortLabel} (Phần của bạn này) →</button>` : ''}
            <button type="button" class="btn" id="reset-member-from-pillar-btn">Xem tất cả bài của cả nhóm</button>
          </div>
        </div>
      ` : pillarLessons.map((l) => {
        const probeOpen = expandedLessonProbes.has(l.id);
        return `
          <article class="concept-card" id="${l.id}">
            <div class="concept-head">
              <div>
                <span class="concept-num">${l.stepLabel}</span>
                <h3>${formatRich(l.title)}</h3>
              </div>
              <span class="m-chip m-${l.owner}"><span class="m-dot"></span>${l.ownerName}</span>
            </div>

            <div class="concept-oneliner">Tóm tắt 1 câu: ${formatRich(l.oneLiner)}</div>

            <div class="layer-analogy">
              <span class="layer-title">Giải thích dễ hiểu cho người mới</span>
              <div>${formatRich(l.beginner)}</div>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-top:10px;">
              <span style="font-size:12.5px; color:var(--text-secondary);"><strong>File liên quan:</strong> <code>${l.codeRef}</code></span>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button type="button" class="btn btn-soft" data-toggle-probe="${l.id}" style="height:31px; font-size:12px; padding:0 10px;">
                  ${probeOpen ? 'Ẩn câu thầy hay xoáy ▲' : 'Xem câu thầy hay xoáy ▾'}
                </button>
                <button type="button" class="btn btn-soft" data-jump-deep="${l.deepTopicId}" data-jump-deep-pillar="${l.pillar}" style="height:31px; font-size:12px; padding:0 10px;">
                  Đào sâu Toán ở GĐ3 →
                </button>
              </div>
            </div>

            <div class="concept-deep-drawer ${probeOpen ? '' : 'hidden'}">
              <div class="layer-probe" style="margin-top:10px;">
                <span class="layer-title">Câu thầy có thể hỏi ngay về bài này</span>
                <div>${formatRich(l.probe)}</div>
              </div>
            </div>
          </article>
        `;
      }).join('')}

      <div class="pillar-subhead" id="s2-pillar-files-section">
        <h3>Phần B — Các file code thật thuộc ${curPillar.shortLabel} (${displayFiles.length}/${pillarFilesAll.length} file)</h3>
        ${activeMember !== 'all' && pillarFilesFiltered.length < pillarFilesAll.length ? `
          <button type="button" class="btn btn-soft" id="toggle-all-pillar-files-btn" style="height:30px; font-size:12px; padding:0 10px;">
            ${forceShowAllPillarFiles ? `Chỉ hiện file của ${(MEMBER_META[activeMember] || {}).name}` : `Hiện đủ cả ${pillarFilesAll.length} file của ${curPillar.shortLabel}`}
          </button>
        ` : `<span style="font-size:12.5px; color:var(--text-muted);">Học xong Phần A là xem code Phần B ngay bên dưới</span>`}
      </div>

      ${displayFiles.length === 0 ? `
        <div class="card">
          <p style="margin:0 0 10px;">Bạn đang lọc theo <strong>${(MEMBER_META[activeMember] || {}).name || activeMember}</strong> nên các file của người khác trong ${curPillar.shortLabel} đang tạm ẩn.</p>
          <button type="button" class="btn btn-primary" id="show-all-pillar-files-btn">Hiện tất cả ${pillarFilesAll.length} file của ${curPillar.shortLabel}</button>
        </div>
      ` : `
        <div class="ide-layout">
          <div class="ide-tree" style="position:static; max-height:540px;">
            <div style="font-weight:700; font-size:13px; margin-bottom:8px;">File thuộc ${curPillar.shortLabel}</div>
            ${displayFiles.map((f) => `
              <button type="button" class="tree-file-btn ${f.path === activeFile.path ? 'active' : ''}" data-pillar-file="${f.path}">
                <span class="m-dot" style="background:var(--m-${f.owner});"></span>
                ${SVG_FILE_ICON}
                <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${fileLabel(f.path)}</span>
              </button>
            `).join('')}
          </div>

          ${renderSingleFileDetailHTML(activeFile, 'pillar')}
        </div>
      `}

      <div class="pillar-footer-nav">
        <div>
          ${prevPillar
            ? `<button type="button" class="btn" id="prev-pillar-btn">← Quay về ${prevPillar.shortLabel}</button>`
            : `<button type="button" class="btn" id="back-stage1-footer-btn">← Về lại Giai đoạn 1</button>`}
        </div>
        <button type="button" class="btn ${isPillarDone ? 'btn-accent' : 'btn-soft'}" id="toggle-pillar-done-footer-btn">
          ${isPillarDone ? `✓ Đã hiểu ${curPillar.shortLabel}` : `✓ Đánh dấu đã hiểu ${curPillar.shortLabel}`}
        </button>
        <div>
          ${nextPillar
            ? `<button type="button" class="btn btn-primary" id="next-pillar-btn">Sang ${nextPillar.shortLabel}: ${nextPillar.title.replace(/^Mảng \d+\s*[·-]\s*/i, '')} →</button>`
            : `<button type="button" class="btn btn-stage-3" id="finish-to-stage3-btn">Sang Giai đoạn 3: Đào sâu &amp; Vấn đáp →</button>`}
        </div>
      </div>
    `;

    // Code snippet bindings
    const pre = workspaceMount.querySelector('#pillar-code-pre');
    if (pre && activeFile && activeFile.codeSnippet) pre.textContent = activeFile.codeSnippet;
    const copyBtn = workspaceMount.querySelector('#pillar-copy-snippet-btn');
    if (copyBtn && activeFile && activeFile.codeSnippet) {
      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard) navigator.clipboard.writeText(activeFile.codeSnippet);
        copyBtn.textContent = 'Đã chép';
        setTimeout(() => { copyBtn.textContent = 'Sao chép'; }, 1400);
      });
    }

    // Event bindings inside Pillar workspace
    const toggleDone = () => {
      if (completedPillars.has(curPillar.id)) completedPillars.delete(curPillar.id);
      else completedPillars.add(curPillar.id);
      saveCompletedPillars();
      renderStage2Workspace();
    };
    const doneTop = workspaceMount.querySelector('#toggle-pillar-done-btn');
    const doneBot = workspaceMount.querySelector('#toggle-pillar-done-footer-btn');
    if (doneTop) doneTop.addEventListener('click', toggleDone);
    if (doneBot) doneBot.addEventListener('click', toggleDone);

    workspaceMount.querySelectorAll('[data-toggle-probe]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lid = btn.dataset.toggleProbe;
        if (expandedLessonProbes.has(lid)) expandedLessonProbes.delete(lid);
        else expandedLessonProbes.add(lid);
        renderStage2Workspace();
      });
    });

    workspaceMount.querySelectorAll('[data-jump-deep]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDeepPillar = btn.dataset.jumpDeepPillar || 'all';
        renderStage3DeepTopics();
        goToStage('3', 'sec-s3-deep');
        const tid = btn.dataset.jumpDeep;
        setTimeout(() => {
          const el = document.getElementById(`deep-${tid}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 90);
      });
    });

    workspaceMount.querySelectorAll('[data-pillar-file]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedFileByPillar[curPillar.id] = btn.dataset.pillarFile;
        renderStage2Workspace();
      });
    });

    const toggleFilesBtn = workspaceMount.querySelector('#toggle-all-pillar-files-btn');
    if (toggleFilesBtn) {
      toggleFilesBtn.addEventListener('click', () => {
        forceShowAllPillarFiles = !forceShowAllPillarFiles;
        renderStage2Workspace();
      });
    }
    const showAllFilesBtn = workspaceMount.querySelector('#show-all-pillar-files-btn');
    if (showAllFilesBtn) {
      showAllFilesBtn.addEventListener('click', () => {
        forceShowAllPillarFiles = true;
        renderStage2Workspace();
      });
    }

    const jumpMemberPillarBtn = workspaceMount.querySelector('#jump-member-pillar-btn');
    if (jumpMemberPillarBtn && ownedFirstPillar) {
      jumpMemberPillarBtn.addEventListener('click', () => openPillarInStage2(ownedFirstPillar, { scrollToWorkspace: true }));
    }
    const resetMemberPillarBtn = workspaceMount.querySelector('#reset-member-from-pillar-btn');
    if (resetMemberPillarBtn) {
      resetMemberPillarBtn.addEventListener('click', () => setActiveMember('all'));
    }

    const prevBtn = workspaceMount.querySelector('#prev-pillar-btn');
    if (prevBtn && prevPillar) {
      prevBtn.addEventListener('click', () => openPillarInStage2(prevPillar.id, { fromStage1: cameFromStage1, scrollToWorkspace: true }));
    }
    const backS1Btn = workspaceMount.querySelector('#back-stage1-footer-btn');
    if (backS1Btn) {
      backS1Btn.addEventListener('click', () => goToStage('1', 'sec-s1-flow'));
    }
    const nextBtn = workspaceMount.querySelector('#next-pillar-btn');
    if (nextBtn && nextPillar) {
      nextBtn.addEventListener('click', () => openPillarInStage2(nextPillar.id, { fromStage1: cameFromStage1, scrollToWorkspace: true }));
    }
    const toStage3Btn = workspaceMount.querySelector('#finish-to-stage3-btn');
    if (toStage3Btn) {
      toStage3Btn.addEventListener('click', () => goToStage('3', 'sec-s3-deep'));
    }

    renderMath(workspaceMount);
  }

  function renderSingleFileDetailHTML(file, idPrefix) {
    if (!file) return '';
    return `
      <div class="ide-detail">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; align-items:center; padding-bottom:12px; border-bottom:1px solid var(--hairline); margin-bottom:12px;">
          <code style="font-size:13.5px; font-weight:700;">${file.path}</code>
          <span class="m-chip m-${file.owner}"><span class="m-dot"></span>Phụ trách: ${file.ownerName}</span>
        </div>

        <div class="layer-code">
          <span class="layer-title">Vai trò &amp; Mục đích file này</span>
          <div>${formatRich(file.purpose)}</div>
        </div>

        <div class="layer-analogy">
          <span class="layer-title">Luồng dữ liệu (Nhận vào $\\rightarrow$ Trả ra)</span>
          <div>${formatRich(file.io)}</div>
        </div>

        <div style="margin:12px 0;">
          <strong style="font-size:13.5px; display:block; margin-bottom:4px;">Các Class / Hàm chính bên trong:</strong>
          <ul style="margin:0; padding-left:18px; font-size:13.5px;">
            ${file.functions.map((fn) => `<li style="margin-bottom:4px;">${formatRich(fn)}</li>`).join('')}
          </ul>
        </div>

        <div class="layer-deep">
          <span class="layer-title">Quy tắc đặc biệt &amp; Lý do thiết kế</span>
          <div>${formatRich(file.rules)}</div>
        </div>

        ${file.codeSnippet ? `
          <div class="code-block-header">
            <span>Đoạn mã nguồn Python thực tế trong <code>${fileLabel(file.path)}</code></span>
            <button type="button" class="btn" id="${idPrefix}-copy-snippet-btn" style="height:28px; font-size:12px; padding:0 10px;">Sao chép</button>
          </div>
          <pre id="${idPrefix}-code-pre"></pre>
        ` : ''}

        <div class="layer-probe">
          <span class="layer-title">Câu hỏi vấn đáp riêng về file này</span>
          <div>${formatRich(file.vivaQ)}</div>
        </div>
      </div>
    `;
  }

  function renderRepoDocsSection() {
    const mount = document.getElementById('s2-repo-docs-mount');
    if (!mount) return;

    const groups = window.APP_DATA.fileGroups || [];
    const allFiles = getFlatFiles();
    const docFiles = allFiles.filter((f) => f.pillar === 'docs');
    if (docFiles.length > 0 && !docFiles.some((f) => f.path === selectedDocPath)) {
      selectedDocPath = docFiles[0].path;
    }
    const activeDoc = docFiles.find((f) => f.path === selectedDocPath) || docFiles[0];

    const qAll = allFilesTreeFilter.trim().toLowerCase();
    const filteredAll = allFiles.filter((f) => matchesMember(f) && (!qAll || `${f.path} ${f.purpose}`.toLowerCase().includes(qAll)));
    if (filteredAll.length > 0 && !filteredAll.some((f) => f.path === allFilesSelectedPath)) {
      allFilesSelectedPath = filteredAll[0].path;
    }
    const activeAllFile = filteredAll.find((f) => f.path === allFilesSelectedPath) || allFiles[0];

    mount.innerHTML = `
      <div class="card">
        <h3>4 nhóm tài liệu chung &amp; Quy chuẩn nộp bài của cả nhóm aespa</h3>
        <div class="ide-layout" style="margin-top:12px;">
          <div class="ide-tree" style="position:static; max-height:420px;">
            <div style="font-weight:700; font-size:13px; margin-bottom:8px;">Tài liệu thư mục gốc</div>
            ${docFiles.map((f) => `
              <button type="button" class="tree-file-btn ${f.path === activeDoc.path ? 'active' : ''}" data-doc-file="${f.path}">
                <span class="m-dot" style="background:var(--m-${f.owner});"></span>
                ${SVG_FILE_ICON}
                <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${fileLabel(f.path)}</span>
              </button>
            `).join('')}
          </div>
          ${renderSingleFileDetailHTML(activeDoc, 'doc')}
        </div>
      </div>

      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <h3 style="margin:0 0 4px;">Tra cứu nhanh toàn cảnh cây 32 file trong GitHub</h3>
            <p style="margin:0; font-size:13px; color:var(--text-muted);">Bình thường chỉ cần học file gắn ngay trong từng Mảng 1 → 6; mở bảng này khi muốn dò toàn bộ cấu trúc thư mục repo.</p>
          </div>
          <button type="button" class="btn btn-soft" id="toggle-all-files-drawer-btn">
            ${showAllFilesDrawer ? 'Thu gọn cây 32 file ▲' : 'Mở tra cứu cây 32 file ▾'}
          </button>
        </div>

        ${showAllFilesDrawer ? `
          <div class="ide-layout" style="margin-top:14px;">
            <div class="ide-tree" style="position:static; max-height:600px;">
              <input id="all-files-filter-input" class="inline-search-input" style="width:100%; min-width:0; margin-bottom:8px;" type="text"
                     value="${allFilesTreeFilter.replace(/"/g, '&quot;')}" placeholder="Tìm tên file trong 32 mục..." />
              ${groups.map((g) => {
                const gFiles = g.files.filter((f) => matchesMember(f) && (!qAll || `${f.path} ${f.purpose}`.toLowerCase().includes(qAll)));
                if (gFiles.length === 0) return '';
                return `
                  <div class="tree-group-title">${g.groupName}</div>
                  ${gFiles.map((f) => `
                    <button type="button" class="tree-file-btn ${f.path === activeAllFile.path ? 'active' : ''}" data-all-file-path="${f.path}">
                      <span class="m-dot" style="background:var(--m-${f.owner});"></span>
                      ${SVG_FILE_ICON}
                      <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${fileLabel(f.path)}</span>
                    </button>
                  `).join('')}
                `;
              }).join('')}
            </div>
            ${renderSingleFileDetailHTML(activeAllFile, 'allfiles')}
          </div>
        ` : ''}
      </div>
    `;

    const docPre = mount.querySelector('#doc-code-pre');
    if (docPre && activeDoc && activeDoc.codeSnippet) docPre.textContent = activeDoc.codeSnippet;
    const docCopy = mount.querySelector('#doc-copy-snippet-btn');
    if (docCopy && activeDoc && activeDoc.codeSnippet) {
      docCopy.addEventListener('click', () => {
        if (navigator.clipboard) navigator.clipboard.writeText(activeDoc.codeSnippet);
        docCopy.textContent = 'Đã chép';
        setTimeout(() => { docCopy.textContent = 'Sao chép'; }, 1400);
      });
    }

    mount.querySelectorAll('[data-doc-file]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedDocPath = btn.dataset.docFile;
        renderRepoDocsSection();
      });
    });

    const toggleDrawerBtn = mount.querySelector('#toggle-all-files-drawer-btn');
    if (toggleDrawerBtn) {
      toggleDrawerBtn.addEventListener('click', () => {
        showAllFilesDrawer = !showAllFilesDrawer;
        renderRepoDocsSection();
      });
    }

    if (showAllFilesDrawer) {
      const allPre = mount.querySelector('#allfiles-code-pre');
      if (allPre && activeAllFile && activeAllFile.codeSnippet) allPre.textContent = activeAllFile.codeSnippet;
      const allCopy = mount.querySelector('#allfiles-copy-snippet-btn');
      if (allCopy && activeAllFile && activeAllFile.codeSnippet) {
        allCopy.addEventListener('click', () => {
          if (navigator.clipboard) navigator.clipboard.writeText(activeAllFile.codeSnippet);
          allCopy.textContent = 'Đã chép';
          setTimeout(() => { allCopy.textContent = 'Sao chép'; }, 1400);
        });
      }
      const filterInput = mount.querySelector('#all-files-filter-input');
      if (filterInput) {
        filterInput.addEventListener('input', (e) => {
          allFilesTreeFilter = e.target.value;
          const caret = e.target.selectionStart;
          renderRepoDocsSection();
          const nf = document.getElementById('all-files-filter-input');
          if (nf) { nf.focus(); nf.setSelectionRange(caret, caret); }
        });
      }
      mount.querySelectorAll('[data-all-file-path]').forEach((btn) => {
        btn.addEventListener('click', () => {
          allFilesSelectedPath = btn.dataset.allFilePath;
          renderRepoDocsSection();
        });
      });
    }

    renderMath(mount);
  }

  // ==================== GIAI ĐOẠN 3: ĐÀO SÂU TOÁN/BẢN CHẤT TRƯỚC -> 3 LABS SAU + DỮ LIỆU + VẤN ĐÁP ====================
  function renderStage3DeepTopics() {
    const mount = document.getElementById('s3-deep-concepts-mount');
    const topics = window.APP_DATA.stage3DeepTopics || [];
    const pillars = window.APP_DATA.pillars || [];

    const tabs = [
      { id: 'all', label: `Tất cả (${topics.length} chuyên đề)` },
      ...pillars.map((p) => {
        const cnt = topics.filter((t) => t.pillar === p.id).length;
        return { id: p.id, label: `${p.shortLabel} (${cnt})` };
      })
    ];

    const filtered = topics.filter((t) => {
      const okPillar = activeDeepPillar === 'all' || t.pillar === activeDeepPillar;
      return okPillar && matchesMember(t);
    });

    mount.innerHTML = `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
          <h3 style="margin:0;">12 Chuyên đề đào sâu Bản chất Toán học &amp; Thuật toán (Theo đúng 6 Mảng)</h3>
          <span style="font-size:12.5px; color:var(--text-muted);">Đọc lý thuyết trước rồi xuống kéo thử 3 Lab bên dưới</span>
        </div>
        <p style="font-size:13.5px; color:var(--text-secondary); margin-top:0;">
          Phần nâng cấp từ Giai đoạn 2 dành cho lúc thầy hỏi xoáy vào công thức, cấu trúc dữ liệu, độ phức tạp thuật toán và lý do thiết kế.
        </p>

        <div class="filter-bar" id="s3-deep-tabs">
          ${tabs.map((tb) => `
            <button type="button" class="tab-btn ${activeDeepPillar === tb.id ? 'active' : ''}" data-s3-pillar="${tb.id}">${tb.label}</button>
          `).join('')}
        </div>

        ${filtered.length === 0 ? `
          <div class="layer-probe">
            <span class="layer-title">Không có chuyên đề nào khớp bộ lọc</span>
            <p style="margin:4px 0 10px; font-size:13.5px;">Thành viên đang chọn không phụ trách chuyên đề Toán sâu nào ở Mảng này.</p>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" id="s3-reset-pillar-btn">Xem tất cả 6 Mảng của thành viên này</button>
              <button type="button" class="btn" id="s3-reset-member-btn">Xem lại cả 12 chuyên đề</button>
            </div>
          </div>
        ` : `
          <div class="grid-2">
            ${filtered.map((t) => {
              const p = getPillarById(t.pillar);
              return `
                <article class="card" id="deep-${t.id}" style="margin:0; border-top:3px solid var(--${p.accentClass});">
                  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
                    <span class="pillar-chip ${p.accentClass}">${p.shortLabel}</span>
                    <span class="m-chip m-${t.owner}"><span class="m-dot"></span>${t.ownerName}</span>
                  </div>
                  <h4 style="font-size:15.5px; margin:0 0 8px;">${formatRich(t.title)}</h4>
                  <div style="font-size:13px; color:var(--text-secondary); margin-bottom:8px;"><strong>Vì sao thầy hay hỏi:</strong> ${formatRich(t.whyMatters)}</div>
                  <div class="layer-deep" style="margin:6px 0;">
                    <span class="layer-title">Công thức &amp; Cơ chế bên trong</span>
                    <div style="font-size:13px;">${formatRich(t.deep)}</div>
                  </div>
                  <div class="layer-probe" style="margin:6px 0;">
                    <span class="layer-title">Câu thầy hay xoáy</span>
                    <div style="font-size:13px;">${formatRich(t.probe)}</div>
                  </div>
                  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-top:8px; font-size:12.5px; color:var(--text-muted);">
                    <span>Đối chiếu: ${formatRich(t.codeRef)}</span>
                    ${t.labId ? `<button type="button" class="btn btn-soft" data-jump-lab="${t.labId}" style="height:28px; font-size:12px; padding:0 10px;">Thực hành Lab bên dưới ↓</button>` : ''}
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;

    mount.querySelectorAll('[data-s3-pillar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDeepPillar = btn.dataset.s3Pillar;
        renderStage3DeepTopics();
      });
    });

    mount.querySelectorAll('[data-jump-lab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const el = document.getElementById(btn.dataset.jumpLab);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    const resetP = mount.querySelector('#s3-reset-pillar-btn');
    if (resetP) resetP.addEventListener('click', () => { activeDeepPillar = 'all'; renderStage3DeepTopics(); });
    const resetM = mount.querySelector('#s3-reset-member-btn');
    if (resetM) resetM.addEventListener('click', () => { activeDeepPillar = 'all'; setActiveMember('all'); });

    renderMath(mount);
  }

  function renderEvaluation() {
    const mount = document.getElementById('evaluation-mount');
    const ev = window.APP_DATA.evaluation;
    const arch = window.APP_DATA.architecture;
    const maxDistrict = 283;
    const maxCat = 1077;

    mount.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <h3>Phân bố 1.691 địa điểm theo 12 quận nội thành (Mảng 1)</h3>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Quận nội thành</th><th>Số lượng</th><th>Tỷ lệ trực quan</th></tr></thead>
              <tbody>
                ${ev.districtStats.map((d) => `
                  <tr>
                    <td>${d.district}</td>
                    <td class="num-tabular"><strong>${d.count}</strong></td>
                    <td>
                      <div class="mini-bar-row">
                        <div class="mini-bar-track"><div class="mini-bar-fill" style="width:${Math.round((d.count / maxDistrict) * 100)}%"></div></div>
                        <span class="num-tabular" style="font-size:12px; color:var(--text-muted);">${d.pct}</span>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <h3>Phân bố theo 7 danh mục chuẩn hóa &amp; chất lượng</h3>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Mã &amp; Nhãn</th><th>Số lượng</th><th>Tỷ lệ trực quan</th></tr></thead>
              <tbody>
                ${ev.categoryStats.map((c) => `
                  <tr>
                    <td><code>${c.code}</code> · ${c.label}</td>
                    <td class="num-tabular"><strong>${c.count}</strong></td>
                    <td>
                      <div class="mini-bar-row">
                        <div class="mini-bar-track"><div class="mini-bar-fill" style="width:${Math.max(4, Math.round((c.count / maxCat) * 100))}%"></div></div>
                        <span class="num-tabular" style="font-size:12px; color:var(--text-muted);">${c.pct}</span>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div style="margin-top:10px; font-size:13px;">
            ${ev.qualityStats.map((q) => `<p style="margin:6px 0;"><strong>${q.group}:</strong> ${formatRich(q.items)}</p>`).join('')}
          </div>
        </div>
      </div>

      <div class="card">
        <h3>Kết quả kiểm thử 7 nhóm (Mảng 6 · Trước: 175 ca, 22 lỗi $\\rightarrow$ Sau: 187 ca, 0 lỗi)</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Nhóm kiểm thử</th><th>Trước (175 ca)</th><th>Sau cải tiến (187 ca)</th><th>Ghi chú sửa lỗi gốc</th></tr></thead>
            <tbody>
              ${ev.groupResults.map((g) => `
                <tr>
                  <td><strong>${g.group}</strong></td>
                  <td class="num-tabular">${g.before}</td>
                  <td class="num-tabular" style="color:var(--ok); font-weight:700;">${g.after}</td>
                  <td style="font-size:13px;">${formatRich(g.note)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <h3>So sánh chỉ số định lượng &amp; Lược đồ 14 trường / 10 API</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Chỉ số đánh giá</th><th>Trước</th><th>Sau</th><th>Thay đổi</th><th>Ý nghĩa giải trình khi bảo vệ</th></tr></thead>
            <tbody>
              ${ev.metricsCompare.map((m) => `
                <tr>
                  <td><strong>${m.metric}</strong></td>
                  <td class="num-tabular"><code>${m.before}</code></td>
                  <td class="num-tabular"><code style="color:var(--ok); font-weight:700;">${m.after}</code></td>
                  <td class="num-tabular"><strong>${m.delta}</strong></td>
                  <td style="font-size:13px;">${formatRich(m.meaning)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <details style="margin-top:12px;">
          <summary style="cursor:pointer; font-weight:700; color:var(--primary-ink);">Bấm mở xem chi tiết Schema 14 trường (Mảng 1), 13 Metadata ChromaDB (Mảng 2) &amp; 10 API (Mảng 3)</summary>
          <div class="grid-2" style="margin-top:12px;">
            <div>
              <h4>13 Metadata ChromaDB</h4>
              <ul style="padding-left:16px; font-size:12.5px;">${arch.chromaMetadata13.map((i) => `<li>${formatRich(i)}</li>`).join('')}</ul>
            </div>
            <div>
              <h4>10 Endpoint Flask</h4>
              <ul style="padding-left:16px; font-size:12.5px;">${arch.apiEndpoints.map((e) => `<li><code>${e.method} ${e.path}</code>: ${formatRich(e.purpose)}</li>`).join('')}</ul>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>#</th><th>Trường</th><th>Kiểu</th><th>Ví dụ &amp; Ý nghĩa</th></tr></thead>
              <tbody>
                ${arch.schema14Fields.map((f, i) => `<tr><td>${i + 1}</td><td><code>${f.field}</code></td><td><code>${f.type}</code></td><td><code>${f.example}</code> — ${f.desc}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    `;
    renderMath(mount);
  }

  function renderViva() {
    const tabsMount = document.getElementById('viva-category-tabs');
    const listMount = document.getElementById('viva-mount');

    tabsMount.innerHTML = window.APP_DATA.vivaCategories.map((c) => `
      <button type="button" class="tab-btn ${activeVivaCategory === c.id ? 'active' : ''}" data-vcat="${c.id}">${c.label}</button>
    `).join('');

    tabsMount.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeVivaCategory = btn.dataset.vcat;
        renderViva();
      });
    });

    const filtered = window.APP_DATA.vivaQuestions.filter((q) => {
      const okCat = activeVivaCategory === 'all' || q.category === activeVivaCategory;
      return okCat && matchesMember(q);
    });

    if (filtered.length === 0) {
      listMount.innerHTML = `
        <div class="card">
          <p style="margin:0 0 10px;">Không có câu hỏi vấn đáp nào ở Mảng đang chọn cho thành viên <strong>${(MEMBER_META[activeMember] || {}).name || activeMember}</strong>.</p>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="viva-reset-cat-btn">Xem tất cả câu của thành viên này</button>
            <button type="button" class="btn" id="viva-reset-all-btn">Xem đủ 28 câu cả nhóm</button>
          </div>
        </div>
      `;
      const rc = listMount.querySelector('#viva-reset-cat-btn');
      const ra = listMount.querySelector('#viva-reset-all-btn');
      if (rc) rc.addEventListener('click', () => { activeVivaCategory = 'all'; renderViva(); });
      if (ra) ra.addEventListener('click', () => { activeVivaCategory = 'all'; setActiveMember('all'); });
      return;
    }

    listMount.innerHTML = filtered.map((q, idx) => {
      const mastered = window.VivaTrainer.isMastered(q.id);
      const pTag = /^m[1-6]$/.test(q.category) ? getPillarById(q.category) : null;
      return `
        <article class="viva-card" id="viva-${q.id}">
          <div class="viva-head">
            <div class="viva-badges">
              ${pTag ? `<span class="pillar-chip ${pTag.accentClass}">${pTag.shortLabel}</span>` : `<span class="pillar-chip p5">Mở rộng</span>`}
              <span class="lvl-badge ${q.level === 'basic' ? 'lvl-basic' : q.level === 'trap' ? 'lvl-trap' : 'lvl-deep'}">${q.levelLabel}</span>
              <span class="m-chip m-${q.owner}"><span class="m-dot"></span>${q.ownerName}</span>
            </div>
            <div style="display:flex; gap:6px;">
              <button type="button" class="btn" data-toggle-master="${q.id}">${mastered ? 'Đã thuộc' : 'Đánh dấu thuộc'}</button>
              <button type="button" class="btn btn-primary" data-toggle-ans="${q.id}">Mở / Che đáp án</button>
            </div>
          </div>

          <div class="viva-question">Câu ${idx + 1}: ${formatRich(q.q)}</div>

          <div class="answer-drawer" id="drawer-${q.id}">
            <div class="editorial-split">
              <div class="layer-analogy" style="margin:0;">
                <span class="layer-title">Trả lời trực diện 30 giây</span>
                <div style="font-size:13.5px;">${formatRich(q.ans30s)}</div>
              </div>
              <div class="layer-deep" style="margin:0;">
                <span class="layer-title">Đào sâu bản chất 2 phút (Công thức + Code + Số liệu)</span>
                <div style="font-size:13px;">${formatRich(q.ans2m)}</div>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');

    listMount.querySelectorAll('[data-toggle-ans]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const drawer = document.getElementById(`drawer-${btn.dataset.toggleAns}`);
        if (drawer) drawer.classList.toggle('collapsed');
      });
    });

    listMount.querySelectorAll('[data-toggle-master]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.VivaTrainer.toggleMastered(btn.dataset.toggleMaster);
        renderViva();
      });
    });

    renderMath(listMount);
  }

  function renderStage3Cheatsheet() {
    const mount = document.getElementById('s3-cheatsheet-mount');
    mount.innerHTML = `
      <div class="cheatsheet-panel">
        <h3 style="margin:0;">Tờ phao tổng hợp 1 trang &amp; Checklist 6 Mảng trước giờ bảo vệ (07/12/2026 · Phòng 508-T5)</h3>
        <div class="cheatsheet-grid">
          <div class="cheatsheet-col">
            <h4>Mảng 1 &amp; Mảng 2 (Kho dữ liệu)</h4>
            <ul>
              <li><strong>Mảng 1:</strong> 298 URL (1.375 ăn/nước) + 25 URL (317 vui chơi) = 1.692 thô $\\rightarrow$ xóa 1 trùng $\\rightarrow$ <strong>1.691 địa điểm</strong> (14 trường, 12 quận, 7 mã).</li>
              <li><strong>Chất lượng Mảng 1:</strong> <strong>17 xung đột</strong> thể loại sửa ở <code>normalized_category_code</code>; <strong>100%</strong> <code>coordinates_verified=False</code> $\\rightarrow$ <code>itinerary=null</code>; 776 địa chỉ cấp quận.</li>
              <li><strong>Mảng 2:</strong> Model <code>MiniLM-L12-v2</code> (384d, $L_2$-norm), 1 quán = 1 chunk, ChromaDB HNSW cosine, vân tay SHA-256.</li>
            </ul>
          </div>
          <div class="cheatsheet-col">
            <h4>Mảng 3, Mảng 4 &amp; Mảng 5 (Xử lý Chat)</h4>
            <ul>
              <li><strong>Mảng 3:</strong> Flask 10 API, 128 KiB, Zero-Trust thẻ quán từ Server, <code>runtime_settings()</code> vá Windows HNSW, Memory 64 <code>RLock</code> (LRU 1.000, TTL 3.600s) &amp; <code>_lookup</code>.</li>
              <li><strong>Mảng 4:</strong> <code>QueryProcessor</code> (&lt;1ms, 0 tốn quota), gỡ bẫy <em>Chùa Láng / Hàng Cháo</em>, hỏi lại <em>HUS 2 cơ sở</em>, gỡ <code>ngoai-troi</code> khi chọn <code>indoor</code>.</li>
              <li><strong>Mảng 5:</strong> Phễu $k=50 \\rightarrow \\text{Top }5 \\rightarrow \\text{Top }3$; <code>_eligible</code> lọc thép + <code>Recommender</code> trọng số động $(0.40, 0.25, 0.20, 0.15)$, sort khóa đôi khớp tên quán.</li>
            </ul>
          </div>
          <div class="cheatsheet-col">
            <h4>Mảng 6 &amp; Con số bảo vệ</h4>
            <ul>
              <li><strong>Chống ảo giác:</strong> Prompt JSON (<code>temp=0.2</code>, 3 quán), <code>_validate_generation</code> kiểm ID/giá/sao/số người + <strong>Fallback tất định</strong> (retry <code>1s, 2s</code>).</li>
              <li><strong>187 ca kiểm thử:</strong> 120 baseline (92 dev + 28 holdout) + 67 unittest = <strong>183 Đạt, 0 Lỗi, 4 Skip có chủ đích</strong> (<code>GG-13..15, RT-19</code>). 22 lỗi cũ đã sửa hết.</li>
              <li><strong>Bẫy Precision@5:</strong> $0,2000 = 1/5$ là <strong>trần tối đa</strong> cho bài toán tìm 1 quán đích danh trong Top-5 ($R@5 = 1,0000$, $NDCG@5 = 0,9692$, vi phạm $= 0,0000$).</li>
            </ul>
          </div>
        </div>
      </div>
    `;
    renderMath(mount);
  }

  window.refreshVivaMasteredBadges = function () {
    renderViva();
  };

  function setActiveMember(memberId) {
    activeMember = memberId || 'all';
    const sel = document.getElementById('global-member-filter');
    if (sel) sel.value = activeMember;
    if (window.VivaTrainer && window.VivaTrainer.setOwnerFilter) {
      window.VivaTrainer.setOwnerFilter(activeMember);
    }
    renderActiveMemberBanner();
    renderStage1Overview();
    renderStage1Arch();
    renderStage2Workspace();
    renderRepoDocsSection();
    renderStage3DeepTopics();
    renderViva();
  }
  window.setActiveMember = setActiveMember;

  function initSearch() {
    const modal = document.getElementById('search-modal');
    const input = document.getElementById('global-search-input');
    const resultsBox = document.getElementById('global-search-results');

    const open = () => { modal.classList.remove('hidden'); input.focus(); runSearch(''); };
    const close = () => modal.classList.add('hidden');

    document.getElementById('open-search-btn').addEventListener('click', open);
    document.getElementById('close-search-btn').addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
      else if (e.key === 'Escape') close();
    });

    const runSearch = (rawQuery) => {
      const q = rawQuery.trim().toLowerCase();
      const hits = [];

      (window.APP_DATA.pillars || []).forEach((p) => {
        const hay = `${p.shortLabel} ${p.title} ${p.simpleDesc} ${p.ownerLabel}`.toLowerCase();
        if (!q || hay.includes(q)) {
          hits.push({
            kind: `GĐ1 & GĐ2 · ${p.shortLabel}`,
            stage: '2',
            title: `${p.shortLabel}: ${p.title}`,
            sub: p.simpleDesc,
            target: '#sec-s2-pillars',
            action: () => {
              activeMember = 'all';
              document.getElementById('global-member-filter').value = 'all';
              stage2Search = '';
              openPillarInStage2(p.id, { scrollToWorkspace: false });
            }
          });
        }
      });

      (window.APP_DATA.stage2Lessons || []).forEach((l) => {
        const hay = `${l.stepLabel} ${l.title} ${l.oneLiner} ${l.beginner} ${l.codeRef}`.toLowerCase();
        if (!q || hay.includes(q)) {
          const p = getPillarById(l.pillar);
          hits.push({
            kind: `Giai đoạn 2 · ${p.shortLabel}`,
            stage: '2',
            title: `${l.stepLabel} — ${l.title}`,
            sub: l.oneLiner,
            target: `#${l.id}`,
            action: () => {
              setActiveMember('all');
              stage2Search = '';
              openPillarInStage2(l.pillar, { scrollToWorkspace: false });
            }
          });
        }
      });

      (window.APP_DATA.stage3DeepTopics || []).forEach((d) => {
        const hay = `${d.title} ${d.whyMatters} ${d.deep} ${d.codeRef}`.toLowerCase();
        if (!q || hay.includes(q)) {
          const p = getPillarById(d.pillar);
          hits.push({
            kind: `Giai đoạn 3 · Sâu ${p.shortLabel}`,
            stage: '3',
            title: d.title,
            sub: d.whyMatters,
            target: `#deep-${d.id}`,
            action: () => {
              setActiveMember('all');
              activeDeepPillar = d.pillar;
              renderStage3DeepTopics();
            }
          });
        }
      });

      getFlatFiles().forEach((f) => {
        const hay = `${f.path} ${f.purpose} ${f.functions.join(' ')} ${f.ownerName}`.toLowerCase();
        if (!q || hay.includes(q)) {
          const isDoc = f.pillar === 'docs';
          const p = isDoc ? null : getPillarById(f.pillar);
          hits.push({
            kind: `File Code · ${isDoc ? 'Tài liệu chung' : p.shortLabel}`,
            stage: '2',
            title: f.path,
            sub: f.purpose,
            target: isDoc ? '#sec-s2-repo-docs' : '#s2-pillar-files-section',
            action: () => {
              setActiveMember('all');
              if (isDoc) {
                selectedDocPath = f.path;
                renderRepoDocsSection();
              } else {
                stage2Search = '';
                openPillarInStage2(f.pillar, { filePath: f.path, scrollToWorkspace: false });
              }
            }
          });
        }
      });

      (window.APP_DATA.vivaQuestions || []).forEach((v) => {
        const hay = `${v.q} ${v.ans30s} ${v.ans2m}`.toLowerCase();
        if (!q || hay.includes(q)) {
          hits.push({
            kind: 'Giai đoạn 3 · Vấn đáp',
            stage: '3',
            title: v.q,
            sub: v.ans30s,
            target: `#viva-${v.id}`,
            action: () => {
              setActiveMember('all');
              activeVivaCategory = 'all';
              renderViva();
            }
          });
        }
      });

      resultsBox.innerHTML = hits.slice(0, 18).map((h, i) => `
        <a class="search-result-item" data-hit-idx="${i}">
          <span class="section-tag tag-s${h.stage}" style="margin-bottom:4px;">${h.kind}</span>
          <div style="font-weight:700; font-size:14px;">${formatRich(h.title)}</div>
          <div style="font-size:12.5px; color:var(--text-muted);">${formatRich(h.sub.slice(0, 130))}...</div>
        </a>
      `).join('') || '<p style="color:var(--text-muted);">Không tìm thấy mục nào khớp từ khóa.</p>';
      renderMath(resultsBox);

      resultsBox.querySelectorAll('[data-hit-idx]').forEach((el) => {
        el.addEventListener('click', () => {
          const hit = hits[parseInt(el.dataset.hitIdx, 10)];
          if (hit) {
            hit.action();
            close();
            goToStage(hit.stage);
            setTimeout(() => {
              const node = document.querySelector(hit.target);
              if (node) node.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 90);
          }
        });
      });
    };

    input.addEventListener('input', (e) => runSearch(e.target.value));
  }

  function initControls() {
    document.querySelectorAll('[data-pick-stage]').forEach((btn) => {
      btn.addEventListener('click', () => goToStage(btn.dataset.pickStage));
    });

    document.getElementById('show-all-stages-btn').addEventListener('click', () => {
      goToStage(activeStage === 'all' ? '1' : 'all');
    });

    document.getElementById('global-member-filter').addEventListener('change', (e) => {
      setActiveMember(e.target.value);
    });

    document.getElementById('theme-toggle').addEventListener('click', () => {
      const root = document.documentElement;
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      document.getElementById('theme-toggle').innerHTML = next === 'dark' ? SVG_SUN : SVG_MOON;
    });

    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('mobile-overlay');
    const toggleMobile = (open) => {
      sidebar.classList.toggle('open', open);
      overlay.classList.toggle('active', open);
    };
    document.getElementById('menu-toggle').addEventListener('click', () => toggleMobile(!sidebar.classList.contains('open')));
    overlay.addEventListener('click', () => toggleMobile(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') toggleMobile(false);
    });

    document.querySelectorAll('#sidebar-nav .nav-item').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        goToStage(link.dataset.stageTarget, link.dataset.section);
        toggleMobile(false);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadCompletedPillars();
    updatePillarProgressBar();
    initControls();
    initSearch();
    renderActiveMemberBanner();
    renderStage1Overview();
    renderStage1Arch();
    window.PipelineSimulator.mountFlow(document.getElementById('s1-flow-sim-mount'));
    renderStage2Workspace();
    renderRepoDocsSection();
    renderStage3DeepTopics();
    window.PipelineSimulator.mountDeepLabs(document.getElementById('s3-labs-mount'));
    renderEvaluation();
    renderViva();
    window.VivaTrainer.mount(document.getElementById('trainer-mount'));
    window.VivaTrainer.updateProgressBar();
    renderStage3Cheatsheet();
    renderMath(document.body);
  });
})();
