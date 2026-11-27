// Dữ liệu Học phần 01 (Tổng quan & Phân công), Học phần 02 (Cấu trúc mô hình), Học phần 06 (Dữ liệu & Thực nghiệm 187 ca)
window.APP_DATA = window.APP_DATA || {};

window.APP_DATA.members = [
  {
    id: 'binh',
    name: 'Lê Phú Bình',
    studentId: '24001978',
    github: 'binhlee1910',
    role: 'Đại diện nhóm / Founder',
    badgeClass: 'm-binh',
    pillars: ['m1', 'm3', 'm4', 'm5', 'm6'],
    pillarBadgeText: 'Mảng 4, 5, 6 (+ lõi Mảng 1, 3)',
    summary: 'Kiến trúc tổng thể Modular RAG, bộ hiểu ngôn ngữ tiếng Việt tất định, xếp hạng đa tiêu chí, bộ nhớ hội thoại, tích hợp Google Gemini + chống ảo giác và hoàn thiện báo cáo LaTeX.',
    plainWork: [
      'Thiết kế khung dữ liệu sạch & bộ nhớ giúp bot nhớ mạch trò chuyện nhiều câu liên tiếp.',
      'Viết bộ hiểu câu hỏi tiếng Việt (tự tách quận, giá tiền, món ăn, thời tiết) chạy ngay trên máy.',
      'Viết bộ lọc quán đạt chuẩn, chấm điểm chọn Top-5 và nối Google Gemini kèm chốt kiểm tra chống bịa.'
    ],
    plainTools: ['Python (Xử lý logic)', 'Bộ hiểu tiếng Việt', 'Lọc & Xếp hạng quán', 'Google Gemini API', 'LaTeX (Báo cáo)'],
    files: [
      'project/bot/CONTRACTS.md',
      'project/bot/src/chatbot/schemas.py',
      'project/bot/src/chatbot/config.py',
      'project/bot/src/chatbot/data_loader.py',
      'project/bot/src/chatbot/query_processor.py',
      'project/bot/src/chatbot/menu.py',
      'project/bot/src/chatbot/retriever.py',
      'project/bot/src/chatbot/recommender.py',
      'project/bot/src/chatbot/memory.py',
      'project/bot/src/chatbot/prompts.py',
      'project/bot/src/chatbot/gemini_client.py',
      'project/bot/src/chatbot/chatbot.py',
      'report/main-vi.tex'
    ],
    keyHighlights: [
      'Thiết kế QueryProcessor & menu.py hiểu tiếng Việt tất định không cần tốn 1 lần gọi LLM.',
      'Xây dựng Recommender với công thức tái chuẩn hóa trọng số động và Chatbot._eligible lọc biên cứng.',
      'Triển khai ConversationMemory với 64 khóa RLock phân mảnh, TTL 3600s, LRU 1000 phiên.',
      'Viết tầng hậu kiểm _validate_generation + kiểm chứng giá/rating/nhóm người và fallback tất định.'
    ]
  },
  {
    id: 'huan',
    name: 'Phạm Ngọc Huân',
    studentId: '24002015',
    github: '24002015-art',
    role: 'Thành viên (ChromaDB & Fullstack Web)',
    badgeClass: 'm-huan',
    pillars: ['m2', 'm3'],
    pillarBadgeText: 'Mảng 2 & Giao diện Web (Mảng 3)',
    summary: 'Xây dựng kho vector ChromaDB, tầng nhúng ngữ nghĩa đa ngôn ngữ MiniLM-L12-v2, script lập chỉ mục và toàn bộ ứng dụng Web Flask (Backend REST API + Frontend HTML/CSS/JS) cùng Slide thuyết trình.',
    plainWork: [
      'Biến 1.691 địa điểm thành dữ liệu tìm kiếm theo ý nghĩa lưu trong kho ChromaDB.',
      'Xây dựng máy chủ Web Flask và giao diện chat hoàn chỉnh (bộ lọc quận, loại, thẻ quán, lịch sử).',
      'Xử lý tối ưu khởi động trên Windows & thiết kế bộ Slide trình chiếu bảo vệ đồ án.'
    ],
    plainTools: ['MiniLM (Hiểu nghĩa câu)', 'ChromaDB (Kho tìm kiếm)', 'Flask (Máy chủ Web)', 'HTML / CSS / JavaScript', 'Slide thuyết trình'],
    files: [
      'project/bot/src/chatbot/embedding.py',
      'project/bot/src/chatbot/chroma_manager.py',
      'project/bot/scripts/index_data.py',
      'project/bot/main.py',
      'project/bot/src/web/app.py',
      'project/bot/src/web/routes/chat_route.py',
      'project/bot/src/web/services/chat_service.py',
      'project/bot/src/web/templates/index.html',
      'project/bot/src/web/static/css/style.css',
      'project/bot/src/web/static/js/main.js',
      'slides/Hanoi_Explorer_AI_Presentation.pptx'
    ],
    keyHighlights: [
      'Tạo EmbeddingManager (384 chiều chuẩn hóa L2) và chiến lược 1 địa điểm = 1 document chunk.',
      'Quản lý ChromaDB Persistent với HNSW cosine, 13 metadata và dấu vân tay SHA-256.',
      'Tối ưu LazyRetriever + runtime_settings() tránh lỗi HNSW tiếng Việt trên Windows và khởi động nhanh.',
      'Xây dựng 10 REST API endpoints Flask, giới hạn payload 128 KiB, localStorage 3 ngày và UI thẻ địa điểm.'
    ]
  },
  {
    id: 'thieu',
    name: 'Hà Trung Hiếu',
    studentId: '24002006',
    github: 'Hieuuongfami',
    role: 'Thành viên (Crawler 1 & Tiền xử lý)',
    badgeClass: 'm-thieu',
    pillars: ['m1'],
    pillarBadgeText: 'Mảng 1 (Cào ẩm thực & Làm sạch)',
    summary: 'Thu thập dữ liệu ẩm thực & đồ uống tại 12 quận (crawler_1: 298 URL -> 1.375 địa điểm), xây dựng pipeline tiền xử lý hợp nhất, khử trùng lặp và chuẩn hóa schema 14 trường (1.691 địa điểm) cùng tài liệu project/README.md.',
    plainWork: [
      'Thu thập tự động 1.375 quán ăn & quán nước từ 298 trang review trải khắp 12 quận Hà Nội.',
      'Gộp chung với dữ liệu vui chơi thành 1.692 bản ghi thô, lọc bỏ 1 bản trùng thành đúng 1.691 địa điểm sạch.',
      'Làm sạch chữ tiếng Việt, chia 7 nhóm địa điểm, thêm từ khóa tìm kiếm & viết tài liệu hướng dẫn.'
    ],
    plainTools: ['Selenium (Cào web tự động)', 'BeautifulSoup (Bóc tách HTML)', 'Làm sạch chữ tiếng Việt', 'Khử trùng lặp dữ liệu'],
    files: [
      'project/crawler/crawler_1/crawl_food_details.py',
      'project/crawler/crawler_1/packages/selenium_handler.py',
      'project/crawler/crawler_1/packages/food_filter.py',
      'project/crawler/crawler_1/packages/description_filter.py',
      'project/crawler/crawler_1/packages/utils.py',
      'project/crawler/crawler_1/data/raw/dataset1_hanoi.json',
      'project/preprocessing/preprocess.py',
      'project/bot/data/hanoi_places_cleaned.json',
      'project/README.md'
    ],
    keyHighlights: [
      'Thu thập 1.375 quán ăn (997) & quán nước (378) từ 298 URL hạt giống qua 23 tên miền.',
      'Xây dựng bộ lọc tiêu đề h2/h3, tách giờ mở cửa/giá/địa chỉ và lọc bình luận rác.',
      'Hợp nhất 1.375 + 317 = 1.692 bản ghi thô, khử trùng lặp còn đúng 1.691 địa điểm duy nhất.',
      'Làm giàu thành 14 trường: chuẩn hóa NFC, map 7 category_code, gán tags và tọa độ phố/tâm quận.'
    ]
  },
  {
    id: 'dhieu',
    name: 'Lê Duy Hiếu',
    studentId: '24002007',
    github: '24002007-droid',
    role: 'Thành viên (Crawler 2 & Kiểm thử 187 ca)',
    badgeClass: 'm-dhieu',
    pillars: ['m1', 'm6'],
    pillarBadgeText: 'Mảng 1 (Cào vui chơi) & Mảng 6 (Test 187 ca)',
    summary: 'Thu thập và chuẩn hóa dữ liệu tham quan, vui chơi giải trí, di tích lịch sử, tâm linh, ngoài trời & thể thao tại 12 quận (crawler_2: 25 URL -> 317 địa điểm) và thực thi đánh giá toàn hệ thống trên 187 kịch bản.',
    plainWork: [
      'Thu thập 317 điểm vui chơi, di tích lịch sử, chùa, công viên & thể thao từ 25 trang du lịch Hà Nội.',
      'Tự động phân loại chỗ nào phù hợp Trong nhà / Ngoài trời để phục vụ tìm theo thời tiết.',
      'Chạy bộ kiểm thử tự động 187 kịch bản để tìm ra 22 lỗi ban đầu và xác nhận cả nhóm đã sửa về 0 lỗi.'
    ],
    plainTools: ['Selenium (Cào web tự động)', 'Lọc địa điểm tham quan', 'Pytest / Unittest (187 ca)', 'Đo lường độ chính xác'],
    files: [
      'project/crawler/crawler_2/crawl_category_links.py',
      'project/crawler/crawler_2/crawl_attraction_details.py',
      'project/crawler/crawler_2/packages/attraction_filter.py',
      'project/crawler/crawler_2/packages/selenium_handler.py',
      'project/crawler/crawler_2/data/raw/hanoi_attractions.json',
      'project/bot/evaluation/BASELINE.md',
      'project/bot/evaluation/baseline_cases.json',
      'project/bot/evaluation/metrics.py',
      'project/bot/evaluation/test_baseline.py',
      'project/bot/scripts/run_baseline.py',
      'project/bot/tests/*'
    ],
    keyHighlights: [
      'Khai thác 317 điểm vui chơi, công viên, hồ, bảo tàng, di tích và thể thao từ 25 URL du lịch.',
      'Suy luận weather_fit (Trong nhà / Ngoài trời) và suitable_for ngay ở khâu thu thập.',
      'Kiểm chứng hệ thống qua 67 ca unit/integration test (31 subtest) và 120 ca baseline (92 dev + 28 holdout).',
      'Đo lường Precision@5, Recall@5, NDCG@5 và theo dõi quá trình giảm 22 lỗi baseline về 0.'
    ]
  }
];

