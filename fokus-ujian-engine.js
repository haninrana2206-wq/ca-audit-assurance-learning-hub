(() => {
  const data = window.FOKUS_UJIAN_AA || { mcq: [], essays: [], cases: [] };
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[ch]));
  if (data.mcq.length !== 9 || data.essays.length !== 6 || data.cases.length !== 5) {
    const root = $("focusMcqList");
    if (root) root.innerHTML = '<div class="callout">Bank soal fokus belum termuat lengkap. Muat ulang halaman untuk mencoba kembali.</div>';
    return;
  }

  const mcqState = { answers: {}, submitted: false, score: 0 };
  const essayState = data.essays.map(() => ({ answer: "", revealed: false }));
  const caseState = data.cases.map(() => ({ answer: "", revealed: false }));

  function setTab(type) {
    document.querySelectorAll("[data-focus-tab]").forEach(button =>
      button.classList.toggle("active", button.dataset.focusTab === type));
    ["mcq", "essay", "case"].forEach(name =>
      $("focus" + name[0].toUpperCase() + name.slice(1) + "Panel").classList.toggle("active", name === type));
  }
  document.querySelectorAll("[data-focus-tab]").forEach(button =>
    button.addEventListener("click", () => setTab(button.dataset.focusTab)));

  function renderMcq() {
    const answered = Object.keys(mcqState.answers).length;
    $("focusMcqProgress").textContent = "Terjawab: " + answered + "/9 soal";
    $("focusMcqFinish").disabled = answered !== 9 || mcqState.submitted;
    $("focusMcqFinish").textContent = mcqState.submitted ? "Sesi selesai" : "Kumpulkan 9 soal & tampilkan kunci";
    $("focusMcqReset").textContent = mcqState.submitted ? "Ulangi sesi" : "Reset jawaban";
    $("focusMcqResult").hidden = !mcqState.submitted;
    if (mcqState.submitted) {
      $("focusMcqResult").innerHTML = '<b>Nilai: ' + mcqState.score + '/9 benar (' +
        Math.round(mcqState.score / 9 * 100) + '%).</b><p>Kunci jawaban dan pembahasan sembilan soal sudah dibuka.</p>';
    } else {
      $("focusMcqResult").innerHTML = "";
    }

    $("focusMcqList").innerHTML = data.mcq.map((question, index) => {
      const selected = mcqState.answers[index];
      const options = question.o.map((option, optionIndex) => {
        let className = "mcq-option";
        if (mcqState.submitted && optionIndex === question.a) className += " correct";
        if (mcqState.submitted && selected === optionIndex && optionIndex !== question.a) className += " incorrect";
        return '<label class="' + className + '"><input type="radio" name="focus-mcq-' + index +
          '" value="' + optionIndex + '"' + (selected === optionIndex ? " checked" : "") +
          (mcqState.submitted ? " disabled" : "") + '><span><b>' +
          String.fromCharCode(65 + optionIndex) + '.</b> ' + esc(option) + '</span></label>';
      }).join("");
      const answer = mcqState.submitted
        ? '<div class="mcq-feedback show"><strong>' +
          (selected === question.a ? "Benar." : "Belum tepat.") + ' Jawaban: ' +
          String.fromCharCode(65 + question.a) + '.</strong><p>' + esc(question.o[question.a]) +
          '</p><p><b>Pembahasan:</b> ' + esc(question.e) + '</p></div>'
        : "";
      return '<article class="mcq-card"><div class="mcq-top"><span class="mcq-number">Soal ' +
        String(index + 1).padStart(2, "0") + ' · ' + esc(question.topic) +
        '</span><span class="pill">' + esc(question.sa) + '</span></div><h3>' +
        esc(question.q) + '</h3><div class="mcq-options">' + options +
        '</div>' + answer + '</article>';
    }).join("");
    $("focusMcqList").querySelectorAll('input[type="radio"]').forEach(input => {
      input.addEventListener("change", () => {
        const index = Number(input.name.split("-").pop());
        mcqState.answers[index] = Number(input.value);
        renderMcq();
      });
    });
  }

  $("focusMcqFinish").addEventListener("click", () => {
    if (Object.keys(mcqState.answers).length !== 9 || mcqState.submitted) return;
    mcqState.score = data.mcq.reduce((sum, q, i) => sum + (mcqState.answers[i] === q.a ? 1 : 0), 0);
    mcqState.submitted = true;
    renderMcq();
  });
  $("focusMcqReset").addEventListener("click", () => {
    mcqState.answers = {};
    mcqState.submitted = false;
    mcqState.score = 0;
    renderMcq();
  });

  function renderEssays() {
    const written = essayState.filter(item => item.answer.trim().length >= 40).length;
    const opened = essayState.filter(item => item.revealed).length;
    $("focusEssayProgress").textContent = "Jawaban ditulis: " + written + "/6 · pembahasan dibuka: " + opened + "/6";
    $("focusEssayList").innerHTML = data.essays.map((item, index) => {
      const saved = essayState[index];
      const model = saved.revealed
        ? '<section class="isu-model"><div class="model-heading"><b>Contoh jawaban analitis</b><span class="pill">' +
          esc(item.topic) + '</span></div><ol>' + item.model.map(point => '<li>' + esc(point) + '</li>').join("") +
          '</ol><div class="answer-method"><h4>Standar yang perlu dikaitkan</h4><p>' + esc(item.sa) +
          '. Jelaskan bagaimana standar diterapkan pada fakta soal, bukan hanya menulis nomor standarnya.</p></div>' +
          '<p class="essay-reminder">Jawaban lain dapat diterima sepanjang analisis, penerapan standar, dan kesimpulannya tepat serta didukung fakta.</p></section>'
        : "";
      return '<article class="essay-card focus-question"><div class="essay-top"><span class="lo">' +
        esc(item.topic) + '</span><span class="pill">' + esc(item.sa) + '</span></div><h3>Esai ' +
        String(index + 1).padStart(2, "0") + ' · ' + esc(item.title) + '</h3><p class="isu-prompt">' +
        esc(item.question) + '</p><label class="essay-response-label" for="focus-essay-' + index +
        '">Tulis jawabanmu terlebih dahulu</label><textarea class="essay-response" id="focus-essay-' +
        index + '" rows="6" placeholder="Jawab dengan prinsip, ketentuan, penerapan pada fakta, analisis, dan kesimpulan.">' +
        esc(saved.answer) + '</textarea><div class="essay-actions"><span class="essay-length" id="focus-essay-length-' +
        index + '">' + saved.answer.trim().length + ' karakter · minimal 40 karakter</span><button type="button" class="essay-reveal" data-focus-essay="' +
        index + '"' + (saved.answer.trim().length < 40 || saved.revealed ? " disabled" : "") +
        '>' + (saved.revealed ? "Jawaban model sudah dibuka" : "Kirim jawaban & lihat pembahasan") +
        '</button></div><div class="essay-message" id="focus-essay-message-' + index +
        '" aria-live="polite"></div>' + model + '</article>';
    }).join("");

    $("focusEssayList").querySelectorAll("textarea").forEach(area => {
      area.addEventListener("input", () => {
        const index = Number(area.id.split("-").pop());
        essayState[index].answer = area.value;
        const length = area.value.trim().length;
        $("focus-essay-length-" + index).textContent = length + " karakter · " +
          (length >= 40 ? "siap melihat pembahasan" : "minimal 40 karakter");
        $("focusEssayList").querySelector('[data-focus-essay="' + index + '"]').disabled =
          length < 40 || essayState[index].revealed;
        $("focus-essay-message-" + index).textContent = "";
        $("focusEssayProgress").textContent = "Jawaban ditulis: " +
          essayState.filter(item => item.answer.trim().length >= 40).length +
          "/6 · pembahasan dibuka: " + essayState.filter(item => item.revealed).length + "/6";
      });
    });
    $("focusEssayList").querySelectorAll("[data-focus-essay]").forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.focusEssay);
        if (essayState[index].answer.trim().length < 40) return;
        essayState[index].revealed = true;
        renderEssays();
      });
    });
  }

  function caseMethod() {
    return [
      "Pisahkan fakta yang tersedia dari asumsi dan pernyataan manajemen.",
      "Identifikasi risiko salah saji, akun, pengungkapan, dan asersi yang terdampak.",
      "Tentukan standar akuntansi dan Standar Audit yang relevan, termasuk versi efektifnya.",
      "Rancang prosedur spesifik dan sebutkan sumber bukti yang akan diperoleh.",
      "Evaluasi bukti, koreksi, komunikasi, dan dampaknya terhadap laporan auditor."
    ];
  }

  function renderCases() {
    const written = caseState.filter(item => item.answer.trim().length >= 80).length;
    const opened = caseState.filter(item => item.revealed).length;
    $("focusCaseProgress").textContent = "Analisis ditulis: " + written + "/5 · jawaban model dibuka: " + opened + "/5";
    $("focusCaseList").innerHTML = data.cases.map((item, index) => {
      const saved = caseState[index];
      const model = saved.revealed
        ? '<section class="case-model"><div class="model-heading"><b>Jawaban dan analisis lengkap</b><span class="pill">' +
          esc(item.topic) + '</span></div>' +
          item.answers.map((answer, answerIndex) =>
            '<section class="case-answer-section"><h4>' + (answerIndex + 1) + '. ' +
            esc(item.tasks[answerIndex]) + '</h4><p>' + esc(answer) + '</p></section>'
          ).join("") +
          '<div class="answer-method"><h4>Langkah analisis</h4><ol>' +
          caseMethod().map(step => '<li>' + esc(step) + '</li>').join("") +
          '</ol></div><p class="essay-reminder">Jawaban model adalah contoh analisis lengkap, bukan satu-satunya redaksi yang benar. Kesimpulan alternatif dapat diterima jika didukung fakta dan standar yang relevan.</p></section>'
        : "";
      return '<article class="case-card focus-question"><div class="case-top"><span class="lo">' +
        esc(item.topic) + '</span><span class="pill">Kasus ' + (index + 1) + ' dari 5</span></div><h3>' +
        esc(item.title) + '</h3><div class="case-scenario"><b>Skenario kasus</b><p>' +
        esc(item.scenario) + '</p></div><b class="case-task-title">Tugas analisis</b><ol class="case-tasks">' +
        item.tasks.map(task => '<li>' + esc(task) + '</li>').join("") +
        '</ol><label class="essay-response-label" for="focus-case-' + index +
        '">Tulis analisis kasusmu terlebih dahulu</label><textarea class="essay-response" id="focus-case-' +
        index + '" rows="7" placeholder="Jelaskan fakta, risiko, asersi, standar, prosedur/bukti, evaluasi dan kesimpulan.">' +
        esc(saved.answer) + '</textarea><div class="essay-actions"><span class="essay-length" id="focus-case-length-' +
        index + '">' + saved.answer.trim().length + ' karakter · minimal 80 karakter</span><button type="button" class="essay-reveal" data-focus-case="' +
        index + '"' + (saved.answer.trim().length < 80 || saved.revealed ? " disabled" : "") +
        '>' + (saved.revealed ? "Jawaban model sudah dibuka" : "Kirim analisis & lihat jawaban lengkap") +
        '</button></div><div class="essay-message" id="focus-case-message-' + index +
        '" aria-live="polite"></div>' + model + '</article>';
    }).join("");

    $("focusCaseList").querySelectorAll("textarea").forEach(area => {
      area.addEventListener("input", () => {
        const index = Number(area.id.split("-").pop());
        caseState[index].answer = area.value;
        const length = area.value.trim().length;
        $("focus-case-length-" + index).textContent = length + " karakter · " +
          (length >= 80 ? "siap melihat jawaban model" : "minimal 80 karakter");
        $("focusCaseList").querySelector('[data-focus-case="' + index + '"]').disabled =
          length < 80 || caseState[index].revealed;
        $("focus-case-message-" + index).textContent = "";
        $("focusCaseProgress").textContent = "Analisis ditulis: " +
          caseState.filter(item => item.answer.trim().length >= 80).length +
          "/5 · jawaban model dibuka: " + caseState.filter(item => item.revealed).length + "/5";
      });
    });
    $("focusCaseList").querySelectorAll("[data-focus-case]").forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.focusCase);
        if (caseState[index].answer.trim().length < 80) return;
        caseState[index].revealed = true;
        renderCases();
      });
    });
  }

  renderMcq();
  renderEssays();
  renderCases();
})();