// Mô hình chuyển động 4 Mảng Xử lý Online (GĐ1) + 3 Phòng Thí Nghiệm Toán (GĐ3)
window.APP_DATA = window.APP_DATA || {};

window.PipelineSimulator = (function () {
  const ONLINE_PILLARS = [
    { id: 'm3', num: 3, short: 'Mảng 3', title: 'Web, API & Bộ nhớ', accent: 'p3', owner: 'Phạm Ngọc Huân & Lê Phú Bình', file: 'main.js · chat_route.py · memory.py' },
    { id: 'm4', num: 4, short: 'Mảng 4', title: 'Bộ hiểu Tiếng Việt', accent: 'p4', owner: 'Lê Phú Bình', file: 'query_processor.py · menu.py' },
    { id: 'm5', num: 5, short: 'Mảng 5', title: 'Tìm kiếm, Lọc & Xếp hạng', accent: 'p5', owner: 'Lê Phú Bình', file: 'retriever.py · _eligible · recommender.py' },
    { id: 'm6', num: 6, short: 'Mảng 6', title: 'Gemini, Chống bịa & Trả thẻ', accent: 'p6', owner: 'Lê Phú Bình & Phạm Ngọc Huân', file: 'prompts.py · _validate · chat_service.py' }
  ];

  // Live Vietnamese NLU engine mirroring query_processor.py & menu.py
  function analyzeVietnameseQueryLive(rawMsg) {
    const msg = (rawMsg || '').trim() || 'Tìm quán phở ngon ở Hoàn Kiếm dưới 60k';
    const lower = msg.toLowerCase();

    const lookupFields = ['mở cửa', 'đóng cửa', 'địa chỉ', 'giá bao nhiêu', 'giá vé'];
    const isLookup = lookupFields.some((k) => lower.includes(k)) && (lower.includes('đầu tiên') || lower.includes('thứ ') || lower.includes('quán '));

    const hasHus = /\b(?:hus|khtn|khoa học tự nhiên)\b/i.test(lower);
    const hasCampus = /(?:lê thánh tông|hoàn kiếm|cơ sở 1|cs1|nguyễn trãi|thanh xuân|cơ sở 2|cs2)/i.test(lower);
    const husAmbiguous = hasHus && !hasCampus;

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

    const streetFalsePos = ['chùa láng', 'chùa bộc', 'chùa hà', 'tây hồ', 'hồ tây', 'hồ gươm', 'bờ hồ', 'hồ tùng mậu', 'hàng cháo', 'hàng bún', 'hàng đậu', 'hàng gà', 'hàng cá'];
    let sanitized = lower;
    streetFalsePos.forEach((fp) => { sanitized = sanitized.replaceAll(fp, ' '); });
    sanitized = sanitized.replace(/\s+/g, ' ').trim();

    const foodDict = ['phở bò', 'phở gà', 'phở cuốn', 'phở', 'cháo sườn', 'cháo gà', 'cháo lòng', 'cháo trai', 'cháo vịt', 'cháo', 'bún chả', 'bún đậu', 'bún riêu', 'bún ốc', 'bún bò', 'bánh mì', 'bánh cuốn', 'chả cá', 'xôi', 'lẩu', 'nướng', 'cà phê muối', 'trà sữa'];
    let foods = foodDict.filter((f) => new RegExp(`(?<!\\w)${f}(?!\\w)`, 'i').test(sanitized));
    foods = foods.filter((f) => !foods.some((o) => o !== f && o.includes(f)));
    if (foods.length === 0) {
      const dishSource = sanitized.replace(/(?:^|\s)(?:quán ăn|đồ ăn|ăn uống)(?=\s|$|[.,!?])/gi, ' ').replace(/\s+/g, ' ').trim();
      const mDish = dishSource.match(/(?:^|\s)(?:ăn|quán chuyên|món)\s+([a-zà-ỹ0-9_-]+(?:\s+[a-zà-ỹ0-9_-]+){0,3})/i);
      if (mDish) {
        const candDish = mDish[1].trim().replace(/\s+(?:ở|tại|gần|khu|quận|dưới|tối đa|khoảng|tầm|ngon|rẻ|nào|đâu|nhé|ạ)(?=\s|$).*$/i, '').trim();
        const stopDishes = new Set(['gì', 'ngon', 'khác', 'này', 'vặt', 'chay', 'uống', 'ở', 'tại', 'gần', 'dưới', 'tối đa', 'khoảng', 'tầm', 'nào', 'đâu']);
        if (candDish && !stopDishes.has(candDish) && !/^(?:ở|tại|gần|dưới|tối đa|khoảng|tầm)(?:\s|$)/i.test(candDish)) {
          foods = [candDish];
        }
      }
    }

    let category = null;
    const catNames = {
      'an-uong': 'Ẩm thực / Quán ăn',
      'ca-phe': 'Cà phê & đồ uống',
      'tam-linh': 'Chùa / Điểm tâm linh',
      'di-tich': 'Di tích & bảo tàng',
      'giai-tri': 'Vui chơi giải trí',
      'ngoai-troi': 'Công viên & ngoài trời',
      'the-thao': 'Thể thao'
    };
    if (foods.length > 0) {
      category = foods.every((f) => f === 'trà sữa' || f === 'cà phê muối') ? 'ca-phe' : 'an-uong';
    } else if (/(hồ bơi|bể bơi|cầu lông|gym|bóng đá|thể thao|bơi)/i.test(sanitized)) category = 'the-thao';
    else if (/(cà phê|cafe|coffee|quán nước|trà sữa|matcha|trà chanh)/i.test(sanitized)) category = 'ca-phe';
    else if (/(quán ăn|nhà hàng|ăn uống|bún|phở|cháo|lẩu|nướng|ăn\b)/i.test(sanitized)) category = 'an-uong';
    else if (/(văn miếu|quốc tử giám|chùa|đền|phủ|miếu|tâm linh)/i.test(sanitized)) category = 'tam-linh';
    else if (/(di tích|bảo tàng|lăng bác|hoàng thành|hỏa lò|lịch sử)/i.test(sanitized)) category = 'di-tich';
    else if (/(bida|bowling|xem phim|rạp chiếu|cinema|karaoke|giải trí)/i.test(sanitized)) category = 'giai-tri';
    else if (/(công viên|cắm trại|dã ngoại|đi dạo|picnic|ngoài trời)/i.test(sanitized)) category = 'ngoai-troi';

    let budgetMax = null;
    let budgetExclusive = false;
    const mMoney = lower.match(/(dưới|tối đa|khoảng|tầm|<=|<)?\s*(\d+(?:[.,]\d+)?)\s*(triệu|tr|k|nghìn|ngàn)\b/);
    if (mMoney) {
      const num = parseFloat(mMoney[2].replace(',', '.'));
      const mult = /triệu|tr/.test(mMoney[3]) ? 1000000 : 1000;
      budgetMax = Math.round(num * mult);
      budgetExclusive = Boolean(mMoney[1] && /(dưới|<)/.test(mMoney[1]));
    }

    let weather = null;
    if (/mưa/.test(lower) && !/tạnh mưa|hết mưa/.test(lower)) weather = 'mưa';
    else if (/nắng nóng|oi bức/.test(lower)) weather = 'nắng nóng';
    else if (/(?:trời lạnh|rét)/.test(lower) && !/máy lạnh/.test(lower)) weather = 'lạnh';

    let setting = null;
    if (/trong nhà|máy lạnh|điều hòa/.test(lower)) setting = 'indoor';
    else if (/ngoài trời|sân vườn|rooftop/.test(lower)) setting = 'outdoor';

    const prefKeywords = {
      'yên tĩnh': /yên tĩnh|không ồn/,
      'học tập': /học bài|học tập|làm việc|deadline/,
      'view đẹp': /view đẹp|check-?in|sống ảo/,
      'hẹn hò': /hẹn hò|couple/,
      'tụ tập': /tụ tập|nhóm bạn/,
      'gia đình': /gia đình|trẻ em/,
      'bida': /bida|bi-a/
    };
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
        label: `Tự nhập: ${msg}`,
        query: msg,
        metaFlags: { prefActive, locActive, budActive },
        steps: [
          {
            pillarId: 'm3',
            status: 'active',
            plainExplain: 'DỪNG VÀ TRẢ LỜI NGAY TẠI MẢNG 3! Hệ thống nhận ra bạn đang hỏi trực tiếp thông tin cố định (giờ mở cửa, địa chỉ hoặc giá vé) của quán vừa gợi ý ở lượt trước, nên tra thẳng hồ sơ quán đó mà không cần tìm lại hay gọi AI.',
            plainInput: [
              `Câu bạn vừa nhắn: "${msg}"`,
              'Ngữ cảnh từ lượt trước: Đã lưu danh sách quán vừa gợi ý cho bạn'
            ],
            plainOutput: [
              'Đọc thẳng giờ mở cửa / địa chỉ thật từ dữ liệu quán số 1 đã lưu trên máy chủ',
              'Không tốn công chạy tìm kiếm lại và tránh nguy cơ AI nhớ nhầm giờ đóng mở cửa',
              'Thời gian phản hồi: chưa tới 2 phần nghìn giây'
            ],
            input: { message: msg, route_check: 'lookup_first' },
            output: { source: 'lookup', bypass_rag_and_llm: true, latency_ms: '< 2 ms' }
          },
          {
            pillarId: 'm4',
            status: 'skipped',
            plainExplain: 'Bỏ qua Mảng 4 vì Mảng 3 đã nhận ra đây là câu hỏi tra cứu trực tiếp giờ/giá.',
            plainInput: ['Không cần tách lại quận, món hay giá tiền'],
            plainOutput: ['Chuyển thẳng kết quả sang bước hiển thị'],
            input: { skipped: true },
            output: { reason: 'Handled directly by _lookup()' }
          },
          {
            pillarId: 'm5',
            status: 'skipped',
            plainExplain: 'Bỏ qua Mảng 5 vì không cần tìm lại trong 1.691 địa điểm.',
            plainInput: ['Đã có sẵn địa điểm người dùng muốn hỏi'],
            plainOutput: ['Giữ nguyên thẻ quán đã chọn'],
            input: { skipped: true },
            output: { reason: 'Already in ConversationState' }
          },
          {
            pillarId: 'm6',
            status: 'done',
            plainExplain: 'Không gọi Gemini để tránh AI bịa sai giờ mở cửa. Giao diện Web hiển thị luôn câu trả lời lấy từ hồ sơ gốc trên máy chủ và lưu vào bộ nhớ.',
            plainInput: ['Thông tin giờ mở cửa / giá thật lấy ở Mảng 3'],
            plainOutput: ['Hiển thị câu trả lời chính xác 100% lên màn hình chat'],
            input: { source: 'server_place_metadata' },
            output: { status: 'success', hallucination_risk: '0%' }
          }
        ]
      };
    }

    if (husAmbiguous) {
      return {
        label: `Tự nhập: ${msg}`,
        query: msg,
        metaFlags: { prefActive, locActive, budActive },
        steps: [
          {
            pillarId: 'm3',
            status: 'active',
            plainExplain: 'Trang Web nhận câu hỏi và gửi an toàn về máy chủ. Bộ nhớ phiên kiểm tra thấy đây là một yêu cầu tìm địa điểm mới.',
            plainInput: [`Tin nhắn khách gửi: "${msg}"`],
            plainOutput: ['Chuyển tin nhắn sang Mảng 4 để phân tích yêu cầu tiếng Việt'],
            input: { message: msg },
            output: { route: 'location_search', validated: true }
          },
          {
            pillarId: 'm4',
            status: 'active',
            plainExplain: 'DỪNG TẠI MẢNG 4 ĐỂ HỎI LẠI! Hệ thống phát hiện bạn nhắc tới "HUS / KHTN" nhưng trường có tận 2 cơ sở ở hai quận khác nhau (Hoàn Kiếm và Thanh Xuân). Bot tạm cất câu hỏi gốc của bạn lại và hỏi rõ trước khi tìm.',
            plainInput: [`Câu cần phân tích: "${msg}"`],
            plainOutput: [
              'Phát hiện điểm mơ hồ: Chưa rõ cơ sở 1 (19 Lê Thánh Tông) hay cơ sở 2 (334 Nguyễn Trãi)',
              'Tạm lưu trọn vẹn yêu cầu gốc của bạn để lượt sau không bị quên mất món/hoạt động',
              'Tạo câu hỏi lại ngắn gọn để bạn chọn cơ sở'
            ],
            input: { raw_message: msg },
            output: { intent: 'clarification', pending_message: msg, clarification: 'Bạn muốn tìm quanh cơ sở HUS nào, 334 Nguyễn Trãi (Thanh Xuân) hay 19 Lê Thánh Tông (Hoàn Kiếm)?' }
          },
          {
            pillarId: 'm5',
            status: 'skipped',
            plainExplain: 'Bỏ qua Mảng 5 vì chưa biết phải tìm quanh quận Hoàn Kiếm hay quận Thanh Xuân.',
            plainInput: ['Đang chờ bạn chọn 1 trong 2 cơ sở HUS'],
            plainOutput: ['Tạm dừng tìm kiếm để không gợi ý nhầm quận'],
            input: { skipped: true },
            output: { reason: 'Waiting for campus clarification' }
          },
          {
            pillarId: 'm6',
            status: 'done',
            plainExplain: 'Không gọi Gemini để tiết kiệm lượt miễn phí. Web hiện thẳng câu hỏi làm rõ và ghi nhớ câu hỏi gốc chờ tin nhắn tiếp theo của bạn.',
            plainInput: ['Câu hỏi làm rõ từ Mảng 4'],
            plainOutput: ['Hiện trên Web: "Bạn muốn tìm quanh cơ sở HUS nào, Nguyễn Trãi hay Lê Thánh Tông?"'],
            input: { pending_saved: true },
            output: { status: 'clarification_needed' }
          }
        ]
      };
    }

    const foundStreetTrap = streetFalsePos.filter((fp) => lower.includes(fp));
    const plainExtracted = [
      `Loại hình: ${category ? catNames[category] : 'Chưa giới hạn (Tìm rộng)'}`,
      `Quận mục tiêu: ${detectedDistrict || 'Chưa chọn quận cụ thể'}`,
      `Món ăn bắt buộc: ${foods.length ? foods.join(', ') : 'Không yêu cầu món cụ thể'}`,
      `Ngân sách tối đa: ${budgetMax ? (budgetExclusive ? 'Thấp hơn hẳn ' : 'Từ khoảng / tối đa ') + budgetMax.toLocaleString('vi-VN') + 'đ' : 'Chưa giới hạn giá tiền'}`,
      `Thời tiết / Không gian: ${weather || setting ? `${weather ? 'Trời ' + weather : ''} ${setting === 'indoor' ? '(Ưu tiên trong nhà)' : setting === 'outdoor' ? '(Ưu tiên ngoài trời)' : ''}`.trim() : 'Không yêu cầu đặc biệt'}`
    ];
    if (foundStreetTrap.length) {
      plainExtracted.push(`Đã tự gỡ bẫy tên phố "${foundStreetTrap.join(', ')}" để không hiểu nhầm sang đi chùa hay ăn món theo tên phố`);
    }

    const m5CriteriaList = ['Mức độ hợp ý (mặc định 40%)'];
    if (prefActive) m5CriteriaList.push(`Sở thích / Món ăn (${Math.round(activeWeights.preference * 100)}%)`);
    if (locActive) m5CriteriaList.push(`Đúng quận (${Math.round(activeWeights.location * 100)}%)`);
    if (budActive) m5CriteriaList.push(`Phù hợp ngân sách (${Math.round(activeWeights.budget * 100)}%)`);

    return {
      label: `Tự nhập: ${msg}`,
      query: msg,
      metaFlags: { prefActive, locActive, budActive },
      steps: [
        {
          pillarId: 'm3',
          status: 'active',
          plainExplain: 'Trang Web gửi tin nhắn của bạn lên máy chủ. Bộ tiếp nhận kiểm tra độ dài hợp lệ, khóa đúng luồng trò chuyện của bạn để không bị lẫn với người khác và chuyển vào xử lý.',
          plainInput: [
            `Tin nhắn khách vừa gõ: "${msg}"`,
            'Bộ lọc chọn sẵn trên Web: Tất cả quận, Tất cả loại hình'
          ],
          plainOutput: [
            'Xác nhận tin nhắn hợp lệ và kết hợp với lịch sử các câu trước (nếu có)',
            'Chuyển sang Mảng 4 để bóc tách từng yêu cầu tiếng Việt'
          ],
          input: { message: msg, category: 'all', district: 'all' },
          output: { validated: true, next: 'Chatbot.respond()' }
        },
        {
          pillarId: 'm4',
          status: 'active',
          plainExplain: 'Code Python đọc lướt câu tiếng Việt của bạn trong chưa đầy 1 phần nghìn giây (không cần hỏi AI) để bóc tách thành từng điều kiện rõ ràng, đồng thời né các tên phố dễ gây hiểu nhầm.',
          plainInput: [
            `Câu tiếng Việt gốc: "${msg}"`,
            foundStreetTrap.length ? `Phát hiện tên phố cần tách bẫy: ${foundStreetTrap.join(', ')}` : 'Không dính tên phố gây hiểu nhầm'
          ],
          plainOutput: plainExtracted,
          input: { raw: msg, sanitized_for_category: sanitized.trim() },
          output: { category, location: detectedDistrict, budget_max: budgetMax, budget_exclusive: budgetExclusive, weather, setting, preferences: prefs, hard_constraints: hardConstraints }
        },
        {
          pillarId: 'm5',
          status: 'active',
          plainExplain: 'Lục kho 1.691 địa điểm theo 2 cách (tìm theo ý nghĩa + dò thẳng tên riêng), sau đó dùng luật thép gạch sạch mọi quán vượt giá hoặc không có món bạn đòi, rồi chấm điểm chọn tối đa 5 quán đứng đầu.',
          plainInput: [
            'Phiếu điều kiện đã tách sạch từ Mảng 4',
            'Kho dữ liệu ChromaDB (1.691 quán chuẩn 14 thông tin từ Mảng 2)'
          ],
          plainOutput: [
            'Bước tìm kiếm: Kéo về tối đa 50 quán ứng viên sát nhất (chỉ nới quận nếu quá ít, cấm nới loại hình)',
            'Bước lọc thép: Loại bỏ quán vượt ngân sách, sai không gian mưa/trong nhà hoặc ngừng bán món',
            `Tỷ trọng chấm điểm cho câu này: Giữ độ hợp ý (${Math.round(activeWeights.semantic * 100)}%) + ${m5CriteriaList.slice(1).join(' + ') || 'Không thêm tiêu chí phụ (tổng tự chia đủ 100%)'}`
          ],
          input: { top_k: 50, where: { normalized_category_code: category, district: detectedDistrict, price_max: budgetMax }, active_flags: { prefActive, locActive, budActive } },
          output: { weights_percent: activeWeights, top_selected_limit: 5, constraint_violation: '0%' }
        },
        {
          pillarId: 'm6',
          status: 'done',
          plainExplain: 'Chỉ gửi tối đa 3 quán tốt nhất cho Google Gemini viết câu trả lời tự nhiên. Python quét lại từng số tiền/tên quán xem Gemini có tự bịa gì không, rồi dựng thẻ địa điểm lấy từ dữ liệu thật gửi lên Web.',
          plainInput: ['Tối đa 3 quán đạt chuẩn (đã ẩn tọa độ chưa kiểm chứng thực địa)'],
          plainOutput: [
            'Câu trả lời thân thiện từ Gemini (hoặc câu dự phòng từ Python nếu API mất mạng)',
            'Kiểm duyệt sạch lỗi tự bịa giá tiền, số sao hay tên quán lạ',
            'Lên màn hình: Tối đa 5 thẻ địa điểm chuẩn lấy trực tiếp từ máy chủ'
          ],
          input: { shortlist_for_llm: 3, temperature: 0.2 },
          output: { ui_cards_source: 'Server Place Objects (Zero-Trust)', fallback_ready: true, verified: true }
        }
      ]
    };
  }

  const SCENARIOS = {
    rain_porridge: {
      label: '1. Nhiều điều kiện + Thời tiết + Món mở',
      query: 'Trời mưa tìm quán cháo sườn ở Cầu Giấy dưới 50k',
      metaFlags: { prefActive: true, locActive: true, budActive: true },
      steps: [
        {
          pillarId: 'm3',
          status: 'active',
          plainExplain: 'Người dùng gõ câu hỏi trên trang Web. Máy chủ kiểm tra tin nhắn hợp lệ, giữ chỗ cho phiên chat này rồi chuyển xuống Mảng 4.',
          plainInput: ['Tin nhắn gửi lên: "Trời mưa tìm quán cháo sườn ở Cầu Giấy dưới 50k"'],
          plainOutput: ['Xác nhận đây là câu tìm địa điểm mới -> chuyển sang Mảng 4'],
          input: { message: 'Trời mưa tìm quán cháo sườn ở Cầu Giấy dưới 50k', category: 'all', district: 'all', session_id: 'sess-01' },
          output: { validated: true, payload_bytes: 118, route: 'location_search' }
        },
        {
          pillarId: 'm4',
          status: 'active',
          plainExplain: 'QueryProcessor & menu.py đọc câu tiếng Việt và tách đồng thời 5 thông tin quan trọng chỉ trong < 1 phần nghìn giây.',
          plainInput: ['Câu cần phân tích: "Trời mưa tìm quán cháo sườn ở Cầu Giấy dưới 50k"'],
          plainOutput: [
            'Món ăn bắt buộc (nhận diện tự động ngoài từ điển): cháo sườn -> nhóm Ẩm thực',
            'Quận mục tiêu: Cầu Giấy',
            'Ngân sách: Nhỏ hơn hẳn 50.000đ (không chấp nhận quán 50k nếu chỉ có đúng trần 50k trở lên)',
            'Thời tiết: Trời mưa -> tự bật ưu tiên chỗ có mái che / trong nhà'
          ],
          input: { raw_message: 'Trời mưa tìm quán cháo sườn ở Cầu Giấy dưới 50k' },
          output: { category: 'an-uong', location: 'Cầu Giấy', budget_max: 50000, budget_exclusive: true, weather: 'mưa', hard_constraints: ['dish:cháo sườn'] }
        },
        {
          pillarId: 'm5',
          status: 'active',
          plainExplain: 'Kho ChromaDB kéo 14 quán ăn ở Cầu Giấy dưới 50k gần ý nhất. Sau đó luật thép _eligible gạch sạch các quán ghi "ngừng bán cháo" hoặc quán ngoài trời vỉa hè, chỉ còn 4 quán chuẩn nhất.',
          plainInput: ['5 điều kiện đầu vào từ Mảng 4 + Kho tìm kiếm 1.691 địa điểm'],
          plainOutput: [
            'Chốt lọc cứng: Loại bỏ các quán không có cháo sườn hoặc ngồi ngoài trời dưới mưa',
            'Xếp hạng đủ cả 4 tiêu chí (40% hợp ý + 25% đúng món + 20% đúng quận + 15% hợp giá)',
            'Top chọn được: 1. Cháo Sườn Sụn Nghĩa Tân · 2. Cháo Sườn Hà Nội - Tô Hiệu'
          ],
          input: { chroma_candidates: 14, weights: { sem: 0.40, pref: 0.25, loc: 0.20, bud: 0.15 } },
          output: { eligible: 4, top_selected: ['Cháo Sườn Sụn Nghĩa Tân (0.91)', 'Cháo Sườn Hà Nội - Tô Hiệu (0.84)'] }
        },
        {
          pillarId: 'm6',
          status: 'done',
          plainExplain: 'Gửi tối đa 3 quán cháo sườn đạt chuẩn cho Gemini viết lời khuyên ấm áp ngày mưa, kiểm tra lại không bị bịa giá, rồi hiện thẻ quán thật lên Web.',
          plainInput: ['Hồ sơ thật của các quán cháo sườn đạt chuẩn ở Cầu Giấy'],
          plainOutput: [
            'Câu trả lời Web: "Trời mưa bạn ghé Cháo Sườn Sụn Nghĩa Tân nhé..." + câu hỏi gợi mở',
            'Hậu kiểm: Xác nhận không tự bịa giá tiền, số sao hay địa chỉ',
            'Thẻ UI: Hiện địa chỉ, giờ mở cửa và mức giá lấy từ dữ liệu gốc máy chủ'
          ],
          input: { shortlist_count: 3, temperature: 0.2 },
          output: { source: 'gemini', ui_cards_from: 'Server Place Objects (Zero-Trust)', memory_saved: true }
        }
      ]
    },
    exact_venue: {
      label: '2. Hỏi đích danh tên quán (Văn Miếu)',
      query: 'Tìm Văn Miếu Quốc Tử Giám',
      metaFlags: { prefActive: false, locActive: false, budActive: false },
      steps: [
        {
          pillarId: 'm3',
          status: 'active',
          plainExplain: 'Tiếp nhận câu hỏi tìm đúng một địa điểm cụ thể.',
          plainInput: ['Tin nhắn: "Tìm Văn Miếu Quốc Tử Giám"'],
          plainOutput: ['Chuyển sang Mảng 4 phân tích'],
          input: { message: 'Tìm Văn Miếu Quốc Tử Giám' },
          output: { validated: true, route: 'location_search' }
        },
        {
          pillarId: 'm4',
          status: 'active',
          plainExplain: 'Nhận ra cụm "văn miếu" thuộc nhóm Tâm linh / Di tích; người dùng không nêu thêm quận hay giới hạn giá.',
          plainInput: ['Câu gốc: "Tìm Văn Miếu Quốc Tử Giám"'],
          plainOutput: [
            'Loại hình nhận diện: Tâm linh',
            'Quận / Giá / Món ăn: Không giới hạn thêm'
          ],
          input: { message: 'Tìm Văn Miếu Quốc Tử Giám' },
          output: { category: 'tam-linh', location: null, budget_max: null }
        },
        {
          pillarId: 'm5',
          status: 'active',
          plainExplain: 'Nhánh tìm kiếm lai phát hiện cụm tên riêng >= 3 từ khớp chính xác với tên "Văn Miếu - Quốc Tử Giám"! Vì chỉ có tiêu chí hợp ý nên tỷ trọng dồn thành 100%, đưa Văn Miếu lên thẳng Hạng 1 (tránh bị trôi do đoạn mô tả dài).',
          plainInput: ['Từ khóa truy vấn + toàn bộ 1.691 địa điểm'],
          plainOutput: [
            'Nhánh khớp tên riêng: Bắt trúng "Văn Miếu - Quốc Tử Giám"',
            'Khóa sắp xếp ưu tiên đẩy địa điểm trùng tên đứng ngay vị trí Top 1',
            'Tỷ trọng xếp hạng tự chia lại: 100% theo độ hợp ý'
          ],
          input: { vector_top_k: 50, exact_match: 'văn miếu quốc tử giám' },
          output: { top_1: 'Văn Miếu - Quốc Tử Giám', ndcg_at_5: 1.0 }
        },
        {
          pillarId: 'm6',
          status: 'done',
          plainExplain: 'Gemini viết phần giới thiệu ngắn gọn kèm giờ mở cửa & giá vé từ hồ sơ thật, Web đặt thẻ Văn Miếu ngay đầu tiên.',
          plainInput: ['Hồ sơ thật: Văn Miếu - Quốc Tử Giám (Đống Đa)'],
          plainOutput: [
            'Câu trả lời chuẩn xác theo dữ liệu thật của nhóm',
            'Vị trí số 1 trên màn hình chắc chắn là Văn Miếu - Quốc Tử Giám'
          ],
          input: { shortlist_top1: 'Văn Miếu - Quốc Tử Giám' },
          output: { ui_rank_1: 'Văn Miếu - Quốc Tử Giám', verified: true }
        }
      ]
    },
    street_trap: {
      label: '3. Bẫy tên phố ("Chùa Láng")',
      query: 'Tìm quán ăn ngon ở Chùa Láng dưới 100k',
      metaFlags: { prefActive: false, locActive: true, budActive: true },
      steps: [
        {
          pillarId: 'm3',
          status: 'active',
          plainExplain: 'Tiếp nhận câu hỏi chứa bẫy kinh điển ở Hà Nội: tên phố "Chùa Láng" có chữ "Chùa".',
          plainInput: ['Tin nhắn: "Tìm quán ăn ngon ở Chùa Láng dưới 100k"'],
          plainOutput: ['Chuyển xuống Mảng 4 gỡ bẫy'],
          input: { message: 'Tìm quán ăn ngon ở Chùa Láng dưới 100k' },
          output: { route: 'location_search' }
        },
        {
          pillarId: 'm4',
          status: 'active',
          plainExplain: 'Trước tiên nhận diện phố "Chùa Láng" nằm ở quận Đống Đa. Sau đó TẠM XÓA chữ "chùa láng" khỏi câu trước khi đoán loại hình — nhờ vậy không bị tưởng nhầm là đi lễ chùa mà nhận đúng là tìm Quán ăn!',
          plainInput: ['Câu chứa chữ nhạy cảm: "... quán ăn ... Chùa Láng ... dưới 100k"'],
          plainOutput: [
            'Quận tách được trước: Đống Đa (từ phố Chùa Láng)',
            'Đã tẩy tạm chữ "chùa láng" -> Loại hình chuẩn xác: Ẩm thực (Quán ăn), KHÔNG phải Tâm linh!',
            'Ngân sách: Nhỏ hơn hẳn 100.000đ'
          ],
          input: { raw: 'Tìm quán ăn ngon ở Chùa Láng dưới 100k' },
          output: { sanitized_for_cat: 'tìm quán ăn ngon ở   dưới 100k', category: 'an-uong', location: 'Đống Đa', budget_max: 100000, budget_exclusive: true }
        },
        {
          pillarId: 'm5',
          status: 'active',
          plainExplain: 'Tìm các quán ăn ở quận Đống Đa dưới 100k (thậm chí sửa cả lỗi 17 quán ở Chùa Láng từng bị web nguồn gán nhầm làm chùa), chấm điểm theo 3 tiêu chí đang bật (53,3% hợp ý + 26,7% quận + 20% giá).',
          plainInput: ['Điều kiện: Ẩm thực + Đống Đa + < 100.000đ'],
          plainOutput: [
            'Không trộn bất kỳ ngôi chùa thật nào vào danh sách',
            'Chọn ra 5 quán ăn hợp túi tiền nhất quanh khu Chùa Láng / Đống Đa'
          ],
          input: { where: { category: 'an-uong', district: 'Đống Đa', price_max_lt: 100000 } },
          output: { selected_count: 5, active_weights: { sem: 0.533, loc: 0.267, bud: 0.200 } }
        },
        {
          pillarId: 'm6',
          status: 'done',
          plainExplain: 'Gemini viết câu trả lời gợi ý quán ăn ở Chùa Láng, Web hiển thị các thẻ quán ăn sạch ở Đống Đa dưới 100k.',
          plainInput: ['Top-3 quán ăn ở Chùa Láng / Đống Đa'],
          plainOutput: ['Khách nhận đúng danh sách quán ăn bình dân ở Chùa Láng chứ không phải gợi ý đi lễ chùa'],
          input: { shortlist_count: 3 },
          output: { status: 'success', cards: 3 }
        }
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
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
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
          <h3 style="margin:0;">Thử gõ 1 câu hỏi và xem dữ liệu đi qua 4 Mảng Online (Mảng 3 → Mảng 6)</h3>
          <span class="m-chip m-binh"><span class="m-dot"></span>Chạy mô phỏng trực tiếp bằng tiếng Việt dễ hiểu</span>
        </div>
        <p style="margin:6px 0 10px; color:var(--text-secondary); font-size:13.5px;">
          Chọn câu hỏi mẫu hoặc <strong>tự gõ câu bất kỳ</strong> (thử <em>"quán ăn ở Chùa Láng dưới 80k"</em>, <em>"cafe gần HUS"</em>, <em>"trời mưa ăn cháo sườn Cầu Giấy"</em>) rồi bấm từng Mảng để xem nó làm gì.
        </p>

        <div class="live-sandbox-bar">
          <input id="sim-live-input" class="live-query-input" type="text"
                 value="Trời mưa tìm quán phở bò ở Đống Đa dưới 60k"
                 placeholder="Nhập thử câu hỏi: VD Trời mưa tìm quán ăn ở Chùa Láng dưới 80k..." />
          <button type="button" class="btn btn-primary" id="sim-run-live-btn">Chạy thử câu này</button>
          <button type="button" class="btn" id="sim-sync-rank-btn">Thử kéo công thức ở Lab Mảng 5 (GĐ3) →</button>
        </div>

        <div class="sim-controls">
          <select id="sim-scenario-select" class="member-select">
            ${scenarioOptions}
            <option value="custom_live">Câu hỏi bạn vừa tự gõ</option>
          </select>
          <button type="button" class="btn btn-primary" id="sim-play-btn">Chạy tự động</button>
          <button type="button" class="btn" id="sim-prev-btn">Lùi lại</button>
          <button type="button" class="btn btn-accent" id="sim-next-btn">Sang Mảng tiếp</button>
          <button type="button" class="btn" id="sim-reset-btn">Về từ đầu</button>
        </div>

        <div id="sim-query-banner" style="padding:10px 14px; background:var(--surface-alt); border:1px solid var(--hairline); border-radius:var(--radius-md); font-weight:600; margin-bottom:10px;"></div>
        <div class="pipeline-track" id="sim-pipeline-track"></div>
        <div id="sim-step-explain" class="layer-analogy" style="margin-top:12px;"></div>
        <div class="sim-plain-grid">
          <div class="sim-plain-card">
            <strong>Đầu vào của Mảng này (Nhận gì vào?)</strong>
            <ul id="sim-plain-in" class="sim-bullet-list"></ul>
          </div>
          <div class="sim-plain-card">
            <strong>Kết quả sau khi Mảng này xử lý (Đưa gì ra?)</strong>
            <ul id="sim-plain-out" class="sim-bullet-list"></ul>
          </div>
        </div>

        <details class="tech-json-details">
          <summary>Xem dữ liệu JSON nội bộ trong code Python (dành cho lúc học sâu ở Giai đoạn 2/3)</summary>
          <div class="sim-inspector" style="margin-top:10px;">
            <div>
              <strong style="font-size:12.5px;">Input kỹ thuật</strong>
              <pre id="sim-input-json"></pre>
            </div>
            <div>
              <strong style="font-size:12.5px;">Output kỹ thuật</strong>
              <pre id="sim-output-json"></pre>
            </div>
          </div>
        </details>
      </div>
    `;
  }

  function renderRecommenderBox() {
    return `
      <div class="sim-box" id="sim-ranker-box">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:6px;">
          <h3 style="margin:0;">1. Phòng Lab Mảng 5: Tái chuẩn hóa Trọng số động &amp; Xếp hạng (<code>Recommender.rank</code>)</h3>
          <span class="pillar-chip p5">Lab cho Mảng 5</span>
        </div>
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
      <div class="sim-box" id="sim-hnsw-box">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:6px;">
          <h3 style="margin:0;">2. Đồ thị HNSW 3 tầng &amp; Cosine $\\rightarrow S_{\\text{sem}}$</h3>
          <span class="pillar-chip p2">Lab cho Mảng 2</span>
        </div>
        <p style="font-size:13.5px; color:var(--text-secondary); margin-top:4px;">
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
      <div class="sim-box" id="sim-attn-box">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:6px;">
          <h3 style="margin:0;">3. Self-Attention &amp; Sparse MoE (Gemini Flash-Lite)</h3>
          <span class="pillar-chip p6">Lab cho Mảng 2 &amp; 6</span>
        </div>
        <p style="font-size:13.5px; color:var(--text-secondary); margin-top:4px;">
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
      currentStepIdx = SCENARIOS.custom_live.steps[1].status === 'skipped' ? 0 : 1;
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

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function updatePipelineView() {
    const scen = SCENARIOS[currentScenarioKey] || SCENARIOS.rain_porridge;
    const stepData = scen.steps[currentStepIdx] || scen.steps[0];
    const activePillarMeta = ONLINE_PILLARS[currentStepIdx] || ONLINE_PILLARS[0];

    document.getElementById('sim-query-banner').innerHTML =
      `Câu hỏi thử: "${esc(scen.query)}" — <span style="color:var(--primary-ink);">Đang xem ${activePillarMeta.short}: ${activePillarMeta.title}</span>`;

    const track = document.getElementById('sim-pipeline-track');
    track.innerHTML = ONLINE_PILLARS.map((pl, idx) => {
      const s = scen.steps[idx];
      let cls = '';
      if (idx === currentStepIdx) cls = 'active';
      else if (s.status === 'skipped') cls = 'skipped';
      else if (idx < currentStepIdx) cls = 'done';
      return `
        <button type="button" class="pipe-station ${pl.accent} ${cls}" data-step-idx="${idx}">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:4px; margin-bottom:4px;">
            <span class="pillar-chip ${pl.accent}">${pl.short}</span>
            <span style="font-size:11px; color:var(--text-muted);">${s.status === 'skipped' ? 'Bỏ qua' : idx === currentStepIdx ? 'Đang xem' : idx < currentStepIdx ? 'Đã xong' : 'Chờ'}</span>
          </div>
          <div class="station-title">${pl.title}</div>
          <small style="display:block; margin-top:4px; color:var(--text-muted); font-size:11.5px;">${pl.owner}</small>
        </button>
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
      <span class="layer-title">${activePillarMeta.short}: ${activePillarMeta.title} · Phụ trách: ${activePillarMeta.owner}</span>
      <div>${esc(stepData.plainExplain)}</div>
    `;

    const inList = document.getElementById('sim-plain-in');
    const outList = document.getElementById('sim-plain-out');
    if (inList) inList.innerHTML = (stepData.plainInput || []).map((t) => `<li>${esc(t)}</li>`).join('');
    if (outList) outList.innerHTML = (stepData.plainOutput || []).map((t) => `<li>${esc(t)}</li>`).join('');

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
      window.renderMathInElement(box, { delimiters: [{ left: '$', right: '$', display: false }], throwOnError: false });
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
      window.renderMathInElement(document.getElementById('cos-calc-readout'), { delimiters: [{ left: '$', right: '$', display: false }], throwOnError: false });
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