window.APP_DATA.overview = {
  kpis: [
    { value: '1.691', label: 'Địa điểm thật ở Hà Nội', sub: 'Gồm 1.375 quán ăn/cafe + 317 điểm chơi/di tích, phủ đủ 12 quận' },
    { value: '6 Mảng', label: 'Khối chức năng rõ ràng', sub: '2 mảng chuẩn bị kho dữ liệu + 4 mảng xử lý khi khách chat' },
    { value: '183 / 187', label: 'Kịch bản kiểm thử đạt', sub: '0 lỗi sau khi sửa sạch 22 lỗi; 4 ca bỏ qua có chủ đích' },
    { value: '0% vi phạm', label: 'Ràng buộc quận, giá & món', sub: 'Không trả quán vượt ngân sách hay tự bịa thông tin ngoài kho' }
  ],
  problemSimple: [
    {
      title: '1. Hỏi Google / Blog truyền thống gặp vấn đề gì?',
      body: 'Thông tin về quán ăn, quán cà phê hay điểm chơi ở Hà Nội bị rải rác ở hàng trăm bài blog dài, mỗi nơi ghi một kiểu. Người dùng không thể lọc nhanh kiểu: "Trời mưa tìm quán cháo sườn trong nhà ở Cầu Giấy dưới 50k".'
    },
    {
      title: '2. Hỏi thẳng ChatGPT / Gemini thông thường có được không?',
      body: 'KHÔNG NÊN! Mô hình ngôn ngữ lớn (LLM) nếu không được nối với kho dữ liệu thật rất dễ mắc bệnh "Ảo giác" (Hallucination): tự bịa ra tên quán không có thật, bịa giá tiền, hoặc đoán mò địa chỉ/giờ mở cửa cũ kỹ.'
    },
    {
      title: '3. Giải pháp của nhóm aespa: Kiến trúc Modular RAG',
      body: 'Thay vì để Gemini tự nhớ, nhóm tạo kho 1.691 địa điểm thật. Khi bạn hỏi, Code Python tự động hiểu ràng buộc (giá, quận, món ăn, thời tiết), tìm các quán khớp nhất trong kho ChromaDB, lọc sạch quán sai điều kiện, rồi mới đưa tối đa 3 quán thật đó cho Gemini viết thành câu trả lời thân thiện.'
    },
    {
      title: '4. Thậm chí không có mạng / hết API Key vẫn chạy được!',
      body: 'Vì phần hiểu câu hỏi (QueryProcessor), tìm kiếm (ChromaDB) và xếp hạng (Recommender) chạy 100% cục bộ bằng Python trên CPU. Nếu mất kết nối Gemini, hệ thống lập tức kích hoạt bộ trả lời dự phòng (Fallback tất định) từ dữ liệu thật.'
    }
  ],
  proposalChanges: [
    {
      aspect: 'Quy mô dữ liệu',
      before: 'Tạo thủ công khoảng 50–100 địa điểm mẫu.',
      after: '2 pipeline crawler Selenium + BeautifulSoup thu thập 1.692 bản ghi thô -> tiền xử lý thành 1.691 địa điểm chuẩn 14 trường.',
      why: 'Đảm bảo độ phủ đủ 12 quận nội thành và 7 danh mục thực tế để đánh giá RAG nghiêm túc.'
    },
    {
      aspect: 'Nền tảng giao diện Web',
      before: 'Dự định dùng Streamlit để dựng nhanh prototype.',
      after: 'Chuyển sang Flask REST API (/api/chat, /api/places...) kết hợp Frontend HTML/CSS/JavaScript thuần.',
      why: 'Kiểm soát chặt hợp đồng API, bộ lọc quận/danh mục, thẻ địa điểm chi tiết, kích thước gói tin (128 KiB) và tiêm mock dễ khi kiểm thử tích hợp.'
    },
    {
      aspect: 'Kiến trúc Xử lý NLP & RAG',
      before: 'Dùng Prompt + Few-shot nhờ LLM trích xuất truy vấn và trả lời.',
      after: 'NLU tất định (QueryProcessor + menu.py) + Truy xuất lai + Lọc biên (_eligible) + Xếp hạng trọng số động (Recommender) + Hậu kiểm chống ảo giác.',
      why: 'Giảm một nửa độ trễ, không tốn quota LLM cho bước hiểu câu hỏi, triệt tiêu lỗi so sánh số học (< 50k) và tên phố gây nhiễu (Chùa Láng).'
    },
    {
      aspect: 'Quy mô Kiểm thử & Đánh giá',
      before: 'Thử nghiệm tay với 15 câu hỏi mẫu.',
      after: 'Bộ chuẩn 120 ca baseline (92 development + 28 holdout) + 67 ca unit/integration test = 187 ca tự động.',
      why: 'Đo lường định lượng khách quan (P@5, R@5, NDCG@5, Constraint Violation) và theo dõi sửa sạch 22 lỗi baseline.'
    }
  ],
  rubricHighlight: {
    reportPoints: '60 điểm (Chấm chung cả nhóm)',
    slidesPoints: '12 điểm (Chấm chung cả nhóm)',
    oralPoints: '12 điểm (Chấm riêng từng sinh viên)',
    qaPoints: '16 điểm (Chấm riêng từng sinh viên — Hỏi đáp & mức độ hiểu biết)',
    note: 'Điểm Hỏi đáp (16đ) + Trình bày miệng (12đ) chiếm tới 28/100 điểm cá nhân! Thầy sẽ hỏi rất kỹ về lý do chọn thiết kế, công thức toán, các trường hợp biên và đóng góp chéo giữa các thành viên.'
  }
};

