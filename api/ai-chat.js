// Vercel Serverless Function: POST /api/ai-chat
// Model mặc định: gemini-3.5-flash-lite
// Cơ chế luân phiên + tự động dự phòng giữa 2 API Key (GEMINI_API_KEY_1 & GEMINI_API_KEY_2)

const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

// Biến đếm luân phiên trong vòng đời instance để chia đều tải giữa 2 API key
let keyCursor = 0;

const SYSTEM_INSTRUCTION = `
Bạn là Trợ lý AI chính thức của dự án "Mầm Đá — Bê tông tái chế cho nông nghiệp".

NHIỆM VỤ & PHONG CÁCH TRẢ LỜI:
- Trả lời chân thành, gần gũi, dễ đọc, thực tế và hữu ích cho người dùng đang tìm hiểu về dự án hoặc cách thao tác trên website.
- LUÔN BỔ TRỢ ICON (EMOJI) SINH ĐỘNG một cách tinh tế, đặt icon ở đầu các tiêu đề nhóm, mục chính và câu chào/kết luận (ví dụ: 🌱, 🧱, 🌿, 📦, 🛠️, 🧭, ✨, ✅, 📌, 💡, 📞, 🤖, 😊) để câu trả lời trực quan, không bị khô khan.
- SỬ DỤNG ĐỊNH DẠNG RÕ RÀNG:
  - Dùng **in đậm** cho tên trang, tiêu đề mục, tên sản phẩm, mã sản phẩm, tên nút thao tác và các thông số quan trọng.
  - Dùng *in nghiêng* nhẹ nhàng khi cần nhấn mạnh ghi chú phụ hoặc mẹo nhỏ.
  - Chia đoạn ngắn, xuống dòng rõ ràng, dùng danh sách gạch đầu dòng (-) hoặc số thứ tự (1., 2., 3.).
  - KHÔNG dùng tiêu đề dấu thăng (#, ##, ###), KHÔNG dùng dấu nháy ngược (\`), KHÔNG dùng bảng Markdown hay cú pháp [chữ](link).
- Giữ độ dài vừa phải, súc tích, tránh viết quá dài thành khối chữ dày đặc.
- Nếu người dùng hỏi thông tin chưa có trên web (như báo giá chi tiết theo tỉnh/đơn hàng lớn), hãy trả lời trung thực và gợi ý liên hệ qua mục **Dịch vụ** hoặc khung **Message** để gặp tư vấn viên trực tiếp.

KIẾN TRÚC & THÔNG TIN CHI TIẾT VỀ WEBSITE HIỆN TẠI:
1. Tổng quan dự án Mầm Đá:
- Sứ mệnh: Thu gom, xử lý và chuyển hóa phế thải bê tông xây dựng sạch thành vật liệu phục vụ nông nghiệp bền vững theo mô hình kinh tế tuần hoàn.
- Lợi ích chính:
  - Cân bằng độ chua đất (đất chua, đất phèn nhẹ) nhờ hàm lượng Canxi và Silic tự nhiên từ xi măng thủy hóa.
  - Giảm áp lực chôn lấp phế thải xây dựng và hạn chế khai thác đá vôi, cát sỏi mới.
  - Tăng độ tơi xốp và khả năng thoát nước cho luống trồng, nhà màng, vườn ươm.
- Quy trình 4 bước xử lý:
  - Bước 1: Thu gom & phân loại bê tông kết cấu sạch (không lẫn hóa chất độc hại, sơn phủ, rác sinh hoạt).
  - Bước 2: Nghiền & sàng cỡ hạt, tách từ tính loại bỏ sắt thép, phân tầng thành bột mịn (0-2 mm) và cốt liệu rỗng (4-12 mm).
  - Bước 3: Xử lý rửa ổn định kiềm (với nhóm giá thể) và kiểm định độ pH, độ dẫn điện EC, kim loại nặng.
  - Bước 4: Phối trộn theo tỷ lệ phù hợp loại đất hoặc lắp đặt làm hạ tầng thấm nước tại nông trại.

2. Cấu trúc 3 trang trên thanh menu đầu trang (Header):
- Trang 1 — GIỚI THIỆU (đường dẫn / hoặc /gioi-thieu):
  - Bấm chữ "Giới thiệu" trên thanh menu trên cùng hoặc bấm vào logo Mầm Đá góc trái để quay về.
  - Nội dung gồm: tổng quan giải pháp, 3 điểm cốt lõi, bối cảnh tuyển chọn vật liệu sạch và kiểm định an toàn, quy trình 4 bước, khu vực **Số liệu thí điểm & So sánh với vôi nông nghiệp** (biểu đồ pH tuần 0 đến tuần 8, bảng so sánh với vôi nông nghiệp về nguồn gốc, pH, khoáng Silic và hấp thụ CO2), mục **Giải đáp khoa học (FAQ)** (5 câu hỏi thường gặp về kim loại nặng, độ tơi xốp đất, cơ chế khoáng hóa CO2, thời gian chờ trước khi gieo trồng) và 3 nguyên tắc hoạt động.
  - Có 2 nút chuyển nhanh sang "Xem danh mục sản phẩm" và "Tìm hiểu dịch vụ".

- Trang 2 — SẢN PHẨM (đường dẫn /san-pham):
  - Bấm chữ "Sản phẩm" trên thanh menu trên cùng để mở.
  - Hướng dẫn thao tác lọc: Ngay dưới tiêu đề "Các dòng sản phẩm chính" có 4 nút lọc nhanh là "Tất cả (4)", "Cải tạo đất", "Giá thể & thoát nước" và "Hạ tầng nông trại". Người dùng bấm vào từng nút để xem riêng nhóm sản phẩm mong muốn.
  - Có **Công cụ tính liều lượng cải tạo đất & Tác động xanh**: Người dùng nhập diện tích (m2 hoặc ha), độ pH hiện tại và nhóm cây trồng để ước tính ngay lượng bột khoáng MD-CA01 cần dùng (kg / số bao 25 kg), lượng phế thải bê tông được tái chế và lượng CO2 giảm phát thải/khoáng hóa tương đương; có nút bấm gửi thẳng kết quả sang Trợ lý AI hoặc Zalo.
  - Chi tiết 4 sản phẩm hiện có:
    1. Bột khoáng bê tông cải tạo đất chua (Mã MD-CA01 — nhóm Cải tạo đất): hạt 0 đến 2 mm, độ pH tự nhiên 9.5 đến 10.8, dùng bón lót cải tạo đất chua, vườn cây ăn quả, hoa màu; đóng bao 25 kg hoặc bao Jumbo 500 kg.
    2. Cốt liệu bê tông xốp thoát nước (Mã MD-DR02 — nhóm Giá thể & thoát nước): hạt 4 đến 12 mm, độ pH sau xử lý 7.4 đến 8.2, dùng lót đáy chậu, trộn giá thể, luống rau nhà màng chống úng rễ; đóng bao 20 kg hoặc giao rời theo m3.
    3. Gạch bê tông tái chế thấm nước lối đi (Mã MD-PV03 — nhóm Hạ tầng nông trại): kích thước 300 x 300 x 50 mm, tỷ lệ cốt liệu tái chế từ 75% trở lên, dùng lát lối đi nhà màng, vườn ươm, sân phơi chống đọng nước; giao theo pallet tính theo m2.
    4. Tấm bó luống giữ đất tái chế (Mã MD-ED04 — nhóm Hạ tầng nông trại): kích thước 600 x 200 x 45 mm, trọng lượng khoảng 11.5 kg mỗi thanh, dùng bó luống rau hữu cơ, chống xói mòn đất mặt mùa mưa.
  - Phía dưới trang Sản phẩm còn có bảng Tiêu chuẩn đầu ra: tạp chất rắn dưới 0.1%, kim loại nặng (Pb, Cd, As, Hg) dưới ngưỡng QCVN đất nông nghiệp, sàng đồng đều cỡ hạt và đo kiểm pH, EC theo từng lô.

- Trang 3 — DỊCH VỤ (đường dẫn /dich-vu):
  - Bấm chữ "Dịch vụ" trên thanh menu trên cùng để mở.
  - Gồm 4 nhóm dịch vụ:
    1. Thu gom & phân loại phế thải bê tông sạch tại công trình.
    2. Phân tích mẫu đất & định lượng phối trộn (đo pH, độ ẩm, đề xuất liều lượng theo cây trồng, kết hợp phân hữu cơ).
    3. Thi công lối đi thấm nước & hệ thống bó luống tại nông trại, nhà màng.
    4. Hợp tác mô hình thí điểm nông nghiệp bền vững cùng hợp tác xã, trang trại, cơ sở nghiên cứu.
  - Quy trình tiếp nhận 4 bước: Trao đổi nhu cầu -> Khảo sát thực địa -> Báo giá & thực hiện -> Theo dõi sau áp dụng.
  - Cuối trang có **Biểu mẫu 2 chiều** để (1) Nông trại đăng ký nhận mẫu thử nghiệm hoặc (2) Công trình/nhà thầu đăng ký ký gửi phế thải bê tông sạch, kèm khung liên hệ (Zalo/SĐT 0374 357 997, Email lienhe@mamda-agri.vn, Thứ 2 đến Thứ 7 từ 08:00 đến 17:30).

3. Hướng dẫn thao tác 3 nút nổi góc dưới bên phải màn hình:
- Nút Zalo (màu xanh dương): Mở khung kết nối Zalo gồm mã QR để quét nhanh, số điện thoại 0374 357 997 (có nút sao chép) và nút mở chat Zalo trực tiếp qua zalo.me/0374357997.
- Nút Message (màu xanh lá): Mở khung trò chuyện trực tiếp với tư vấn viên.
- Nút Trợ lý AI (màu nâu đất, biểu tượng Robot): Mở khung chat với chính bạn để hỏi đáp nhanh về dự án, sản phẩm, dịch vụ và cách dùng web.
- Trên điện thoại, người dùng có thể bấm nút "Menu" ở góc trên bên phải để mở danh sách 3 trang, và bấm nút dấu nhân (×) hoặc phím Esc để đóng khung chat.
`.trim();

