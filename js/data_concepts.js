// 28 Khái niệm theo đúng thứ tự từ Zero đến Bản chất Toán học & Code của nhóm aespa
window.APP_DATA = window.APP_DATA || {};

window.APP_DATA.conceptStages = [
  { id: 'all', label: 'Tất cả (28 khái niệm)' },
  { id: 'stage1', label: 'Chặng 1: Dữ liệu & Crawler (1–7)' },
  { id: 'stage2', label: 'Chặng 2: Transformer & Embedding (8–13)' },
  { id: 'stage3', label: 'Chặng 3: Vector DB & HNSW (14–17)' },
  { id: 'stage4', label: 'Chặng 4: Modular RAG & NLU (18–21)' },
  { id: 'stage5', label: 'Chặng 5: Ranking, Gemini MoE & Guardrails (22–26)' },
  { id: 'stage6', label: 'Chặng 6: Đánh giá P@5, R@5, NDCG@5 (27–28)' }
];

window.APP_DATA.concepts = [
  // CHẶNG 1
  {
    id: 'c01', order: 1, stage: 'stage1', owner: 'thieu', ownerName: 'Hà Trung Hiếu & Lê Duy Hiếu',
    title: 'HTML DOM & Lazy Loading khi cào web (Web Scraping)',
    oneLiner: 'Trang web hiện đại không hiện hết chữ ngay lúc tải HTML ban đầu mà chỉ đổ thêm nội dung khi người dùng cuộn chuột xuống.',
    beginner: 'Hãy tưởng tượng bạn mở thực đơn điện tử trên bàn: lúc mới mở nó chỉ hiện 5 món đầu; khi bạn kéo ngón tay xuống dưới, nó mới tải tiếp 20 món sau. Nếu dùng công cụ lấy trang thô kiểu cũ (thư viện `requests`), bạn chỉ lấy được cái vỏ rỗng hoặc 5 món đầu. Vì thế cần trình duyệt tự động thật.',
    deep: 'Cây **DOM (Document Object Model)** chỉ hoàn chỉnh sau khi trình duyệt thực thi JavaScript phía client và kích hoạt các sự kiện `scroll` (Lazy Loading). Nếu chỉ gọi HTTP `GET` tĩnh bằng `requests`, nội dung render bất đồng bộ qua XHR/Fetch sẽ bị thiếu hoặc bị tường lửa WAF trả về HTTP 403.',
    codeRef: 'Trong `crawler_1/packages/selenium_handler.py` (`scroll_page` cuộn tối đa 8 vòng, mỗi vòng nghỉ 1s cho đến khi `document.body.scrollHeight` ngừng tăng) và `crawler_2/crawl_category_links.py` (cuộn 1/2 trang và cuối trang, nghỉ 1–3s).',
    probe: 'Thầy hỏi: "Sao không dùng requests + BeautifulSoup cho nhanh mà phải chạy Selenium nặng máy?" -> Trả lời: Vì nhiều trang ẩm thực/du lịch dùng JS render và lazy loading; `requests` không thực thi JS nên DOM bị thiếu phần thân địa điểm.'
  },
  {
    id: 'c02', order: 2, stage: 'stage1', owner: 'thieu', ownerName: 'Hà Trung Hiếu & Lê Duy Hiếu',
    title: 'Selenium WebDriver + BeautifulSoup4 & Giảm thiểu phát hiện Bot',
    oneLiner: 'Selenium đóng vai người dùng thật mở Chrome để lấy toàn bộ HTML đã render, còn BeautifulSoup là cái kìm nhặt đúng dữ liệu từ HTML đó.',
    beginner: 'Selenium giống như người đi lấy sách từ thư viện về bàn (mở trang, chờ tải xong, cuộn xuống cuối). Còn BeautifulSoup giống như cây bút dạ quang lọc ra đúng tên quán dưới các thẻ tiêu đề lớn (`<h2>`, `<h3>`) và bỏ qua quảng cáo.',
    deep: 'Hai lớp kỹ thuật được tách biệt: `Selenium` điều khiển Chrome với `set_page_load_timeout(40)`, `WebDriverWait(driver, 20)` đợi thẻ `body`, tắt cờ `AutomationControlled` (`--disable-blink-features=AutomationControlled`) ở `crawler_1` và gắn `User-Agent` chuẩn Windows 10 ở `crawler_2`. Sau khi lấy `driver.page_source`, `BeautifulSoup(html, "html.parser")` duyệt các heading `h2/h3` và sibling `<p>`, `<ul>`, `<ol>`, sau đó bọc `try/except` cô lập từng URL để 1 trang lỗi không làm sập cả lô 323 URL.',
    codeRef: '`crawler_1/crawl_food_details.py` (298 URL -> 1.375 quán ăn/nước) và `crawler_2/crawl_attraction_details.py` (25 URL -> 317 điểm vui chơi/di tích).',
    probe: 'Thầy hỏi: "Khi trang nguồn thay đổi giao diện HTML thì code crawl có chạy lại được nữa không?" -> Trả lời thẳng thắn: Không ổn định tuyệt đối nếu cấu trúc thẻ `h2/h3` thay đổi; vì vậy nhóm đóng gói sẵn dữ liệu sạch `hanoi_places_cleaned.json` trong repo làm mốc tái tạo chuẩn.'
  },
  {
    id: 'c03', order: 3, stage: 'stage1', owner: 'thieu', ownerName: 'Hà Trung Hiếu',
    title: 'Chuẩn hóa Unicode NFC trong tiếng Việt',
    oneLiner: 'Đưa mọi chữ tiếng Việt về cùng một kiểu gõ/lưu mã chuẩn (NFC) để máy tính không tưởng hai chữ giống hệt mắt người là khác nhau.',
    beginner: 'Cùng một chữ "Hòa" nhưng trong máy tính có 2 cách lưu ngầm: kiểu gõ sẵn dấu (NFC — 1 ký tự) và kiểu gõ chữ "o" + dấu huyền rời (NFD — 2 ký tự). Mắt người nhìn giống hệt nhau, nhưng máy tính so sánh `"Hòa" == "Hòa"` lại ra `False`! Chuẩn hóa NFC gộp hết về 1 chuẩn duy nhất.',
    deep: 'Thực hiện `unicodedata.normalize("NFC", text)` trên toàn bộ văn bản ở tiền xử lý. Nếu không chuẩn hóa NFC, việc đối chiếu regex tên quận (`Hoàn Kiếm`), khử trùng lặp tên quán, và đối chiếu từ khóa món ăn (`phở bò`, `cháo sườn`) sẽ bị trượt một phần dữ liệu đến từ các trang web dùng tổ hợp NFD.',
    codeRef: '`project/preprocessing/preprocess.py` (`clean_text`) chuẩn hóa NFC, dọn khoảng trắng, dấu gạch nối hỏng định dạng và map quận qua `DISTRICT_MAP`.',
    probe: 'Thầy hỏi: "Tiếng Việt cào từ nhiều website dễ bị lỗi gì nhất khi so khớp chuỗi?" -> Trả lời: Lỗi khác dạng mã hóa Unicode NFC vs NFD và sai lệch dấu gạch nối (`–`, `—`, `~`), đã được xử lý trong `clean_text()` và `parse_price()`.'
  },
  {
    id: 'c04', order: 4, stage: 'stage1', owner: 'thieu', ownerName: 'Hà Trung Hiếu',
    title: 'Khử trùng lặp (Deduplication) & Làm giàu Schema 14 trường',
    oneLiner: 'Gộp 2 nguồn dữ liệu khác nhau (9 trường thô), xóa quán bị trùng và bổ sung 5 trường mới thành đúng 1.691 địa điểm chuẩn 14 trường.',
    beginner: 'Hai bạn cào dữ liệu từ 2 nhánh có thể vô tình cào trúng cùng một địa điểm. Bước tiền xử lý giống người kiểm kho: đối chiếu cặp (Tên quán + Quận), gạt bỏ 1 bản trùng trong 1.692 bản ghi để còn 1.691 quán duy nhất, rồi điền thêm mã nhóm, địa chỉ chuẩn, tọa độ ước lượng và từ khóa `tags`.',
    deep: 'Dùng `build_dedup_key` chuẩn hóa tên không dấu + tên quận để khử trùng lặp (1.375 + 317 = 1.692 -> 1.691 bản ghi, đánh mã `hn_loc_001`..`hn_loc_1691`). Bổ sung từ 9 trường thô lên 14 trường: thêm `category_code` (7 mã), `address`, `latitude`, `longitude`, `tags`. Lưu ý: tọa độ tra từ `KNOWN_LOCATION_COORDINATES` hoặc `DISTRICT_CENTROIDS` kèm `_deterministic_offset`.',
    codeRef: '`project/preprocessing/preprocess.py` xuất ra `project/bot/data/hanoi_places_cleaned.json`.',
    probe: 'Thầy hỏi: "Tại sao có latitude/longitude trong JSON mà báo cáo vẫn nói chưa tính được khoảng cách?" -> Trả lời: Vì tọa độ phần lớn lấy theo tâm phố hoặc tâm quận (`DISTRICT_CENTROIDS`) để minh họa vị trí, chưa đo GPS thực địa nên ở `data_loader.py` nhóm chủ động đặt `coordinates_verified = False`.'
  },
  {
    id: 'c05', order: 5, stage: 'stage1', owner: 'binh', ownerName: 'Lê Phú Bình',
    title: 'Immutable Dataclass (`frozen=True`) & Tách RawPlace vs Place suy luận',
    oneLiner: 'Khóa cứng dữ liệu gốc không cho phép code chạy qua sửa bậy, còn mọi thứ tự tính thêm (giá tách số, mã danh mục sửa lại) được để ở vỏ bọc bên ngoài.',
    beginner: 'Hãy tưởng tượng dữ liệu gốc là bản gốc giấy khai sinh đặt trong hộp kính khóa chặt (`RawPlace` với `frozen=True`). Mọi thông tin bạn tự phân tích thêm như mức giá Min–Max hay cảnh báo "địa chỉ thiếu số nhà" được ghi vào tờ giấy đính kèm bên ngoài (`Place`), tuyệt đối không tẩy xóa lên giấy khai sinh gốc.',
    deep: 'Trong `schemas.py`, cả `RawPlace`, `PriceInfo`, `DataQuality`, `Place`, `SearchRequest` đều dùng `@dataclass(frozen=True)`. Điều này đảm bảo tính bất biến (immutability): khi nhiều hàm hay nhiều luồng truy xuất đọc cùng `places_map`, không một bước xếp hạng hay hậu xử lý nào có thể vô tình làm biến đổi dữ liệu gốc, đồng thời dễ kiểm chứng hợp đồng (`test_contracts.py`).',
    codeRef: '`project/bot/src/chatbot/schemas.py` định nghĩa `RawPlace.from_dict()`, `PriceInfo`, `DataQuality`, `Place`.',
    probe: 'Thầy hỏi: "Tại sao trong hệ thống lại có cả `category_code` lẫn `normalized_category_code`?" -> Trả lời: Để tôn trọng dữ liệu nguồn trong `RawPlace.category_code` (không bịa lại gốc) và tách rạch ròi kết quả sửa 17 xung đột thể loại sang `Place.normalized_category_code`.'
  },
  {
    id: 'c06', order: 6, stage: 'stage1', owner: 'binh', ownerName: 'Lê Phú Bình',
    title: 'Phân tích giá (`parse_price`) & Đánh giá chất lượng dữ liệu (`assess_quality`)',
    oneLiner: 'Chuyển chữ kiểu "30k - 50k" hay "Miễn phí" thành con số nguyên để máy so sánh được, đồng thời gắn nhãn rõ chỗ nào dữ liệu gốc bị thiếu hoặc nhầm.',
    beginner: 'Máy tính không biết "50k" nhỏ hơn "100.000đ" nếu chỉ nhìn mặt chữ. `parse_price` đổi tất cả về số VND (50000 và 100000). Còn `assess_quality` giống bác sĩ khám sức khỏe cho 1.691 bản ghi: phát hiện 17 quán ăn ở phố "Chùa Láng" bị gắn nhầm thành chùa (`tam-linh`) và đánh dấu 776 quán chỉ có địa chỉ chung chung ở cấp quận.',
    deep: '`parse_price` đưa toàn bộ 1.691/1.691 mục về `status="parsed"` với 5 dạng: miễn phí (`0..0`: 235), mở cận trên (`min>0, max=None`: 28), giá cố định (`min==max>0`: 63), khoảng giá (`min<max`: 1.365) và mở cận dưới. `assess_quality` phân địa chỉ thành 4 mức (`district_only`: 776, `unknown`: 487, `area`: 288, `street_or_specific`: 140), gắn `category_conflict=True` cho 17 mục (1,01%) và luôn giữ `coordinates_verified=False`.',
    codeRef: '`project/bot/src/chatbot/data_loader.py` (`parse_price`, `assess_quality`, `normalize_category`).',
    probe: 'Thầy hỏi: "17 xung đột thể loại là gì? Xử lý thế nào?" -> Trả lời: Là các quán ăn/quán nước có tên phố chứa chữ tâm linh ("Chùa Láng", "Chùa Bộc"...) bị gán nhầm `category_code="tam-linh"` hoặc ngược lại; `normalize_category()` chuẩn hóa lại về `an-uong`/`ca-phe`, `Recommender` áp dụng hệ số phạt `x 0.95`.'
  },
  {
    id: 'c07', order: 7, stage: 'stage1', owner: 'huan', ownerName: 'Phạm Ngọc Huân',
    title: 'Dấu vân tay Dữ liệu SHA-256 (`dataset_fingerprint`)',
    oneLiner: 'Mã băm 16 ký tự duy nhất đại diện cho toàn bộ 1.691 địa điểm, giúp phát hiện ngay lập tức nếu file JSON đã đổi mà ChromaDB chưa index lại.',
    beginner: 'Giống như dấu vân tay người: chỉ cần sửa 1 chữ cái hay đổi giá 1 quán trong file JSON 1.691 địa điểm, mã SHA-256 sẽ đổi thành một chuỗi hoàn toàn khác. Khi bật web, máy chủ so vân tay của file JSON với vân tay lưu trong ChromaDB; nếu lệch nhau là báo lỗi ngay thay vì chạy nhầm dữ liệu cũ.',
    deep: 'Hàm `compute_dataset_fingerprint(places)` sắp xếp `places` theo `p.source.id`, chuyển toàn bộ `asdict(p)` thành JSON chuẩn tắc không khoảng trắng (`separators=(",", ":")`, `sort_keys=True`), băm SHA-256 và lấy 16 ký tự hex đầu tiên. Kết hợp kiểm tra `model`, `dimension=384`, `normalized=True`, `document_version`, `hnsw:space="cosine"` tại `LazyRetriever.checked_manager()`.',
    codeRef: '`chroma_manager.py` (`compute_dataset_fingerprint`), `scripts/index_data.py`, `chat_service.py` (`checked_manager`).',
    probe: 'Thầy hỏi: "Nếu sửa 1 quán trong JSON mà quên chạy `index_data.py` thì web có tự sửa hay trả sai kết quả không?" -> Trả lời: Web không tự dựng lại index lúc khởi động (đúng hợp đồng `CONTRACTS.md`), mà `checked_manager()` phát hiện lệch `dataset_fingerprint` và trả HTTP 503 `IndexUnavailable` để bảo vệ tính nhất quán.'
  },

  // CHẶNG 2
  {
    id: 'c08', order: 8, stage: 'stage2', owner: 'huan', ownerName: 'Phạm Ngọc Huân',
    title: 'Nhúng văn bản (Text Embedding) là gì?',
    oneLiner: 'Biến một câu chữ thành một dãy 384 con số thực sao cho hai câu đồng nghĩa có hai dãy số nằm gần nhau trong không gian.',
    beginner: 'Máy tính không đọc được cảm xúc hay nghĩa của chữ "yên tĩnh để học bài". Embedding giống như việc chấm điểm một địa điểm theo 384 khía cạnh ẩn (mức độ ồn, giá rẻ hay đắt, đồ ăn hay đồ uống, cổ kính hay hiện đại...). Khi người dùng gõ "chỗ ngồi đọc sách đỡ ồn", câu hỏi cũng được quy ra 384 con số đó để so xem gần điểm nào nhất.',
    deep: 'Là ánh xạ liên tục $f_\\theta : \\mathcal{T} \\rightarrow \\mathbb{R}^d$ với $d = 384$ từ không gian chuỗi rời rạc sang không gian vector liên tục. Nhờ đó khắc phục hoàn toàn điểm yếu của tìm kiếm từ khóa (keyword matching) khi người dùng không gõ trúng từng chữ trong mô tả quán.',
    codeRef: '`project/bot/src/chatbot/embedding.py` sử dụng `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2`.',
    probe: 'Thầy hỏi: "Tại sao hệ thống cần Embedding nếu đã có bộ lọc `QueryProcessor`?" -> Trả lời: `QueryProcessor` bắt tốt ràng buộc cứng (quận, giá, món), còn Embedding bắt được ngữ cảnh mô tả tự nhiên mềm mại (như "không gian chill cuối tuần", "trầm lắng làm việc") mà từ khóa cứng dễ bỏ sót.'
  },
  {
    id: 'c09', order: 9, stage: 'stage2', owner: 'binh', ownerName: 'Lê Phú Bình',
    title: 'Kiến trúc Transformer (Nền tảng của cả MiniLM & Gemini)',
    oneLiner: 'Kiến trúc mạng nơ-ron xử lý song song toàn bộ các từ trong câu cùng lúc thay vì đọc tuần tự từng chữ như RNN/LSTM.',
    beginner: 'Các mạng cũ (RNN/LSTM) đọc câu như đọc qua lỗ khóa: đọc chữ thứ 1, nhớ lại một ít, sang chữ thứ 2... đến chữ thứ 50 là quên mất chữ đầu. Transformer (2017) giống như đặt cả trang giấy lên bàn: mọi từ nhìn thấy nhau ngay lập tức trong một lần tính toán nhờ cơ chế tự chú ý (Self-Attention).',
    deep: 'Chuỗi token đầu vào $x_1, \\dots, x_n$ qua lớp nhúng và mã hóa vị trí tạo ma trận $E = [e_1, \\dots, e_n] \\in \\mathbb{R}^{n \\times d_{\\text{model}}}$, đi qua các block xếp chồng gồm **Self-Attention** và **Feed-Forward Network (FFN)** hai lớp $\\text{FFN}(x) = \\max(0, xW_1 + b_1)W_2 + b_2$. MiniLM-L12-v2 là nhánh Encoder 12 tầng; Gemini là nhánh Decoder sinh văn bản hiện đại.',
    codeRef: 'Lý thuyết nền tảng tại Chương 2 `report/main-vi.tex` (trích dẫn Vaswani et al., 2017).',
    probe: 'Thầy hỏi: "Điểm đột phá lớn nhất của Transformer so với RNN/LSTM là gì?" -> Trả lời: Loại bỏ tính tuần tự của trạng thái ẩn, cho phép tính song song toàn chuỗi và mọi token kết nối trực tiếp với nhau với độ dài đường đi $O(1)$ qua Self-Attention.'
  },
  {
    id: 'c10', order: 10, stage: 'stage2', owner: 'binh', ownerName: 'Lê Phú Bình',
    title: 'Cơ chế Scaled Dot-Product Self-Attention ($Q, K, V$)',
    oneLiner: 'Mỗi từ phát ra câu hỏi (Query) để so khớp với nhãn (Key) của mọi từ khác trong câu, rồi gom thông tin (Value) theo tỷ lệ liên quan.',
    beginner: 'Trong câu *"Tìm quán cà phê yên tĩnh ở Cầu Giấy"*, chữ *"yên tĩnh"* đi tìm hiểu xem nó bổ nghĩa cho cái gì: nó hỏi mọi từ khác (Query), thấy chữ *"quán cà phê"* khớp nhất (Key) nên hút mạnh thông tin từ *"quán cà phê"* (Value) vào bản thân mình để hiểu ngữ cảnh đầy đủ.',
    deep: 'Chiếu ma trận đầu vào $E$ thành $Q = E W_Q$, $K = E W_K$, $V = E W_V$. Điểm tương hợp giữa token $i$ và $j$ tính theo: $$\\text{Attention}(Q,K,V) = \\text{softmax}\\!\\left(\\frac{Q K^\\top}{\\sqrt{d_k}}\\right) V$$ Việc chia cho $\\sqrt{d_k}$ giữ phương sai của tích vô hướng ở mức 1 (tránh khi $d_k$ lớn làm $Q K^\\top$ quá lớn đẩy Softmax vào vùng bão hòa có gradient $\\approx 0$).',
    codeRef: 'Mục 2.2.1 trong `report/main-vi.tex` & Simulator 4 ở Học phần 04 của web này.',
    probe: 'Thầy rất hay hỏi: "TẠI SAO trong công thức Self-Attention lại phải chia cho căn bậc hai của $d_k$ ($\\sqrt{d_k}$)?" -> Trả lời: Nếu mỗi phần tử của $q, k$ có trung bình 0 và phương sai 1, tổng $d_k$ tích số có phương sai bằng $d_k$. Khi $d_k$ lớn, các giá trị đẩy ra quá xa khiến Softmax nghiêng hẳn về 1 điểm (one-hot) và gradient bị triệt tiêu (vanishing gradient). Chia $\\sqrt{d_k}$ đưa phương sai về đúng 1.'
  },
  {
    id: 'c11', order: 11, stage: 'stage2', owner: 'binh', ownerName: 'Lê Phú Bình',
    title: 'Multi-Head Attention, Residual Connection & Layer Normalization',
    oneLiner: 'Nhiều đầu chú ý học song song nhiều kiểu quan hệ khác nhau, cộng nối tắt chống mất tín hiệu và chuẩn hóa số liệu để mạng sâu học ổn định.',
    beginner: 'Một người đọc câu chỉ để ý ngữ pháp, người khác để ý địa điểm, người khác để ý giá tiền — **Multi-Head Attention** dùng nhiều "đầu đọc" song song như vậy rồi gộp kết quả lại. **Residual Connection** giống như giữ lại bản ghi gốc cộng thẳng vào kết quả xử lý để qua 12 tầng không bị tam sao thất bản. **LayerNorm** giữ các con số ở thang đo đồng đều để mạng không bị "sốc số".',
    deep: 'Multi-Head: $\\text{MultiHead}(Q,K,V) = \\text{Concat}(\\text{head}_1,\\dots,\\text{head}_h)W_O$ với $d_k = d_{\\text{model}}/h$. Kết nối thặng dư và chuẩn hóa tầng: $$\\mathrm{Output}_i = \\gamma \\cdot \\frac{[x_i + \\mathrm{SubLayer}(x)_i] - \\mu}{\\sqrt{\\sigma^2 + \\epsilon}} + \\beta$$ trong đó $\\mu, \\sigma^2$ tính trực tiếp trên $d$ chiều của vector từng token (khác với BatchNorm tính theo lô).',
    codeRef: 'Mục 2.2.1 `report/main-vi.tex` (Hình `fig:multihead_attention` & `fig:residual_connection`).',
    probe: 'Thầy hỏi: "Tại sao NLP/Transformer dùng LayerNorm mà không dùng BatchNorm như CNN ảnh?" -> Trả lời: Vì độ dài câu văn bản thay đổi liên tục và kích thước batch ở NLP có thể nhỏ; LayerNorm chuẩn hóa độc lập theo chiều đặc trưng $d$ của từng token nên không phụ thuộc batch size hay câu dài/ngắn.'
  },
  {
    id: 'c12', order: 12, stage: 'stage2', owner: 'huan', ownerName: 'Phạm Ngọc Huân',
    title: 'Sentence-BERT (SBERT Bi-Encoder) vs Cross-Encoder',
    oneLiner: 'Bi-Encoder tính trước vector cho 1.691 quán một lần rồi cất đi; khi người dùng hỏi chỉ cần mã hóa đúng 1 câu hỏi thay vì chạy lại mạng 1.691 lần.',
    beginner: 'Cross-Encoder giống như phải lấy 1.691 tờ hồ sơ quán ăn, ghép từng tờ với câu hỏi rồi đọc lại từ đầu cả 1.691 cặp mỗi khi có người hỏi — cực kỳ chậm! Còn **SBERT Bi-Encoder** chấm điểm 1.691 quán thành 1.691 tọa độ từ đêm hôm trước (lúc chạy `index_data.py`). Lúc user hỏi chỉ cần đổi 1 câu hỏi thành tọa độ rồi đo khoảng cách — mất vài mili-giây!',
    deep: 'BERT nguyên bản không thiết kế để tạo sentence embedding tốt (nếu chỉ lấy vector `[CLS]` hay mean pooling thô thường cho độ tương đồng kém cả GloVe). **SBERT (Reimers & Gurevych, 2019)** huấn luyện kiến trúc Siamese / Bi-Encoder kết hợp **Mean Pooling** trên các token đầu ra để đẩy câu đồng nghĩa lại gần nhau theo chuẩn cosine. Độ phức tạp lúc truy vấn giảm từ $O(N)$ lần forward Transformer xuống $O(1)$ lần forward cho câu query + tìm kiếm ANN.',
    codeRef: '`embedding.py` (`EmbeddingManager`, `encode`, `encode_query`).',
    probe: 'Thầy hỏi: "Tại sao lại chọn Bi-Encoder thay vì Cross-Encoder trong dự án?" -> Trả lời: Vì hệ thống phục vụ chat web thời gian thực trên 1.691 địa điểm với CPU; Cross-Encoder đòi hỏi chạy mô hình Transformer 1.691 lần (hoặc 50 lần) cho mỗi truy vấn, gây độ trễ hàng giây, trong khi Bi-Encoder cho phép tính trước toàn bộ vector trong ChromaDB và truy vấn dưới vài chục mili-giây.'
  },
  {
    id: 'c13', order: 13, stage: 'stage2', owner: 'huan', ownerName: 'Phạm Ngọc Huân',
    title: 'Mô hình `paraphrase-multilingual-MiniLM-L12-v2` & Chuẩn hóa $L_2$',
    oneLiner: 'Mô hình Transformer 12 tầng gọn nhẹ hỗ trợ trực tiếp tiếng Việt (50+ ngôn ngữ), xuất ra vector 384 chiều được co về độ dài đúng bằng 1.',
    beginner: 'Thay vì dịch câu tiếng Việt sang tiếng Anh (dễ dịch sai kiểu "bún chả" hay "phố cổ"), mô hình đa ngôn ngữ này hiểu thẳng tiếng Việt và chạy êm trên CPU laptop mà không cần card đồ họa đắt tiền. Chuẩn hóa $L_2$ giống như đặt mọi địa điểm lên bề mặt một quả cầu bán kính bằng 1 để chỉ so sánh hướng (góc) chứ không bị lệch vì quán viết dài hay viết ngắn.',
    deep: 'Mỗi vector $v \\in \\mathbb{R}^{384}$ được bật `normalize_embeddings=True` sao cho chuẩn Euclid $\\|v\\|_2 = \\sqrt{\\sum_{i=1}^{384} v_i^2} = 1$. Khi đó mọi vector đều nằm trên siêu mặt cầu đơn vị $S^{383} \\subset \\mathbb{R}^{384}$. Lợi ích toán học: $\\text{cosine}(u, v) = \\frac{u \\cdot v}{\\|u\\|_2 \\|v\\|_2} = u \\cdot v$ (chỉ cần phép nhân tích vô hướng rất nhanh).',
    codeRef: '`config.py` (`EMBEDDING_MODEL`), `embedding.py` (`model.encode(..., normalize_embeddings=True)`).',
    probe: 'Thầy hỏi: "Tại sao lại bật `normalize_embeddings=True` ($L_2$-normalize)?" -> Trả lời: Để mọi vector có độ dài đơn vị bằng 1, loại bỏ nhiễu độ dài văn bản, và giúp phép tính độ tương đồng cosine rút gọn thành tích vô hướng $u \\cdot v$ cực nhanh.'
  },

  // CHẶNG 3
  {
    id: 'c14', order: 14, stage: 'stage3', owner: 'huan', ownerName: 'Phạm Ngọc Huân',
    title: 'Độ tương đồng Cosine & Khoảng cách Cosine ($d_{\\text{cosine}} \\rightarrow S_{\\text{sem}}$)',
    oneLiner: 'Đo góc lệch giữa vector câu hỏi và vector địa điểm, rồi đổi thành điểm ngữ nghĩa từ 0 đến 1 (càng gần 1 càng giống ý nhau).',
    beginner: 'Hai mũi tên chỉ về cùng một hướng có góc $0^\\circ$ ($\\cos 0^\\circ = 1$), tức giống nhau 100%, khoảng cách bằng 0. Hai mũi tên vuông góc ($90^\\circ$) là không liên quan ($\\cos 90^\\circ = 0$). ChromaDB trả về *khoảng cách* (càng nhỏ càng tốt), nên code của nhóm lấy $1 - \\text{khoảng cách}$ và kẹp trong $[0, 1]$ để thành *điểm số* (càng lớn càng tốt).',
    deep: 'Định nghĩa: $\\text{cosine}(u,v) = \\frac{u \\cdot v}{\\|u\\|\\|v\\|} \\in [-1, 1]$. ChromaDB cấu hình `hnsw:space="cosine"` trả về khoảng cách $d_{\\text{cosine}} = 1 - \\text{cosine}(u,v) \\in [0, 2]$. Trong `ChromaManager.search()`, điểm ngữ nghĩa được quy đổi: $$S_{\\text{sem}} = \\max\\big(0.0, \\min(1.0, 1.0 - d_{\\text{cosine}})\\big) \\in [0, 1]$$ Lưu ý theo `CONTRACTS.md`: $S_{\\text{sem}}$ là điểm tương đồng bị chặn ngưỡng, KHÔNG phải xác suất.',
    codeRef: '`chroma_manager.py` dòng 182 (`semantic_score = max(0.0, min(1.0, 1.0 - float(dist)))`).',
    probe: 'Thầy hỏi: "Nếu 2 vector đã chuẩn hóa $L_2$, khoảng cách Euclid bình phương $\\|u-v\\|_2^2$ liên hệ gì với khoảng cách Cosine? Và tại sao `ChromaManager` phải dùng `max(0, min(1, 1 - dist))`?" -> Trả lời: $\\|u-v\\|_2^2 = \\|u\\|_2^2 + \\|v\\|_2^2 - 2u\\cdot v = 2(1 - \\cos\\theta) = 2 d_{\\text{cosine}}$, nên xếp hạng theo L2 và Cosine là tương đương nhau khi đã chuẩn hóa $L_2$! Còn `clamp [0,1]` để loại các giá trị $\\cos < 0$ (ngược hướng, $d_{\\text{cosine}} > 1$) hoặc sai số dấu phẩy động kiểu $1.0000001$, đảm bảo thỏa mãn hợp đồng `validate_score()`.'
  },
  {
    id: 'c15', order: 15, stage: 'stage3', owner: 'huan', ownerName: 'Phạm Ngọc Huân',
    title: 'Exact Nearest Neighbor vs Approximate Nearest Neighbor (ANN)',
    oneLiner: 'Thay vì đi đo khoảng cách với từng địa điểm một (chậm khi dữ liệu lớn), ANN chấp nhận tìm "xấp xỉ" đúng 99% nhưng nhanh gấp hàng chục lần.',
    beginner: 'Tìm chính xác (Exact) giống như muốn tìm người giống bạn nhất trong một sân vận động 1 triệu người bằng cách đi bắt tay đo chiều cao từng người một ($O(N \\cdot d)$). Còn ANN giống như hỏi nhanh người gác cổng theo từng khu vực: có thể bỏ sót 1 người ở góc xa nhưng chỉ cần hỏi 20 người là tìm trúng ngay.',
    deep: 'Tìm chính xác tốn $O(N \\cdot d)$ phép nhân dấu phẩy động cho mỗi lượt chat. Các cơ sở dữ liệu vector dùng thuật toán ANN (như HNSW, IVF, PQ) để đạt độ phức tạp tiệm cận logarit $O(\\log N)$ mà vẫn duy trì tỷ lệ Recall cực cao.',
    codeRef: 'Mục 2.2.3 `report/main-vi.tex` và cấu hình mặc định trong `ChromaDB`.',
    probe: 'Thầy hỏi: "1.691 địa điểm thực ra khá nhỏ để brute-force Exact Search trên RAM, sao vẫn dùng ChromaDB + HNSW?" -> Trả lời: Thứ nhất, ChromaDB hỗ trợ kết hợp lọc metadata (`where`) và lưu trữ bền vững trên đĩa (`PersistentClient`) tách rời RAM ứng dụng; thứ hai, kiến trúc HNSW sẵn sàng mở rộng lên hàng chục/trăm nghìn địa điểm mà không cần viết lại tầng truy xuất.'
  },
  {
    id: 'c16', order: 16, stage: 'stage3', owner: 'huan', ownerName: 'Phạm Ngọc Huân',
    title: 'Thuật toán đồ thị HNSW vs IVF và Product Quantization (PQ)',
    oneLiner: 'HNSW dựng mạng lưới đường cao tốc nhiều tầng để nhảy bước lớn từ tầng trên xuống tầng đáy tìm đúng lân cận mà không làm méo vector gốc.',
    beginner: 'Hãy tưởng tượng đi từ Hà Nội tới một ngõ nhỏ ở TP.HCM: Tầng trên cùng là mạng lưới máy bay (nhảy 1 bước vài trăm km vào đúng thành phố); Tầng giữa là đường quốc lộ (tới đúng quận); Tầng đáy là từng con ngõ nhỏ (tìm đúng số nhà). Đó chính là **HNSW**!',
    deep: '- **HNSW (Hierarchical Navigable Small World)**: Đồ thị nhiều tầng skip-list + small-world; tìm tham lam từ trên xuống đạt $O(\\log N)$, recall rất cao, không cần huấn luyện phân cụm trước.\n- **IVF (Inverted File Index)**: Dùng $k$-means chia không gian thành $K$ cụm; nhanh nhưng dễ mất láng giềng nằm ở ranh giới cụm.\n- **PQ (Product Quantization)**: Cắt vector thành các đoạn con rồi lượng tử hóa nén RAM; phù hợp hàng triệu vector nhưng gây sai số mất mát.\n-> Với 1.691 vector 384 chiều, ChromaDB dùng HNSW nguyên bản giúp vừa nhanh vài chục ms vừa không mất chính xác.',
    codeRef: '`chroma_manager.py` thiết lập `metadata={"hnsw:space": "cosine"}`.',
    probe: 'Thầy hỏi: "So sánh HNSW với IVF và PQ? Khi nào phải dùng PQ?" -> Trả lời: HNSW là chỉ mục đồ thị phân cấp có recall cao và truy vấn $O(\\log N)$ nhưng tốn RAM lưu cạnh đồ thị; IVF dựa trên phân cụm $k$-means dễ rớt điểm ở biên cụm; PQ nén vector theo codebook làm giảm kích thước bộ nhớ khi dữ liệu lên tới hàng triệu-tỷ vector, đánh đổi bằng sai số lượng tử hóa.'
  },
  {
    id: 'c17', order: 17, stage: 'stage3', owner: 'huan', ownerName: 'Phạm Ngọc Huân',
    title: 'Chiến lược Chunking "1 Địa Điểm = 1 Document Chunk" & Điểm yếu cần vá',
    oneLiner: 'Mỗi quán được gói trọn thành 1 đoạn văn bản thống nhất gồm đủ tên, loại, quận, mô tả, giá — nhưng nhược điểm là tên quán dễ bị chìm nếu mô tả quá dài.',
    beginner: 'Nếu cắt một quán ăn thành 3 mảnh rời (mảnh 1 ghi tên, mảnh 2 ghi mô tả, mảnh 3 ghi địa chỉ), lúc bạn hỏi *"cafe yên tĩnh ở Đống Đa"*, mảnh mô tả *"yên tĩnh"* lại không biết quán đó ở Đống Đa! Gói chung 1 quán vào 1 chunk giúp thông tin không bị đứt lìa.',
    deep: 'Hàm `build_document_text(place)` ghép 9 phần (`Địa điểm`, `Thể loại`, `Khu vực`, `Địa chỉ`, `Mô tả`, `Phù hợp`, `Thời tiết`, `Đặc điểm tags`, `Khoảng giá`) vào đúng 1 chunk khớp 1-1 với `id` (`hn_loc_xxx`).\n**Giới hạn phát hiện ở Baseline**: Khi đoạn `Mô tả` dài chứa nhiều từ chung chung, tỷ trọng tín hiệu của **Tên quán** ở đầu chuỗi bị loãng trong vector 384 chiều, khiến tìm kiếm đích danh (*"Văn Miếu Quốc Tử Giám"*, *"Phở Gia Truyền Bát Đàn"*) rớt khỏi Top-5! Vì vậy `Retriever` bổ sung nhánh **Exact Lexical Match** quét tên >= 3 âm tiết để đẩy thẳng lên đầu.',
    codeRef: '`embedding.py` (`build_document_text`) & `retriever.py` dòng 177–196 (nhánh `exact` venue name match).',
    probe: 'Thầy hỏi: "Nếu mô tả quán rất dài, làm sao đảm bảo người dùng gõ đúng tên quán đó nó không bị chìm?" -> Trả lời: Nhóm giải quyết bằng Truy xuất lai trong `retriever.py`: ngoài Vector Top-K, hệ thống tách biến thể tên địa điểm (từ 3 từ trở lên) so khớp trực tiếp với truy vấn, gán nhãn `"Khớp tên địa điểm"` và đưa lên đầu danh sách trả về.'
  },

  // CHẶNG 4
  {
    id: 'c18', order: 18, stage: 'stage4', owner: 'binh', ownerName: 'Lê Phú Bình',
    title: 'LLM thuần túy và Bệnh Ảo Giác (Hallucination)',
    oneLiner: 'LLM thực chất là cỗ máy đoán chữ tiếp theo có xác suất cao nhất nên khi không biết sự thật về quán ở Hà Nội, nó sẽ "chém gió" nghe rất mượt nhưng sai.',
    beginner: 'LLM giống một sinh viên văn chương rất giỏi nói trôi chảy: nếu hỏi một quán phở nhỏ trong ngõ ở Cầu Giấy mà nó không học kỹ, nó không chịu nhận "em không biết" mà dễ ghép tên một con phố nổi tiếng với một mức giá nghe hợp lý thành một quán... không hề tồn tại.',
    deep: 'Ba dạng lỗi khi dùng LLM thuần hoặc RAG thô: (1) **Retrieval failure**: kéo nhầm quán sai quận hoặc sót tên riêng; (2) **Constraint violation**: trả về quán đắt hơn ngân sách hoặc quán ngừng bán món đang tìm; (3) **Over-generation**: LLM tự thêm giá tiền, đánh giá 4.8/5 sao, hoặc suy đoán "chúc hai bạn hẹn hò vui vẻ" dù người dùng đi một mình.',
    codeRef: 'Mục 2.2.4 `report/main-vi.tex` và cơ chế chặn tại `chatbot.py` dòng 301–392.',
    probe: 'Thầy hỏi: "Kể tên 3 dạng lỗi hay gặp nhất của hệ thống RAG và cách nhóm chặn từng lỗi?" -> Trả lời: Retrieval failure (chặn bằng lọc where + exact venue match), Constraint violation (chặn bằng `_eligible` & `Recommender`), Over-generation (chặn bằng `_validate_generation` + Regex giá/rating/nhóm người + Fallback).'
  },
  {
    id: 'c19', order: 19, stage: 'stage4', owner: 'binh', ownerName: 'Lê Phú Bình',
    title: 'Naive RAG vs Modular RAG có Reranking & Guardrails (Hệ thống của nhóm)',
    oneLiner: 'Naive RAG chỉ làm 3 bước ngây thơ (Embed -> Top-K -> Đưa LLM); Modular RAG của nhóm lắp thêm não hiểu tiếng Việt, bộ lọc thép, xếp hạng lại và trọng tài hậu kiểm.',
    beginner: 'Naive RAG như bảo nhân viên: "Cầm câu hỏi chạy ra kho nhặt đại 5 quyển sách na ná rồi tóm tắt cho khách" — rất dễ nhặt nhầm sách quá đắt tiền hoặc sách hết hạn. Modular RAG của nhóm chia làm 4 tổ chuyên nghiệp: Tổ Hiểu Câu Hỏi -> Tổ Tìm Kiếm 2 Nhánh -> Tổ Lọc Thép & Chấm Điểm -> Tổ Viết Văn & Kiểm Duyệt.',
    deep: 'Kiến trúc nhóm thuộc **Reranking & Guardrailed Modular RAG**: bổ sung `QueryProcessor` (quản lý trạng thái đa lượt `QueryUpdate`), `Retriever` (hybrid vector + metadata + exact match), `Chatbot._eligible` (lọc cứng tại biên), `Recommender` (xếp hạng đa nhân tố thích ứng), `Prompts` (JSON schema), `_validate_generation` (chặn sai lệch) và `_fallback_answer` (dự phòng tất định).',
    codeRef: '`chatbot.py` là nhạc trưởng điều phối toàn bộ các module trên.',
    probe: 'Thầy hỏi: "Điều gì chứng minh hệ thống này là Modular RAG chứ không phải Naive RAG?" -> Trả lời: Có tách module hiểu truy vấn & state (`QueryProcessor`), truy xuất lai có nới lỏng có kiểm soát (`Retriever`), tầng lọc & xếp hạng lại độc lập (`_eligible` + `Recommender`) và tầng kiểm chứng + fallback sau LLM.'
  },
  {
    id: 'c20', order: 20, stage: 'stage4', owner: 'binh', ownerName: 'Lê Phú Bình',
    title: 'NLU Tất Định (`QueryProcessor`) vs Nhờ LLM trích xuất câu hỏi',
    oneLiner: 'Dùng thuật toán Python + Regex phân tích câu hỏi tiếng Việt ngay trên CPU (tốn < 1 ms, miễn phí, ổn định 100%) thay vì tốn thêm 1 lần gọi Gemini.',
    beginner: 'Nếu mỗi câu hỏi phải gọi Gemini 2 lần (Lần 1: dịch câu hỏi ra bộ lọc; Lần 2: viết câu trả lời), hệ thống sẽ chậm gấp đôi, tốn tiền gấp đôi và đôi khi lần 1 Gemini trả sai định dạng làm sập luôn tìm kiếm! Vì thế nhóm viết bộ hiểu câu hỏi bằng Python chạy tức thì trong nháy mắt.',
    deep: '`QueryProcessor.process` xử lý có thứ tự chặt chẽ: (1) Reset hội thoại; (2) Kiểm tra nhập nhằng **HUS** (19 Lê Thánh Tông vs 334 Nguyễn Trãi); (3) Tách danh mục, quận/địa danh (ưu tiên khớp dài nhất & xử lý câu chuyển quận kiểu *"từ Đống Đa sang Cầu Giấy"*), món ăn, hoạt động, xung đột với UI filter; (4) Trích xuất khoảng ngân sách (`budget_min`, `budget_max`, `budget_exclusive` cho chữ "dưới X"), sở thích tăng/giảm (`added_prefs, removed_prefs`), thời tiết, `setting`, `party_size`; (5) Xuất `QueryUpdate` cập nhật `ConversationState`.',
    codeRef: '`project/bot/src/chatbot/query_processor.py` (711 dòng) & `CONTRACTS.md` (hàm `gemini_client.extract_query` vẫn giữ ở hợp đồng nhưng runtime dùng `QueryProcessor` tất định).',
    probe: 'Thầy hỏi: "Nhược điểm của Rule-based NLU (`QueryProcessor`) là gì? Khi nào nó bị hụt?" -> Trả lời trung thực (có ghi trong Báo cáo Mục 4.2.5): Nếu người dùng hỏi ẩn dụ quá xa mẫu câu tiếng Việt, viết tắt teencode lạ, hoặc tên quán ngắn dưới 3 âm tiết không có trong mô tả thì rule có thể hụt; tuy nhiên trên miền địa điểm Hà Nội chuẩn, nó đạt 100% ở 25 ca QU và chạy 0ms.'
  },
  {
    id: 'c21', order: 21, stage: 'stage4', owner: 'binh', ownerName: 'Lê Phú Bình',
    title: 'Khử nhiễu Địa danh & Nhận diện Món ăn mở kèm Phủ định (`menu.py`)',
    oneLiner: 'Biết "Chùa Láng" là tên phố chứ không phải đi lễ chùa, biết "Hàng Cháo" không phải ăn cháo, và loại ngay quán ghi "đã ngừng bán cháo".',
    beginner: 'Một lỗi kinh điển của bot ngây thơ: khách hỏi *"Tìm quán ăn ở Chùa Láng"*, bot thấy chữ *"Chùa"* tưởng khách muốn đi chùa (`tam-linh`)! Hay khách hỏi *"ăn cháo ở Hàng Cháo"*, bot thấy chữ *"Cháo"* ở tên phố tưởng tên món ăn! Nhóm đặt một bước "tẩy nhiễu tên phố" trước khi tìm danh mục và món ăn.',
    deep: '- `_strip_category_false_positives` xóa tạm `LOCATION_NAMES_WITH_CATEGORY_WORDS` (`chùa láng`, `chùa bộc`, `chùa hà`, `tây hồ`, `hồ tùng mậu`, `hàng cháo`, `hàng bún`...) trước khi match `CATEGORY_KEYWORDS`.\n- `menu.requested_foods`: ngoài 22 món trong `FOODS`, còn trích xuất động các món ăn mới theo cấu trúc tiếng Việt (`"ăn X"`, `"quán chuyên X"`, `"món X"`).\n- `menu.menu_strength(source, foods)`: kiểm tra Regex phủ định `không/ngừng còn/có/bán/phục vụ <món>` trong mô tả -> trả về `0.0` (loại ngay ở Recommender), tên quán có món -> `1.0`, mô tả có món -> `0.7`.',
    codeRef: '`query_processor.py` (`_strip_category_false_positives`), `menu.py` (`requested_foods`, `menu_strength`).',
    probe: 'Thầy hỏi: "Làm sao hệ thống tìm được một món ăn hoàn toàn mới chưa từng ghi trong từ điển `FOODS` (ví dụ món \'cháo trai\' hay \'bánh đa cua\')?" -> Trả lời: Nhờ hàm `requested_foods` ở `menu.py` dùng các biểu thức chính quy bắt cấu trúc cụm từ `"ăn <món>"`, `"quán chuyên <món>"`, `"món <món>"` và lọc bỏ các từ dừng chung chung (`_GENERIC_DISH_STOPWORDS`).'
  },

  // CHẶNG 5
  {
    id: 'c22', order: 22, stage: 'stage5', owner: 'binh', ownerName: 'Lê Phú Bình',
    title: 'Ràng buộc Cứng tại biên (`_eligible`) vs Tiêu chí Mềm (`Recommender`)',
    oneLiner: 'Ràng buộc cứng là "luật thép" (vi phạm 1 chút là loại thẳng tay); tiêu chí mềm là "điểm cộng" (càng khớp nhiều càng lên Top đầu).',
    beginner: 'Nếu bạn nói *"Tôi chỉ có dưới 50k"*, một quán giá 60k tuyệt đối không được xuất hiện dù nó ngon đến mấy — đó là **Ràng buộc cứng** (kiểm tra tại `_eligible`). Còn nếu bạn thêm *"ưu tiên quán yên tĩnh"* thì quán nào yên tĩnh sẽ được cộng điểm để lên hạng 1, quán hơi ồn vẫn có thể đứng hạng 3 nếu không đủ chỗ — đó là **Tiêu chí mềm**.',
    deep: '`Chatbot._eligible(hit, search)` kiểm tra tuyệt đối: đúng `district`, đúng `normalized_category_code`, không nằm trong `exclude_ids`, `price.status == "parsed"` với `price.maximum <= budget_max` (và `< budget_max` nếu `budget_exclusive=True` cho chữ "dưới"), thỏa mãn `diet:chay`, `amenity:wifi`, `amenity:cover`, `activity:*`, `exclude:ca-phe`, `tourism:*` và `matches_weather_and_setting`. Sau đó `Recommender` mới chấm điểm và sắp xếp.',
    codeRef: '`chatbot.py` dòng 215–271 (`_eligible`) và `recommender.py`.',
    probe: 'Thầy hỏi: "Tại sao đã lọc `where` ở ChromaDB trong `Retriever` rồi mà còn phải viết hàm `_eligible` ở `Chatbot`?" -> Trả lời cực hay: Vì hai lý do kỹ thuật ghi rõ trong docstring `_eligible`: (1) `Retriever` có thể nới lỏng quận khi thiếu ứng viên, và dùng fallback bỏ `where` nếu Chroma lỗi; (2) ChromaDB không kiểm tra được phủ định trong text (`không có wifi`), chế độ ăn chay, `tourism:site` vs `alternative`, hay so sánh chặt `<` khi Chroma fallback. `_eligible` là chốt chặn tích hợp cuối cùng.'
  },
  {
    id: 'c23', order: 23, stage: 'stage5', owner: 'binh', ownerName: 'Lê Phú Bình',
    title: 'Tái Chuẩn Hóa Trọng Số Động (Dynamic Weight Renormalization)',
    oneLiner: 'Khi người dùng không nói giá tiền hay không nêu quận, trọng số của các tiêu chí còn lại tự động chia lại cho tổng luôn bằng 100%.',
    beginner: 'Bình thường điểm tổng = 40% Ngữ nghĩa + 25% Sở thích + 20% Quận + 15% Giá. Nếu bạn chỉ hỏi *"Tìm chỗ đi chơi vui vẻ"* (không nói Quận, không nói Giá), đáng lẽ điểm cao nhất chỉ còn tối đa 65/100 nhìn rất vô lý! Công thức tái chuẩn hóa chia cho tổng trọng số thực tế đang bật ($0.40 + 0.25 = 0.65$) giúp thang điểm lúc nào cũng công bằng trong $[0, 1]$.',
    deep: 'Với bộ trọng số gốc $(w_{\\text{sem}}, w_{\\text{pref}}, w_{\\text{loc}}, w_{\\text{bud}}) = (0.40, 0.25, 0.20, 0.15)$ và biến chỉ thị $\\mathbb{I}_c \\in \\{0, 1\\}$ cho biết tiêu chí $c$ có được người dùng kích hoạt không ($\\mathbb{I}_{\\text{sem}} \\equiv 1$): $$W_{\\text{active}} = w_{\\text{sem}} + \\mathbb{I}_{\\text{pref}} w_{\\text{pref}} + \\mathbb{I}_{\\text{loc}} w_{\\text{loc}} + \\mathbb{I}_{\\text{bud}} w_{\\text{bud}}, \\quad \\tilde{w}_c = \\frac{\\mathbb{I}_c w_c}{W_{\\text{active}}}$$ $$\\text{Score} = \\sum_c \\tilde{w}_c S_c$$ Sau đó nhân $0.95$ nếu `category_conflict=True` và sort theo khóa đôi `("Khớp tên địa điểm" in reasons, Score)`.',
    codeRef: '`recommender.py` dòng 145–262 (`Recommender.rank`).',
    probe: 'Thầy hỏi: "Nếu tôi nhập câu chỉ có \'Tìm quán phở ở Hoàn Kiếm dưới 50k\' (không có sở thích ngoài món phở), trọng số mới của Semantic, Preference, Location, Budget bằng bao nhiêu?" -> Trả lời: Vì có món `dish:phở` nên `pref_active=True`, có quận `loc_active=True`, có giá `bud_active=True` -> tất cả 4 tiêu chí bật, $W_{\\text{active}} = 1.0$, giữ nguyên $(0.40, 0.25, 0.20, 0.15)$. Còn nếu bỏ giá và quận thì chỉ còn `sem` và `pref` ($W_{\\text{active}} = 0.65$) -> $\\tilde{w}_{\\text{sem}} = 0.40/0.65 \\approx 61.5\\%$, $\\tilde{w}_{\\text{pref}} = 0.25/0.65 \\approx 38.5\\%$.'
  },
  {
    id: 'c24', order: 24, stage: 'stage5', owner: 'binh', ownerName: 'Lê Phú Bình',
    title: 'Cải tiến kiến trúc trong Gemini Flash-Lite: Sparse MoE, GQA, RoPE, RMSNorm, SwiGLU',
    oneLiner: 'Những kỹ thuật giúp mô hình Gemini vừa thông minh (nhiều tham số) vừa trả lời siêu nhanh và rẻ (chỉ bật một phần nhỏ mạng nơ-ron cho mỗi chữ).',
    beginner: 'Thay vì gọi cả 100 giáo sư trả lời 1 câu hỏi đơn giản, **Sparse MoE** dùng một người gác cổng (`Router`) chỉ mời đúng 2 giáo sư chuyên về chủ đề đó vào làm việc -> nhanh mà vẫn giỏi! Còn **GQA** giúp tiết kiệm bộ nhớ tạm (KV-Cache) khi prompt kẹp thông tin của nhiều quán ăn cùng lúc.',
    deep: '- **Sparse Mixture-of-Experts (MoE)**: $y = \\sum_{i \\in \\text{Top-}k(G(x))} G(x)_i \\cdot E_i(x)$ giúp tăng dung lượng tri thức mà giữ chi phí suy luận FLOPs thấp.\n- **Grouped-Query Attention (GQA)**: Chia $H_Q$ đầu Query thành nhóm dùng chung cặp $(K, V)$ -> giảm băng thông bộ nhớ KV-Cache.\n- **RoPE (Rotary Position Embedding)**: Quay vector trong không gian phức theo vị trí $m$ để mã hóa khoảng cách tương đối.\n- **RMSNorm & SwiGLU**: Chuẩn hóa bỏ trừ trung bình $\\mu$ (tính nhanh hơn LayerNorm) và hàm kích hoạt cổng nhân mượt hơn ReLU.',
    codeRef: 'Mục 2.2.1 `report/main-vi.tex` & Simulator 4 ở Học phần 04.',
    probe: 'Thầy hỏi: "Tại sao GQA lại quan trọng khi làm RAG với prompt dài?" -> Trả lời: Prompt RAG chứa JSON thông tin của nhiều địa điểm + lịch sử chat; nếu dùng Multi-Head Attention chuẩn, bộ nhớ KV-Cache lưu lịch sử tăng tuyến tính theo số head; GQA dùng chung K-V theo nhóm giúp giảm mạnh bộ nhớ và tăng tốc độ sinh token.'
  },
  {
    id: 'c25', order: 25, stage: 'stage5', owner: 'binh', ownerName: 'Lê Phú Bình',
    title: 'Kiểm soát sinh (`temperature=0.2`, JSON Schema), Hậu kiểm & Fallback tất định',
    oneLiner: 'Ép Gemini chỉ trả JSON 3 trường, giữ độ sáng tạo thấp để khỏi bịa, kiểm tra lại từng đồng giá và số sao trước khi hiện lên màn hình.',
    beginner: 'Gemini giống anh chàng hay sáng tạo quá đà. Nhóm trói chặt bằng 3 vòng khóa: (1) Vặn `temperature=0.2` cho nói chuẩn mực; (2) Bắt trả về đúng mẫu JSON 3 ô; (3) Sau khi Gemini trả lời xong, Python quét lại lần nữa: nếu thấy ID quán lạ, mức giá chưa từng có trong dữ liệu hay từ kỹ thuật (`an-uong`, `semantic score`), Python vứt bỏ ngay câu đó và dùng câu trả lời mẫu an toàn.',
    deep: 'Cấu hình trong `gemini_client.py`: `responseMimeType: "application/json"`, `temperature: 0.2`, retry tối đa 2 lần với exponential backoff `min(2**attempt, 8)` (1s, 2s) cho mã tạm thời `408, 429, 5xx`. Ở `chatbot.py`, `_validate_generation` kiểm tra đúng 3 key (`answer`, `recommendation_ids`, `follow_up`), không trùng ID, mọi ID thuộc `shortlist`, không lộ nhãn nội bộ; sau đó đối chiếu `monetary_values()`, Regex rating `/5` hay `sao`, kiểm tra suy diễn sai số người (`hai bạn`, `nhóm của bạn`) hay hẹn hò. Bất kỳ lỗi nào đều rẽ sang nhánh Fallback trích câu mô tả trung lập.',
    codeRef: '`prompts.py`, `gemini_client.py`, `chatbot.py` dòng 301–392.',
    probe: 'Thầy hỏi: "Nếu Gemini bịa ra 1 quán thật nổi tiếng ở Hà Nội nhưng không nằm trong 3 quán mình gửi lên, hệ thống có hiện quán đó lên thẻ UI không?" -> Trả lời: KHÔNG BAO GIỜ! Thứ nhất `_validate_generation` chỉ cho phép `recommendation_ids` nằm trong tập `shortlist` (và `validate_ids` đối chiếu với `retrieved_ids`); thứ hai `ChatService.card` luôn đọc toàn bộ thông tin thẻ (tên, địa chỉ, giá, giờ) từ `Place` trên server, không lấy từ chữ Gemini sinh ra.'
  },
  {
    id: 'c26', order: 26, stage: 'stage5', owner: 'binh', ownerName: 'Lê Phú Bình',
    title: 'Quản lý Bộ nhớ Phiên (`ConversationMemory`: LRU, TTL 3600s, 64 Striped `RLock`)',
    oneLiner: 'Lưu lịch sử 12 lượt gần nhất tối đa 1.000 người dùng trong 1 tiếng, dùng 64 ổ khóa nhỏ để hai tin nhắn cùng lúc của một người không dẫm chân lên nhau.',
    beginner: 'Nếu dùng chung 1 ổ khóa cho toàn bộ 1.000 người dùng chat cùng lúc, ai cũng phải xếp hàng đợi rất chậm! Dùng **64 Striped Locks** giống như có 64 quầy thu ngân: bạn ở quầy số 5 không làm chậm người ở quầy số 12, nhưng nếu chính bạn bấm nút Gửi 2 lần liên tiếp thì 2 tin nhắn của bạn phải xếp hàng đúng quầy số 5 để không làm hỏng lịch sử của bạn.',
    deep: '`OrderedDict` giới hạn `max_sessions=1000` (loại LRU `popitem(last=False)` khi đầy), `ttl_seconds=3600`, `history_turns=12`, cắt `max_content_chars=2000`. Khi đọc/ghi dùng `deepcopy` để code bên ngoài không sửa ngầm được state trong cache. `turn(session_id)` băm `hash(session_id) % 64` vào mảng 64 `RLock`. Khi chạy chế độ không có `session_id` (legacy history từ `localStorage`), server không tin metadata client gửi mà chạy `_legacy_state` phát lại các lượt user qua `QueryProcessor`.',
    codeRef: '`memory.py` (60 dòng) & `chatbot.py` (`_legacy_state`).',
    probe: 'Thầy hỏi: "Tại sao lại dùng `RLock` thay vì `Lock` thường, và sao dùng `deepcopy` khi trả state ở `memory.get()`?" -> Trả lời: `RLock` (Reentrant Lock) cho phép cùng một luồng sở hữu khóa được lồng vào bên trong (như `Chatbot.respond` giữ `with self.memory.turn(sid):` rồi bên trong lại gọi `self.memory.get(sid)` và `save(sid)` mà không bị deadlock!). `deepcopy` ngăn việc thay đổi biến bên ngoài làm hỏng dữ liệu nằm trong bộ nhớ phiên.'
  },

  // CHẶNG 6
  {
    id: 'c27', order: 27, stage: 'stage6', owner: 'dhieu', ownerName: 'Lê Duy Hiếu',
    title: 'Thiết kế Thực nghiệm: Development vs Holdout & Phân cấp P0 / P1 / P2',
    oneLiner: 'Chia 120 ca đánh giá thành tập phát triển (92) và tập kiểm chứng lại (28), phân loại mức độ nặng P0/P1/P2 để ưu tiên sửa lỗi nghiêm trọng trước.',
    beginner: 'Giống như học sinh làm đề ôn (92 câu Development) để tìm lỗ hổng và sửa bài; sau khi sửa xong chạy cả bộ đề giữ lại (28 câu Holdout) cùng 67 bài test code để chắc chắn sửa chỗ này không làm hỏng chỗ kia (kiểm thử hồi quy). Lỗi **P0** là lỗi chết người (như sai hẳn món ăn, sai ngân sách); **P1** là lỗi quan trọng; **P2** là lỗi tinh chỉnh.',
    deep: 'Bộ `baseline_cases.json` gồm 120 ca chia đều 6 nhóm năng lực: `QU` (25), `RT` (20), `CR` (25), `CM` (20), `GG` (15), `AR` (15); gắn nhãn ưu tiên 30 P0, 60 P1, 30 P2. Chạy kèm `--legacy` gộp với 67 ca unit/integration test (+31 subtest) thành **187 ca**. Lưu ý minh bạch trong báo cáo & `BASELINE.md`: vì tập Holdout (28 ca) nằm công khai trong repo nên nó đóng vai trò kiểm thử hồi quy (regression check), không phải đánh giá mù hoàn toàn (blind generalization).',
    codeRef: '`evaluation/BASELINE.md`, `evaluation/baseline_cases.json`, `scripts/run_baseline.py`.',
    probe: 'Thầy hỏi: "4 ca bị bỏ qua (Skip) trong 187 ca là những ca nào? Có phải nhóm giấu lỗi không?" -> Trả lời minh bạch: Không hề giấu lỗi! Gồm 3 ca `GG-13, GG-14, GG-15` (cần cờ `--live` gọi API Gemini thật và chuyên gia người chấm `groundedness/naturalness`) và 1 ca `RT-19` (truy vấn mở chưa có danh sách toàn bộ đáp án đúng `exhaustive=False` để tính Recall công bằng).'
  },
  {
    id: 'c28', order: 28, stage: 'stage6', owner: 'dhieu', ownerName: 'Lê Duy Hiếu',
    title: 'Các chỉ số Định lượng: Precision@5, Recall@5, NDCG@5 & Constraint Violation',
    oneLiner: 'Đo xem quán đúng có lọt vào Top-5 không (Recall@5), nó có đứng ngay hạng 1–2 không (NDCG@5), và có quán nào phạm luật cứng không (Constraint Violation).',
    beginner: 'Giả sử bạn hỏi tìm đúng quán *"Phở Bát Đàn"*. Hệ thống trả về danh sách 5 quán:\n- **Recall@5**: Trong 5 quán đó có mặt Phở Bát Đàn không? (Có = 1,0).\n- **Precision@5**: Trong 5 quán trả ra có mấy phần đúng? Vì chỉ có DUY NHẤT 1 quán đích nên tối đa cũng chỉ là $1/5 = 0.20$!\n- **NDCG@5**: Phở Bát Đàn đứng ở dòng số 1 hay dòng số 5? Đứng dòng 1 được điểm tối đa $1.0$; đứng dòng 5 bị tụt điểm mạnh.',
    deep: 'Trên $M=12$ truy vấn đơn đích có nhãn hoàn chỉnh ($|R_q|=1$, độ liên quan $rel_i \\in \\{0, 1, 2, 3\\}$): $$\\text{Precision@}K = \\frac{1}{M}\\sum_{q=1}^M \\frac{|\\text{Pred}_q[1..K] \\cap R_q|}{K}, \\quad \\text{Recall@}K = \\frac{1}{M}\\sum_{q=1}^M \\frac{|\\text{Pred}_q[1..K] \\cap R_q|}{|R_q|}$$ $$\\text{DCG@}K(q) = \\sum_{i=1}^K \\frac{2^{\\text{rel}_i} - 1}{\\log_2(i+1)}, \\quad \\text{NDCG@}K = \\frac{1}{M}\\sum_{q=1}^M \\frac{\\text{DCG@}K(q)}{\\text{IDCG@}K(q)}$$ Nhóm dùng hàm mũ $2^{\\text{rel}_i} - 1$ để thưởng mạnh cho quán rất liên quan ($\\text{rel}=3 \\rightarrow 7$ điểm) và chia $\\log_2(i+1)$ để phạt dần khi bị đẩy xuống hạng dưới.',
    codeRef: '`project/bot/evaluation/metrics.py` (`retrieval`, `generation`, `conversation`, `recommendation`) & `run_baseline.py`.',
    probe: 'Thầy chắc chắn sẽ hỏi câu này: "Tại sao bảng kết quả Precision@5 chỉ có 0,2000 mà nhóm lại khen tốt?" -> Trả lời dứt khoát: Vì 12 truy vấn này là bài toán **tìm đích danh 1 địa điểm duy nhất** ($|R_q| = 1$) trong khi hệ thống trả về $K = 5$ kết quả! Do đó trần toán học tối đa của $\\text{Precision@5}$ là $1/5 = 0,2000$. Đạt $0,2000$ cùng $\\text{Recall@5} = 1,0000$ và $\\text{NDCG@5} = 0,9692$ nghĩa là cả 12 quán đều lọt vào Top-5 và gần như luôn nằm ở hạng 1!'
  }
];
