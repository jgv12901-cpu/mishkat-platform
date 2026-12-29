# -*- coding: utf-8 -*-
"""Add voice input (Arabic speech recognition) + spoken replies to the assistant page."""
p = 'public/app.js'
s = open(p, encoding='utf-8').read()
start = s.index('async function assistant() {')
end = s.index('function loginPage() {')

new = r'''function aiVoiceOn() {
  try { return localStorage.getItem("mk_ai_voice") !== "0"; } catch (e) { return true; }
}
function setAiVoice(on) {
  try { localStorage.setItem("mk_ai_voice", on ? "1" : "0"); } catch (e) {}
}

async function assistant() {
  const hash = location.hash || "";
  const lessonId = (hash.split("?lesson=")[1] || "").split("&")[0].trim();
  const autoListen = /[?&]listen=1/.test(hash);
  app.innerHTML = `
    <h1>مشكاة — المساعد الدراسي</h1>
    <p class="small">اسأل في أي مادة دراسية، بالكتابة أو بالصوت. المساعد يجيبك بالعربية من محتوى المنصة، ومن المنهج العام لما يكون الموضوع غير منشور بعد.</p>
    <div class="ai-voice">
      <button id="voiceToggle" class="voice-toggle ${aiVoiceOn() ? "on" : ""}" type="button" aria-pressed="${aiVoiceOn() ? "true" : "false"}">
        ${aiVoiceOn() ? "🔊 اسمع الردود تلقائيًا: شغّال" : "🔇 اسمع الردود تلقائيًا: مقفول"}
      </button>
      <span class="small">الرد بيظهر مكتوب دايمًا، وبيتقرأ بصوت الجهاز العربي لما التشغيل التلقائي شغّال. مفيش أي تسجيل بيتحفظ.</span>
    </div>
    <div class="chat" id="chat">
      <div class="msg bot">أهلًا ${esc(ME && ME.name ? ME.name : "بك")}! أنا مشكاة، مساعدك في كل المواد. اضغط زر الميكروفون واتكلم، أو اكتب سؤالك.</div>
    </div>
    <div id="sttStatus" class="stt-status small" hidden></div>
    <form class="chat-input" id="aiform">
      <textarea id="q" placeholder="اكتب سؤالك، أو اضغط الميكروفون واتكلم…"></textarea>
      <button class="btn ghost mic-btn" id="micBtn" type="button" aria-label="اتكلم بسؤالك" title="اتكلم بسؤالك">
        <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3"/></svg>
        <span>اتكلم</span>
      </button>
      <button class="btn lime" type="submit">${ico("send")}<span>أرسل</span></button>
    </form>
    <div id="aierr"></div>
  `;
  document.querySelectorAll("#chat .msg.bot").forEach((el) => addSpeak(el));

  const status = document.getElementById("sttStatus");
  const micBtn = document.getElementById("micBtn");
  const ta = document.getElementById("q");
  const chat = document.getElementById("chat");
  const form = document.getElementById("aiform");

  function say(msg, kind) {
    if (!status) return;
    status.hidden = !msg;
    status.textContent = msg || "";
    status.className = "stt-status small" + (kind ? " " + kind : "");
  }

  const vt = document.getElementById("voiceToggle");
  if (vt) vt.addEventListener("click", () => {
    const on = !aiVoiceOn();
    setAiVoice(on);
    vt.classList.toggle("on", on);
    vt.setAttribute("aria-pressed", on ? "true" : "false");
    vt.textContent = on ? "🔊 اسمع الردود تلقائيًا: شغّال" : "🔇 اسمع الردود تلقائيًا: مقفول";
    if (!on && window.speechSynthesis) window.speechSynthesis.cancel();
    if (on) unlockSpeech();
  });

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  let listening = false;

  function stopListen() {
    listening = false;
    if (micBtn) micBtn.classList.remove("on");
    try { if (rec) rec.stop(); } catch (e) {}
  }

  function startListen() {
    if (!SR) {
      say("المتصفح ده مش بيدعم الإدخال بالصوت. اكتب سؤالك في الخانة وهيتم الإجابة عليه.", "warn");
      if (ta) ta.focus();
      return;
    }
    if (listening) { stopListen(); return; }
    try {
      rec = new SR();
      rec.lang = "ar-SA";
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      listening = true;
      if (micBtn) micBtn.classList.add("on");
      say("جاري الاستماع… اتكلم الآن.", "on");
      rec.onresult = (ev) => {
        let text = "";
        for (let i = 0; i < ev.results.length; i++) text += ev.results[i][0].transcript;
        text = (text || "").trim();
        if (ta) ta.value = text;
        const last = ev.results[ev.results.length - 1];
        if (last && last.isFinal && text) {
          say("تم السماع، بجهّز الإجابة…", "on");
          submitQuestion(text);
        }
      };
      rec.onerror = (ev) => {
        listening = false;
        if (micBtn) micBtn.classList.remove("on");
        const code = ev && ev.error;
        if (code === "not-allowed" || code === "service-not-allowed") say("الميكروفون مقفول. اسمح للمتصفح باستخدام الميكروفون من إعدادات الموقع ثم جرّب تاني، أو اكتب سؤالك.", "warn");
        else if (code === "no-speech") say("ما سمعتش صوت. اضغط الميكروفون واتكلم قريب منه.", "warn");
        else if (code === "audio-capture") say("مفيش ميكروفون متاح على الجهاز. اكتب سؤالك بدل الصوت.", "warn");
        else if (code === "network") say("خدمة الصوت محتاجة إنترنت وهي مش متاحة دلوقتي. اكتب سؤالك.", "warn");
        else say("تعذّر الإدخال بالصوت (" + (code || "خطأ") + "). اكتب سؤالك والمساعد هيجاوب.", "warn");
      };
      rec.onend = () => {
        listening = false;
        if (micBtn) micBtn.classList.remove("on");
      };
      rec.start();
    } catch (e) {
      listening = false;
      if (micBtn) micBtn.classList.remove("on");
      say("تعذّر تشغيل الميكروفون. اكتب سؤالك والمساعد هيجاوب.", "warn");
    }
  }

  if (micBtn) micBtn.addEventListener("click", startListen);

  async function submitQuestion(question) {
    question = (question || "").trim();
    if (!question) return;
    Sound.send();
    if (aiVoiceOn()) unlockSpeech();
    chat.insertAdjacentHTML("beforeend", `<div class="msg user">${esc(question)}</div>`);
    if (ta) ta.value = "";
    const pending = document.createElement("div");
    pending.className = "msg bot";
    pending.textContent = "يكتب…";
    chat.appendChild(pending);
    try {
      const res = await api("/ai/chat", { method: "POST", body: JSON.stringify({ question, lessonId: lessonId || null }) });
      pending.textContent = res.answer;
      pending.dataset.text = res.answer;
      addSpeak(pending);
      if (aiVoiceOn()) speakText(res.answer, pending.querySelector(".speak"));
      say("");
    } catch (e) {
      pending.textContent = "تعذّر الوصول للمساعد الآن: " + e.message;
    }
    pending.scrollIntoView({ block: "end", behavior: "smooth" });
  }

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    submitQuestion(ta.value);
  });

  if (autoListen) {
    say("اضغط زر الميكروفون واتكلم، أو اسمح للميكروفون لو المتصفح طلب إذن.", "");
    setTimeout(() => { if (ta) ta.focus(); startListen(); }, 350);
  }
}

'''
s = s[:start] + new + s[end:]
open(p, 'w', encoding='utf-8').write(s)
print('assistant rewritten')