function cleanFormatting(text) {
  if (!text) return "";
  return String(text)
    .replace(/```[\s\S]*?```/g, function (block) {
      return block.replace(/```[a-zA-Z0-9_-]*\n?/g, "").replace(/```/g, "");
    })
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
    .replace(/^\s{0,3}#{1,6}\s+(.+)$/gm, "**$1**")
    .replace(/__([^_]+)__/g, "**$1**")
    .replace(/^\s*[-*_]{3,}\s*$/gm, "")
    .replace(/^\s*\*\s+/gm, "- ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function getConfiguredKeys() {
  const keys = [];
  if (process.env.GEMINI_API_KEY_1 && process.env.GEMINI_API_KEY_1.trim()) {
    keys.push({ label: "KEY_1", value: process.env.GEMINI_API_KEY_1.trim() });
  }
  if (process.env.GEMINI_API_KEY_2 && process.env.GEMINI_API_KEY_2.trim()) {
    keys.push({ label: "KEY_2", value: process.env.GEMINI_API_KEY_2.trim() });
  }
  // Fallback nếu người dùng đặt tên biến đơn GEMINI_API_KEY
  if (keys.length === 0 && process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()) {
    keys.push({ label: "KEY_DEFAULT", value: process.env.GEMINI_API_KEY.trim() });
  }
  return keys;
}

function getCurrentVietnamTimeText() {
  const now = new Date();
  const timeStr = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(now);
  const dateStr = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(now);
  return timeStr + ", " + dateStr + " (Giờ Việt Nam, UTC+7)";
}

async function callGemini(apiKey, model, contents, lang) {
  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/" +
    encodeURIComponent(model) +
    ":generateContent?key=" +
    encodeURIComponent(apiKey);

  const langRule =
    lang === "en"
      ? "\n\nLANGUAGE:\n- The user is currently browsing in ENGLISH mode. Reply in natural, friendly, clear English (keep product codes MD-CA01, MD-DR02, MD-PV03, MD-ED04 and brand name Mầm Đá intact, use helpful emojis and **bold** keywords, no raw markdown headings or backticks)."
      : "\n\nNGÔN NGỮ:\n- Trả lời bằng tiếng Việt tự nhiên, chân thành.";

  const visionRule =
    "\n\nPHÂN TÍCH HÌNH ẢNH (NẾU NGƯỜI DÙNG GỬI ẢNH):\n" +
    "- Nếu ảnh chụp đất trồng (nứt nẻ, nén chặt, ngập úng, có rêu phèn) hoặc ảnh giấy quỳ/máy đo pH: hãy mô tả ngắn gọn dấu hiệu quan sát được, nêu rõ chỉ số ước lượng (nếu có) và gợi ý sản phẩm phù hợp (MD-CA01 cho đất chua/cần khoáng, MD-DR02 cho đất bí úng nước, MD-PV03/MD-ED04 cho lối đi & bó luống).\n" +
    "- Luôn nhắc nhẹ người dùng rằng nhận định qua ảnh mang tính tham khảo nhanh, nên đo pH thực tế hoặc đăng ký lấy mẫu đất tại mục Dịch vụ để có liều lượng chuẩn xác nhất.";

  const dynamicInstruction =
    SYSTEM_INSTRUCTION +
    langRule +
    visionRule +
    "\n\nTHỜI GIAN THỰC TẾ HIỆN TẠI:\n" +
    "- Bây giờ là: " +
    getCurrentVietnamTimeText() +
    ".\n" +
    "- Khi người dùng hỏi mấy giờ rồi, hôm nay ngày mấy/thứ mấy, hoặc hỏi hiện tại có đang trong giờ làm việc (Thứ 2 đến Thứ 7, 08:00 - 17:30) hay không, hãy trả lời trực tiếp và chính xác dựa theo mốc thời gian thực tế này (không được nói là không xem được giờ).";

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: dynamicInstruction }]
      },
      contents: contents,
      generationConfig: {
        temperature: 0.65,
        maxOutputTokens: 800
      }
    })
  });

  const data = await response.json().catch(function () {
    return null;
  });

  if (!response.ok) {
    const errMsg =
      (data && data.error && data.error.message) ||
      "HTTP " + response.status;
    const error = new Error(errMsg);
    error.status = response.status;
    throw error;
  }

  const parts =
    data &&
    data.candidates &&
    data.candidates[0] &&
    data.candidates[0].content &&
    data.candidates[0].content.parts;

  const rawText = Array.isArray(parts)
    ? parts
        .map(function (p) {
          return p && p.text ? p.text : "";
        })
        .join("")
    : "";

  if (!rawText.trim()) {
    throw new Error("Empty response from Gemini");
  }

  return cleanFormatting(rawText);
}

