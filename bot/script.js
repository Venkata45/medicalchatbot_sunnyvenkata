document.addEventListener('DOMContentLoaded', () => {
  const chatWindow = document.getElementById('chat-window');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const clearBtn = document.getElementById('clear-chat');
  const themeBtn = document.getElementById('toggle-theme');
  const exportBtn = document.getElementById('export-chat');
  const scrollBtn = document.getElementById('scroll-bottom');
  const submitBtn = form.querySelector('button[type="submit"]');

  const quickButtons = document.querySelectorAll('.quick-prompts button');
  quickButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = btn.textContent?.trim() || '';
      if (!text) return;
      sendMessage(text);
    });
  });

  // Fresh conversation on each load
  appendMessage('bot', 'Hi, I’m MediBot. I can provide general health information. This is not a substitute for professional medical advice.');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    sendMessage(text);
  });

  function sendMessage(text) {
    appendMessage('user', text);
    input.value = '';
    input.focus();
    setInputEnabled(false);

    showTyping();
    // Simulated bot response
    window.setTimeout(() => {
      const reply = generateReply(text);
      hideTyping();
      appendMessage('bot', reply);
      setInputEnabled(true);
    }, 900);
  }

  function appendMessage(sender, text, date = new Date()) {
    const wasNearBottom = isNearBottom();
    const message = document.createElement('div');
    message.className = `message ${sender}`;

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.textContent = text;

    const time = document.createElement('time');
    time.textContent = formatTime(date);

    // Copy button
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.title = 'Copy';
    copyBtn.className = 'copy-btn';
    copyBtn.textContent = '⎘';
    copyBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      navigator.clipboard.writeText(text).then(() => {
        copyBtn.textContent = '✓';
        setTimeout(() => (copyBtn.textContent = '⎘'), 900);
      });
    });
    bubble.appendChild(copyBtn);

    message.appendChild(bubble);
    message.appendChild(time);
    chatWindow.appendChild(message);
    if (wasNearBottom || sender === 'user') {
      scrollToBottom();
    } else {
      updateScrollButton();
    }
  }

  function formatTime(date) {
    const h = String(date.getHours()).padStart(2, '0');
    const m = String(date.getMinutes()).padStart(2, '0');
    return `${h}:${m}`;
  }

  function scrollToBottom() {
    chatWindow.scrollTop = chatWindow.scrollHeight;
    updateScrollButton();
  }

  function isNearBottom() {
    const threshold = 40;
    return chatWindow.scrollHeight - chatWindow.scrollTop - chatWindow.clientHeight < threshold;
  }

  function updateScrollButton() {
    if (!scrollBtn) return;
    if (isNearBottom()) {
      scrollBtn.classList.remove('show');
    } else {
      scrollBtn.classList.add('show');
    }
  }

  function generateReply(userText) {
    const text = userText.toLowerCase();

    if (text.includes('emergency') || text.includes('chest pain') || text.includes('stroke')) {
      return 'If this could be an emergency, call your local emergency number immediately.';
    }
    if (text.includes('fever') || text.includes('temperature')) {
      return 'For fever: stay hydrated and rest. Consider acetaminophen/ibuprofen as directed. Seek care if fever is high, persistent, or with severe symptoms.';
    }
    if (text.includes('sore throat') || text.includes('throat')) {
      return 'For sore throat: warm fluids, lozenges, and rest may help. If symptoms last >48–72 hours, or include trouble breathing or swallowing, seek medical care.';
    }
    if (text.includes('headache')) {
      return 'For mild headaches: hydration, rest, and OTC pain relievers as directed. Seek care if severe, sudden, or with neurological symptoms.';
    }
    if (text.includes('cold') || text.includes('flu')) {
      return 'Colds are usually milder than flu. Rest, fluids, and symptomatic care help. Seek care if high fever, chest pain, or worsening symptoms.';
    }
    if (text.includes('medicine') || text.includes('medication') || text.includes('drug')) {
      return 'Always follow medication labels and your clinician’s guidance. Check for allergies or interactions. When in doubt, consult a pharmacist or clinician.';
    }

    return 'I can share general health info. Please describe your symptoms, duration, and any medications/allergies. This is not medical advice.';
  }

  // Typing indicator
  let typingEl = null;
  function showTyping() {
    setInputEnabled(false);
    if (typingEl) return;
    typingEl = document.createElement('div');
    typingEl.className = 'message bot';
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.innerHTML = '<span class="typing"><span class="dot"></span><span class="dot"></span><span class="dot"></span></span>';
    const time = document.createElement('time');
    time.textContent = formatTime(new Date());
    typingEl.appendChild(bubble);
    typingEl.appendChild(time);
    chatWindow.appendChild(typingEl);
    scrollToBottom();
  }
  function hideTyping() {
    if (!typingEl) return;
    chatWindow.removeChild(typingEl);
    typingEl = null;
    setInputEnabled(true);
  }

  function setInputEnabled(enabled) {
    input.disabled = !enabled;
    if (submitBtn) submitBtn.disabled = !enabled;
  }

  // Clear chat
  clearBtn?.addEventListener('click', () => {
    hideTyping();
    chatWindow.innerHTML = '';
    appendMessage('bot', 'Hi, I’m MediBot. I can provide general health information. This is not a substitute for professional medical advice.');
    input.focus();
  });

  // Theme toggle (persist preference)
  const savedTheme = localStorage.getItem('medibot_theme') || 'dark';
  applyTheme(savedTheme);
  themeBtn?.addEventListener('click', () => {
    const next = document.body.classList.contains('theme-light') ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem('medibot_theme', next); } catch {}
  });

  function applyTheme(mode) {
    if (mode === 'light') {
      document.body.classList.add('theme-light');
      if (themeBtn) themeBtn.textContent = '☀️';
    } else {
      document.body.classList.remove('theme-light');
      if (themeBtn) themeBtn.textContent = '🌓';
    }
  }

  // Export chat to .txt
  exportBtn?.addEventListener('click', () => {
    const lines = [];
    chatWindow.querySelectorAll('.message').forEach((el) => {
      const who = el.classList.contains('bot') ? 'Bot' : 'You';
      const t = el.querySelector('time')?.textContent || '';
      const txt = el.querySelector('.bubble')?.textContent || '';
      lines.push(`[${t}] ${who}: ${txt}`);
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'medibot_chat.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  // Scroll button behavior
  chatWindow.addEventListener('scroll', updateScrollButton);
  scrollBtn?.addEventListener('click', () => scrollToBottom());
});


