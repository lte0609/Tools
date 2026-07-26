/*
  피드백 위젯 — EmailJS(https://www.emailjs.com) 사용, 무료 플랜으로 충분함.
  설정 방법:
  1) emailjs.com 가입 → Email Services에서 Gmail 등 연결 → Service ID 발급
  2) Email Templates에서 템플릿 생성 (변수: {{message}}, {{page}}, {{contact}}) → Template ID 발급
  3) Account > General에서 Public Key 확인
  4) 아래 3개 값 채우기
*/
const EMAILJS_PUBLIC_KEY = "5l5dt6-rSdylBdvUl";
const EMAILJS_SERVICE_ID = "service_yjmw9in";
const EMAILJS_TEMPLATE_ID = "template_ucr94ik";

(function () {
  const btn = document.createElement("button");
  btn.id = "fb-btn";
  btn.textContent = "💬 피드백";
  document.body.appendChild(btn);

  const overlay = document.createElement("div");
  overlay.id = "fb-overlay";
  overlay.innerHTML = `
    <div id="fb-modal">
      <button id="fb-close">×</button>
      <h3>의견을 남겨주세요</h3>
      <p>불편한 점, 계산이 틀린 것 같은 부분, 추가됐으면 하는 기능 뭐든 좋아요.</p>
      <textarea id="fb-message" rows="4" placeholder="내용을 입력하세요"></textarea>
      <label>연락처 (선택)</label>
      <input type="text" id="fb-contact" placeholder="답변 받고 싶으면 이메일/연락처">
      <button class="btn" id="fb-submit">보내기</button>
      <div id="fb-status"></div>
    </div>
  `;
  document.body.appendChild(overlay);

  const emailjsScript = document.createElement("script");
  emailjsScript.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js";
  emailjsScript.onload = () => {
    if (EMAILJS_PUBLIC_KEY !== "YOUR_PUBLIC_KEY") {
      emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
    }
  };
  document.head.appendChild(emailjsScript);

  btn.onclick = () => overlay.classList.add("show");
  document.getElementById("fb-close").onclick = () => overlay.classList.remove("show");
  overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove("show"); };

  document.getElementById("fb-submit").onclick = () => {
    const message = document.getElementById("fb-message").value.trim();
    const contact = document.getElementById("fb-contact").value.trim();
    const status = document.getElementById("fb-status");

    if (!message) { status.textContent = "내용을 입력해주세요."; status.style.color = "#dc2626"; return; }
    if (EMAILJS_PUBLIC_KEY === "YOUR_PUBLIC_KEY") {
      status.textContent = "관리자 설정 미완료 (shared/feedback.js에 EmailJS 키 입력 필요)";
      status.style.color = "#dc2626";
      return;
    }

    status.textContent = "전송 중...";
    status.style.color = "#64748b";

    emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      message: message,
      contact: contact || "(미입력)",
      page: location.href,
      sent_at: new Date().toLocaleString("ko-KR"),
    }).then(() => {
      status.textContent = "전송 완료! 감사합니다.";
      status.style.color = "#16a34a";
      document.getElementById("fb-message").value = "";
      document.getElementById("fb-contact").value = "";
      setTimeout(() => overlay.classList.remove("show"), 1200);
    }).catch(() => {
      status.textContent = "전송 실패, 잠시 후 다시 시도해주세요.";
      status.style.color = "#dc2626";
    });
  };
})();
