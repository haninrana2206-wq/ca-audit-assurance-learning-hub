(() => {
  const data = window.ISU_TERKINI_2027 || { essays: [], cases: [] };
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[ch]));
  if (data.essays.length !== 6 || data.cases.length !== 6) {
    const host = $("isuEssayList");
    if (host) host.innerHTML = '<div class="callout">Materi isu terkini belum termuat lengkap. Silakan muat ulang halaman.</div>';
    return;
  }

  const state = {
    essays: data.essays.map(() => ({ answer: "", revealed: false })),
    cases: data.cases.map(() => ({ answer: "", revealed: false }))
  };
  let activeType = "essays";

  function showType(type) {
    activeType = type;
    document.querySelectorAll("[data-isu-tab]").forEach(button =>
      button.classList.toggle("active", button.dataset.isuTab === type));
    $("isuEssayPanel").classList.toggle("active", type === "essays");
    $("isuCasePanel").classList.toggle("active", type === "cases");
    render();
  }
  document.querySelectorAll("[data-isu-tab]").forEach(button =>
    button.addEventListener("click", () => showType(button.dataset.isuTab)));

  function getSummary(type) {
    const items = state[type];
    const min = type === "essays" ? 40 : 80;
    const written = items.filter(item => item.answer.trim().length >= min).length;
    const opened = items.filter(item => item.revealed).length;
    const total = items.length;
    const noun = type === "essays" ? "esai" : "kasus";
    return "Jawaban ditulis: " + written + "/" + total + " " + noun + " · jawaban model dibuka: " + opened + "/" + total;
  }

  function renderEssay(item, index) {
    const saved = state.essays[index];
    const model = saved.revealed
      ? '<section class="isu-model"><div class="model-heading"><b>Jawaban model dan analisis</b><span class="pill">' + esc(item.topic) + '</span></div><ol>' +
        item.model.map(point => '<li>' + esc(point) + '</li>').join("") +
        '</ol><div class="answer-method"><h4>Standar dan konsep yang dikaitkan</h4><p>' + esc(item.sa) +
        '. Gunakan istilah standar secara tepat dan jelaskan penerapannya pada fakta soal, bukan hanya mencantumkan nomor standar.</p></div>' +
        '<p class="essay-reminder">Jawaban ini merupakan model pembahasan. Redaksi lain dapat diterima sepanjang analisis, dasar standar, bukti, dan kesimpulannya tepat.</p></section>'
      : "";
    return '<article class="essay-card isu-question"><div class="essay-top"><span class="lo">' +
      esc(item.topic) + '</span><span class="pill">Isu Terkini 2027</span></div><h3>Esai ' +
      String(index + 1).padStart(2, "0") + ' · ' + esc(item.title) + '</h3><p class="isu-prompt">' +
      esc(item.question) + '</p><p class="isu-related"><b>Standar/konsep terkait:</b> ' + esc(item.sa) +
      '</p><label class="essay-response-label" for="isu-essay-answer-' + index +
      '">Tulis jawabanmu terlebih dahulu</label><textarea id="isu-essay-answer-' + index +
      '" class="essay-response" rows="6" placeholder="Susun jawaban dengan struktur: isu utama, ketentuan, risiko, prosedur atau analisis, dan kesimpulan.">' +
      esc(saved.answer) + '</textarea><div class="essay-actions"><span class="essay-length" id="isu-essay-length-' +
      index + '">' + saved.answer.trim().length + ' karakter · minimal 40 karakter</span><button class="essay-reveal" data-isu-essay-reveal="' +
      index + '"' + (saved.answer.trim().length < 40 || saved.revealed ? " disabled" : "") +
      '>' + (saved.revealed ? "Jawaban sudah dibuka" : "Kirim jawaban & lihat pembahasan") +
      '</button></div><div class="essay-message" id="isu-essay-message-' + index +
      '" aria-live="polite"></div>' + model + '</article>';
  }

  function renderCase(item, index) {
    const saved = state.cases[index];
    const model = saved.revealed
      ? '<section class="isu-model"><div class="model-heading"><b>Jawaban kasus dan analisis lengkap</b><span class="pill">' + esc(item.topic) + '</span></div>' +
        item.tasks.map((task, taskIndex) =>
          '<section class="case-answer-section"><h4>' + (taskIndex + 1) + '. ' + esc(task) +
          '</h4><p>' + esc(item.answers[taskIndex]) + '</p></section>'
        ).join("") +
        '<div class="answer-method"><h4>Alur evaluasi jawaban</h4><ol><li>Identifikasi fakta dan pisahkan dari asumsi.</li><li>Hubungkan fakta dengan risiko dan informasi yang disajikan.</li><li>Tentukan persyaratan standar serta kriteria yang relevan.</li><li>Tentukan bukti yang diperlukan dan evaluasi kualitasnya.</li><li>Tarik kesimpulan, termasuk dampak salah saji atau keterbatasan bukti.</li></ol></div>' +
        '<p class="essay-reminder">Jawaban model bukan satu-satunya redaksi yang benar. Penilaian harus mempertimbangkan ketepatan analisis, penggunaan standar, bukti, dan kesimpulan.</p></section>'
      : "";
    return '<article class="case-card isu-question"><div class="case-top"><span class="lo">' +
      esc(item.topic) + '</span><span class="pill">Kasus ' + String(index + 1).padStart(2, "0") +
      ' dari 6</span></div><h3>' + esc(item.title) + '</h3><div class="case-scenario"><b>Skenario</b><p>' +
      esc(item.scenario) + '</p></div><b class="case-task-title">Tugas analisis</b><ol class="case-tasks">' +
      item.tasks.map(task => '<li>' + esc(task) + '</li>').join("") +
      '</ol><label class="essay-response-label" for="isu-case-answer-' + index +
      '">Tulis jawaban analisis kasusmu terlebih dahulu</label><textarea id="isu-case-answer-' + index +
      '" class="essay-response isu-case-response" rows="7" placeholder="Tulis analisis lengkap dengan menghubungkan fakta, risiko, standar, prosedur/bukti, dan kesimpulan.">' +
      esc(saved.answer) + '</textarea><div class="essay-actions"><span class="essay-length" id="isu-case-length-' +
      index + '">' + saved.answer.trim().length + ' karakter · minimal 80 karakter</span><button class="essay-reveal" data-isu-case-reveal="' +
      index + '"' + (saved.answer.trim().length < 80 || saved.revealed ? " disabled" : "") +
      '>' + (saved.revealed ? "Jawaban kasus sudah dibuka" : "Kirim analisis & lihat jawaban lengkap") +
      '</button></div><div class="essay-message" id="isu-case-message-' + index +
      '" aria-live="polite"></div>' + model + '</article>';
  }

  function bindEssayInputs() {
    $("isuEssayList").querySelectorAll("textarea").forEach(area => {
      area.addEventListener("input", () => {
        const index = Number(area.id.split("-").pop());
        state.essays[index].answer = area.value;
        const length = area.value.trim().length;
        $("isu-essay-length-" + index).textContent = length + " karakter · " +
          (length >= 40 ? "siap mengirim jawaban" : "minimal 40 karakter");
        $("isuEssayList").querySelector('[data-isu-essay-reveal="' + index + '"]').disabled =
          length < 40 || state.essays[index].revealed;
        $("isu-essay-message-" + index).textContent = "";
        $("isuEssayProgress").textContent = getSummary("essays");
      });
    });
    $("isuEssayList").querySelectorAll("[data-isu-essay-reveal]").forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.isuEssayReveal);
        if (state.essays[index].answer.trim().length < 40) return;
        state.essays[index].revealed = true;
        render();
      });
    });
  }

  function bindCaseInputs() {
    $("isuCaseList").querySelectorAll("textarea").forEach(area => {
      area.addEventListener("input", () => {
        const index = Number(area.id.split("-").pop());
        state.cases[index].answer = area.value;
        const length = area.value.trim().length;
        $("isu-case-length-" + index).textContent = length + " karakter · " +
          (length >= 80 ? "siap mengirim analisis" : "minimal 80 karakter");
        $("isuCaseList").querySelector('[data-isu-case-reveal="' + index + '"]').disabled =
          length < 80 || state.cases[index].revealed;
        $("isu-case-message-" + index).textContent = "";
        $("isuCaseProgress").textContent = getSummary("cases");
      });
    });
    $("isuCaseList").querySelectorAll("[data-isu-case-reveal]").forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.isuCaseReveal);
        if (state.cases[index].answer.trim().length < 80) return;
        state.cases[index].revealed = true;
        render();
      });
    });
  }

  function render() {
    if (activeType === "essays") {
      $("isuEssayList").innerHTML = data.essays.map(renderEssay).join("");
      $("isuEssayProgress").textContent = getSummary("essays");
      bindEssayInputs();
    } else {
      $("isuCaseList").innerHTML = data.cases.map(renderCase).join("");
      $("isuCaseProgress").textContent = getSummary("cases");
      bindCaseInputs();
    }
  }

  render();
})();