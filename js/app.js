// Bộ điều phối 3 Giai đoạn Học Tập Chống Ngộp & Giao Diện Màu Sắc Trực Quan
(function () {
  const SVG_FILE_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`;
  const SVG_MOON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  const SVG_SUN = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;

  let activeStage = '1'; // '1' | '2' | '3' | 'all'
  let activeMember = 'all';
  let activeConceptStage = 'all';
  let conceptInlineQuery = '';
  let conceptViewMode = 'detailed';
  let expandedCompactIds = new Set();
  let expandedDeepInStage2 = new Set();
  let activeDeepStageFilter = 'all';
  let activeVivaCategory = 'all';
  let selectedFilePath = 'project/bot/src/chatbot/chatbot.py';
  let fileTreeFilter = '';
  let selectedArchNodeId = 'query_processor';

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

  function matchesMember(owner) {
    return activeMember === 'all' || owner === activeMember;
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
      }, 50);
    } else {
      const firstNav = document.querySelector(`#sidebar-nav .nav-item[data-stage-target="${activeStage === 'all' ? '1' : activeStage}"]`);
      document.querySelectorAll('#sidebar-nav .nav-item').forEach((link) => link.classList.toggle('active', link === firstNav));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
  window.goToStage = goToStage;

  // ==================== GIAI ĐOẠN 1: TỔNG QUAN & AI LÀM GÌ ====================
  const MEMBER_TECH_TAGS = {
    binh: ['Python', 'QueryProcessor NLU', 'Hybrid Retriever', 'Recommender', '64 RLock Memory', 'Gemini JSON', 'LaTeX'],
    huan: ['MiniLM-L12-v2 (384d)', 'ChromaDB HNSW', 'SHA-256 Fingerprint', 'Flask REST API', 'HTML/CSS/JS', 'localStorage'],
    thieu: ['Selenium WebDriver', 'BeautifulSoup4', 'Unicode NFC', 'Deduplication', '14-Field Schema', 'Project Docs'],
    dhieu: ['Selenium Headless', 'Attraction Filter', 'Pytest 120 Baseline', '67 Unit Tests', 'P@5 / R@5 / NDCG@5']
  };

  const MEMBER_SIMPLE_WORK = {
    binh: [
      'Thiết kế khung dữ liệu chung & bộ hiểu câu hỏi tiếng Việt (không cần tốn lượt gọi Gemini).',
      'Viết bộ lọc cứng + công thức xếp hạng trọng số động + bộ nhớ phiên 64 RLock.',
      'Nối Google Gemini API kèm tầng kiểm tra chống bịa giá/ID và cơ chế dự phòng Fallback.'
    ],
    huan: [
      'Biến 1.691 địa điểm thành vector 384 chiều lưu vào cơ sở dữ liệu ChromaDB.',
      'Viết web server Flask với 10 API (/api/chat, /api/places...) & giao diện chat.',
      'Xử lý đường dẫn Windows HNSW, tải lười LazyRetriever & làm Slide bảo vệ.'
    ],
    thieu: [
      'Cào 298 trang web ẩm thực & đồ uống ở 12 quận -> thu được 1.375 quán ăn/cafe.',
      'Hợp nhất với nhánh vui chơi thành 1.692 bản -> lọc trùng còn 1.691 địa điểm chuẩn 14 trường.',
      'Làm sạch chữ tiếng Việt NFC, gán tags tìm kiếm & viết tài liệu hướng dẫn kỹ thuật.'
    ],
    dhieu: [
      'Cào 25 trang du lịch -> thu được 317 điểm vui chơi, di tích, chùa, công viên, thể thao.',
      'Xây dựng và chạy bộ kiểm thử tự động gồm 67 ca code test + 120 ca baseline.',
      'Đo các chỉ số thực nghiệm (NDCG@5 = 0,9692) và theo dõi sửa sạch 22 lỗi ban đầu.'
    ]
  };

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
        <h3>Hiểu nhanh đồ án trong 4 ô màu (Không cần biết lập trình)</h3>
        <div class="grid-2" style="margin-top:10px;">
          <div class="color-tile tile-blue">
            <h4>1. Bài toán thực tế cần giải</h4>
            <p style="margin:0; font-size:13.5px;">Người dùng muốn tìm quán ăn, cafe, điểm vui chơi ở 12 quận Hà Nội theo nhiều điều kiện cùng lúc (ví dụ: <em>"Trời mưa tìm quán cháo sườn ở Cầu Giấy dưới 50k"</em>).</p>
          </div>
          <div class="color-tile tile-amber">
            <h4>2. Tại sao hỏi thẳng ChatGPT / Gemini hay bị sai?</h4>
            <p style="margin:0; font-size:13.5px;">LLM thông thường hay mắc bệnh <strong>Ảo giác (Hallucination)</strong>: tự bịa ra tên quán không có thật, bịa giá tiền hoặc đoán sai quận.</p>
          </div>
          <div class="color-tile tile-green">
            <h4>3. Cách làm của nhóm aespa (Modular RAG)</h4>
            <p style="margin:0; font-size:13.5px;">Nhóm tự cào <strong>1.691 địa điểm thật</strong>. Khi bạn hỏi, Code Python tự lọc đúng quận/giá/món rồi mới đưa tối đa <strong>3 quán thật</strong> cho Gemini viết thành câu trả lời tự nhiên.</p>
          </div>
          <div class="color-tile tile-purple">
            <h4>4. Điểm mạnh: Chạy được cả khi mất mạng / không API Key</h4>
            <p style="margin:0; font-size:13.5px;">Nhờ hiểu câu hỏi, tìm kiếm ChromaDB và xếp hạng chạy 100% cục bộ bằng Python. Nếu lỗi Gemini API, hệ thống tự chuyển sang <strong>Fallback tất định</strong> từ dữ liệu thật.</p>
          </div>
        </div>
      </div>

      <div class="card">
        <h3>Bản đồ phân công 4 thành viên: Ai làm gì &amp; Dùng công nghệ gì?</h3>
        <p style="font-size:13px; color:var(--text-muted); margin-top:0;">Bấm nút lọc trên từng thẻ nếu bạn chỉ muốn xem phần việc của riêng mình hoặc kiểm tra chéo phần của bạn cùng nhóm.</p>
        <div class="grid-2">
          ${members.map((m) => `
            <div class="member-card member-card-${m.id}" style="${activeMember === m.id ? 'box-shadow:var(--shadow-md);' : ''}">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
                <span class="m-chip ${m.badgeClass}"><span class="m-dot"></span>${m.name} · ${m.studentId}</span>
                <code>@${m.github}</code>
              </div>
              <div style="font-size:12.5px; font-weight:700; color:var(--text-secondary); margin-bottom:6px;">${m.role}</div>
              <ul style="margin:0 0 10px; padding-left:16px; font-size:13px;">
                ${MEMBER_SIMPLE_WORK[m.id].map((line) => `<li style="margin-bottom:3px;">${line}</li>`).join('')}
              </ul>
              <div style="margin-bottom:10px;">
                ${MEMBER_TECH_TAGS[m.id].map((t) => `<span class="tech-pill">${t}</span>`).join('')}
              </div>
              <button type="button" class="btn ${activeMember === m.id ? 'btn-primary' : ''}" data-pick-member="${m.id}">
                ${activeMember === m.id ? 'Đang lọc theo bạn này (Xem cả nhóm)' : 'Lọc web theo phần bạn này'}
              </button>
            </div>
          `).join('')}
        </div>

        <div style="margin-top:16px;">
          <strong style="font-size:13.5px;">Dây chuyền 4 người ghép sản phẩm với nhau thế nào?</strong>
          <div class="handoff-chain">
            <div class="handoff-step tile-amber">
              <strong>Bước 1 · Trung Hiếu &amp; Duy Hiếu</strong><br>
              Cào 323 URL -> gom 1.692 mục thô -> làm sạch thành <strong>1.691 địa điểm (14 trường)</strong>.
            </div>
            <div class="handoff-step tile-green">
              <strong>Bước 2 · Ngọc Huân</strong><br>
              Biến 1.691 quán thành vector 384d lưu <strong>ChromaDB</strong> và dựng <strong>Web Flask</strong>.
            </div>
            <div class="handoff-step tile-blue">
              <strong>Bước 3 · Phú Bình</strong><br>
              Viết não <strong>QueryProcessor</strong>, lọc <strong>_eligible</strong>, xếp hạng &amp; nối <strong>Gemini + Hậu kiểm</strong>.
            </div>
            <div class="handoff-step tile-purple">
              <strong>Bước 4 · Duy Hiếu &amp; Cả nhóm</strong><br>
              Kiểm thử <strong>187 kịch bản</strong> (0 lỗi), viết báo cáo LaTeX &amp; Slide bảo vệ.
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
  }

  const ARCH_SVG_NODES = {
    crawler: {
      title: '1. Crawler 1 & 2 (Thu thập dữ liệu thô)',
      owner: 'Hà Trung Hiếu & Lê Duy Hiếu',
      file: 'project/crawler/crawler_1/crawl_food_details.py',
      desc: 'Dùng trình duyệt tự động Selenium + BeautifulSoup đi cào 323 trang web ở 12 quận Hà Nội: nhánh 1 lấy 1.375 quán ăn/cafe, nhánh 2 lấy 317 điểm vui chơi/di tích.'
    },
    preprocess: {
      title: '2. Preprocess & DataLoader (Làm sạch & Kiểm định)',
      owner: 'Hà Trung Hiếu & Lê Phú Bình',
      file: 'project/preprocessing/preprocess.py',
      desc: 'Hợp nhất 1.375 + 317 = 1.692 bản -> xóa 1 bản trùng còn đúng 1.691 địa điểm chuẩn 14 trường; sửa 17 lỗi nhầm thể loại và khóa tọa độ chưa kiểm chứng.'
    },
    chromadb: {
      title: '3. MiniLM-L12-v2 (384 chiều) & ChromaDB HNSW',
      owner: 'Phạm Ngọc Huân',
      file: 'project/bot/src/chatbot/chroma_manager.py',
      desc: 'Chuyển mô tả mỗi quán thành 384 con số (vector ngữ nghĩa), lưu vào kho ChromaDB để tìm quán đồng nghĩa cực nhanh kèm 13 thông tin lọc (quận, giá, loại).'
    },
    flask_web: {
      title: '4. Giao diện Web & Flask REST API',
      owner: 'Phạm Ngọc Huân',
      file: 'project/bot/src/web/services/chat_service.py',
      desc: 'Nhận câu chat từ trình duyệt (/api/chat), kiểm tra giới hạn 128 KiB / 500 ký tự, nhận câu trả lời và hiển thị thẻ quán lấy trực tiếp từ dữ liệu gốc máy chủ.'
    },
    query_processor: {
      title: '5. QueryProcessor & menu.py (Bộ hiểu câu hỏi tiếng Việt)',
      owner: 'Lê Phú Bình',
      file: 'project/bot/src/chatbot/query_processor.py',
      desc: 'Đọc câu tiếng Việt tự nhiên để bóc tách: Bạn muốn đi Quận nào, Loại gì, Món gì, Tối đa bao nhiêu tiền, Trời có mưa không? Biết tránh bẫy tên phố Chùa Láng và hỏi lại cơ sở HUS.'
    },
    retriever: {
      title: '6. Hybrid Retriever (Tìm kiếm 2 nhánh)',
      owner: 'Lê Phú Bình',
      file: 'project/bot/src/chatbot/retriever.py',
      desc: 'Vừa tìm Top-50 quán giống nghĩa nhất trong ChromaDB, vừa quét khớp thẳng tên riêng (như "Văn Miếu Quốc Tử Giám") để quán gọi đích danh không bị tụt hạng.'
    },
    ranker: {
      title: '7. _eligible & Recommender (Lọc cứng & Chấm điểm)',
      owner: 'Lê Phú Bình',
      file: 'project/bot/src/chatbot/recommender.py',
      desc: 'Loại bỏ thẳng tay quán quá ngân sách, sai quận, hoặc ghi "đã ngừng bán" món đang tìm; sau đó chấm điểm chọn Top-5 quán tốt nhất.'
    },
    gemini: {
      title: '8. Gemini API + Hậu kiểm chống bịa & Bộ nhớ phiên',
      owner: 'Lê Phú Bình',
      file: 'project/bot/src/chatbot/chatbot.py',
      desc: 'Đưa tối đa 3 quán tốt nhất cho Gemini viết lời khuyên thân thiện. Kiểm tra lại xem Gemini có bịa giá/ID lạ không; nếu có lỗi thì dùng câu trả lời dự phòng Python.'
    }
  };

  function renderStage1Arch() {
    const mount = document.getElementById('s1-arch-mount');
    const nodeInfo = ARCH_SVG_NODES[selectedArchNodeId] || ARCH_SVG_NODES.query_processor;

    mount.innerHTML = `
      <div class="arch-svg-panel">
        <div style="display:flex; justify-content:space-between; align-items:baseline; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <h3 style="margin:0;">Sơ đồ tổng quát mô hình (Bấm vào từng hộp màu để biết phần đó dùng làm gì)</h3>
          <span style="font-size:12px; color:var(--text-muted);">Hàng trên: Chuẩn bị dữ liệu (Offline) · Hàng dưới: Trả lời chat (Online)</span>
        </div>

        <div class="viz-svg-wrap" style="overflow-x:auto;">
          <svg viewBox="0 0 920 260" width="100%" style="min-width:680px; display:block;">
            <defs>
              <marker id="arrowHead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569"/>
              </marker>
            </defs>

            <text x="16" y="22" font-size="11.5" font-weight="700" fill="#0d9488">PHA 1 — OFFLINE (CHUẨN BỊ KHO 1.691 ĐỊA ĐIỂM TRƯỚC KHI MỞ WEB)</text>
            <g class="arch-svg-node ${selectedArchNodeId === 'crawler' ? 'selected' : ''}" data-arch-node="crawler">
              <rect x="16" y="34" width="210" height="62" rx="10" fill="#fffbeb" stroke="#f59e0b"/>
              <text x="28" y="56" font-size="12.5" font-weight="700" fill="#92400e">1. Crawler 1 &amp; 2 (323 URL)</text>
              <text x="28" y="74" font-size="11" fill="#78350f">1.375 ăn uống + 317 vui chơi</text>
              <text x="28" y="88" font-size="10.5" fill="#b45309">Trung Hiếu · Duy Hiếu</text>
            </g>
            <line x1="226" y1="65" x2="278" y2="65" stroke="#64748b" stroke-width="1.8" marker-end="url(#arrowHead)"/>

            <g class="arch-svg-node ${selectedArchNodeId === 'preprocess' ? 'selected' : ''}" data-arch-node="preprocess">
              <rect x="282" y="34" width="240" height="62" rx="10" fill="#ecfdf5" stroke="#10b981"/>
              <text x="294" y="56" font-size="12.5" font-weight="700" fill="#065f46">2. Preprocess &amp; DataLoader</text>
              <text x="294" y="74" font-size="11" fill="#047857">1.691 địa điểm (14 trường, 17 fix)</text>
              <text x="294" y="88" font-size="10.5" fill="#059669">Trung Hiếu · Phú Bình</text>
            </g>
            <line x1="522" y1="65" x2="574" y2="65" stroke="#64748b" stroke-width="1.8" marker-end="url(#arrowHead)"/>

            <g class="arch-svg-node ${selectedArchNodeId === 'chromadb' ? 'selected' : ''}" data-arch-node="chromadb">
              <rect x="578" y="34" width="320" height="62" rx="10" fill="#f0fdfa" stroke="#0d9488"/>
              <text x="590" y="56" font-size="12.5" font-weight="700" fill="#115e59">3. MiniLM-L12-v2 (384d) + ChromaDB</text>
              <text x="590" y="74" font-size="11" fill="#0f766e">Cosine space · 13 metadata · SHA-256</text>
              <text x="590" y="88" font-size="10.5" fill="#0d9488">Phạm Ngọc Huân (index_data.py)</text>
            </g>

            <line x1="16" y1="116" x2="898" y2="116" stroke="#94a3b8" stroke-opacity="0.35" stroke-dasharray="4 4"/>
            <text x="16" y="138" font-size="11.5" font-weight="700" fill="#2563eb">PHA 2 — ONLINE (CHẠY TỨC THÌ KHI NGƯỜI DÙNG CHAT TRÊN WEB)</text>

            <g class="arch-svg-node ${selectedArchNodeId === 'flask_web' ? 'selected' : ''}" data-arch-node="flask_web">
              <rect x="16" y="152" width="154" height="74" rx="10" fill="#f0fdfa" stroke="#0d9488"/>
              <text x="26" y="174" font-size="12" font-weight="700" fill="#115e59">4. Flask Web UI</text>
              <text x="26" y="191" font-size="10.5" fill="#0f766e">/api/chat (128 KiB)</text>
              <text x="26" y="206" font-size="10.5" fill="#0f766e">Thẻ quán từ Server</text>
              <text x="26" y="219" font-size="10" fill="#0d9488">Phạm Ngọc Huân</text>
            </g>
            <line x1="170" y1="189" x2="196" y2="189" stroke="#64748b" stroke-width="1.8" marker-end="url(#arrowHead)"/>

            <g class="arch-svg-node ${selectedArchNodeId === 'query_processor' ? 'selected' : ''}" data-arch-node="query_processor">
              <rect x="200" y="152" width="164" height="74" rx="10" fill="#eff6ff" stroke="#2563eb"/>
              <text x="210" y="174" font-size="12" font-weight="700" fill="#1e40af">5. QueryProcessor</text>
              <text x="210" y="191" font-size="10.5" fill="#1d4ed8">Tách ý định, quận, giá</text>
              <text x="210" y="206" font-size="10.5" fill="#1d4ed8">HUS &amp; Chùa Láng fix</text>
              <text x="210" y="219" font-size="10" fill="#2563eb">Lê Phú Bình</text>
            </g>
            <line x1="364" y1="189" x2="390" y2="189" stroke="#64748b" stroke-width="1.8" marker-end="url(#arrowHead)"/>

            <g class="arch-svg-node ${selectedArchNodeId === 'retriever' ? 'selected' : ''}" data-arch-node="retriever">
              <rect x="394" y="152" width="154" height="74" rx="10" fill="#eff6ff" stroke="#3b82f6"/>
              <text x="404" y="174" font-size="12" font-weight="700" fill="#1e40af">6. Hybrid Retriever</text>
              <text x="404" y="191" font-size="10.5" fill="#1d4ed8">Top-50 Chroma HNSW</text>
              <text x="404" y="206" font-size="10.5" fill="#1d4ed8">+ Khớp tên >= 3 từ</text>
              <text x="404" y="219" font-size="10" fill="#2563eb">Lê Phú Bình</text>
            </g>
            <line x1="548" y1="189" x2="574" y2="189" stroke="#64748b" stroke-width="1.8" marker-end="url(#arrowHead)"/>

            <line x1="738" y1="96" x2="738" y2="128" stroke="#0d9488" stroke-width="1.5"/>
            <line x1="738" y1="128" x2="471" y2="128" stroke="#0d9488" stroke-width="1.5"/>
            <line x1="471" y1="128" x2="471" y2="150" stroke="#0d9488" stroke-width="1.5" marker-end="url(#arrowHead)"/>

            <g class="arch-svg-node ${selectedArchNodeId === 'ranker' ? 'selected' : ''}" data-arch-node="ranker">
              <rect x="578" y="152" width="154" height="74" rx="10" fill="#f5f3ff" stroke="#7c3aed"/>
              <text x="588" y="174" font-size="12" font-weight="700" fill="#5b21b6">7. Eligible &amp; Ranker</text>
              <text x="588" y="191" font-size="10.5" fill="#6d28d9">Lọc cứng + Trọng số</text>
              <text x="588" y="206" font-size="10.5" fill="#6d28d9">động -> Top-5 quán</text>
              <text x="588" y="219" font-size="10" fill="#7c3aed">Lê Phú Bình</text>
            </g>
            <line x1="732" y1="189" x2="758" y2="189" stroke="#64748b" stroke-width="1.8" marker-end="url(#arrowHead)"/>

            <g class="arch-svg-node ${selectedArchNodeId === 'gemini' ? 'selected' : ''}" data-arch-node="gemini">
              <rect x="762" y="152" width="142" height="74" rx="10" fill="#fef3c7" stroke="#d97706"/>
              <text x="772" y="174" font-size="12" font-weight="700" fill="#92400e">8. Gemini + Guard</text>
              <text x="772" y="191" font-size="10.5" fill="#b45309">Top-3 JSON + Hậu kiểm</text>
              <text x="772" y="206" font-size="10.5" fill="#b45309">Fallback + 64 RLock</text>
              <text x="772" y="219" font-size="10" fill="#d97706">Lê Phú Bình</text>
            </g>
          </svg>
        </div>

        <div id="arch-svg-inspector" class="layer-code" style="margin-top:12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
          <div style="flex:1; min-width:260px;">
            <span class="layer-title">${nodeInfo.title} · Phụ trách: ${nodeInfo.owner}</span>
            <div style="font-size:13.5px;">${formatRich(nodeInfo.desc)}</div>
          </div>
          <button type="button" class="btn btn-primary" data-jump-file="${nodeInfo.file}">Xem file ${nodeInfo.file.split('/').pop()} ở Giai đoạn 2 →</button>
        </div>
      </div>
    `;

    mount.querySelectorAll('[data-arch-node]').forEach((el) => {
      el.addEventListener('click', () => {
        selectedArchNodeId = el.dataset.archNode;
        renderStage1Arch();
      });
    });
    mount.querySelectorAll('[data-jump-file]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedFilePath = btn.dataset.jumpFile;
        activeMember = 'all';
        document.getElementById('global-member-filter').value = 'all';
        renderFiles();
        goToStage('2', 'sec-s2-files');
      });
    });
  }

  // ==================== GIAI ĐOẠN 2: HỌC TUẦN TỰ 28 KHÁI NIỆM + FILE CODE ====================
  function renderConcepts() {
    const tabsMount = document.getElementById('concept-stage-tabs');
    const listMount = document.getElementById('concepts-mount');

    tabsMount.innerHTML = window.APP_DATA.conceptStages.map((s) => `
      <button type="button" class="tab-btn ${activeConceptStage === s.id ? 'active' : ''}" data-stage="${s.id}">${s.label}</button>
    `).join('');

    tabsMount.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeConceptStage = btn.dataset.stage;
        renderConcepts();
      });
    });

    const qLower = conceptInlineQuery.trim().toLowerCase();
    const filtered = window.APP_DATA.concepts.filter((c) => {
      const okStage = activeConceptStage === 'all' || c.stage === activeConceptStage;
      const okMember = matchesMember(c.owner);
      const okText = !qLower || `${c.title} ${c.oneLiner} ${c.beginner} ${c.deep} ${c.codeRef}`.toLowerCase().includes(qLower);
      return okStage && okMember && okText;
    });

    if (filtered.length === 0) {
      listMount.innerHTML = `<div class="card">Không có khái niệm nào khớp bộ lọc hiện tại.</div>`;
      return;
    }

    if (conceptViewMode === 'compact') {
      listMount.innerHTML = `
        <div class="card" style="padding:12px 16px;">
          <div style="font-size:12.5px; color:var(--text-muted); margin-bottom:8px;">Nhấp vào bất kỳ dòng nào để mở xem giải thích dễ hiểu của khái niệm đó.</div>
          <div class="table-wrap" style="margin:0;">
            <table>
              <thead><tr><th style="width:52px;">STT</th><th style="width:260px;">Khái niệm</th><th>Tóm tắt 1 câu</th><th style="width:165px;">Áp dụng bởi</th></tr></thead>
              <tbody>
                ${filtered.map((c) => {
                  const isOpen = expandedCompactIds.has(c.id);
                  return `
                    <tr class="compact-row" data-compact-id="${c.id}">
                      <td class="num-tabular">#${String(c.order).padStart(2, '0')}</td>
                      <td><strong>${formatRich(c.title)}</strong></td>
                      <td style="font-size:13px; color:var(--text-secondary);">${formatRich(c.oneLiner)}</td>
                      <td><span class="m-chip m-${c.owner}"><span class="m-dot"></span>${c.ownerName.split('&')[0].trim()}</span></td>
                    </tr>
                    ${isOpen ? `
                      <tr><td colspan="4" class="compact-expand-cell">
                        <div class="layer-analogy"><span class="layer-title">Giải thích dễ hiểu cho người mới</span>${formatRich(c.beginner)}</div>
                        <div class="layer-code"><span class="layer-title">File áp dụng trong nhóm</span>${formatRich(c.codeRef)}</div>
                      </td></tr>
                    ` : ''}
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
      listMount.querySelectorAll('[data-compact-id]').forEach((row) => {
        row.addEventListener('click', () => {
          const id = row.dataset.compactId;
          if (expandedCompactIds.has(id)) expandedCompactIds.delete(id);
          else expandedCompactIds.add(id);
          renderConcepts();
        });
      });
    } else {
      listMount.innerHTML = filtered.map((c) => {
        const deepOpen = expandedDeepInStage2.has(c.id);
        return `
          <article class="concept-card" id="concept-${c.id}">
            <div class="concept-head">
              <div>
                <span class="concept-num">#${String(c.order).padStart(2, '0')}</span>
                <h3>${formatRich(c.title)}</h3>
              </div>
              <span class="m-chip m-${c.owner}"><span class="m-dot"></span>${c.ownerName}</span>
            </div>

            <div class="concept-oneliner">Tóm tắt 1 câu: ${formatRich(c.oneLiner)}</div>

            <div class="layer-analogy">
              <span class="layer-title">Giải thích dễ hiểu (Không Toán nặng)</span>
              <div>${formatRich(c.beginner)}</div>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-top:10px;">
              <span style="font-size:12.5px; color:var(--text-secondary);"><strong>Áp dụng tại:</strong> ${formatRich(c.codeRef)}</span>
              <button type="button" class="btn btn-soft" data-toggle-s2-deep="${c.id}" style="height:30px; font-size:12px; padding:0 10px;">
                ${deepOpen ? 'Thu gọn phần Giai đoạn 3 ▲' : 'Xem mở rộng Bản chất Toán & Câu hỏi thầy (Giai đoạn 3) ▾'}
              </button>
            </div>

            <div class="concept-deep-drawer ${deepOpen ? '' : 'hidden'}" id="s2-deep-${c.id}">
              <div class="layer-deep" style="margin-top:10px;">
                <span class="layer-title">Mở rộng Giai đoạn 3 — Bản chất Toán học &amp; Thuật toán</span>
                <div>${formatRich(c.deep)}</div>
              </div>
              <div class="layer-probe">
                <span class="layer-title">Câu thầy hay xoáy</span>
                <div>${formatRich(c.probe)}</div>
              </div>
            </div>
          </article>
        `;
      }).join('');

      listMount.querySelectorAll('[data-toggle-s2-deep]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.toggleS2Deep;
          if (expandedDeepInStage2.has(id)) expandedDeepInStage2.delete(id);
          else expandedDeepInStage2.add(id);
          renderConcepts();
        });
      });
    }

    renderMath(listMount);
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

  function renderFiles() {
    const mount = document.getElementById('files-mount');
    const groups = window.APP_DATA.fileGroups;

    let flatFiles = [];
    groups.forEach((g) => g.files.forEach((f) => flatFiles.push(f)));
    const qFile = fileTreeFilter.trim().toLowerCase();
    const visibleFiles = flatFiles.filter((f) => matchesMember(f.owner) && (!qFile || `${f.path} ${f.purpose}`.toLowerCase().includes(qFile)));
    if (visibleFiles.length > 0 && !visibleFiles.some((f) => f.path === selectedFilePath)) {
      selectedFilePath = visibleFiles[0].path;
    }
    const activeFile = flatFiles.find((f) => f.path === selectedFilePath) || flatFiles[0];

    mount.innerHTML = `
      <div class="ide-layout">
        <div class="ide-tree">
          <div style="font-weight:700; font-size:13.5px; margin-bottom:8px;">Cây thư mục <code>ban_nhom_github</code></div>
          <input id="ide-file-filter" class="inline-search-input" style="width:100%; min-width:0; margin-bottom:8px;" type="text"
                 value="${fileTreeFilter.replace(/"/g, '&quot;')}" placeholder="Tìm tên file..." />
          ${groups.map((g) => {
            const gFiles = g.files.filter((f) => matchesMember(f.owner) && (!qFile || `${f.path} ${f.purpose}`.toLowerCase().includes(qFile)));
            if (gFiles.length === 0) return '';
            return `
              <div class="tree-group-title">${g.groupName}</div>
              ${gFiles.map((f) => `
                <button type="button" class="tree-file-btn ${f.path === activeFile.path ? 'active' : ''}" data-file-path="${f.path}">
                  <span class="m-dot" style="background:var(--m-${f.owner});"></span>
                  ${SVG_FILE_ICON}
                  <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${fileLabel(f.path)}</span>
                </button>
              `).join('')}
            `;
          }).join('')}
        </div>

        <div class="ide-detail">
          <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; align-items:center; padding-bottom:12px; border-bottom:1px solid var(--hairline); margin-bottom:12px;">
            <code style="font-size:14px; font-weight:700;">${activeFile.path}</code>
            <span class="m-chip m-${activeFile.owner}"><span class="m-dot"></span>Phụ trách: ${activeFile.ownerName}</span>
          </div>

          <div class="layer-code">
            <span class="layer-title">Vai trò &amp; Mục đích file này</span>
            <div>${formatRich(activeFile.purpose)}</div>
          </div>

          <div class="layer-analogy">
            <span class="layer-title">Luồng dữ liệu (Nhận vào $\\rightarrow$ Trả ra)</span>
            <div>${formatRich(activeFile.io)}</div>
          </div>

          <div style="margin:12px 0;">
            <strong style="font-size:13.5px; display:block; margin-bottom:4px;">Các Class / Hàm chính bên trong:</strong>
            <ul style="margin:0; padding-left:18px; font-size:13.5px;">
              ${activeFile.functions.map((fn) => `<li style="margin-bottom:4px;">${formatRich(fn)}</li>`).join('')}
            </ul>
          </div>

          <div class="layer-deep">
            <span class="layer-title">Quy tắc đặc biệt &amp; Lý do thiết kế</span>
            <div>${formatRich(activeFile.rules)}</div>
          </div>

          ${activeFile.codeSnippet ? `
            <div class="code-block-header">
              <span>Đoạn mã nguồn Python thực tế trong <code>${fileLabel(activeFile.path)}</code></span>
              <button type="button" class="btn" id="copy-snippet-btn" style="height:28px; font-size:12px; padding:0 10px;">Sao chép</button>
            </div>
            <pre id="ide-code-pre"></pre>
          ` : ''}

          <div class="layer-probe">
            <span class="layer-title">Câu hỏi vấn đáp riêng về file này</span>
            <div>${formatRich(activeFile.vivaQ)}</div>
          </div>
        </div>
      </div>
    `;

    const pre = mount.querySelector('#ide-code-pre');
    if (pre && activeFile.codeSnippet) pre.textContent = activeFile.codeSnippet;

    const copyBtn = mount.querySelector('#copy-snippet-btn');
    if (copyBtn && activeFile.codeSnippet) {
      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard) navigator.clipboard.writeText(activeFile.codeSnippet);
        copyBtn.textContent = 'Đã chép';
        setTimeout(() => { copyBtn.textContent = 'Sao chép'; }, 1400);
      });
    }

    const filterInput = mount.querySelector('#ide-file-filter');
    filterInput.addEventListener('input', (e) => {
      fileTreeFilter = e.target.value;
      const caret = e.target.selectionStart;
      renderFiles();
      const nf = document.getElementById('ide-file-filter');
      if (nf) { nf.focus(); nf.setSelectionRange(caret, caret); }
    });

    mount.querySelectorAll('[data-file-path]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedFilePath = btn.dataset.filePath;
        renderFiles();
      });
    });
    renderMath(mount);
  }

  // ==================== GIAI ĐOẠN 3: MỞ RỘNG BẢN CHẤT TOÁN/CODE + DỮ LIỆU + VẤN ĐÁP ====================
  function renderStage3DeepConcepts() {
    const mount = document.getElementById('s3-deep-concepts-mount');
    const filtered = window.APP_DATA.concepts.filter((c) => {
      const okStage = activeDeepStageFilter === 'all' || c.stage === activeDeepStageFilter;
      return okStage && matchesMember(c.owner);
    });

    mount.innerHTML = `
      <div class="card">
        <h3>Mở rộng chiều sâu từ Giai đoạn 2: Toàn bộ Công thức Toán học &amp; Cơ chế Kỹ thuật</h3>
        <p style="font-size:13.5px; color:var(--text-secondary); margin-top:0;">
          Ở Giai đoạn 2 bạn đã nắm khái niệm dễ hiểu; dưới đây là phần <strong>nâng cấp sâu bản chất Toán + Code thật</strong> của các khái niệm đó để bảo vệ trước thầy kỹ tính.
        </p>
        <div class="filter-bar" id="s3-deep-tabs">
          ${window.APP_DATA.conceptStages.map((s) => `
            <button type="button" class="tab-btn ${activeDeepStageFilter === s.id ? 'active' : ''}" data-s3-stage="${s.id}">${s.label}</button>
          `).join('')}
        </div>

        <div class="grid-2">
          ${filtered.map((c) => `
            <div class="card" style="margin:0; border-top:3px solid var(--s3);">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
                <strong style="font-size:14.5px;">#${String(c.order).padStart(2, '0')} · ${formatRich(c.title)}</strong>
                <span class="m-chip m-${c.owner}"><span class="m-dot"></span>${c.ownerName.split('&')[0].trim()}</span>
              </div>
              <div class="layer-deep" style="margin:6px 0;">
                <span class="layer-title">Bản chất Toán học &amp; Thuật toán</span>
                <div style="font-size:13px;">${formatRich(c.deep)}</div>
              </div>
              <div class="layer-probe" style="margin:6px 0 0;">
                <span class="layer-title">Câu thầy hay xoáy</span>
                <div style="font-size:13px;">${formatRich(c.probe)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    mount.querySelectorAll('[data-s3-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDeepStageFilter = btn.dataset.s3Stage;
        renderStage3DeepConcepts();
      });
    });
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
          <h3>Phân bố 1.691 địa điểm theo 12 quận nội thành</h3>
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
        <h3>Kết quả kiểm thử 7 nhóm (Trước: 175 ca · 22 lỗi $\\rightarrow$ Sau: 187 ca · 0 lỗi)</h3>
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
          <summary style="cursor:pointer; font-weight:700; color:var(--primary-ink);">Bấm mở xem chi tiết Schema 14 trường, 13 Metadata ChromaDB &amp; 10 REST API</summary>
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
      const okMember = matchesMember(q.owner);
      return okCat && okMember;
    });

    listMount.innerHTML = filtered.map((q, idx) => {
      const mastered = window.VivaTrainer.isMastered(q.id);
      return `
        <article class="viva-card" id="viva-${q.id}">
          <div class="viva-head">
            <div class="viva-badges">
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
        <h3 style="margin:0;">Tờ phao tóm tắt 1 trang trước giờ bảo vệ (One-Page Viva Cheat Sheet)</h3>
        <div class="cheatsheet-grid">
          <div class="cheatsheet-col">
            <h4>Con số bắt buộc nhớ</h4>
            <ul>
              <li>Dữ liệu: <code>1.375 + 317 = 1.692</code> thô $\\rightarrow$ khử 1 trùng = <strong>1.691 địa điểm</strong> (14 trường, 12 quận, 7 mã).</li>
              <li>Chất lượng: <strong>17 xung đột</strong> thể loại (sửa ở <code>normalized_category_code</code>), <strong>100%</strong> <code>coordinates_verified=False</code>.</li>
              <li>Vector &amp; LLM: <code>384</code> chiều $L_2$-norm, truy xuất <code>k=50</code> $\\rightarrow$ top <code>5</code> $\\rightarrow$ prompt top <code>3</code> (<code>temp=0.2</code>).</li>
              <li>Thực nghiệm: <strong>183/187 ca đạt</strong> (0 lỗi, 4 skip), <code>P@5=0,2000</code> (trần 1/5), <code>R@5=1,0000</code>, <code>NDCG@5=0,9692</code>.</li>
            </ul>
          </div>
          <div class="cheatsheet-col">
            <h4>Luồng 7 trạm Modular RAG</h4>
            <ul>
              <li><strong>Trạm 1–2:</strong> Flask Guard (128 KiB) $\\rightarrow$ <code>Memory</code> (64 RLock) &amp; <code>_lookup</code> trả thẳng giờ/giá.</li>
              <li><strong>Trạm 3:</strong> <code>QueryProcessor</code> tách quận/giá/món, khử nhiễu phố <em>Chùa Láng</em>, hỏi lại cơ sở HUS.</li>
              <li><strong>Trạm 4:</strong> <code>Retriever</code> kết hợp ChromaDB HNSW + khớp tên quán $\\ge 3$ từ.</li>
              <li><strong>Trạm 5–7:</strong> <code>_eligible</code> lọc cứng $\\rightarrow$ <code>Recommender</code> tái chuẩn hóa trọng số $\\rightarrow$ Gemini JSON + hậu kiểm / Fallback.</li>
            </ul>
          </div>
          <div class="cheatsheet-col">
            <h4>Lý do thiết kế thầy hay hỏi</h4>
            <ul>
              <li>Tại sao <code>QueryProcessor</code> bằng Python? Chạy &lt;1ms, 0 tốn quota LLM, 100% tất định.</li>
              <li>Tại sao có cả Chroma <code>where</code> lẫn <code>_eligible</code>? Vì Retriever nới lỏng quận khi thiếu và cần kiểm tra phủ định.</li>
              <li>Tại sao <code>P@5 = 0,2000</code> lại tốt? Bài toán đơn đích ($|R_q|=1$) trả $K=5$ nên trần toán học là $1/5$.</li>
              <li>Tại sao đặt <code>itinerary = null</code>? Vì tọa độ chưa xác minh thực địa (<code>coordinates_verified=False</code>).</li>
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
    activeMember = memberId;
    document.getElementById('global-member-filter').value = memberId;
    renderStage1Overview();
    renderConcepts();
    renderFiles();
    renderStage3DeepConcepts();
    renderViva();
  }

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

      window.APP_DATA.concepts.forEach((c) => {
        const hay = `${c.title} ${c.oneLiner} ${c.beginner} ${c.deep} ${c.codeRef}`.toLowerCase();
        if (!q || hay.includes(q)) {
          hits.push({ kind: 'Giai đoạn 2 · Khái niệm', stage: '2', title: `#${c.order} ${c.title}`, sub: c.oneLiner, target: `#concept-${c.id}`, action: () => { activeConceptStage = 'all'; conceptViewMode = 'detailed'; activeMember = 'all'; renderConcepts(); } });
        }
      });

      window.APP_DATA.fileGroups.forEach((g) => g.files.forEach((f) => {
        const hay = `${f.path} ${f.purpose} ${f.functions.join(' ')} ${f.ownerName}`.toLowerCase();
        if (!q || hay.includes(q)) {
          hits.push({ kind: 'Giai đoạn 2 · File Code', stage: '2', title: f.path, sub: f.purpose, target: '#sec-s2-files', action: () => { selectedFilePath = f.path; activeMember = 'all'; renderFiles(); } });
        }
      }));

      window.APP_DATA.vivaQuestions.forEach((v) => {
        const hay = `${v.q} ${v.ans30s} ${v.ans2m}`.toLowerCase();
        if (!q || hay.includes(q)) {
          hits.push({ kind: 'Giai đoạn 3 · Vấn đáp', stage: '3', title: v.q, sub: v.ans30s, target: `#viva-${v.id}`, action: () => { activeVivaCategory = 'all'; activeMember = 'all'; renderViva(); } });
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
            }, 80);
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

    const inlineInput = document.getElementById('concept-inline-search');
    if (inlineInput) {
      inlineInput.addEventListener('input', (e) => {
        conceptInlineQuery = e.target.value;
        renderConcepts();
      });
    }
    const btnDetailed = document.getElementById('concept-view-detailed');
    const btnCompact = document.getElementById('concept-view-compact');
    if (btnDetailed && btnCompact) {
      btnDetailed.addEventListener('click', () => {
        conceptViewMode = 'detailed';
        btnDetailed.classList.add('active');
        btnCompact.classList.remove('active');
        renderConcepts();
      });
      btnCompact.addEventListener('click', () => {
        conceptViewMode = 'compact';
        btnCompact.classList.add('active');
        btnDetailed.classList.remove('active');
        renderConcepts();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initControls();
    initSearch();
    renderStage1Overview();
    renderStage1Arch();
    window.PipelineSimulator.mountFlow(document.getElementById('s1-flow-sim-mount'));
    renderConcepts();
    renderFiles();
    window.PipelineSimulator.mountDeepLabs(document.getElementById('s3-labs-mount'));
    renderStage3DeepConcepts();
    renderEvaluation();
    renderViva();
    renderStage3Cheatsheet();
    window.VivaTrainer.mount(document.getElementById('trainer-mount'));
    window.VivaTrainer.updateProgressBar();
    renderMath(document.body);
  });
})();
