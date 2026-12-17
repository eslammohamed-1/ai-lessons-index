/* =====================================================================
   معامل — قائمة المعامل اللي بتظهر في نافذة زرار «معامل».
   إزاي تضيف معمل جديد (سطر واحد):
   1) ابني المعمل وحط نسخته الجاهزة في labs/<اسم-المعمل>/ (لازم يكون فيها index.html).
   2) ضيف سطر جديد جوه المصفوفة LABS تحت، بنفس الشكل:
      { title: "اسم المعمل", desc: "وصف في سطر واحد", url: "labs/<اسم-المعمل>/" },
   وخلاص — الزرار والنافذة هيقروا القائمة دي لوحدهم.
   ===================================================================== */
window.LABS = [
  { title: "معمل Gemini TTS التفاعلي", desc: "١٢ قسم بحوار إسلام وعلاء من أساسيات الصوت لحد Gemini TTS، بمعامل صوت وتجارب حية ومصنع كود وعيادة تشخيص واختبار في الآخر.", url: "labs/gemini-tts/" },
  { title: "معمل Function Calling التفاعلي", desc: "١٢ قسم بحوار إسلام وعلاء: إزاي الموديل يطلب دالة وكودك ينفّذها، بمخطط المشروع وحكاية المطعم ومحاكي اللفتين وكود Python وJavaScript ومصنع كود وعيادة تشخيص.", url: "labs/function-calling/" },
  { title: "معمل Structured Outputs التفاعلي", desc: "١٢ قسم بحوار إسلام وعلاء: من إيميل العميل لتذكرة JSON بشكل مضمون عن طريق response_format، بفورم Pydantic وZod ومصنع كود وعيادة تشخيص وبلاغ هبة.", url: "labs/structured-outputs/" },
  { title: "معمل AWS Storage & Compute التفاعلي", desc: "١٣ قسم بحوار إسلام وعلاء من رحلة المبتدئ: تجهيز حساب AWS بأمان، S3 وEBS وEFS والأرشفة، من EC2 للـ Pod وLambda، ومنصة ملفات تعليمية بطابور SQS، وأعطال تشخّصها واختبر نفسك.", url: "labs/aws-storage-compute/" },
];

(function () {
  const openBtns = [...document.querySelectorAll("[data-labs-open]")];
  const modal = document.getElementById("labs-modal");
  if (!modal || !openBtns.length) return;
  const list = document.getElementById("labs-list");
  const closeBtn = modal.querySelector("[data-labs-close]");
  let lastFocus = null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function render() {
    const labs = Array.isArray(window.LABS) ? window.LABS : [];
    if (!labs.length) {
      list.innerHTML = '<p class="labs-empty">لسه مفيش معامل متضافة.</p>';
      return;
    }
    list.innerHTML = labs.map((lab, i) =>
      '<article class="lab-card">' +
        '<div class="lab-top"><span class="lab-num" aria-hidden="true">🧪</span>' +
        '<div class="head"><h3>' + esc(lab.title) + '</h3>' +
        '<p class="slug">' + esc(lab.url) + '</p></div></div>' +
        '<p class="lab-desc">' + esc(lab.desc) + '</p>' +
        '<div class="actions"><a class="btn btn-pdf" href="' + esc(lab.url) + '" target="_blank" rel="noopener noreferrer">افتح المعمل <span aria-hidden="true">↗</span></a></div>' +
      '</article>'
    ).join("");
  }

  function open() {
    lastFocus = document.activeElement;
    render();
    modal.hidden = false;
    document.body.classList.add("labs-locked");
    requestAnimationFrame(() => modal.classList.add("show"));
    if (closeBtn) closeBtn.focus();
  }

  function close() {
    if (modal.hidden) return;
    modal.classList.remove("show");
    modal.hidden = true;
    document.body.classList.remove("labs-locked");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  openBtns.forEach((b) => b.addEventListener("click", open));
  modal.addEventListener("click", (e) => {
    if (e.target === modal || (e.target.closest && e.target.closest("[data-labs-close]"))) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) close();
  });
})();