window.APP_DATA.architecture = {
  offlineSteps: [
    {
      step: 'BƯỚC OFFLINE 1',
      title: 'Thu thập dữ liệu thô (2 nhánh)',
      owner: 'thieu',
      ownerName: 'Hà Trung Hiếu & Lê Duy Hiếu',
      files: 'crawler_1/crawl_food_details.py · crawler_2/crawl_attraction_details.py',
      input: '323 URL hạt giống trên 12 quận (298 URL ẩm thực + 25 URL du lịch)',
      output: 'dataset1_hanoi.json (1.375 mục) + hanoi_attractions.json (317 mục) dạng 9 trường',
      explain: 'Dùng Selenium mở Chrome thật (cuộn trang lấy nội dung lazy-load) + BeautifulSoup bóc thẻ h2/h3 để lấy tên, mô tả, giờ mở cửa, giá.'
    },
    {
      step: 'BƯỚC OFFLINE 2',
      title: 'Hợp nhất, làm sạch & chuẩn hóa 14 trường',
      owner: 'thieu',
      ownerName: 'Hà Trung Hiếu',
      files: 'project/preprocessing/preprocess.py',
      input: '1.692 bản ghi thô (1.375 + 317)',
      output: 'project/bot/data/hanoi_places_cleaned.json (1.691 bản ghi, 14 trường)',
      explain: 'Chuẩn hóa Unicode NFC, khử 1 bản ghi trùng tên-quận, map 7 category_code, trích địa chỉ, gán tags tìm kiếm và tọa độ ước lượng.'
    },
    {
      step: 'BƯỚC OFFLINE 3',
      title: 'Nạp, kiểm định & phân tích chất lượng',
      owner: 'binh',
      ownerName: 'Lê Phú Bình',
      files: 'project/bot/src/chatbot/data_loader.py · schemas.py',
      input: 'hanoi_places_cleaned.json (1.691 dict JSON)',
      output: 'list[Place] bất biến (RawPlace + PriceInfo + DataQuality)',
      explain: 'Tách dữ liệu gốc khỏi suy luận; sửa 17 mục xung đột thể loại sang normalized_category_code; parse giá thành min/max; đặt coordinates_verified=False.'
    },
    {
      step: 'BƯỚC OFFLINE 4',
      title: 'Tạo Vector 384 chiều & Lưu ChromaDB',
      owner: 'huan',
      ownerName: 'Phạm Ngọc Huân',
      files: 'scripts/index_data.py · embedding.py · chroma_manager.py',
      input: '1.691 đối tượng Place',
      output: 'Collection ChromaDB (hnsw:space=cosine) + SHA-256 fingerprint',
      explain: 'Ghép mỗi địa điểm thành 1 đoạn văn (build_document_text), mã hóa qua MiniLM-L12-v2 thành vector 384 chiều chuẩn hóa L2 và lưu cùng 13 metadata.'
    }
  ],
  onlineSteps: [
    {
      step: 'TRẠM 1',
      title: 'Web Frontend & Flask API Guard',
      owner: 'huan',
      files: 'main.js -> chat_route.py -> chat_service.py',
      role: 'Nhận message (<=500 ký tự), payload (<=128 KiB), bộ lọc UI & session_id/history. Kiểm tra LazyRetriever sẵn sàng.'
    },
    {
      step: 'TRẠM 2',
      title: 'Bộ nhớ Phiên & Phân tuyến Nhanh',
      owner: 'binh',
      files: 'memory.py · chatbot.py (conversation_route, _lookup)',
      role: 'Khóa phiên theo 64 RLock phân mảnh. Trả lời ngay nếu chào/cảm ơn/ngoài phạm vi, hoặc đọc thẳng giờ/giá/địa chỉ ở _lookup.'
    },
    {
      step: 'TRẠM 3',
      title: 'Hiểu Câu Hỏi Tiếng Việt Tất Định',
      owner: 'binh',
      files: 'query_processor.py · menu.py',
      role: 'Tách danh mục, quận, ngân sách, món ăn mở, thời tiết, trong nhà/ngoài trời. Khử nhiễu phố (Chùa Láng) & hỏi lại nếu nhắc HUS chung chung.'
    },
    {
      step: 'TRẠM 4',
      title: 'Truy Xuất Lai (Vector + Khớp Tên)',
      owner: 'binh',
      files: 'retriever.py · chroma_manager.py',
      role: 'Tìm Top-50 vector cosine trên ChromaDB có lọc where (chỉ nới lỏng quận khi thiếu, không nới lỏng danh mục) + nhánh khớp tên quán >= 3 âm tiết.'
    },
    {
      step: 'TRẠM 5',
      title: 'Lọc Biên Cứng & Xếp Hạng Động',
      owner: 'binh',
      files: 'chatbot.py (_eligible) · recommender.py',
      role: '_eligible loại bỏ vi phạm trần giá chặt/món ăn phủ định/chay/exclude_ids. Recommender tái chuẩn hóa trọng số 4 tiêu chí, chọn Top-5.'
    },
    {
      step: 'TRẠM 6',
      title: 'Tiêm Ngữ Cảnh & Gọi Gemini JSON',
      owner: 'binh',
      files: 'prompts.py · gemini_client.py',
      role: 'Đưa tối đa Top-3 địa điểm vào prompt (tối đa 2500 ký tự mô tả, ẩn tọa độ chưa kiểm chứng). Gọi Gemini (temp=0.2, retry 2 lần).'
    },
    {
      step: 'TRẠM 7',
      title: 'Hậu Kiểm Chống Ảo Giác & Fallback',
      owner: 'binh',
      files: 'chatbot.py (_validate_generation) · chat_service.py',
      role: 'Chặn ID bịa, giá tiền/sao không có bằng chứng, từ khóa nội bộ. Nếu lỗi -> dùng Fallback tất định. Dựng thẻ từ Place gốc server & lưu Memory.'
    }
  ],
  schema14Fields: [
    { field: 'id', type: 'str', example: '"hn_loc_001"', origin: 'preprocess.py', desc: 'Mã định danh duy nhất từ hn_loc_001 đến hn_loc_1691.' },
    { field: 'name', type: 'str', example: '"Ẩm thực Miền tây - 51 Giang Văn Minh"', origin: 'crawler_1 / 2', desc: 'Tên quán hoặc địa điểm tham quan.' },
    { field: 'category', type: 'str', example: '"Quán ăn"', origin: 'crawler_1 / 2', desc: 'Nhãn thể loại gốc thu được từ web nguồn.' },
    { field: 'category_code', type: 'str', example: '"an-uong"', origin: 'preprocess.py', desc: 'Mã nhóm gốc thuộc 7 mã chuẩn (có thể còn 17 ca xung đột trước khi vào data_loader).' },
    { field: 'district', type: 'str', example: '"Ba Đình"', origin: 'crawler + DISTRICT_MAP', desc: 'Tên quận chuẩn hóa trong 12 quận nội thành.' },
    { field: 'address', type: 'str', example: '"51 Giang Văn Minh, Quận Ba Đình, Hà Nội"', origin: 'crawler + preprocess', desc: 'Địa chỉ cụ thể hoặc tên khu vực/quận nếu nguồn thiếu số nhà.' },
    { field: 'opening_hours', type: 'str', example: '"9:00 - 23:00"', origin: 'Regex crawler + chuẩn hóa', desc: 'Giờ mở cửa hàng ngày.' },
    { field: 'price_range', type: 'str', example: '"200.000 - 300.000 VNĐ"', origin: 'Regex crawler + chuẩn hóa', desc: 'Chuỗi giá gốc hoặc "Miễn phí".' },
    { field: 'suitable_for', type: 'str', example: '"Gia đình, Cặp đôi, Nhóm bạn"', origin: 'Suy luận từ mô tả', desc: 'Đối tượng khách phù hợp.' },
    { field: 'weather_fit', type: 'str', example: '"Trong nhà"', origin: 'infer_weather_fit', desc: 'Trong nhà / Ngoài trời / Trong nhà / Ngoài trời.' },
    { field: 'description', type: 'str', example: '"Món ngon gợi ý: Cá lóc nướng trui..."', origin: 'description_filter', desc: 'Mô tả đã lọc câu quảng cáo/bình luận rác.' },
    { field: 'latitude', type: 'float | None', example: '21.033653', origin: 'KNOWN_LOCATION_COORDINATES / DISTRICT_CENTROIDS', desc: 'Vĩ độ ước lượng theo tuyến phố hoặc tâm quận (luôn đánh dấu chưa xác minh).' },
    { field: 'longitude', type: 'float | None', example: '105.822764', origin: 'KNOWN_LOCATION_COORDINATES / DISTRICT_CENTROIDS', desc: 'Kinh độ ước lượng theo tuyến phố hoặc tâm quận.' },
    { field: 'tags', type: 'list[str]', example: '["ba đình", "an-uong", "lẩu mắm"...]', origin: 'generate_search_tags', desc: 'Danh sách từ khóa hỗ trợ khớp sở thích và nhúng ngữ nghĩa.' }
  ],
  chromaMetadata13: [
    'id (str): Mã định danh duy nhất khớp 1-1 với Place',
    'name (str): Tên địa điểm',
    'category (str): Nhãn thể loại gốc',
    'category_code (str): Mã danh mục gốc trong JSON',
    'normalized_category_code (str): Mã danh mục chuẩn đã sửa 17 lỗi xung đột — DÙNG ĐỂ LỌC WHERE',
    'district (str): Tên quận chuẩn hóa (VD: "Ba Đình") — DÙNG ĐỂ LỌC WHERE',
    'address_precision (str): "street_or_specific" | "area" | "district_only" | "unknown"',
    'has_conflict (bool): Có xung đột thể loại gốc hay không (17 mục = True)',
    'price_status (str): "parsed" | "unknown" | "ambiguous"',
    'price_min (int): Giá thấp nhất (VND), -1 nếu không có',
    'price_max (int): Giá cao nhất (VND), -1 nếu không có — DÙNG ĐỂ LỌC NGÂN SÁCH',
    'weather_fit (str): Không gian Trong nhà / Ngoài trời',
    'suitable_for (str): Đối tượng phù hợp'
  ],
  apiEndpoints: [
    { method: 'GET', path: '/', purpose: 'Trả về trang giao diện chat web (templates/index.html).' },
    { method: 'GET', path: '/guide', purpose: 'Phục vụ tài liệu hướng dẫn kỹ thuật dạng plain text (project/bot/README.md).' },
    { method: 'POST', path: '/api/chat', purpose: 'Endpoint chính: nhận message (1–500 ký tự), category, district, budget, session_id, history; trả reply, places (tối đa 5), recommendations, itinerary: null, follow_up.' },
    { method: 'GET', path: '/api/places', purpose: 'Tra cứu danh sách 1.691 địa điểm, hỗ trợ lọc ?category=...&district=....' },
    { method: 'GET', path: '/api/districts', purpose: 'Trả danh sách 12 quận nội thành từ dữ liệu thật.' },
    { method: 'GET', path: '/api/categories', purpose: 'Trả 7 mã danh mục chuẩn hóa kèm nhãn tiếng Việt và mục "Tất cả".' },
    { method: 'GET', path: '/api/health', purpose: 'Kiểm tra trạng thái index ChromaDB (index_ready), tên model, runtime_loaded, gemini_configured và số địa điểm (1.691).' },
    { method: 'GET', path: '/api/weather', purpose: 'Trả status: "unavailable" kèm khuyến nghị kiểm tra thời tiết thực tế (minh bạch không bịa dữ liệu thời tiết).' },
    { method: 'POST', path: '/api/sessions', purpose: 'Tạo mã session_id UUID ngẫu nhiên mới (trả HTTP 201).' },
    { method: 'DELETE', path: '/api/sessions/<id>', purpose: 'Xóa trạng thái phiên khỏi ConversationMemory trên RAM.' }
  ]
};