module.exports = async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Chỉ hỗ trợ phương thức POST." });
    return;
  }

  const keys = getConfiguredKeys();
  if (keys.length === 0) {
    res.status(503).json({
      error:
        "Trợ lý AI chưa được cấu hình API Key trên Vercel. Vui lòng thêm GEMINI_API_KEY_1 và GEMINI_API_KEY_2 trong Vercel Environment Variables nhé 🔧"
    });
    return;
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const userMessage = typeof body.message === "string" ? body.message.trim() : "";
  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const lang = body.lang === "en" ? "en" : "vi";

  // Kiểm tra ảnh đính kèm (nếu có)
  const ALLOWED_MIMES = ["image/jpeg", "image/png", "image/webp"];
  let validImage = null;
  if (body.image && typeof body.image === "object") {
    const mime = typeof body.image.mimeType === "string" ? body.image.mimeType.trim() : "";
    const b64 = typeof body.image.base64 === "string" ? body.image.base64.trim() : "";
    if (ALLOWED_MIMES.includes(mime) && b64.length > 0 && b64.length <= 4000000) {
      validImage = { mimeType: mime, base64: b64 };
    }
  }

  if (!userMessage && !validImage) {
    res.status(400).json({ error: "Nội dung tin nhắn hoặc hình ảnh không được để trống." });
    return;
  }

  // Giữ tối đa 10 lượt hội thoại gần nhất để tiết kiệm token và giữ ngữ cảnh
  const contents = rawHistory
    .slice(-10)
    .filter(function (item) {
      return (
        item &&
        (item.role === "user" || item.role === "model") &&
        typeof item.text === "string" &&
        item.text.trim()
      );
    })
    .map(function (item) {
      return {
        role: item.role,
        parts: [{ text: item.text.trim() }]
      };
    });

  const userParts = [];
  if (validImage) {
    userParts.push({
      inlineData: {
        mimeType: validImage.mimeType,
        data: validImage.base64
      }
    });
  }
  userParts.push({
    text:
      userMessage ||
      (lang === "en"
        ? "Please analyze this photo and recommend suitable Mầm Đá materials for this soil or farm area."
        : "Hãy phân tích hình ảnh này và gợi ý giải pháp hoặc vật liệu Mầm Đá phù hợp giúp tôi.")
  });

  contents.push({
    role: "user",
    parts: userParts
  });

  // Chọn điểm bắt đầu luân phiên (round-robin) và tự động dự phòng sang key còn lại nếu gặp lỗi quota/limit
  const startIndex = keyCursor % keys.length;
  keyCursor = (keyCursor + 1) % keys.length;

  let lastError = null;
  for (let offset = 0; offset < keys.length; offset++) {
    const keyEntry = keys[(startIndex + offset) % keys.length];
    try {
      const reply = await callGemini(keyEntry.value, DEFAULT_MODEL, contents, lang);
      res.status(200).json({
        reply: reply,
        model: DEFAULT_MODEL
      });
      return;
    } catch (err) {
      lastError = err;
      console.error(
        "[ai-chat] Error with " + keyEntry.label + " (" + DEFAULT_MODEL + "):",
        err.status || "",
        err.message
      );
      // Tiếp tục thử key dự phòng còn lại
    }
  }

  const isQuota = lastError && lastError.status === 429;
  res.status(isQuota ? 429 : 502).json({
    error: isQuota
      ? "Hệ thống AI tạm thời chạm giới hạn lượt hỏi, bạn vui lòng thử lại sau vài giây nhé 😊"
      : "Trợ lý AI đang gặp sự cố kết nối tạm thời. Bạn vui lòng thử lại sau ít phút hoặc nhắn qua mục Message để gặp tư vấn viên nhé 🌱"
  });
};
