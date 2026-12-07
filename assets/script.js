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
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
    camera:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>'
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

  function createChatRow(sender, text, channel, imagePreviewUrl) {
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
    if (sender === "user" && imagePreviewUrl) {
      var imgEl = document.createElement("img");
      imgEl.className = "chat-bubble-img";
      imgEl.src = imagePreviewUrl;
      imgEl.alt = "Ảnh đính kèm";
      bubble.appendChild(imgEl);
      if (text) {
        var spanEl = document.createElement("span");
        spanEl.textContent = text;
        bubble.appendChild(spanEl);
      }
    } else if (sender === "bot" && channel === "ai") {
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
        '<div class="chat-phone-strip">' +
          '<input class="chat-phone-input" type="tel" data-message-phone placeholder="SĐT / Zalo của bạn (để tư vấn viên liên hệ lại)" />' +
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
        '<div class="chat-quick-bar" aria-label="Gợi ý câu hỏi nhanh">' +
          '<button class="chat-quick-chip" type="button" data-quick-ai="Đất chua pH 5.0 nên dùng loại vật liệu nào và bón ra sao?">Đất chua pH 5.0 dùng loại nào?</button>' +
          '<button class="chat-quick-chip" type="button" data-quick-ai="Bê tông tái chế bón vào đất có an toàn và có bị đông cứng không?">Có an toàn cho đất không?</button>' +
          '<button class="chat-quick-chip" type="button" data-quick-ai="Hướng dẫn tôi cách đăng ký nhận mẫu thử nghiệm">Cách đăng ký mẫu thử?</button>' +
        '</div>' +
        '<div class="chat-preview-bar" data-ai-preview-bar>' +
          '<div class="chat-preview-info">' +
            '<img class="chat-preview-thumb" data-ai-preview-img alt="Xem trước ảnh" />' +
            '<span class="chat-preview-label" data-ai-preview-name>Ảnh đã chọn</span>' +
          '</div>' +
          '<button class="chat-preview-remove" type="button" data-ai-preview-remove aria-label="Bỏ ảnh">×</button>' +
        '</div>' +
        '<form class="chat-input-form" data-chat-form="ai">' +
          '<input type="file" accept="image/*" hidden data-ai-file-input />' +
          '<button class="chat-attach-btn" type="button" data-ai-attach-btn title="Gửi ảnh đất hoặc giấy đo pH" aria-label="Gửi ảnh cho trợ lý AI">' + ICONS.camera + '</button>' +
          '<input class="chat-input" type="text" placeholder="Đặt câu hỏi hoặc gửi ảnh đất..." autocomplete="off" />' +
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

    // Pending image state for AI Vision
    var pendingAiImage = null;
    var aiFileInput = wrapper.querySelector("[data-ai-file-input]");
    var aiAttachBtn = wrapper.querySelector("[data-ai-attach-btn]");
    var aiPreviewBar = wrapper.querySelector("[data-ai-preview-bar]");
    var aiPreviewImg = wrapper.querySelector("[data-ai-preview-img]");
    var aiPreviewName = wrapper.querySelector("[data-ai-preview-name]");
    var aiPreviewRemove = wrapper.querySelector("[data-ai-preview-remove]");

    function clearPendingImage() {
      pendingAiImage = null;
      if (aiFileInput) aiFileInput.value = "";
      if (aiPreviewBar) aiPreviewBar.classList.remove("is-visible");
    }

    function compressImageFile(file, callback) {
      var reader = new FileReader();
      reader.onload = function (ev) {
        var img = new Image();
        img.onload = function () {
          var maxDim = 960;
          var w = img.width;
          var h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          var canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          var dataUrl = canvas.toDataURL("image/jpeg", 0.8);
          var base64 = dataUrl.split(",")[1];
          callback({
            mimeType: "image/jpeg",
            base64: base64,
            dataUrl: dataUrl,
            name: file.name || "soil-photo.jpg"
          });
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }

    if (aiAttachBtn && aiFileInput) {
      aiAttachBtn.addEventListener("click", function () {
        aiFileInput.click();
      });
      aiFileInput.addEventListener("change", function () {
        var file = aiFileInput.files && aiFileInput.files[0];
        if (!file) return;
        compressImageFile(file, function (compressed) {
          pendingAiImage = compressed;
          if (aiPreviewImg) aiPreviewImg.src = compressed.dataUrl;
          if (aiPreviewName) aiPreviewName.textContent = compressed.name;
          if (aiPreviewBar) aiPreviewBar.classList.add("is-visible");
        });
      });
    }

    if (aiPreviewRemove) {
      aiPreviewRemove.addEventListener("click", clearPendingImage);
    }

    function sendAiQuestion(questionText) {
      var aiForm = wrapper.querySelector('[data-chat-form="ai"]');
      var input = aiForm ? aiForm.querySelector(".chat-input") : null;
      var sendBtn = aiForm ? aiForm.querySelector(".chat-send-btn") : null;
      var value = String(questionText || "").trim();
      var imageToSend = pendingAiImage;
      if ((!value && !imageToSend) || aiPending) return;

      if (activeKey !== "ai") {
        togglePanel("ai");
      }

      aiPending = true;
      clearPendingImage();
      if (input) {
        input.value = "";
        input.disabled = true;
      }
      if (sendBtn) sendBtn.disabled = true;

      var displayUserText = value || (imageToSend ? "Nhờ AI phân tích hình ảnh này giúp tôi" : "");
      aiSpace.appendChild(
        createChatRow("user", displayUserText, "ai", imageToSend ? imageToSend.dataUrl : null)
      );

      var typingRow = createChatRow("bot", "Đang phân tích...", "ai");
      var typingBubble = typingRow.querySelector(".chat-bubble");
      if (typingBubble) typingBubble.classList.add("chat-bubble--typing");
      aiSpace.appendChild(typingRow);
      aiSpace.scrollTop = aiSpace.scrollHeight;

      var currentLang = (window.MamDaLang && window.MamDaLang.current) || "vi";
      var reqBody = {
        message: value,
        history: aiHistory,
        lang: currentLang
      };
      if (imageToSend) {
        reqBody.image = {
          mimeType: imageToSend.mimeType,
          base64: imageToSend.base64
        };
      }

      fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reqBody)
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
            aiHistory.push({
              role: "user",
              text: imageToSend ? "[Đã gửi 1 hình ảnh] " + displayUserText : displayUserText
            });
            aiHistory.push({ role: "model", text: replyText });
            if (aiHistory.length > 20) {
              aiHistory = aiHistory.slice(-20);
            }
            saveAiHistory(aiHistory);
            aiSpace.appendChild(createChatRow("bot", replyText, "ai"));
          } else {
            var errText =
              (result.data && result.data.error) ||
              "Trợ lý AI tạm thời chưa phản hồi được. Bạn vui lòng thử lại sau ít phút nhé 🌱";
            aiSpace.appendChild(createChatRow("bot", errText, "ai"));
          }
        })
        .catch(function () {
          if (typingRow.parentNode) {
            typingRow.parentNode.removeChild(typingRow);
          }
          aiSpace.appendChild(
            createChatRow(
              "bot",
              "Không thể kết nối tới máy chủ trợ lý AI lúc này. Bạn vui lòng kiểm tra mạng và thử lại nhé 🌱",
              "ai"
            )
          );
        })
        .finally(function () {
          aiPending = false;
          if (input) {
            input.disabled = false;
            input.focus();
          }
          if (sendBtn) sendBtn.disabled = false;
          aiSpace.scrollTop = aiSpace.scrollHeight;
        });
    }

    // Quick reply chips for AI
    wrapper.querySelectorAll("[data-quick-ai]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        sendAiQuestion(chip.getAttribute("data-quick-ai"));
      });
    });

    // Expose helpers so Calculator can open AI or Zalo directly
    window.MamDaChat = {
      askAI: sendAiQuestion,
      openPanel: function (key) {
        if (activeKey !== key) togglePanel(key);
      }
    };

    // Handle sending messages in Message & AI panels
    wrapper.querySelectorAll("[data-chat-form]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var channel = form.getAttribute("data-chat-form");
        var input = form.querySelector(".chat-input");
        var sendBtn = form.querySelector(".chat-send-btn");
        var value = input.value.trim();

        if (channel === "ai") {
          if (!value && !pendingAiImage) return;
          sendAiQuestion(value);
          return;
        }
        if (!value) return;

        // Message channel -> send to /api/contact
        var phoneInput = wrapper.querySelector("[data-message-phone]");
        var phoneVal = phoneInput ? phoneInput.value.trim() : "";

        messageSpace.appendChild(createChatRow("user", value, "message"));
        messageSpace.scrollTop = messageSpace.scrollHeight;
        input.value = "";
        if (sendBtn) sendBtn.disabled = true;

        fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "live_message",
            phone: phoneVal,
            message: value
          })
        })
          .then(function (res) {
            return res.json();
          })
          .then(function (data) {
            var confirmText =
              (data && data.message) ||
              "Cảm ơn bạn đã nhắn tin! Tư vấn viên sẽ phản hồi sớm nhất.";
            messageSpace.appendChild(createChatRow("bot", confirmText, "message"));
          })
          .catch(function () {
            messageSpace.appendChild(
              createChatRow(
                "bot",
                "Tin nhắn tạm thời chưa gửi được do lỗi mạng. Bạn có thể bấm nút Zalo (0374 357 997) để trao đổi ngay nhé!",
                "message"
              )
            );
          })
          .finally(function () {
            if (sendBtn) sendBtn.disabled = false;
            messageSpace.scrollTop = messageSpace.scrollHeight;
          });
      });
    });
  }

  // =========================================================================
  // Soil Amendment & Green Impact Calculator (san-pham.html)
  // =========================================================================
  function initSoilCalculator() {
    var root = document.querySelector("[data-soil-calculator]");
    if (!root) return;

    var areaEl = root.querySelector("[data-calc-area]");
    var unitEl = root.querySelector("[data-calc-unit]");
    var phEl = root.querySelector("[data-calc-ph]");
    var cropEl = root.querySelector("[data-calc-crop]");

    var outKg = root.querySelector("[data-out-kg]");
    var outBags = root.querySelector("[data-out-bags]");
    var outWaste = root.querySelector("[data-out-waste]");
    var outCo2 = root.querySelector("[data-out-co2]");
    var outTip = root.querySelector("[data-out-tip]");

    var askAiBtn = root.querySelector("[data-ask-ai-calc]");
    var openZaloBtn = root.querySelector("[data-open-zalo-calc]");
    var printCalcBtn = root.querySelector("[data-print-calc]");
    var latestReport = {};

    // Định mức tham khảo (kg MD-CA01 trên 100 m²) theo độ pH
    var phRates = {
      "4.5": 18,
      "5.0": 12,
      "5.5": 8,
      "6.0": 4
    };

    var cropFactors = {
      "rau-mau": { mult: 1.0, label: "rau màu & hoa màu" },
      "cay-an-qua": { mult: 1.15, label: "cây ăn quả lâu năm" },
      "lua-cong-nghiep": { mult: 0.9, label: "lúa / cây công nghiệp" }
    };

    var latestSummary = "";

    function formatMass(kg) {
      if (kg >= 1000) {
        return (kg / 1000).toFixed(2).replace(/\.00$/, "") + " tấn";
      }
      return Math.round(kg).toLocaleString("vi-VN") + " kg";
    }

    function compute() {
      var rawArea = parseFloat(areaEl.value);
      if (isNaN(rawArea) || rawArea <= 0) rawArea = 100;
      var areaM2 = unitEl.value === "ha" ? rawArea * 10000 : rawArea;
      var phVal = phEl.value;
      var cropInfo = cropFactors[cropEl.value] || cropFactors["rau-mau"];
      var basePer100 = phRates[phVal] || 12;

      var kgNeeded = Math.max(5, Math.round((areaM2 / 100) * basePer100 * cropInfo.mult));
      var bags = Math.max(1, Math.ceil(kgNeeded / 25));
      // Ước tính ~0.18 kg CO2 giảm phát thải/khoáng hóa trên mỗi kg bột bê tông tái chế thay thế vôi nung
      var co2Kg = Math.max(1, Math.round(kgNeeded * 0.18));

      outKg.textContent = formatMass(kgNeeded);
      outBags.textContent = "Tương đương ~" + bags.toLocaleString("vi-VN") + " bao (25 kg)";
      outWaste.textContent = formatMass(kgNeeded);
      outCo2.textContent = "~" + formatMass(co2Kg);

      if (phVal === "4.5") {
        outTip.textContent =
          "Đất đang khá chua (pH ~4.5): nên chia làm 2 đợt bón cách nhau 15–20 ngày, kết hợp phân hữu cơ hoai mục để ổn định pH an toàn.";
      } else if (phVal === "6.0") {
        outTip.textContent =
          "Đất gần mức trung tính (pH ~6.0): chỉ cần bón lượng nhẹ bổ sung khoáng Canxi & Silic đầu vụ để duy trì độ tơi xốp.";
      } else {
        outTip.textContent =
          "Khuyến nghị rải đều khi làm đất trước xuống giống 7–10 ngày, tưới ẩm và kết hợp phân hữu cơ hoai mục.";
      }

      var areaDisplay = rawArea + " " + (unitEl.value === "ha" ? "ha" : "m²");
      latestReport = {
        area: areaDisplay,
        ph: phVal,
        crop: cropInfo.label,
        mass: formatMass(kgNeeded),
        bags: "~" + bags.toLocaleString("vi-VN") + " bao (25 kg)",
        co2: "~" + formatMass(co2Kg),
        tip: outTip.textContent
      };
      latestSummary =
        "Tôi vừa dùng công cụ tính liều lượng: diện tích " +
        areaDisplay +
        ", đất pH " +
        phVal +
        ", trồng " +
        cropInfo.label +
        ". Hệ thống ước tính cần khoảng " +
        formatMass(kgNeeded) +
        " bột khoáng MD-CA01 (~" +
        bags +
        " bao 25 kg). Hãy tư vấn thêm cách bón hiệu quả giúp tôi.";
    }

    [areaEl, unitEl, phEl, cropEl].forEach(function (el) {
      el.addEventListener("input", compute);
      el.addEventListener("change", compute);
    });

    if (askAiBtn) {
      askAiBtn.addEventListener("click", function () {
        if (window.MamDaChat && window.MamDaChat.askAI) {
          window.MamDaChat.askAI(latestSummary);
        }
      });
    }

    if (openZaloBtn) {
      openZaloBtn.addEventListener("click", function () {
        if (window.MamDaChat && window.MamDaChat.openPanel) {
          window.MamDaChat.openPanel("zalo");
        }
      });
    }

    if (printCalcBtn) {
      printCalcBtn.addEventListener("click", function () {
        var win = window.open("", "_blank", "width=820,height=900");
        if (!win) return;
        var today = new Date().toLocaleDateString("vi-VN");
        win.document.write(
          '<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>Phiếu ước tính cải tạo đất — Mầm Đá</title>' +
          '<style>body{font-family:"Be Vietnam Pro",Segoe UI,sans-serif;color:#242823;padding:36px;max-width:740px;margin:0 auto;line-height:1.6;}' +
          '.head{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #3B6846;padding-bottom:14px;margin-bottom:24px;}' +
          '.brand{font-size:20px;font-weight:700;color:#2B4E34;}.sub{font-size:12px;color:#7A5B43;}' +
          'h1{font-size:20px;margin:0 0 14px;}table{width:100%;border-collapse:collapse;margin:16px 0;}' +
          'th,td{border:1px solid #D7D6CF;padding:10px 12px;text-align:left;font-size:14px;}th{background:#F6F5F2;}' +
          '.tip{background:#F3EDE6;border-left:4px solid #7A5B43;padding:12px 14px;margin:16px 0;font-size:14px;}' +
          '.foot{display:flex;justify-content:space-between;align-items:center;margin-top:28px;padding-top:16px;border-top:1px solid #D7D6CF;}' +
          '.qr{width:96px;height:96px;border:1px solid #D7D6CF;padding:4px;}@media print{button{display:none;}}</style></head><body>' +
          '<div class="head"><div><div class="brand">Mầm Đá</div><div class="sub">Bê tông tái chế cho nông nghiệp bền vững</div></div>' +
          '<div style="font-size:12px;color:#646761;">Ngày lập: ' + today + '</div></div>' +
          '<h1>PHIẾU ƯỚC TÍNH LIỀU LƯỢNG CẢI TẠO ĐẤT (MD-CA01)</h1>' +
          '<table><tbody>' +
          '<tr><th>Diện tích canh tác</th><td>' + escapeHtml(latestReport.area) + '</td></tr>' +
          '<tr><th>Độ pH hiện tại</th><td>pH ~' + escapeHtml(latestReport.ph) + '</td></tr>' +
          '<tr><th>Nhóm cây trồng</th><td>' + escapeHtml(latestReport.crop) + '</td></tr>' +
          '<tr><th>Lượng bột khoáng MD-CA01 khuyến nghị</th><td><strong>' + escapeHtml(latestReport.mass) + '</strong> (' + escapeHtml(latestReport.bags) + ')</td></tr>' +
          '<tr><th>Phế thải bê tông được tái chế</th><td>' + escapeHtml(latestReport.mass) + '</td></tr>' +
          '<tr><th>Ước tính CO₂ giảm phát thải / khoáng hóa</th><td>' + escapeHtml(latestReport.co2) + '</td></tr>' +
          '</tbody></table>' +
          '<div class="tip"><strong>Khuyến nghị kỹ thuật:</strong> ' + escapeHtml(latestReport.tip) + '</div>' +
          '<div class="foot"><div style="font-size:13px;"><strong>Liên hệ tư vấn &amp; nhận mẫu thử:</strong><br/>Zalo / ĐT: 0374 357 997<br/>Website: betong-xanh-nong-nghiep.vercel.app</div>' +
          '<img class="qr" src="' + window.location.origin + '/assets/images/zalo-qr.jpg" alt="QR Zalo" /></div>' +
          '<script>window.onload=function(){window.print();};</script></body></html>'
        );
        win.document.close();
      });
    }

    compute();
  }

  // =========================================================================
  // Two-Way Registration Form (dich-vu.html)
  // =========================================================================
  function initIntakeForm() {
    var form = document.querySelector("[data-intake-form]");
    if (!form) return;

    var tabs = document.querySelectorAll("[data-intake-tab]");
    var typeInput = form.querySelector("[data-intake-type]");
    var labelName = form.querySelector("[data-label-name]");
    var labelLocation = form.querySelector("[data-label-location]");
    var labelDetail = form.querySelector("[data-label-detail]");
    var labelNote = form.querySelector("[data-label-note]");
    var nameInput = form.querySelector("#intake-name");
    var detailInput = form.querySelector("#intake-detail");
    var submitBtn = form.querySelector("[data-intake-submit]");
    var statusEl = form.querySelector("[data-intake-status]");

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var mode = tab.getAttribute("data-intake-tab");
        typeInput.value = mode;

        tabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });

        if (mode === "concrete_supply") {
          labelName.textContent = "Người liên hệ / Đơn vị thi công *";
          nameInput.placeholder = "Ví dụ: Công ty Xây dựng X / Anh Minh";
          labelLocation.textContent = "Vị trí công trình phá dỡ";
          labelDetail.textContent = "Khối lượng bê tông ước tính";
          detailInput.placeholder = "Ví dụ: Khoảng 25 m³ bê tông dầm sàn sạch";
          labelNote.textContent = "Ghi chú tình trạng bê tông (đã tách thép, độ sạch, thời gian thu gom...)";
        } else {
          labelName.textContent = "Họ tên / Tên nông trại *";
          nameInput.placeholder = "Ví dụ: Nguyễn Văn A / Vườn rau Hữu Cơ";
          labelLocation.textContent = "Khu vực nông trại";
          labelDetail.textContent = "Diện tích & loại cây trồng";
          detailInput.placeholder = "Ví dụ: 2.000 m², rau màu, đất hơi chua";
          labelNote.textContent = "Ghi chú nhu cầu (mẫu MD-CA01, MD-DR02, đo đất...)";
        }

        statusEl.textContent = "";
        statusEl.classList.remove("is-error");
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var formData = new FormData(form);
      var payload = {
        type: formData.get("type"),
        name: formData.get("name"),
        phone: formData.get("phone"),
        location: formData.get("location"),
        detail: formData.get("detail"),
        note: formData.get("note")
      };

      submitBtn.disabled = true;
      statusEl.textContent = "Đang gửi thông tin...";
      statusEl.classList.remove("is-error");

      fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res.json().then(function (data) {
            return { ok: res.ok, data: data };
          });
        })
        .then(function (result) {
          if (result.ok) {
            statusEl.textContent =
              (result.data && result.data.message) ||
              "Đã gửi đăng ký thành công!";
            form.reset();
            typeInput.value = document
              .querySelector(".intake-tab.is-active")
              .getAttribute("data-intake-tab");
          } else {
            statusEl.classList.add("is-error");
            statusEl.textContent =
              (result.data && result.data.error) ||
              "Vui lòng kiểm tra lại thông tin bắt buộc.";
          }
        })
        .catch(function () {
          statusEl.classList.add("is-error");
          statusEl.textContent =
            "Không thể gửi lúc này. Bạn vui lòng liên hệ trực tiếp Zalo 0374 357 997.";
        })
        .finally(function () {
          submitBtn.disabled = false;
        });
    });
  }

  // =========================================================================
  // Before / After Comparison Slider (index.html)
  // =========================================================================
  function initBeforeAfterSlider() {
    var sliders = document.querySelectorAll("[data-ba-slider]");
    sliders.forEach(function (slider) {
      var range = slider.querySelector("[data-ba-range]");
      var leftBadge = slider.querySelector(".ba-badge--left");
      var rightBadge = slider.querySelector(".ba-badge--right");
      if (!range) return;
      function updatePos() {
        var val = Number(range.value);
        slider.style.setProperty("--ba-pos", val + "%");
        if (leftBadge) leftBadge.style.opacity = val < 28 ? "0" : "1";
        if (rightBadge) rightBadge.style.opacity = val > 72 ? "0" : "1";
      }
      range.addEventListener("input", updatePos);
      updatePos();
    });
  }

  // =========================================================================
  // Bilingual VI | EN Switcher (persisted across all 3 pages)
  // =========================================================================
  function initLanguageSwitcher() {
    var LANG_KEY = "mamda_lang_v1";
    var dict = {
      en: {
        "nav.about": "About",
        "nav.products": "Products",
        "nav.services": "Services",
        "about.eyebrow": "Circular Agriculture · Recycled Construction Materials",
        "about.heroTitle": "Transforming clean concrete waste into sustainable soil amendments and farm infrastructure",
        "about.heroLead": "Mầm Đá processes clean demolition concrete into calcium-rich mineral powder for acidic soil remediation, porous drainage aggregates, and permeable farm walkways.",
        "about.ctaProducts": "Explore products",
        "about.ctaServices": "View services",
        "about.baTitle": "Visual Before & After Soil Comparison",
        "about.baNote": "Drag the slider left or right to compare compacted acidic soil against loose mineral-amended soil.",
        "about.baBefore": "Before",
        "about.baAfter": "After 8 weeks",
        "about.sitesTitle": "Featured Pilot Models",
        "about.sitesNote": "Controlled field trial directions across Vietnam's key agricultural regions.",
        "products.eyebrow": "Product Catalog",
        "products.title": "Agricultural materials from recycled concrete",
        "products.desc": "Crushed, screened, and pH-controlled materials tailored for soil remediation, root-zone drainage, and permeable farm infrastructure.",
        "calc.askAi": "Ask AI about this result",
        "calc.zalo": "Consult via Zalo",
        "calc.printPdf": "Export report (PDF)",
        "services.eyebrow": "Field Services",
        "services.title": "End-to-end support from concrete collection to farm application",
        "services.desc": "Beyond packaged materials, we provide soil testing, clean demolition concrete intake, and permeable pathway installation."
      }
    };

    var originals = {};
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      originals[el.getAttribute("data-i18n")] = el.textContent;
    });

    var buttons = document.querySelectorAll("[data-set-lang]");

    function applyLang(lang) {
      var safeLang = lang === "en" ? "en" : "vi";
      window.MamDaLang = { current: safeLang };
      document.documentElement.lang = safeLang;

      try {
        window.localStorage.setItem(LANG_KEY, safeLang);
      } catch (e) {}

      buttons.forEach(function (btn) {
        btn.classList.toggle("is-active", btn.getAttribute("data-set-lang") === safeLang);
      });

      document.querySelectorAll("[data-i18n]").forEach(function (el) {
        var key = el.getAttribute("data-i18n");
        if (safeLang === "en" && dict.en[key]) {
          el.textContent = dict.en[key];
        } else if (originals[key]) {
          el.textContent = originals[key];
        }
      });
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyLang(btn.getAttribute("data-set-lang"));
      });
    });

    var saved = "vi";
    try {
      saved = window.localStorage.getItem(LANG_KEY) || "vi";
    } catch (e) {}
    applyLang(saved);
  }

  initFloatingChatWidgets();
  initSoilCalculator();
  initIntakeForm();
  initBeforeAfterSlider();
  initLanguageSwitcher();
})();
