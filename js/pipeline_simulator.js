// Học phần 04: 4 Mô hình Chuyển động Tương tác + Live Vietnamese Query Sandbox
window.APP_DATA = window.APP_DATA || {};

window.PipelineSimulator = (function () {
  const STATIONS = [
    { id: 1, title: 'Web & API Guard', file: 'chat_route.py / chat_service.py', owner: 'Phạm Ngọc Huân' },
    { id: 2, title: 'Memory & Route', file: 'memory.py / conversation_route', owner: 'Lê Phú Bình' },
    { id: 3, title: 'QueryProcessor NLU', file: 'query_processor.py / menu.py', owner: 'Lê Phú Bình' },
    { id: 4, title: 'Hybrid Retriever', file: 'retriever.py / chroma_manager.py', owner: 'Lê Phú Bình & Ngọc Huân' },
    { id: 5, title: 'Eligible & Ranker', file: 'chatbot.py / recommender.py', owner: 'Lê Phú Bình' },
    { id: 6, title: 'Prompt & Gemini', file: 'prompts.py / gemini_client.py', owner: 'Lê Phú Bình' },
    { id: 7, title: 'Hậu kiểm & Thẻ UI', file: '_validate_generation / main.js', owner: 'Lê Phú Bình & Ngọc Huân' }
  ];

  // Live Vietnamese NLU engine mirroring query_processor.py & menu.py
  function analyzeVietnameseQueryLive(rawMsg) {
    const msg = (rawMsg || '').trim() || 'Tìm quán phở ngon ở Hoàn Kiếm dưới 60k';
    const lower = msg.toLowerCase();

    // Check lookup first
    const lookupFields = ['mở cửa', 'đóng cửa', 'địa chỉ', 'giá bao nhiêu', 'giá vé'];
    const isLookup = lookupFields.some((k) => lower.includes(k)) && (lower.includes('đầu tiên') || lower.includes('thứ ') || lower.includes('quán '));

    // Check HUS ambiguity
    const hasHus = /\b(?:hus|khtn|khoa học tự nhiên)\b/i.test(lower);
    const hasCampus = /(?:lê thánh tông|hoàn kiếm|cơ sở 1|cs1|nguyễn trãi|thanh xuân|cơ sở 2|cs2)/i.test(lower);
    const husAmbiguous = hasHus && !hasCampus;

    // District extraction
    const districtRules = [
      ['Ba Đình', [/ba đình/, /giảng võ/, /liễu giai/, /đội cấn/, /kim mã/, /phan đình phùng/]],
      ['Hoàn Kiếm', [/hoàn kiếm/, /hồ gươm/, /bờ hồ/, /phố cổ/, /tạ hiện/, /hàng bạc/, /lê thánh tông/, /cơ sở 1/, /cs1/]],
      ['Tây Hồ', [/tây hồ/, /hồ tây/, /quảng an/, /xuân diệu/, /trúc bạch/]],
      ['Long Biên', [/long biên/, /ngọc lâm/, /aeon long biên/]],
      ['Cầu Giấy', [/cầu giấy/, /tô hiệu/, /nghĩa tân/, /dịch vọng/, /trần thái tông/, /duy tân/, /xuân thủy/, /hồ tùng mậu/]],
      ['Đống Đa', [/đống đa/, /chùa láng/, /chùa bộc/, /ô chợ dừa/, /xã đàn/, /thái hà/, /hoàng cầu/]],
      ['Hai Bà Trưng', [/hai bà trưng/, /tạ quang bửu/, /bách khoa/, /times city/, /minh khai/]],
      ['Hoàng Mai', [/hoàng mai/, /linh đàm/, /định công/, /kim giang/]],
      ['Thanh Xuân', [/thanh xuân/, /nguyễn trãi/, /royal city/, /khương trung/, /cơ sở 2/, /cs2/]],
      ['Nam Từ Liêm', [/nam từ liêm/, /mễ trì/, /mỹ đình/, /phùng khoang/]],
      ['Bắc Từ Liêm', [/bắc từ liêm/, /cổ nhuế/, /xuân đỉnh/]],
      ['Hà Đông', [/hà đông/, /văn quán/, /mỗ lao/, /vạn phúc/]]
    ];
    let detectedDistrict = null;
    for (const [dName, patterns] of districtRules) {
      if (patterns.some((re) => re.test(lower))) detectedDistrict = dName;
    }

    // False positive street stripping before category/food check
    const streetFalsePos = ['chùa láng', 'chùa bộc', 'chùa hà', 'tây hồ', 'hồ tây', 'hồ gươm', 'bờ hồ', 'hồ tùng mậu', 'hàng cháo', 'hàng bún', 'hàng đậu', 'hàng gà', 'hàng cá'];
    let sanitized = lower;
    streetFalsePos.forEach((fp) => { sanitized = sanitized.replaceAll(fp, ' '); });

    // Foods
    const foodDict = ['phở bò', 'phở gà', 'phở cuốn', 'phở', 'cháo sườn', 'cháo gà', 'cháo lòng', 'cháo trai', 'cháo vịt', 'cháo', 'bún chả', 'bún đậu', 'bún riêu', 'bún ốc', 'bún bò', 'bánh mì', 'bánh cuốn', 'chả cá', 'xôi', 'lẩu', 'nướng', 'cà phê muối', 'trà sữa'];
    let foods = foodDict.filter((f) => new RegExp(`(?<!\\w)${f}(?!\\w)`, 'i').test(sanitized));
    foods = foods.filter((f) => !foods.some((o) => o !== f && o.includes(f)));
    if (foods.length === 0) {
      const mDish = sanitized.match(/(?:ăn|quán chuyên|món)\s+([a-zà-ỹ0-9_-]+(?:\s+[a-zà-ỹ0-9_-]+){0,2})/i);
      if (mDish && !['gì', 'ngon', 'khác', 'này', 'vặt', 'chay'].includes(mDish[1].trim())) {
        foods = [mDish[1].trim()];
      }
    }

    // Category
    let category = null;
    if (foods.length > 0) {
      category = foods.every((f) => f === 'trà sữa' || f === 'cà phê muối') ? 'ca-phe' : 'an-uong';
    } else if (/(hồ bơi|bể bơi|cầu lông|gym|bóng đá|thể thao|bơi)/i.test(sanitized)) category = 'the-thao';
    else if (/(cà phê|cafe|coffee|quán nước|trà sữa|matcha|trà chanh)/i.test(sanitized)) category = 'ca-phe';
    else if (/(quán ăn|nhà hàng|ăn uống|bún|phở|cháo|lẩu|nướng|ăn\b)/i.test(sanitized)) category = 'an-uong';
    else if (/(văn miếu|quốc tử giám|chùa|đền|phủ|miếu|tâm linh)/i.test(sanitized)) category = 'tam-linh';
    else if (/(di tích|bảo tàng|lăng bác|hoàng thành|hỏa lò|lịch sử)/i.test(sanitized)) category = 'di-tich';
    else if (/(bida|bowling|xem phim|rạp chiếu|cinema|karaoke|giải trí)/i.test(sanitized)) category = 'giai-tri';
    else if (/(công viên|cắm trại|dã ngoại|đi dạo|picnic|ngoài trời)/i.test(sanitized)) category = 'ngoai-troi';

    // Budget
    let budgetMax = null;
    let budgetExclusive = false;
    const mMoney = lower.match(/(dưới|tối đa|khoảng|tầm|<=|<)?\s*(\d+(?:[.,]\d+)?)\s*(triệu|tr|k|nghìn|ngàn)\b/);
    if (mMoney) {
      const num = parseFloat(mMoney[2].replace(',', '.'));
      const mult = /triệu|tr/.test(mMoney[3]) ? 1000000 : 1000;
      budgetMax = Math.round(num * mult);
      budgetExclusive = Boolean(mMoney[1] && /(dưới|<)/.test(mMoney[1]));
    }

    // Weather & Setting & Preferences
    let weather = null;
    if (/mưa/.test(lower) && !/tạnh mưa|hết mưa/.test(lower)) weather = 'mưa';
    else if (/nắng nóng|oi bức/.test(lower)) weather = 'nắng nóng';
    else if (/(?:trời lạnh|rét)/.test(lower) && !/máy lạnh/.test(lower)) weather = 'lạnh';

    let setting = null;
    if (/trong nhà|máy lạnh|điều hòa/.test(lower)) setting = 'indoor';
    else if (/ngoài trời|sân vườn|rooftop/.test(lower)) setting = 'outdoor';

    const prefKeywords = { 'yên tĩnh': /yên tĩnh|không ồn/, 'học tập': /học bài|học tập|làm việc|deadline/, 'view đẹp': /view đẹp|check-?in|sống ảo/, 'hẹn hò': /hẹn hò|couple/, 'tụ tập': /tụ tập|nhóm bạn/, 'gia đình': /gia đình|trẻ em/, 'bida': /bida|bi-a/ };
    const prefs = Object.entries(prefKeywords).filter(([, re]) => re.test(lower)).map(([k]) => k);

    const hardConstraints = foods.map((f) => `dish:${f}`);
    const prefActive = prefs.length > 0 || foods.length > 0;
    const locActive = Boolean(detectedDistrict);
    const budActive = budgetMax !== null;
    const wActive = 0.40 + (prefActive ? 0.25 : 0) + (locActive ? 0.20 : 0) + (budActive ? 0.15 : 0);

    const activeWeights = {
      semantic: +(0.40 / wActive).toFixed(3),
      preference: prefActive ? +(0.25 / wActive).toFixed(3) : 0,
      location: locActive ? +(0.20 / wActive).toFixed(3) : 0,
      budget: budActive ? +(0.15 / wActive).toFixed(3) : 0
    };

    if (isLookup) {
      return {
        label: `Live: ${msg}`,
        query: msg,
        metaFlags: { prefActive, locActive, budActive },
        steps: [
          { station: 1, status: 'active', explain: 'Flask POST /api/chat nhận câu hỏi tra cứu trực tiếp, kiểm tra payload <= 128 KiB và message <= 500 ký tự.', input: { message: msg }, output: { validated: true } },
          { station: 2, status: 'active', explain: 'DỪNG & TRẢ NGAY TẠI TRẠM 2! Chatbot._lookup() phát hiện hỏi trực tiếp thuộc tính (giờ mở cửa / địa chỉ / giá vé) và tra thẳng metadata từ Place trên server, không tốn LLM.', input: { text: lower }, output: { source: 'lookup', bypass_rag_and_llm: true } },
          { station: 3, status: 'skipped', explain: 'Bỏ qua QueryProcessor vì _lookup() đã xử lý xong.', input: { skipped: true }, output: {} },
          { station: 4, status: 'skipped', explain: 'Bỏ qua ChromaDB.', input: { skipped: true }, output: {} },
          { station: 5, status: 'skipped', explain: 'Bỏ qua Recommender.', input: { skipped: true }, output: {} },
          { station: 6, status: 'skipped', explain: 'Bỏ qua Gemini để tránh bịa giờ mở cửa / địa chỉ.', input: { skipped: true }, output: {} },
          { station: 7, status: 'done', explain: 'Lưu lượt hội thoại vào Memory (RLock) và trả kết quả tức thì (< 2ms).', input: { source: 'lookup' }, output: { status: 'success', latency_ms: '< 2 ms' } }
        ]
      };
    }

    if (husAmbiguous) {
      return {
        label: `Live: ${msg}`,
        query: msg,
        metaFlags: { prefActive, locActive, budActive },
        steps: [
          { station: 1, status: 'active', explain: 'Flask nhận câu hỏi có nhắc HUS / KHTN.', input: { message: msg }, output: { validated: true } },
          { station: 2, status: 'active', explain: 'Phân tuyến location_search và khóa phiên trong ConversationMemory.', input: { text: lower }, output: { route: 'location_search' } },
          { station: 3, status: 'active', explain: 'DỪNG TẠI TRẠM 3: Phát hiện "HUS/KHTN" nhưng chưa nêu cơ sở Nguyễn Trãi hay Lê Thánh Tông! Trả câu hỏi làm rõ và lưu câu gốc vào state.pending_message.', input: { message: msg }, output: { intent: 'clarification', pending_message: msg, clarification: 'Bạn muốn tìm quanh cơ sở HUS nào, 334 Nguyễn Trãi (Thanh Xuân) hay 19 Lê Thánh Tông (Hoàn Kiếm)?' } },
          { station: 4, status: 'skipped', explain: 'Bỏ qua tìm kiếm ChromaDB vì chưa xác định quận.', input: { skipped: true }, output: {} },
          { station: 5, status: 'skipped', explain: 'Bỏ qua xếp hạng.', input: { skipped: true }, output: {} },
          { station: 6, status: 'skipped', explain: 'Bỏ qua Gemini để tiết kiệm quota.', input: { skipped: true }, output: {} },
          { station: 7, status: 'done', explain: 'Lưu pending_message vào Memory chờ lượt sau người dùng chọn cơ sở.', input: { pending: true }, output: { status: 'clarification_needed' } }
        ]
      };
    }

    return {
      label: `Live: ${msg}`,
      query: msg,
      metaFlags: { prefActive, locActive, budActive },
      steps: [
        { station: 1, status: 'active', explain: 'Frontend gửi POST /api/chat. Flask kiểm tra payload <= 128 KiB, độ dài tin nhắn 1–500 ký tự và nạp LazyRetriever.', input: { message: msg, category: 'all', district: 'all' }, output: { validated: true, next: 'Chatbot.respond()' } },
        { station: 2, status: 'active', explain: 'Khóa phiên qua 1 trong 64 RLock của ConversationMemory. Định tuyến location_search.', input: { text: lower }, output: { route: 'location_search', lookup: null } },
        {
          station: 3, status: 'active',
          explain: `QueryProcessor & menu.py tẩy nhiễu tên phố -> bóc tách: Danh mục="${category || 'None'}", Quận="${detectedDistrict || 'None'}", Món=${JSON.stringify(foods)}, Ngân sách=${budgetMax ? (budgetExclusive ? '< ' : '<= ') + budgetMax.toLocaleString() + 'đ' : 'Không giới hạn'}, Thời tiết="${weather || 'None'}".`,
          input: { raw: msg, sanitized_for_category: sanitized.trim() },
          output: { category, location: detectedDistrict, budget_max: budgetMax, budget_exclusive: budgetExclusive, weather, setting, preferences: prefs, hard_constraints: hardConstraints }
        },
        {
          station: 4, status: 'active',
          explain: 'EmbeddingManager mã hóa truy vấn thành vector 384 chiều (L2-norm). ChromaDB tìm Top-50 ứng viên cosine khớp bộ lọc where + chạy nhánh khớp tên địa điểm >= 3 từ.',
          input: { vector_dim: 384, top_k: 50, where: { normalized_category_code: category, district: detectedDistrict, price_max: budgetMax } },
          output: { retrieval_k_fetched: 50, staged_district_relaxation_allowed: Boolean(category && detectedDistrict), category_relaxation: 'NEVER' }
        },
        {
          station: 5, status: 'active',
          explain: `Chatbot._eligible lọc cứng ràng buộc biên. Recommender tính tổng trọng số đang bật W_active = ${wActive.toFixed(2)} và tái chuẩn hóa thành tỷ trọng bên dưới để chọn Top-5.`,
          input: { criteria_active: { sem: true, pref: prefActive, loc: locActive, bud: budActive }, W_active: +wActive.toFixed(2) },
          output: { renormalized_weights: activeWeights, top_cards_limit: 5 }
        },
        {
          station: 6, status: 'active',
          explain: 'Đưa tối đa Top-3 ứng viên vào prompt JSON (ẩn tọa độ GPS chưa xác minh) gọi Gemini API với temperature=0.2, retry tối đa 2 lần.',
          input: { shortlist_for_llm: 3, temperature: 0.2, responseMimeType: 'application/json' },
          output: { expected_keys: ['answer', 'recommendation_ids', 'follow_up'] }
        },
        {
          station: 7, status: 'done',
          explain: '_validate_generation kiểm duyệt ID, giá tiền và rating. ChatService.card() đọc dữ liệu thật từ Place trên server dựng thẻ UI, rồi lưu ConversationMemory.',
          input: { validation: ['ids_in_shortlist', 'monetary_values', 'no_internal_jargon'] },
          output: { ui_cards_source: 'Server Place Objects (Zero-Trust)', fallback_ready: true }
        }
      ]
    };
  }

  const SCENARIOS = {
    rain_porridge: {
      label: '1. Đa ràng buộc + Thời tiết + Món mở',
      query: 'Trời mưa tìm quán cháo sườn ở Cầu Giấy dưới 50k',
      metaFlags: { prefActive: true, locActive: true, budActive: true },
      steps: [
        {
          station: 1, status: 'active',
          explain: 'Frontend gửi POST /api/chat. Flask kiểm tra payload <= 128 KiB, message <= 500 ký tự, rồi gọi ChatService.respond -> Chatbot.respond.',
          input: { message: 'Trời mưa tìm quán cháo sườn ở Cầu Giấy dưới 50k', category: 'all', district: 'all', session_id: 'sess-01' },
          output: { validated: true, payload_bytes: 118, next: 'Chatbot.respond()' }
        },
        {
          station: 2, status: 'active',
          explain: 'Khóa phiên bằng memory.turn(session_id) dùng 1 trong 64 RLock. conversation_route() thấy có quận + món ăn nên định tuyến "location_search". _lookup() trả None.',
          input: { text: 'trời mưa tìm quán cháo sườn ở cầu giấy dưới 50k', state_constraints: {} },
          output: { route: 'location_search', lookup: null, lock_bucket: 'hash(sess-01) % 64' }
        },
        {
          station: 3, status: 'active',
          explain: 'QueryProcessor tách đồng thời: món "cháo sườn" -> category="an-uong", hard_constraints=["dish:cháo sườn"], district="Cầu Giấy", weather="mưa", budget_max=50000 với budget_exclusive=True (chữ "dưới").',
          input: { raw_message: 'Trời mưa tìm quán cháo sườn ở Cầu Giấy dưới 50k' },
          output: { category: 'an-uong', location: 'Cầu Giấy', budget_max: 50000, budget_exclusive: true, weather: 'mưa', weather_source: 'user', hard_constraints: ['dish:cháo sườn'] }
        },
        {
          station: 4, status: 'active',
          explain: 'EmbeddingManager mã hóa câu truy vấn + ngữ cảnh "trong nhà" thành vector 384 chiều. ChromaManager tìm Top-50 với where: {normalized_category_code="an-uong", district="Cầu Giấy", price_max < 50000}.',
          input: { embed_text: '... Cầu Giấy trong nhà cháo sườn', top_k: 50 },
          output: { chroma_hits: 14, exact_name_hits: 0, staged_relaxation_used: false }
        },
        {
          station: 5, status: 'active',
          explain: 'Chatbot._eligible() lọc cứng: loại quán ghi "ngừng bán cháo sườn", loại quán "Ngoài trời" (do weather="mưa"), kiểm tra price.max < 50000. Recommender.rank() bật cả 4 tiêu chí (W_active = 1.0).',
          input: { candidates: 14, active_weights: { sem: 0.40, pref: 0.25, loc: 0.20, bud: 0.15 } },
          output: { eligible: 4, top_selected: ['Cháo Sườn Sụn Nghĩa Tân (score=0.91)', 'Cháo Sườn Hà Nội - Tô Hiệu (score=0.84)'] }
        },
        {
          station: 6, status: 'active',
          explain: 'prompts.build_generation_prompt() gói Top-3 ứng viên (ẩn tọa độ GPS chưa kiểm chứng) gửi tới Gemini với temperature=0.2 và responseMimeType="application/json".',
          input: { shortlist_count: 3, temperature: 0.2, mime: 'application/json' },
          output: { answer: 'Trời mưa bạn ghé **Cháo Sườn Sụn Nghĩa Tân** nhé...', recommendation_ids: ['hn_loc_312', 'hn_loc_509'], follow_up: 'Bạn muốn ăn cháo sườn quẩy hay thêm ruốc?' }
        },
        {
          station: 7, status: 'done',
          explain: '_validate_generation() xác nhận ID thuộc shortlist, không bịa giá tiền/rating/nhãn nội bộ. ChatService.card() lấy địa chỉ & giá thật từ Place trên server dựng thẻ UI.',
          input: { gemini_ids: ['hn_loc_312', 'hn_loc_509'] },
          output: { source: 'gemini', ui_cards_from: 'Server Place Objects (Zero-Trust)', memory_saved: true }
        }
      ]
    },
    exact_venue: {
      label: '2. Khớp tên đích danh (Văn Miếu)',
      query: 'Tìm Văn Miếu Quốc Tử Giám',
      metaFlags: { prefActive: false, locActive: false, budActive: false },
      steps: [
        { station: 1, status: 'active', explain: 'Flask API tiếp nhận truy vấn tìm địa điểm đích danh.', input: { message: 'Tìm Văn Miếu Quốc Tử Giám' }, output: { validated: true } },
        { station: 2, status: 'active', explain: 'Phân tuyến location_search. Không hỏi giá hay giờ mở cửa nên _lookup() bỏ qua.', input: { text: 'tìm văn miếu quốc tử giám' }, output: { route: 'location_search', lookup: null } },
        { station: 3, status: 'active', explain: 'QueryProcessor nhận diện từ khóa "văn miếu" -> category="tam-linh" (khớp chuẩn hóa trong data_loader). Không có quận/giá/sở thích kèm theo.', input: { message: 'Tìm Văn Miếu Quốc Tử Giám' }, output: { category: 'tam-linh', location: null } },
        { station: 4, status: 'active', explain: 'Nhánh Exact Lexical Match trong Retriever tách tên >= 3 âm tiết, khớp chính xác "văn miếu quốc tử giám" và đẩy lên đầu với evidence="Khớp tên địa điểm".', input: { vector_top_k: 50, exact_match: 'văn miếu quốc tử giám' }, output: { exact_name_hits: 1, top_1: 'Văn Miếu - Quốc Tử Giám' } },
        { station: 5, status: 'active', explain: 'Chỉ có Semantic bật -> Recommender tái chuẩn hóa w_sem từ 0.40 thành 1.00 (100%). Sort tuple đôi ("Khớp tên địa điểm" in reasons, Score) đưa Văn Miếu lên hạng 1.', input: { active_weights: { sem: 1.00, pref: 0, loc: 0, bud: 0 } }, output: { rank_1: 'Văn Miếu - Quốc Tử Giám', ndcg_at_5: 1.0 } },
        { station: 6, status: 'active', explain: 'Gửi thông tin Văn Miếu Quốc Tử Giám (kèm giờ mở cửa, giá vé từ server) lên Gemini sinh câu trả lời.', input: { shortlist_top1: 'Văn Miếu - Quốc Tử Giám' }, output: { answer: 'Văn Miếu - Quốc Tử Giám nằm tại quận Đống Đa...' } },
        { station: 7, status: 'done', explain: 'Kiểm chứng hợp lệ và hiển thị thẻ Văn Miếu - Quốc Tử Giám ngay ở vị trí đầu tiên.', input: { cards: 1 }, output: { ui_rank_1: 'Văn Miếu - Quốc Tử Giám', verified: true } }
      ]
    },
    street_trap: {
      label: '3. Bẫy tên phố ("Chùa Láng")',
      query: 'Tìm quán ăn ngon ở Chùa Láng dưới 100k',
      metaFlags: { prefActive: false, locActive: true, budActive: true },
      steps: [
        { station: 1, status: 'active', explain: 'Nhận câu hỏi chứa bẫy kinh điển: phố "Chùa Láng" có chứa chữ "Chùa".', input: { message: 'Tìm quán ăn ngon ở Chùa Láng dưới 100k' }, output: { validated: true } },
        { station: 2, status: 'active', explain: 'Định tuyến location_search.', input: { text: 'tìm quán ăn ngon ở chùa láng dưới 100k' }, output: { route: 'location_search' } },
        { station: 3, status: 'active', explain: 'extract_district() bắt "chùa láng" -> Quận "Đống Đa". _strip_category_false_positives() xóa tạm cụm "chùa láng" trước khi xét danh mục -> không bị nhầm tam-linh mà bắt đúng "quán ăn" -> "an-uong".', input: { raw: 'Tìm quán ăn ngon ở Chùa Láng dưới 100k' }, output: { sanitized_for_cat: 'tìm quán ăn ngon ở   dưới 100k', category: 'an-uong', location: 'Đống Đa', budget_max: 100000, budget_exclusive: true } },
        { station: 4, status: 'active', explain: 'Truy vấn ChromaDB với normalized_category_code="an-uong", district="Đống Đa", price_max < 100000.', input: { where: { category: 'an-uong', district: 'Đống Đa', price_max_lt: 100000 } }, output: { chroma_hits: 50 } },
        { station: 5, status: 'active', explain: 'Vì không có sở thích/món ăn, W_active = 0.40 + 0.20 + 0.15 = 0.75 -> Trọng số tái chuẩn hóa: 53.3% / 0% / 26.7% / 20.0%.', input: { active_weights: { sem: 0.533, loc: 0.267, bud: 0.200 } }, output: { selected_count: 5 } },
        { station: 6, status: 'active', explain: 'Gemini tóm tắt Top-3 quán ăn ở khu vực Chùa Láng / Đống Đa.', input: { shortlist_count: 3 }, output: { answer: 'Quanh khu vực Chùa Láng, Đống Đa bạn có thể ghé...' } },
        { station: 7, status: 'done', explain: 'Kiểm chứng hợp lệ và hiển thị các quán ăn đúng quận Đống Đa, giá < 100k.', input: { check: 'no_hallucination' }, output: { status: 'success', cards: 3 } }
      ]
    },
    hus_clarify: analyzeVietnameseQueryLive('Tìm quán cafe yên tĩnh học bài gần HUS'),
    lookup_turn2: analyzeVietnameseQueryLive('Quán đầu tiên mở cửa mấy giờ?')
  };

  let currentScenarioKey = 'rain_porridge';
  let currentStepIdx = 0;
  let autoTimer = null;

  let rankState = {
    prefActive: true,
    locActive: true,
    budActive: true,
    semScore: 0.85,
    prefScore: 0.90,
    locScore: 1.00,
    budScore: 1.00,
    hasConflict: false,
    exactNameMatch: false
  };

  let hnswStep = 0;
  let cosineAngleDeg = 28;

  const attnTokens = ['Tìm', 'quán', 'phở bò', 'ngon', 'ở', 'Hoàn Kiếm'];
  const attnWeightsMap = {
    'Tìm': [0.10, 0.35, 0.25, 0.10, 0.05, 0.15],
    'quán': [0.12, 0.20, 0.36, 0.12, 0.05, 0.15],
    'phở bò': [0.05, 0.28, 0.32, 0.22, 0.03, 0.10],
    'ngon': [0.04, 0.18, 0.56, 0.14, 0.02, 0.06],
    'ở': [0.05, 0.20, 0.10, 0.05, 0.10, 0.50],
    'Hoàn Kiếm': [0.05, 0.22, 0.15, 0.05, 0.18, 0.35]
  };
  let selectedAttnToken = 'phở bò';

  function mountFlow(container) {
    if (!container) return;
    container.innerHTML = renderPipelineBox();
    bindFlowEvents(container);
    updatePipelineView();
  }

  function mountDeepLabs(container) {
    if (!container) return;
    container.innerHTML = `
      ${renderRecommenderBox()}
      <div class="grid-2">
        ${renderHnswBox()}
        ${renderAttentionMoeBox()}
      </div>
    `;
    bindDeepEvents(container);
    const pChk = container.querySelector('#rk-pref-active');
    const lChk = container.querySelector('#rk-loc-active');
    const bChk = container.querySelector('#rk-bud-active');
    if (pChk) pChk.checked = rankState.prefActive;
    if (lChk) lChk.checked = rankState.locActive;
    if (bChk) bChk.checked = rankState.budActive;
    updateRankView();
    updateHnswView();
    updateAttentionView();
    if (window.renderMathInElement) {
      window.renderMathInElement(container, {
        delimiters: [{ left: '$', right: '$', display: false }]
      });
    }
  }

  function mount(container) {
    mountFlow(container);
  }

  function renderPipelineBox() {
    const scenarioOptions = Object.entries(SCENARIOS)
      .map(([k, v]) => `<option value="${k}">${v.label}</option>`)
      .join('');
    return `
      <div class="sim-box" id="sim-pipeline-box">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; align-items:center;">
          <h3 style="margin:0;">1. Live Vietnamese NLU Sandbox &amp; Đường ống 7 trạm Modular RAG</h3>
          <span class="m-chip m-binh"><span class="m-dot"></span>Chạy mô phỏng trực tiếp trên trình duyệt</span>
        </div>
        <p style="margin:6px 0 10px; color:var(--text-secondary); font-size:13.5px;">
          Chọn kịch bản mẫu hoặc <strong>tự gõ bất kỳ câu hỏi tiếng Việt nào</strong> (thử bẫy <em>Chùa Láng</em>, <em>Hàng Cháo</em>, <em>gần HUS</em>, <em>trời mưa dưới 50k</em>) để xem dữ liệu biến hình qua 7 trạm và tự đồng bộ sang sa bàn Recommender bên dưới.
        </p>

        <div class="live-sandbox-bar">
          <input id="sim-live-input" class="live-query-input" type="text"
                 value="Trời mưa tìm quán phở bò ở Đống Đa dưới 60k"
                 placeholder="Nhập thử câu hỏi: VD Trời mưa tìm quán ăn ở Chùa Láng dưới 80k..." />
          <button type="button" class="btn btn-primary" id="sim-run-live-btn">Chạy câu hỏi này</button>
          <button type="button" class="btn" id="sim-sync-rank-btn">Đồng bộ sang Sa bàn Ranker</button>
        </div>

        <div class="sim-controls">
          <select id="sim-scenario-select" class="member-select">
            ${scenarioOptions}
            <option value="custom_live">Kịch bản tự nhập (Live Sandbox)</option>
          </select>
          <button type="button" class="btn btn-primary" id="sim-play-btn">Chạy tự động</button>
          <button type="button" class="btn" id="sim-prev-btn">Bước trước</button>
          <button type="button" class="btn btn-accent" id="sim-next-btn">Bước tiếp</button>
          <button type="button" class="btn" id="sim-reset-btn">Đặt lại</button>
        </div>

        <div id="sim-query-banner" style="padding:10px 14px; background:var(--surface-alt); border:1px solid var(--hairline); border-radius:var(--radius-md); font-weight:500; margin-bottom:10px;"></div>
        <div class="pipeline-track" id="sim-pipeline-track"></div>
        <div id="sim-step-explain" class="layer-deep" style="margin-top:12px;"></div>
        <div class="sim-inspector">
          <div>
            <strong style="font-size:13px;">Dữ liệu đầu vào trạm này (Input)</strong>
            <pre id="sim-input-json"></pre>
          </div>
          <div>
            <strong style="font-size:13px;">Dữ liệu đầu ra trạm này (Output)</strong>
            <pre id="sim-output-json"></pre>
          </div>
        </div>
      </div>
    `;
  }

  function renderRecommenderBox() {
    return `
      <div class="sim-box" id="sim-ranker-box">
        <h3 style="margin-top:0;">2. Sa bàn Tái chuẩn hóa Trọng số động &amp; Xếp hạng (<code>Recommender.rank</code>)</h3>
        <p style="margin:0 0 12px; color:var(--text-secondary); font-size:13.5px;">
          Tắt/bật các tiêu chí người dùng không nhắc tới để quan sát công thức
          $\\tilde{w}_c = \\frac{\\mathbb{I}_c w_c}{W_{\\text{active}}}$ tự động chia lại trọng số sao cho tổng luôn bằng <strong>100%</strong>.
        </p>
        <div class="grid-2">
          <div>
            <div style="display:flex; flex-wrap:wrap; gap:12px; margin-bottom:14px; font-size:13px;">
              <label><input type="checkbox" checked disabled /> Semantic (luôn bật, $w=0.40$)</label>
              <label><input type="checkbox" id="rk-pref-active" checked /> Sở thích / Món ăn ($w=0.25$)</label>
              <label><input type="checkbox" id="rk-loc-active" checked /> Quận / Khu vực ($w=0.20$)</label>
              <label><input type="checkbox" id="rk-bud-active" checked /> Ngân sách ($w=0.15$)</label>
            </div>
            <div class="slider-row">
              <span>$S_{\\text{sem}}$ (Ngữ nghĩa)</span>
              <input type="range" id="rk-sem" min="0" max="1" step="0.05" value="0.85" />
              <strong id="rk-sem-val" class="num-tabular">0.85</strong>
            </div>
            <div class="slider-row">
              <span>$S_{\\text{pref}}$ (Sở thích/Món)</span>
              <input type="range" id="rk-pref" min="0" max="1" step="0.05" value="0.90" />
              <strong id="rk-pref-val" class="num-tabular">0.90</strong>
            </div>
            <div class="slider-row">
              <span>$S_{\\text{loc}}$ (Địa điểm)</span>
              <input type="range" id="rk-loc" min="0" max="1" step="0.1" value="1.00" />
              <strong id="rk-loc-val" class="num-tabular">1.00</strong>
            </div>
            <div class="slider-row">
              <span>$S_{\\text{bud}}$ (Ngân sách)</span>
              <input type="range" id="rk-bud" min="0" max="1" step="0.05" value="1.00" />
              <strong id="rk-bud-val" class="num-tabular">1.00</strong>
            </div>
            <div style="display:flex; gap:14px; margin-top:12px; flex-wrap:wrap; font-size:13px;">
              <label><input type="checkbox" id="rk-conflict" /> Cờ <code>category_conflict</code> (phạt $\\times 0.95$)</label>
              <label><input type="checkbox" id="rk-exact" /> Khớp tên địa điểm (đẩy lên Top khóa đôi)</label>
            </div>
          </div>
          <div style="background:var(--surface-alt); border:1px solid var(--hairline); border-radius:var(--radius-md); padding:16px;">
            <div id="rk-result-box"></div>
          </div>
        </div>
      </div>
    `;
  }

  function renderHnswBox() {
    return `
      <div class="sim-box">
        <h3 style="margin-top:0;">3. Đồ thị HNSW 3 tầng &amp; Cosine $\\rightarrow S_{\\text{sem}}$</h3>
        <p style="font-size:13.5px; color:var(--text-secondary); margin-top:0;">
          Bấm nhảy từng bước để xem truy vấn nhảy từ Tầng 2 (thưa, nhảy bước dài) xuống Tầng 0 (đặc 1.691 điểm) trong $O(\\log N)$.
        </p>
        <div class="sim-controls" style="margin:8px 0 12px;">
          <button type="button" class="btn btn-primary" id="hnsw-step-btn">Nhảy bước HNSW kế tiếp</button>
          <span id="hnsw-status-badge" class="m-chip m-huan"><span class="m-dot"></span>Tầng 2: Điểm vào</span>
        </div>
        <div class="viz-svg-wrap">
          <svg id="hnsw-svg" viewBox="0 0 420 220" width="100%" height="205">
            <rect x="10" y="10" width="400" height="55" rx="8" fill="rgba(29,78,216,0.07)" stroke="rgba(29,78,216,0.22)"/>
            <text x="18" y="26" font-size="11" font-weight="600" fill="currentColor">Tầng 2 (Đường cao tốc - Rất thưa)</text>
            <rect x="10" y="78" width="400" height="60" rx="8" fill="rgba(15,118,110,0.07)" stroke="rgba(15,118,110,0.22)"/>
            <text x="18" y="94" font-size="11" font-weight="600" fill="currentColor">Tầng 1 (Đường trục quận - Trung bình)</text>
            <rect x="10" y="150" width="400" height="62" rx="8" fill="rgba(109,40,217,0.07)" stroke="rgba(109,40,217,0.22)"/>
            <text x="18" y="166" font-size="11" font-weight="600" fill="currentColor">Tầng 0 (Toàn bộ 1.691 địa điểm)</text>

            <line id="hnsw-e1" x1="70" y1="45" x2="220" y2="45" stroke="#94a3b8" stroke-width="2"/>
            <line id="hnsw-e2" x1="220" y1="45" x2="220" y2="115" stroke="#94a3b8" stroke-width="2"/>
            <line id="hnsw-e3" x1="220" y1="115" x2="310" y2="115" stroke="#94a3b8" stroke-width="2"/>
            <line id="hnsw-e4" x1="310" y1="115" x2="310" y2="190" stroke="#94a3b8" stroke-width="2"/>
            <line id="hnsw-e5" x1="310" y1="190" x2="365" y2="190" stroke="#94a3b8" stroke-width="2"/>

            <circle id="hn-l2-a" class="hnsw-node" cx="70" cy="45" r="8" fill="#64748b"/>
            <circle id="hn-l2-b" class="hnsw-node" cx="220" cy="45" r="8" fill="#64748b"/>
            <circle cx="355" cy="45" r="6" fill="#94a3b8"/>
            <circle cx="80" cy="115" r="6" fill="#94a3b8"/>
            <circle cx="150" cy="115" r="6" fill="#94a3b8"/>
            <circle id="hn-l1-a" class="hnsw-node" cx="220" cy="115" r="8" fill="#64748b"/>
            <circle id="hn-l1-b" class="hnsw-node" cx="310" cy="115" r="8" fill="#64748b"/>
            <circle cx="45" cy="190" r="5" fill="#94a3b8"/>
            <circle cx="95" cy="190" r="5" fill="#94a3b8"/>
            <circle cx="155" cy="190" r="5" fill="#94a3b8"/>
            <circle cx="220" cy="190" r="5" fill="#94a3b8"/>
            <circle cx="265" cy="190" r="5" fill="#94a3b8"/>
            <circle id="hn-l0-a" class="hnsw-node" cx="310" cy="190" r="8" fill="#64748b"/>
            <circle id="hn-l0-target" class="hnsw-node" cx="365" cy="190" r="10" fill="#15803d"/>
            <text x="342" y="177" font-size="10" font-weight="600" fill="currentColor">Top-1</text>
          </svg>
        </div>
        <div style="margin-top:12px;">
          <div class="slider-row" style="grid-template-columns:150px 1fr 56px;">
            <span>Góc lệch vector $\\theta$:</span>
            <input type="range" id="cos-angle-slider" min="0" max="150" step="2" value="28" />
            <strong id="cos-angle-val" class="num-tabular">28°</strong>
          </div>
          <div id="cos-calc-readout" style="font-size:13px; background:var(--surface-alt); padding:8px 12px; border-radius:var(--radius-sm);"></div>
        </div>
      </div>
    `;
  }

  function renderAttentionMoeBox() {
    return `
      <div class="sim-box">
        <h3 style="margin-top:0;">4. Self-Attention &amp; Sparse MoE (Gemini Flash-Lite)</h3>
        <p style="font-size:13.5px; color:var(--text-secondary); margin-top:0;">
          Bấm vào một từ để xem trọng số chú ý $\\alpha_{ij}$ dồn về các từ liên quan và cổng Router $G(x)$ kích hoạt <strong>Top-2 Expert</strong>.
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:12px;" id="attn-tokens-row">
          ${attnTokens.map((t) => `<button type="button" class="token-pill ${t === selectedAttnToken ? 'selected' : ''}" data-token="${t}">${t}</button>`).join('')}
        </div>
        <div id="attn-bars-box" style="margin-bottom:12px;"></div>
        <div style="border-top:1px solid var(--hairline); padding-top:12px;">
          <div style="font-size:12.5px; font-weight:600; color:var(--text-secondary); margin-bottom:8px;">Cổng định tuyến Sparse MoE (kích hoạt Top-2 chuyên gia cho token đang chọn):</div>
          <div class="grid-4" id="moe-experts-grid"></div>
        </div>
      </div>
    `;
  }

  function syncFlagsFromScenario(scen) {
    if (!scen || !scen.metaFlags) return;
    rankState.prefActive = scen.metaFlags.prefActive;
    rankState.locActive = scen.metaFlags.locActive;
    rankState.budActive = scen.metaFlags.budActive;
    const pChk = document.getElementById('rk-pref-active');
    const lChk = document.getElementById('rk-loc-active');
    const bChk = document.getElementById('rk-bud-active');
    if (pChk) pChk.checked = rankState.prefActive;
    if (lChk) lChk.checked = rankState.locActive;
    if (bChk) bChk.checked = rankState.budActive;
    updateRankView();
  }

  function bindFlowEvents(container) {
    const sel = container.querySelector('#sim-scenario-select');
    const liveInput = container.querySelector('#sim-live-input');

    const runLive = () => {
      stopAuto();
      SCENARIOS.custom_live = analyzeVietnameseQueryLive(liveInput.value);
      currentScenarioKey = 'custom_live';
      sel.value = 'custom_live';
      currentStepIdx = 2;
      syncFlagsFromScenario(SCENARIOS.custom_live);
      updatePipelineView();
    };

    container.querySelector('#sim-run-live-btn').addEventListener('click', runLive);
    liveInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runLive();
      }
    });
    container.querySelector('#sim-sync-rank-btn').addEventListener('click', () => {
      syncFlagsFromScenario(SCENARIOS[currentScenarioKey]);
      if (window.goToStage) window.goToStage('3');
      setTimeout(() => {
        const box = document.getElementById('sim-ranker-box');
        if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    });

    sel.addEventListener('change', () => {
      stopAuto();
      if (sel.value === 'custom_live' && !SCENARIOS.custom_live) {
        SCENARIOS.custom_live = analyzeVietnameseQueryLive(liveInput.value);
      }
      currentScenarioKey = sel.value;
      currentStepIdx = 0;
      syncFlagsFromScenario(SCENARIOS[currentScenarioKey]);
      updatePipelineView();
    });
    container.querySelector('#sim-next-btn').addEventListener('click', () => {
      stopAuto();
      const max = SCENARIOS[currentScenarioKey].steps.length - 1;
      currentStepIdx = Math.min(max, currentStepIdx + 1);
      updatePipelineView();
    });
    container.querySelector('#sim-prev-btn').addEventListener('click', () => {
      stopAuto();
      currentStepIdx = Math.max(0, currentStepIdx - 1);
      updatePipelineView();
    });
    container.querySelector('#sim-reset-btn').addEventListener('click', () => {
      stopAuto();
      currentStepIdx = 0;
      updatePipelineView();
    });
    container.querySelector('#sim-play-btn').addEventListener('click', () => {
      if (autoTimer) {
        stopAuto();
      } else {
        const btn = container.querySelector('#sim-play-btn');
        btn.textContent = 'Tạm dừng';
        autoTimer = setInterval(() => {
          const max = SCENARIOS[currentScenarioKey].steps.length - 1;
          if (currentStepIdx >= max) {
            stopAuto();
            return;
          }
          currentStepIdx += 1;
          updatePipelineView();
        }, 1800);
      }
    });
  }

  function bindDeepEvents(container) {
    const bindChk = (id, key) => container.querySelector(id).addEventListener('change', (e) => {
      rankState[key] = e.target.checked;
      updateRankView();
    });
    bindChk('#rk-pref-active', 'prefActive');
    bindChk('#rk-loc-active', 'locActive');
    bindChk('#rk-bud-active', 'budActive');
    bindChk('#rk-conflict', 'hasConflict');
    bindChk('#rk-exact', 'exactNameMatch');

    const bindRange = (id, valId, key) => container.querySelector(id).addEventListener('input', (e) => {
      rankState[key] = parseFloat(e.target.value);
      container.querySelector(valId).textContent = rankState[key].toFixed(2);
      updateRankView();
    });
    bindRange('#rk-sem', '#rk-sem-val', 'semScore');
    bindRange('#rk-pref', '#rk-pref-val', 'prefScore');
    bindRange('#rk-loc', '#rk-loc-val', 'locScore');
    bindRange('#rk-bud', '#rk-bud-val', 'budScore');

    container.querySelector('#hnsw-step-btn').addEventListener('click', () => {
      hnswStep = (hnswStep + 1) % 6;
      updateHnswView();
    });
    container.querySelector('#cos-angle-slider').addEventListener('input', (e) => {
      cosineAngleDeg = parseInt(e.target.value, 10);
      updateHnswView();
    });

    container.querySelector('#attn-tokens-row').addEventListener('click', (e) => {
      const btn = e.target.closest('.token-pill');
      if (!btn) return;
      selectedAttnToken = btn.dataset.token;
      container.querySelectorAll('.token-pill').forEach((b) => b.classList.toggle('selected', b.dataset.token === selectedAttnToken));
      updateAttentionView();
    });
  }

  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
    const btn = document.getElementById('sim-play-btn');
    if (btn) btn.textContent = 'Chạy tự động';
  }

  function updatePipelineView() {
    const scen = SCENARIOS[currentScenarioKey] || SCENARIOS.rain_porridge;
    const stepData = scen.steps[currentStepIdx];
    document.getElementById('sim-query-banner').innerHTML =
      `Truy vấn: "${scen.query}" — <span style="color:var(--primary-ink);">Trạm ${stepData.station}/7: ${STATIONS[stepData.station - 1].title}</span>`;

    const track = document.getElementById('sim-pipeline-track');
    track.innerHTML = STATIONS.map((st, idx) => {
      const s = scen.steps[idx];
      let cls = '';
      if (idx === currentStepIdx) cls = 'active';
      else if (s.status === 'skipped') cls = 'skipped';
      else if (idx < currentStepIdx) cls = 'done';
      return `
        <div class="pipe-station ${cls}" data-step-idx="${idx}">
          <div class="station-idx">Trạm 0${st.id}</div>
          <div class="station-title">${st.title}</div>
          <div class="station-file">${st.file.split(' / ').join('<br>')}</div>
          <small style="display:block; margin-top:4px; color:var(--text-muted); font-size:11px;">${st.owner}</small>
        </div>
      `;
    }).join('');

    track.querySelectorAll('.pipe-station').forEach((el) => {
      el.addEventListener('click', () => {
        stopAuto();
        currentStepIdx = parseInt(el.dataset.stepIdx, 10);
        updatePipelineView();
      });
    });

    document.getElementById('sim-step-explain').innerHTML = `
      <span class="layer-title">Trạm ${stepData.station}: ${STATIONS[stepData.station - 1].title} · Phụ trách: ${STATIONS[stepData.station - 1].owner}</span>
      <div>${stepData.explain}</div>
    `;
    document.getElementById('sim-input-json').textContent = JSON.stringify(stepData.input, null, 2);
    document.getElementById('sim-output-json').textContent = JSON.stringify(stepData.output, null, 2);
  }

  function updateRankView() {
    const wSem = 0.40;
    const wPref = rankState.prefActive ? 0.25 : 0;
    const wLoc = rankState.locActive ? 0.20 : 0;
    const wBud = rankState.budActive ? 0.15 : 0;
    const wActive = wSem + wPref + wLoc + wBud;

    const nSem = wSem / wActive;
    const nPref = wPref / wActive;
    const nLoc = wLoc / wActive;
    const nBud = wBud / wActive;

    let score = nSem * rankState.semScore + nPref * rankState.prefScore + nLoc * rankState.locScore + nBud * rankState.budScore;
    if (rankState.hasConflict) score *= 0.95;
    score = Math.max(0, Math.min(1, score));

    const pct = (v) => ((v * 100) + 1e-9).toFixed(1);
    const box = document.getElementById('rk-result-box');
    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:10px;">
        <span style="font-weight:600; font-size:13.5px;">Tổng $W_{\\text{active}}$ = <code>${wActive.toFixed(2)}</code></span>
        <span class="num-tabular" style="font-size:22px; font-weight:600; color:var(--primary-ink);">Score = ${score.toFixed(4)}</span>
      </div>
      <div style="font-size:13px; margin-bottom:10px;">
        <div style="color:var(--text-secondary); margin-bottom:6px;">Trọng số sau tái chuẩn hóa (tổng = 100%):</div>
        <div style="display:grid; grid-template-columns:100px 1fr 56px; gap:6px; align-items:center;">
          <span>Semantic</span><div class="score-bar-track"><div class="score-bar-fill" style="width:${pct(nSem)}%"></div></div><strong class="num-tabular">${pct(nSem)}%</strong>
          <span>Preference</span><div class="score-bar-track"><div class="score-bar-fill" style="width:${pct(nPref)}%"></div></div><strong class="num-tabular">${pct(nPref)}%</strong>
          <span>Location</span><div class="score-bar-track"><div class="score-bar-fill" style="width:${pct(nLoc)}%"></div></div><strong class="num-tabular">${pct(nLoc)}%</strong>
          <span>Budget</span><div class="score-bar-track"><div class="score-bar-fill" style="width:${pct(nBud)}%"></div></div><strong class="num-tabular">${pct(nBud)}%</strong>
        </div>
      </div>
      <div style="font-size:12.5px; color:var(--text-muted);">
        Khóa sắp xếp Python: <code>(${rankState.exactNameMatch}, ${score.toFixed(4)})</code>
        ${rankState.hasConflict ? ' · Đã nhân hệ số phạt 0.95 do xung đột thể loại' : ''}
        ${rankState.exactNameMatch ? ' · <strong style="color:var(--ok);">Đẩy thẳng lên nhóm Top ưu tiên</strong>' : ''}
      </div>
    `;
    if (window.renderMathInElement) {
      window.renderMathInElement(box, { delimiters: [{ left: '$', right: '$', display: false }] });
    }
  }

  function updateHnswView() {
    const labels = [
      'Bước 0: Vào điểm Entry ở Tầng 2 (rất thưa)',
      'Bước 1: Nhảy bước dài ngang Tầng 2 về vùng đích',
      'Bước 2: Hạ thẳng xuống Tầng 1 tại nút đại diện',
      'Bước 3: Dò tham lam trên Tầng 1 tới lân cận sát hơn',
      'Bước 4: Hạ xuống Tầng 0 (1.691 địa điểm)',
      'Bước 5: Chốt trúng Top-1 trong O(log N)'
    ];
    document.getElementById('hnsw-status-badge').innerHTML = `<span class="m-dot"></span>${labels[hnswStep]}`;
    const nodeIds = ['hn-l2-a', 'hn-l2-b', 'hn-l1-a', 'hn-l1-b', 'hn-l0-a', 'hn-l0-target'];
    nodeIds.forEach((id, i) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.remove('visited', 'active-hop', 'target-hit');
      if (i < hnswStep) el.classList.add('visited');
      if (i === hnswStep) el.classList.add(i === 5 ? 'target-hit' : 'active-hop');
    });
    for (let i = 1; i <= 5; i++) {
      const edge = document.getElementById(`hnsw-e${i}`);
      if (edge) edge.classList.toggle('hnsw-edge-active', i <= hnswStep);
    }

    const rad = (cosineAngleDeg * Math.PI) / 180;
    const cosVal = Math.cos(rad);
    const dist = 1 - cosVal;
    const clamped = Math.max(0, Math.min(1, 1 - dist));
    document.getElementById('cos-angle-val').textContent = `${cosineAngleDeg}°`;
    document.getElementById('cos-calc-readout').innerHTML = `
      <code>cos(${cosineAngleDeg}°) = ${cosVal.toFixed(4)}</code> &nbsp;→&nbsp;
      <code>d_cosine = ${dist.toFixed(4)}</code> &nbsp;→&nbsp;
      <strong>$S_{\\text{sem}}$ = <code>${clamped.toFixed(4)}</code></strong>
      ${cosVal < 0 ? '<br><span style="color:var(--danger);">Góc > 90° (cos âm): hàm clamp kéo S_sem về 0.0000 để không bị âm.</span>' : ''}
    `;
    if (window.renderMathInElement) {
      window.renderMathInElement(document.getElementById('cos-calc-readout'), { delimiters: [{ left: '$', right: '$', display: false }] });
    }
  }

  function updateAttentionView() {
    const weights = attnWeightsMap[selectedAttnToken] || attnWeightsMap['phở bò'];
    document.getElementById('attn-bars-box').innerHTML = attnTokens.map((t, i) => `
      <div style="display:grid; grid-template-columns:95px 1fr 48px; gap:8px; align-items:center; font-size:13px; margin-bottom:4px;">
        <span>→ <strong>${t}</strong></span>
        <div class="score-bar-track"><div class="score-bar-fill" style="width:${(weights[i] * 100).toFixed(0)}%"></div></div>
        <code class="num-tabular">${weights[i].toFixed(2)}</code>
      </div>
    `).join('');

    const idx = attnTokens.indexOf(selectedAttnToken);
    const activeSet = idx % 2 === 0 ? [0, 2] : [1, 3];
    const experts = [
      { name: 'Expert 1', role: 'Ngữ pháp Việt' },
      { name: 'Expert 2', role: 'Địa danh HN' },
      { name: 'Expert 3', role: 'Ẩm thực & Giá' },
      { name: 'Expert 4', role: 'JSON Format' }
    ];
    document.getElementById('moe-experts-grid').innerHTML = experts.map((ex, i) => {
      const on = activeSet.includes(i);
      return `
        <div class="expert-card ${on ? 'active-expert' : 'inactive-expert'}">
          <div style="font-weight:600; font-size:12.5px;">${ex.name}</div>
          <div style="font-size:11.5px; color:var(--text-muted);">${ex.role}</div>
          <div style="font-size:11.5px; font-weight:600; margin-top:4px; color:${on ? 'var(--primary-ink)' : 'var(--text-muted)'};">${on ? 'Bật (Top-2)' : 'Tắt (0 FLOP)'}</div>
        </div>
      `;
    }).join('');
  }

  return { mount, mountFlow, mountDeepLabs };
})();