window.APP_DATA.evaluation = {
  districtStats: [
    { district: 'Cầu Giấy', count: 283, pct: '16,74%' },
    { district: 'Đống Đa', count: 243, pct: '14,37%' },
    { district: 'Hai Bà Trưng', count: 199, pct: '11,77%' },
    { district: 'Ba Đình', count: 196, pct: '11,59%' },
    { district: 'Hoàn Kiếm', count: 155, pct: '9,17%' },
    { district: 'Tây Hồ', count: 130, pct: '7,69%' },
    { district: 'Long Biên', count: 129, pct: '7,63%' },
    { district: 'Hà Đông', count: 92, pct: '5,44%' },
    { district: 'Bắc Từ Liêm', count: 74, pct: '4,38%' },
    { district: 'Nam Từ Liêm', count: 65, pct: '3,84%' },
    { district: 'Thanh Xuân', count: 63, pct: '3,73%' },
    { district: 'Hoàng Mai', count: 62, pct: '3,67%' }
  ],
  categoryStats: [
    { code: 'an-uong', label: 'Ẩm thực', count: 1077, pct: '63,69%' },
    { code: 'ca-phe', label: 'Cà phê & trà', count: 303, pct: '17,92%' },
    { code: 'tam-linh', label: 'Tâm linh', count: 83, pct: '4,91%' },
    { code: 'ngoai-troi', label: 'Ngoài trời', count: 73, pct: '4,32%' },
    { code: 'di-tich', label: 'Di tích & bảo tàng', count: 71, pct: '4,20%' },
    { code: 'giai-tri', label: 'Giải trí', count: 64, pct: '3,78%' },
    { code: 'the-thao', label: 'Thể thao', count: 20, pct: '1,18%' }
  ],
  qualityStats: [
    { group: 'Độ chính xác địa chỉ', items: 'district_only: 776 (45,89%) · unknown: 487 (28,80%) · area: 288 (17,03%) · street_or_specific: 140 (8,28%)' },
    { group: 'Không gian (weather_fit)', items: 'Trong nhà: 1.451 (85,81%) · Ngoài trời: 189 (11,18%) · Trong nhà / Ngoài trời: 51 (3,02%)' },
    { group: 'Giá cả (price_status)', items: '1.691 / 1.691 parsed: Miễn phí (0..0): 235 · Giá mở cận trên: 28 · Giá cố định: 63 · Khoảng giá: 1.365' },
    { group: 'Xung đột & Tọa độ', items: '17 mục (1,01%) có category_conflict=True (đã sửa ở normalized_category_code) · 100% coordinates_verified = False' }
  ],
  groupResults: [
    { group: 'AR (API & Độ bền hệ thống)', before: '15 Đạt / 0 Lỗi / 0 Skip', after: '15 Đạt / 0 Lỗi / 0 Skip', note: 'Kiểm tra /api/chat, payload 413, thiếu index 503, weather unavailable.' },
    { group: 'CM (Hội thoại & Bộ nhớ phiên)', before: '17 Đạt / 3 Lỗi / 0 Skip', after: '20 Đạt / 0 Lỗi / 0 Skip', note: 'Sửa CM-04 (đổi món), CM-05 (thời tiết), CM-17 (chuyển từ ngoài trời -> trong nhà).' },
    { group: 'CR (Ràng buộc & Xếp hạng)', before: '18 Đạt / 7 Lỗi / 0 Skip', after: '25 Đạt / 0 Lỗi / 0 Skip', note: 'Sửa món cháo/cháo sườn, lọc món không có thật (CR-05), lọc thời tiết mưa (CR-15).' },
    { group: 'GG (Sinh phản hồi bám nguồn)', before: '12 Đạt / 0 Lỗi / 3 Skip', after: '12 Đạt / 0 Lỗi / 3 Skip', note: '12 ca mock check ảo giác ID/giá/rating đạt; 3 ca GG-13..15 skip chờ --live & người chấm.' },
    { group: 'QU (Hiểu truy vấn tự nhiên)', before: '18 Đạt / 7 Lỗi / 0 Skip', after: '25 Đạt / 0 Lỗi / 0 Skip', note: 'Sửa nhận diện món ăn mở và trường weather/setting (QU-05, QU-06, QU-11..15).' },
    { group: 'RT (Truy xuất vector & Tên quán)', before: '14 Đạt / 5 Lỗi / 1 Skip', after: '19 Đạt / 0 Lỗi / 1 Skip', note: 'Thêm khớp tên địa điểm (RT-02, 04, 09, 14) & xử lý no-match RT-20; RT-19 mở chờ nhãn.' },
    { group: 'legacy (Kiểm thử đơn vị/tích hợp)', before: '55 Đạt / 0 Lỗi / 0 Skip', after: '67 Đạt / 0 Lỗi / 0 Skip', note: 'Bổ sung thêm 12 ca hồi quy (+ 31 subtest) ở test_ws3.py & test_query_processor.py.' }
  ],
  metricsCompare: [
    { metric: 'Intent Accuracy (QU)', before: '1,0000', after: '1,0000', delta: '--', meaning: '100% nhận diện đúng ý định (tìm kiếm, làm rõ HUS, reset...).' },
    { metric: 'Entity Accuracy (QU)', before: '0,6316', after: '1,0000', delta: '+0,3684', meaning: 'Từ 63,16% lên 100% trích xuất đúng đồng thời mọi thực thể kỳ vọng.' },
    { metric: 'Precision@5 (12 ca đơn đích)', before: '0,1333', after: '0,2000', delta: '+0,0667 (trần 1/5)', meaning: 'Đạt trần lý thuyết tối đa 1/5 vì mỗi truy vấn chỉ có 1 quán đích trong top 5.' },
    { metric: 'Recall@5 (12 ca đơn đích)', before: '0,6667', after: '1,0000', delta: '+0,3333', meaning: '12/12 quán gọi đích danh đều nằm trong Top-5 kết quả trả về.' },
    { metric: 'NDCG@5 (12 ca đơn đích)', before: '0,5270', after: '0,9692', delta: '+0,4422', meaning: 'Quán đích danh gần như luôn đứng ở hạng 1 hoặc hạng 2.' },
    { metric: 'Constraint Violation Rate (CR)', before: '0,4000', after: '0,0000', delta: '-0,4000', meaning: '40% vi phạm ràng buộc trước đây giảm về 0% tuyệt đối.' },
    { metric: 'No-Match Correctness', before: '0,6667', after: '1,0000', delta: '+0,3333', meaning: 'Khi món/địa điểm không tồn tại, 100% trả lời trung thực không gán bừa.' }
  ]
};
