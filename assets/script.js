(function () {
  // Mobile menu toggle
  var toggleBtn = document.querySelector("[data-nav-toggle]");
  var navMenu = document.querySelector("[data-nav-menu]");

  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener("click", function () {
      var expanded = toggleBtn.getAttribute("aria-expanded") === "true";
      toggleBtn.setAttribute("aria-expanded", String(!expanded));
      navMenu.classList.toggle("is-open", !expanded);
    });
  }

  // Category filter on Sản phẩm page
  var filterButtons = document.querySelectorAll("[data-filter]");
  var productCards = document.querySelectorAll("[data-category]");

  if (filterButtons.length > 0 && productCards.length > 0) {
    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var selected = btn.getAttribute("data-filter");

        filterButtons.forEach(function (item) {
          item.classList.toggle("is-active", item === btn);
        });

        productCards.forEach(function (card) {
          var category = card.getAttribute("data-category");
          var match = selected === "all" || category === selected;
          card.classList.toggle("is-hidden", !match);
        });
      });
    });
  }

  // =========================================================================
  // Floating Action Buttons (Zalo, Message, AI) + Expandable Chat Panels
  // =========================================================================
  var ICONS = {
    messageFab:
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    agent:
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
    robot:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="3"/><path d="M12 8V4"/><circle cx="12" cy="3" r="1"/><circle cx="9" cy="14" r="1.2" fill="currentColor"/><circle cx="15" cy="14" r="1.2" fill="currentColor"/><path d="M9.5 17.5h5"/></svg>',
    robotFab:
      '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="3"/><path d="M12 8V4"/><circle cx="12" cy="3" r="1"/><circle cx="9" cy="14" r="1.2" fill="currentColor"/><circle cx="15" cy="14" r="1.2" fill="currentColor"/><path d="M9.5 17.5h5"/></svg>',
    user:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
    send:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>'
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatBotHtml(text) {
    var safe = escapeHtml(text);
    // Chuyển **in đậm** và *in nghiêng* thành thẻ HTML sạch, loại bỏ mọi ký tự * hoặc # thô còn sót
    safe = safe.replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/(^|[\s(])\*([^*\n]+?)\*(?=[\s).,!?:;]|$)/g, "$1<em>$2</em>");
    safe = safe.replace(/\*/g, "");
    safe = safe.replace(/^\s{0,3}#{1,6}\s+/gm, "");
    return safe;
  }

  function createChatRow(sender, text, channel) {
    var row = document.createElement("div");
    row.className = "chat-row " + (sender === "user" ? "chat-row--user" : "chat-row--bot");

    var avatar = document.createElement("span");
    if (sender === "user") {
      avatar.className = "chat-avatar chat-avatar--user";
      avatar.setAttribute("aria-label", "Người dùng");
      avatar.innerHTML = ICONS.user;
    } else if (channel === "ai") {
      avatar.className = "chat-avatar chat-avatar--ai";
      avatar.setAttribute("aria-label", "Trợ lý AI");
      avatar.innerHTML = ICONS.robot;
    } else {
      avatar.className = "chat-avatar chat-avatar--agent";
      avatar.setAttribute("aria-label", "Tư vấn viên");
      avatar.innerHTML = ICONS.agent;
    }

    var bubble = document.createElement("div");
    bubble.className = "chat-bubble";
    if (sender === "bot" && channel === "ai") {
      bubble.innerHTML = formatBotHtml(text);
    } else {
      bubble.textContent = text;
    }

    if (sender === "user") {
      row.appendChild(bubble);
      row.appendChild(avatar);
    } else {
      row.appendChild(avatar);
      row.appendChild(bubble);
    }

    return row;
  }

  function initFloatingChatWidgets() {
    var wrapper = document.createElement("div");
    wrapper.innerHTML =
      '<div class="chat-panel chat-panel--zalo" id="panel-zalo" role="dialog" aria-label="Hỗ trợ Zalo">' +
        '<div class="chat-panel-header">' +
          '<div class="chat-header-info">' +
            '<span class="chat-header-avatar"><span class="fab-zalo-text">Zalo</span></span>' +
            '<div>' +
              '<div class="chat-header-title">Kết nối qua Zalo</div>' +
              '<div class="chat-header-status">Phản hồi nhanh</div>' +
            '</div>' +
          '</div>' +
          '<button class="chat-close-btn" type="button" data-close-panel aria-label="Đóng">×</button>' +
        '</div>' +
        '<div class="chat-zalo-body">' +
          '<div class="chat-zalo-qr-wrap">' +
            '<img class="chat-zalo-qr" src="./assets/images/zalo-qr.jpg" alt="Mã QR Zalo 0374 357 997" />' +
            '<img class="chat-zalo-qr-avatar" src="./assets/images/zalo-avatar.jpg" alt="Ảnh đại diện Zalo" />' +
          '</div>' +
          '<div class="chat-zalo-hint">Quét mã QR bằng ứng dụng Zalo trên điện thoại</div>' +
          '<div class="chat-zalo-phone-row">' +
            '<span class="chat-zalo-phone">0374 357 997</span>' +
            '<button class="chat-zalo-copy" type="button" data-copy-zalo="0374357997">Sao chép</button>' +
          '</div>' +
          '<a class="chat-zalo-cta" href="https://zalo.me/0374357997" target="_blank" rel="noopener noreferrer">Mở Zalo chat ngay</a>' +
        '</div>' +
      '</div>' +

      '<div class="chat-panel chat-panel--message" id="panel-message" role="dialog" aria-label="Hỗ trợ trực tiếp">' +
        '<div class="chat-panel-header">' +
          '<div class="chat-header-info">' +
            '<span class="chat-header-avatar">' + ICONS.agent + '</span>' +
            '<div>' +
              '<div class="chat-header-title">Tư vấn trực tiếp</div>' +
              '<div class="chat-header-status">Tư vấn viên sẵn sàng</div>' +
            '</div>' +
          '</div>' +
          '<button class="chat-close-btn" type="button" data-close-panel aria-label="Đóng">×</button>' +
        '</div>' +
        '<div class="chat-messages" data-messages="message"></div>' +
        '<form class="chat-input-form" data-chat-form="message">' +
          '<input class="chat-input" type="text" placeholder="Nhập tin nhắn của bạn..." autocomplete="off" required />' +
          '<button class="chat-send-btn" type="submit" aria-label="Gửi tin nhắn">' + ICONS.send + '</button>' +
        '</form>' +
      '</div>' +

      '<div class="chat-panel chat-panel--ai" id="panel-ai" role="dialog" aria-label="Trợ lý AI">' +
        '<div class="chat-panel-header">' +
          '<div class="chat-header-info">' +
            '<span class="chat-header-avatar">' + ICONS.robot + '</span>' +
            '<div>' +
              '<div class="chat-header-title">Trợ lý AI</div>' +
              '<div class="chat-header-status">Hỗ trợ tự động</div>' +
            '</div>' +
          '</div>' +
          '<div class="chat-header-actions">' +
            '<button class="chat-close-btn" type="button" data-reset-ai title="Cuộc trò chuyện mới" aria-label="Xóa lịch sử trò chuyện AI">↻</button>' +
            '<button class="chat-close-btn" type="button" data-close-panel aria-label="Đóng">×</button>' +
          '</div>' +
        '</div>' +
        '<div class="chat-messages" data-messages="ai"></div>' +
        '<form class="chat-input-form" data-chat-form="ai">' +
          '<input class="chat-input" type="text" placeholder="Đặt câu hỏi cho trợ lý AI..." autocomplete="off" required />' +
          '<button class="chat-send-btn" type="submit" aria-label="Gửi câu hỏi">' + ICONS.send + '</button>' +
        '</form>' +
      '</div>' +

      '<div class="chat-dock" aria-label="Kênh hỗ trợ nhanh">' +
        '<div class="fab-stack">' +
          '<button class="fab-btn fab-btn--zalo" type="button" data-open-panel="zalo" aria-label="Mở Zalo">' +
            '<span class="fab-icon fab-zalo-text">Zalo</span>' +
            '<span class="fab-tooltip">Zalo</span>' +
          '</button>' +
          '<button class="fab-btn fab-btn--message" type="button" data-open-panel="message" aria-label="Mở tin nhắn trực tiếp">' +
            '<span class="fab-icon">' + ICONS.messageFab + '</span>' +
            '<span class="fab-tooltip">Message</span>' +
          '</button>' +
          '<button class="fab-btn fab-btn--ai" type="button" data-open-panel="ai" aria-label="Mở trợ lý AI">' +
            '<span class="fab-icon">' + ICONS.robotFab + '</span>' +
            '<span class="fab-tooltip">Trợ lý AI</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(wrapper);

    // Default greeting messages & AI localStorage persistence (TTL: 5 hours)
    var AI_STORAGE_KEY = "mamda_ai_chat_v1";
    var AI_TTL_MS = 5 * 60 * 60 * 1000; // 5 giờ
    var AI_GREETING = "Xin chào, bạn cần tôi giúp gì nào 🤖";

    var messageSpace = wrapper.querySelector('[data-messages="message"]');
    var aiSpace = wrapper.querySelector('[data-messages="ai"]');

    messageSpace.appendChild(
      createChatRow(
        "bot",
        "Xin chào, bạn cần hỗ trợ trực tiếp với chúng tôi như thế nào 😊",
        "message"
      )
    );

    function loadAiHistory() {
      try {
        var raw = window.localStorage.getItem(AI_STORAGE_KEY);
        if (!raw) return [];
        var parsed = JSON.parse(raw);
        if (
          !parsed ||
          typeof parsed.updatedAt !== "number" ||
          !Array.isArray(parsed.history)
        ) {
          window.localStorage.removeItem(AI_STORAGE_KEY);
          return [];
        }
        if (Date.now() - parsed.updatedAt > AI_TTL_MS) {
          window.localStorage.removeItem(AI_STORAGE_KEY);
          return [];
        }
        return parsed.history.filter(function (item) {
          return (
            item &&
            (item.role === "user" || item.role === "model") &&
            typeof item.text === "string" &&
            item.text.trim()
          );
        });
      } catch (e) {
        return [];
      }
    }

    function saveAiHistory(list) {
      try {
        window.localStorage.setItem(
          AI_STORAGE_KEY,
          JSON.stringify({
            updatedAt: Date.now(),
            history: list.slice(-20)
          })
        );
      } catch (e) {
        // Bỏ qua nếu trình duyệt chặn localStorage
      }
    }

    function clearAiHistory() {
      aiHistory = [];
      try {
        window.localStorage.removeItem(AI_STORAGE_KEY);
      } catch (e) {}
      renderAiSpace();
    }

    var aiHistory = loadAiHistory();
    var aiPending = false;

    function renderAiSpace() {
      aiSpace.innerHTML = "";
      aiSpace.appendChild(createChatRow("bot", AI_GREETING, "ai"));
      aiHistory.forEach(function (item) {
        aiSpace.appendChild(
          createChatRow(item.role === "user" ? "user" : "bot", item.text, "ai")
        );
      });
      aiSpace.scrollTop = aiSpace.scrollHeight;
    }

    renderAiSpace();

    var copyZaloBtn = wrapper.querySelector("[data-copy-zalo]");
    if (copyZaloBtn) {
      copyZaloBtn.addEventListener("click", function () {
        var phone = copyZaloBtn.getAttribute("data-copy-zalo");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(phone).catch(function () {});
        }
        copyZaloBtn.textContent = "Đã chép ✓";
        window.setTimeout(function () {
          copyZaloBtn.textContent = "Sao chép";
        }, 1800);
      });
    }

    var resetAiBtn = wrapper.querySelector("[data-reset-ai]");
    if (resetAiBtn) {
      resetAiBtn.addEventListener("click", function () {
        if (aiPending) return;
        clearAiHistory();
      });
    }

    var openButtons = wrapper.querySelectorAll("[data-open-panel]");
    var panels = {
      zalo: wrapper.querySelector("#panel-zalo"),
      message: wrapper.querySelector("#panel-message"),
      ai: wrapper.querySelector("#panel-ai")
    };
    var activeKey = null;

    function closeAllPanels() {
      activeKey = null;
      Object.keys(panels).forEach(function (key) {
        panels[key].classList.remove("is-open");
      });
      openButtons.forEach(function (btn) {
        btn.classList.remove("is-active");
      });
    }

    function togglePanel(key) {
      if (activeKey === key) {
        closeAllPanels();
        return;
      }
      closeAllPanels();
      activeKey = key;
      panels[key].classList.add("is-open");

      var targetBtn = wrapper.querySelector('[data-open-panel="' + key + '"]');
      if (targetBtn) {
        targetBtn.classList.add("is-active");
      }

      if (key === "ai") {
        // Kiểm tra lại thời hạn 5h mỗi khi mở khung AI
        var freshHistory = loadAiHistory();
        if (freshHistory.length === 0 && aiHistory.length > 0) {
          aiHistory = [];
          renderAiSpace();
        } else {
          aiSpace.scrollTop = aiSpace.scrollHeight;
        }
      }

      var input = panels[key].querySelector(".chat-input");
      if (input) {
        input.focus();
      }
    }

    openButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        togglePanel(btn.getAttribute("data-open-panel"));
      });
    });

    wrapper.querySelectorAll("[data-close-panel]").forEach(function (btn) {
      btn.addEventListener("click", closeAllPanels);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && activeKey) {
        closeAllPanels();
      }
    });

    // Handle sending messages in Message & AI panels
    wrapper.querySelectorAll("[data-chat-form]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var channel = form.getAttribute("data-chat-form");
        var input = form.querySelector(".chat-input");
        var sendBtn = form.querySelector(".chat-send-btn");
        var value = input.value.trim();
        if (!value) return;

        var space = wrapper.querySelector('[data-messages="' + channel + '"]');

        if (channel !== "ai") {
          space.appendChild(createChatRow("user", value, channel));
          space.scrollTop = space.scrollHeight;
          input.value = "";
          return;
        }

        if (aiPending) return;
        aiPending = true;
        input.value = "";
        input.disabled = true;
        if (sendBtn) sendBtn.disabled = true;

        space.appendChild(createChatRow("user", value, "ai"));

        var typingRow = createChatRow("bot", "Đang trả lời...", "ai");
        var typingBubble = typingRow.querySelector(".chat-bubble");
        if (typingBubble) typingBubble.classList.add("chat-bubble--typing");
        space.appendChild(typingRow);
        space.scrollTop = space.scrollHeight;

        fetch("/api/ai-chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: value,
            history: aiHistory
          })
        })
          .then(function (res) {
            return res.json().then(function (data) {
              return { ok: res.ok, data: data };
            });
          })
          .then(function (result) {
            if (typingRow.parentNode) {
              typingRow.parentNode.removeChild(typingRow);
            }

            if (result.ok && result.data && result.data.reply) {
              var replyText = result.data.reply;
              aiHistory.push({ role: "user", text: value });
              aiHistory.push({ role: "model", text: replyText });
              if (aiHistory.length > 20) {
                aiHistory = aiHistory.slice(-20);
              }
              saveAiHistory(aiHistory);
              space.appendChild(createChatRow("bot", replyText, "ai"));
            } else {
              var errText =
                (result.data && result.data.error) ||
                "Trợ lý AI tạm thời chưa phản hồi được. Bạn vui lòng thử lại sau ít phút nhé 🌱";
              space.appendChild(createChatRow("bot", errText, "ai"));
            }
          })
          .catch(function () {
            if (typingRow.parentNode) {
              typingRow.parentNode.removeChild(typingRow);
            }
            space.appendChild(
              createChatRow(
                "bot",
                "Không thể kết nối tới máy chủ trợ lý AI lúc này. Bạn vui lòng kiểm tra mạng và thử lại nhé 🌱",
                "ai"
              )
            );
          })
          .finally(function () {
            aiPending = false;
            input.disabled = false;
            if (sendBtn) sendBtn.disabled = false;
            input.focus();
            space.scrollTop = space.scrollHeight;
          });
      });
    });
  }

  initFloatingChatWidgets();
})();
