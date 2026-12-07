// Vercel Serverless Function: POST /api/contact
// Nhận dữ liệu từ:
// 1. Biểu mẫu 2 chiều trên trang Dịch vụ (sample_request | concrete_supply)
// 2. Tin nhắn từ khung Message (live_message)
// Tự động gửi thông báo qua Telegram Bot nếu cấu hình TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID
// hoặc chuyển tiếp tới Webhook (Google Apps Script / Discord / Make) nếu cấu hình CONTACT_WEBHOOK_URL.

function sanitize(val, maxLen) {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen || 500);
}

function getVietnamTimestamp() {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_ChiPhuc".replace("Ho_ChiPhuc", "Ho_Chi_Minh"),
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour12: false
  }).format(new Date());
}

function buildNotificationText(payload) {
  const time = getVietnamTimestamp();
  if (payload.type === "live_message") {
    return [
      "💬 TIN NHẮN MỚI TỪ KHUNG MESSAGE (MẦM ĐÁ)",
      "Thời gian: " + time,
      "SĐT / Zalo: " + (payload.phone || "Chưa để lại"),
      "Nội dung: " + payload.message
    ].join("\n");
  }

  if (payload.type === "concrete_supply") {
    return [
      "🧱 ĐĂNG KÝ KÝ GỬI PHẾ THẢI BÊ TÔNG SẠCH",
      "Thời gian: " + time,
      "Người liên hệ / Đơn vị: " + payload.name,
      "SĐT / Zalo: " + payload.phone,
      "Vị trí công trình: " + (payload.location || "Chưa ghi rõ"),
      "Khối lượng ước tính: " + (payload.detail || "Chưa ghi rõ"),
      "Ghi chú: " + (payload.note || "Không có")
    ].join("\n");
  }

  return [
    "🌱 ĐĂNG KÝ NHẬN MẪU THỬ NÔNG NGHIỆP",
    "Thời gian: " + time,
    "Họ tên / Nông trại: " + payload.name,
    "SĐT / Zalo: " + payload.phone,
    "Khu vực: " + (payload.location || "Chưa ghi rõ"),
    "Nhu cầu / Loại cây: " + (payload.detail || "Chưa ghi rõ"),
    "Ghi chú: " + (payload.note || "Không có")
  ].join("\n");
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

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const type = sanitize(body.type, 40) || "sample_request";

  const payload = {
    type: type,
    name: sanitize(body.name, 120),
    phone: sanitize(body.phone, 40),
    location: sanitize(body.location, 160),
    detail: sanitize(body.detail, 200),
    note: sanitize(body.note, 600),
    message: sanitize(body.message, 800)
  };

  if (type === "live_message") {
    if (!payload.message) {
      res.status(400).json({ error: "Vui lòng nhập nội dung tin nhắn." });
      return;
    }
  } else {
    if (!payload.name || !payload.phone) {
      res.status(400).json({ error: "Vui lòng điền đầy đủ họ tên và số điện thoại/Zalo." });
      return;
    }
  }

  const text = buildNotificationText(payload);
  let delivered = false;

  // 1. Gửi qua Telegram Bot nếu đã cấu hình trên Vercel
  const tgToken = process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_BOT_TOKEN.trim();
  const tgChatId = process.env.TELEGRAM_CHAT_ID && process.env.TELEGRAM_CHAT_ID.trim();
  if (tgToken && tgChatId) {
    try {
      const tgRes = await fetch("https://api.telegram.org/bot" + encodeURIComponent(tgToken) + "/sendMessage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: tgChatId,
          text: text
        })
      });
      if (tgRes.ok) delivered = true;
    } catch (err) {
      console.error("[contact] Telegram send error:", err.message);
    }
  }

  // 2. Gửi qua Webhook (Google Apps Script / Email relay) nếu đã cấu hình
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL && process.env.CONTACT_WEBHOOK_URL.trim();
  if (webhookUrl) {
    try {
      const whRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          timestamp: getVietnamTimestamp(),
          payload: payload,
          formattedText: text
        })
      });
      if (whRes.ok) delivered = true;
    } catch (err) {
      console.error("[contact] Webhook send error:", err.message);
    }
  }

  console.log("[contact] Received submission:\n" + text);

  res.status(200).json({
    ok: true,
    delivered: delivered,
    message:
      type === "live_message"
        ? "Cảm ơn bạn đã nhắn tin! Nội dung đã được ghi nhận, tư vấn viên sẽ phản hồi sớm (hoặc bạn có thể bấm nút Zalo 0374 357 997 để trao đổi ngay)."
        : "Đã tiếp nhận thông tin thành công! Đội ngũ Mầm Đá sẽ liên hệ lại với bạn qua số điện thoại/Zalo đã đăng ký."
  });
};
