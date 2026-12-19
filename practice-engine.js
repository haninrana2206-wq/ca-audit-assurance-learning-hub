// Mesin latihan: jawaban dan kunci ditampilkan sesuai aturan tiap sesi.
(() => {
  const data = window.LATIHAN_SESI || { mcq: [], essays: [], cases: [] };
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[ch]));
  const expected = { mcq: 30, essays: 10, cases: 5 };

  if (!data.mcq || data.mcq.length !== 3 || data.mcq.some(x => x.length !== expected.mcq) ||
      !data.essays || data.essays.length !== 3 || data.essays.some(x => x.length !== expected.essays) ||
      !data.cases || data.cases.length !== 5 || data.cases.some(x => x.length !== expected.cases)) {
    const host = $("practice");
    if (host) host.insertAdjacentHTML("afterbegin", '<div class="callout">Bank sesi belum dapat dimuat lengkap. Periksa kembali file data latihan.</div>');
    return;
  }

  const mcqState = data.mcq.map(() => ({ answers: {}, submitted: false, score: null }));
  const essayState = data.essays.map(items => ({ answers: Array(items.length).fill(""), revealed: Array(items.length).fill(false) }));
  const caseState = data.cases.map(items => ({ answers: Array(items.length).fill(""), revealed: Array(items.length).fill(false) }));
  let activeMcq = 0, activeEssay = 0, activeCase = 0;

  function setPracticeTab(name) {
    document.querySelectorAll(".practice-tab").forEach(button =>
      button.classList.toggle("active", button.dataset.practiceTab === name));
    document.querySelectorAll(".practice-panel").forEach(panel =>
      panel.classList.toggle("active", panel.id === "practice" + name.charAt(0).toUpperCase() + name.slice(1)));
  }
  document.querySelectorAll(".practice-tab").forEach(button =>
    button.addEventListener("click", () => setPracticeTab(button.dataset.practiceTab)));

  function renderSessionTabs(containerId, total, active, onSelect, label, getStatus) {
    const host = $(containerId);
    host.innerHTML = Array.from({ length: total }, (_, index) => {
      const status = getStatus ? getStatus(index) : "";
      return '<button type="button" class="session-tab' + (index === active ? ' active' : '') +
        '" data-session="' + index + '">' + label + ' ' + (index + 1) +
        (status ? '<small>' + esc(status) + '</small>' : '') + '</button>';
    }).join("");
    host.querySelectorAll("[data-session]").forEach(button =>
      button.addEventListener("click", () => onSelect(Number(button.dataset.session))));
  }

  function updateMcqStatus() {
    const state = mcqState[activeMcq];
    const answered = Object.keys(state.answers).length;
    $("mcqProgress").textContent = "Terjawab: " + answered + "/30 soal";
    $("mcqFinish").disabled = state.submitted || answered !== 30;
    $("mcqFinish").textContent = state.submitted ? "Sesi sudah dikumpulkan" : "Kumpulkan sesi & tampilkan kunci";
    $("mcqReset").textContent = state.submitted ? "Ulangi sesi ini" : "Reset sesi";
    $("quizResult").hidden = !state.submitted;
    if (state.submitted) {
      $("quizResult").innerHTML = '<b>Hasil Sesi ' + (activeMcq + 1) + ': ' + state.score + '/30 benar (' +
        Math.round(state.score / 30 * 100) + '%).</b><p>Kunci jawaban dan pembahasan seluruh 30 soal sekarang terbuka di bawah setiap soal.</p>';
    } else {
      $("quizResult").innerHTML = "";
    }
  }

  function renderMcq() {
    const state = mcqState[activeMcq];
    const questions = data.mcq[activeMcq];
    renderSessionTabs("mcqSessionTabs", 3, activeMcq, index => {
      activeMcq = index;
      renderMcq();
    }, "Sesi", index => mcqState[index].submitted ? "Selesai" : "30 soal");
    $("mcqList").innerHTML = questions.map((question, index) => {
      const picked = state.answers[index];
      const options = question.o.map((option, optionIndex) => {
        let className = "mcq-option";
        if (state.submitted && optionIndex === question.a) className += " correct";
        if (state.submitted && picked === optionIndex && optionIndex !== question.a) className += " incorrect";
        return '<label class="' + className + '" data-option="' + optionIndex + '">' +
          '<input type="radio" name="mcq-' + activeMcq + '-' + index + '" value="' + optionIndex + '"' +
          (picked === optionIndex ? " checked" : "") + (state.submitted ? " disabled" : "") + '>' +
          '<span><b>' + String.fromCharCode(65 + optionIndex) + '.</b> ' + esc(option) + '</span></label>';
      }).join("");
      const feedback = state.submitted
        ? '<div class="mcq-feedback show"><strong>' +
          (picked === question.a ? "Benar." : "Belum tepat.") + ' Kunci jawaban: ' +
          String.fromCharCode(65 + question.a) + '.</strong><p><b>Jawaban yang benar:</b> ' +
          esc(question.o[question.a]) + '</p><p><b>Pembahasan:</b> ' + esc(question.e) + '</p></div>'
        : "";
      return '<article class="mcq-card"><div class="mcq-top"><span class="mcq-number">Soal ' +
        String(index + 1).padStart(2, "0") + ' · ' + esc(question.sa) +
        '</span><span class="pill">Pilihan ganda</span></div><h3>' + esc(question.q) +
        '</h3><div class="mcq-options">' + options + '</div>' + feedback + '</article>';
    }).join("");

    $("mcqList").querySelectorAll('input[type="radio"]').forEach(input => {
      input.addEventListener("change", () => {
        const parts = input.name.split("-");
        const index = Number(parts[2]);
        state.answers[index] = Number(input.value);
        updateMcqStatus();
      });
    });
    updateMcqStatus();
  }

  $("mcqFinish").addEventListener("click", () => {
    const state = mcqState[activeMcq];
    if (Object.keys(state.answers).length !== 30 || state.submitted) return;
    state.score = data.mcq[activeMcq].reduce((sum, question, index) =>
      sum + (state.answers[index] === question.a ? 1 : 0), 0);
    state.submitted = true;
    renderMcq();
  });
  $("mcqReset").addEventListener("click", () => {
    mcqState[activeMcq] = { answers: {}, submitted: false, score: null };
    renderMcq();
  });

  function essayConclusion(item) {
    const text = String(item.lo || "");
    if (text.includes("LO-1")) return "Dengan demikian, jawaban harus menunjukkan tindakan profesional yang menjaga etika, independensi, skeptisisme, dan batas tanggung jawab auditor serta manajemen.";
    if (text.includes("LO-2")) return "Dengan demikian, keputusan menerima atau melanjutkan perikatan harus didukung penilaian integritas klien, independensi, kompetensi, sumber daya, prasyarat audit, dan dokumentasi kesepakatan.";
    if (text.includes("LO-3")) return "Dengan demikian, mutu perikatan perlu dijaga melalui kepemimpinan, sumber daya, arahan, supervisi, reviu, konsultasi, dokumentasi, pemantauan, dan perbaikan.";
    if (text.includes("LO-4")) return "Dengan demikian, auditor menghubungkan pemahaman entitas dan penilaian risiko dengan strategi, materialitas, serta prosedur yang tepat sifat, saat, dan luasnya.";
    return "Dengan demikian, kesimpulan dan laporan auditor harus didukung bukti cukup dan tepat, evaluasi salah saji, materialitas, komunikasi, dan persyaratan pelaporan yang relevan.";
  }

  function essayMethod(item) {
    const text = (item.t + " " + item.lo).toLowerCase();
    if (text.includes("hitung") || text.includes("materialitas numerik") || text.includes("rp8 miliar") || text.includes("rp12 miliar")) {
      return [
        "Tuliskan dasar atau rumus perhitungan terlebih dahulu.",
        "Masukkan angka dari soal dan tunjukkan setiap langkah hitung.",
        "Tuliskan hasil dengan satuan yang benar.",
        "Jelaskan arti hasil bagi penentuan materialitas dan prosedur audit.",
        "Sebutkan asumsi dan keterbatasan; persentase pada soal latihan bukan angka wajib yang ditetapkan SA."
      ];
    }
    if (text.includes("bandingkan") || text.includes("perbedaan")) {
      return [
        "Definisikan setiap konsep yang dibandingkan.",
        "Jelaskan kriteria pembeda utama secara tegas.",
        "Berikan contoh singkat yang menunjukkan perbedaan penerapan.",
        "Hubungkan dengan SA yang relevan dan simpulkan kapan tiap konsep digunakan."
      ];
    }
    return [
      "Jawab inti pertanyaan pada kalimat pembuka.",
      "Sebutkan prinsip, tanggung jawab, atau SA yang relevan.",
      "Terapkan prinsip tersebut pada fakta atau konteks pertanyaan.",
      "Uraikan tindakan auditor secara berurutan: memahami masalah, menilai risiko, memperoleh bukti, mengevaluasi hasil, dan berkomunikasi bila relevan.",
      "Tutup dengan kesimpulan yang tegas dan konsekuensinya."
    ];
  }

  function essayModel(item) {
    const points = Array.isArray(item.p) ? item.p : [];
    const lead = String(item.lo || "").includes("LO-1")
      ? "Jawaban dimulai dengan menetapkan prinsip profesional, etika, dan pembagian tanggung jawab yang berlaku."
      : String(item.lo || "").includes("LO-2")
      ? "Jawaban dimulai dengan menilai kelayakan perikatan dan kewajiban firma sebelum pekerjaan diterima atau dilanjutkan."
      : String(item.lo || "").includes("LO-3")
      ? "Jawaban perlu menunjukkan bahwa mutu merupakan tanggung jawab firma yang harus dirancang, dilaksanakan, dipantau, dan diperbaiki."
      : String(item.lo || "").includes("LO-4")
      ? "Jawaban menghubungkan pemahaman entitas dan penilaian risiko dengan strategi serta prosedur audit."
      : "Jawaban menghubungkan bukti yang diperoleh, evaluasi salah saji, materialitas, komunikasi, dan persyaratan pelaporan.";
    return '<div class="model-intro">' + esc(lead) + '</div><div class="model-prose"><ol>' +
      points.map(point => '<li>' + esc(point) + '</li>').join("") +
      '</ol><p><b>Kesimpulan:</b> ' + esc(essayConclusion(item)) + '</p></div>' +
      '<div class="answer-method"><h4>Standar yang perlu dikaitkan</h4><p>' + esc(item.sa) +
      '. Jelaskan penerapan ketentuan pada fakta yang ditanyakan, bukan hanya mencantumkan nomor SA.</p></div>';
  }

  function updateEssayStatus() {
    const state = essayState[activeEssay];
    const written = state.answers.filter(answer => answer.trim().length >= 40).length;
    const opened = state.revealed.filter(Boolean).length;
    $("essayProgress").textContent = "Jawaban ditulis: " + written + "/10 · pembahasan dibuka: " + opened + "/10";
  }

  function renderEssays() {
    const state = essayState[activeEssay];
    renderSessionTabs("essaySessionTabs", 3, activeEssay, index => {
      activeEssay = index;
      renderEssays();
    }, "Sesi", index => {
      const s = essayState[index];
      return s.revealed.filter(Boolean).length + "/10 dibuka";
    });
    $("essayList").innerHTML = data.essays[activeEssay].map((item, index) => {
      const revealed = state.revealed[index];
      return '<article class="essay-card"><div class="essay-top"><span class="lo">' + esc(item.lo) +
        '</span><span class="pill">' + esc(item.sa) + '</span></div><h3>Esai ' +
        String(index + 1).padStart(2, "0") + ' · ' + esc(item.t) +
        '</h3><label class="essay-response-label" for="essay-response-' + index +
        '">Tulis jawabanmu terlebih dahulu</label><textarea class="essay-response" id="essay-response-' +
        index + '" rows="5" placeholder="Susun jawaban dengan kalimat sendiri. Jelaskan prinsip/SA, penerapan, analisis, dan kesimpulan.">' +
        esc(state.answers[index]) + '</textarea><div class="essay-actions"><span class="essay-length" id="essay-length-' +
        index + '">' + state.answers[index].trim().length +
        ' karakter · minimal 40 karakter untuk membuka jawaban</span><button type="button" class="essay-reveal" data-essay-reveal="' +
        index + '"' + (state.answers[index].trim().length < 40 || revealed ? " disabled" : "") +
        '>' + (revealed ? "Jawaban model sudah dibuka" : "Lihat jawaban yang tepat") +
        '</button></div><div class="essay-message" id="essay-message-' + index +
        '" aria-live="polite"></div><section class="essay-model" id="essay-model-' + index + '"' +
        (revealed ? "" : " hidden") + '><div class="model-heading"><b>Contoh jawaban lengkap</b><span class="pill">Model pembahasan</span></div>' +
        essayModel(item) + '<div class="answer-method"><h4>Alur menyusun jawaban</h4><ol>' +
        essayMethod(item).map(step => '<li>' + esc(step) + '</li>').join("") +
        '</ol></div><details class="answer-details"><summary>Poin evaluasi mandiri</summary><div class="model-answer"><ol>' +
        (item.p || []).map(point => '<li>' + esc(point) + '</li>').join("") +
        '</ol></div></details><p class="essay-reminder">Redaksi jawaban dapat berbeda selama analisis, penerapan standar, dan kesimpulannya tepat serta didukung fakta.</p></section></article>';
    }).join("");

    $("essayList").querySelectorAll(".essay-response").forEach(area => {
      area.addEventListener("input", () => {
        const index = Number(area.id.split("-").pop());
        state.answers[index] = area.value;
        const length = area.value.trim().length;
        $("essay-length-" + index).textContent = length + " karakter · " +
          (length >= 40 ? "siap membuka jawaban" : "minimal 40 karakter untuk membuka jawaban");
        const button = $("essayList").querySelector('[data-essay-reveal="' + index + '"]');
        button.disabled = length < 40 || state.revealed[index];
        $("essay-message-" + index).textContent = "";
        updateEssayStatus();
      });
    });
    $("essayList").querySelectorAll("[data-essay-reveal]").forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.essayReveal);
        if (state.answers[index].trim().length < 40) return;
        state.revealed[index] = true;
        renderEssays();
      });
    });
    updateEssayStatus();
  }

  function caseMethod() {
    return [
      "Pisahkan fakta skenario dari asumsi. Tandai angka, tanggal, pihak terkait, perubahan proses, tekanan manajemen, dan bukti yang tidak konsisten.",
      "Identifikasi risiko salah saji material atau risiko perikatan. Hubungkan risiko dengan akun dan asersi yang relevan, seperti keberadaan, kelengkapan, penilaian, hak dan kewajiban, keterjadian, atau cut-off.",
      "Tentukan Standar Audit yang relevan dan jelaskan kaitannya dengan fakta. Jangan hanya mencantumkan nomor SA.",
      "Rancang prosedur yang spesifik: apa yang diperiksa, sumber bukti, periode atau sampel, dan bagaimana bukti cukup serta tepat diperoleh.",
      "Evaluasi hasil prosedur, akumulasikan salah saji, pertimbangkan komunikasi kepada manajemen/tata kelola, lalu simpulkan dampak terhadap laporan atau kelanjutan perikatan."
    ];
  }

  function caseModel(item) {
    const opening = "Berdasarkan fakta skenario, auditor tidak boleh langsung menerima penjelasan manajemen. Kondisi yang ditemukan harus dihubungkan dengan risiko, asersi laporan keuangan, bukti yang diperlukan, dan Standar Audit yang relevan.";
    const answers = item.answer || [];
    const tasks = item.tasks || [];
    const sections = answers.map((answer, index) =>
      '<section class="case-answer-section"><h4>' + (index + 1) + '. ' +
      esc(tasks[index] || ("Analisis tahap " + (index + 1))) + '</h4><p>' +
      esc(answer) + '</p></section>'
    ).join("");
    const conclusion = "Kesimpulan akhir harus didasarkan pada hasil prosedur dan bukti. Jika terdapat salah saji, auditor meminta koreksi dan mengevaluasi dampak individual maupun agregat. Jika bukti tidak dapat diperoleh, auditor menilai dampak pembatasan terhadap kesimpulan dan opini. Hal signifikan dikomunikasikan kepada pihak yang tepat dan seluruh pertimbangan didokumentasikan.";
    return '<div class="model-intro"><b>Kerangka analisis:</b> ' + esc(opening) +
      '</div><div class="case-model-prose">' + sections +
      '</div><div class="case-conclusion"><b>Kesimpulan:</b> ' + esc(conclusion) + '</div>';
  }

  function updateCaseStatus() {
    const state = caseState[activeCase];
    const written = state.answers.filter(answer => answer.trim().length >= 80).length;
    const opened = state.revealed.filter(Boolean).length;
    $("caseProgress").textContent = "Analisis ditulis: " + written + "/5 · jawaban model dibuka: " + opened + "/5";
  }

  function renderCases() {
    const state = caseState[activeCase];
    renderSessionTabs("caseSessionTabs", 5, activeCase, index => {
      activeCase = index;
      renderCases();
    }, "Sesi", index => {
      const s = caseState[index];
      return s.revealed.filter(Boolean).length + "/5 dibuka";
    });
    $("caseList").innerHTML = data.cases[activeCase].map((item, index) => {
      const revealed = state.revealed[index];
      return '<article class="case-card"><div class="case-top"><span class="lo">' + esc(item.los) +
        '</span><span class="pill">Kasus ' + String(index + 1).padStart(2, "0") +
        ' dari 5</span></div><h3>' + esc(item.title) + '</h3><div class="case-meta">Standar terkait: ' +
        esc(item.sa) + '</div><div class="case-scenario"><b>Skenario kasus</b><p>' +
        esc(item.scenario) + '</p></div><b class="case-task-title">Tugas analisis</b><ol class="case-tasks">' +
        (item.tasks || []).map(task => '<li>' + esc(task) + '</li>').join("") +
        '</ol><label class="essay-response-label" for="case-response-' + index +
        '">Tulis analisis dan jawabanmu terlebih dahulu</label><textarea class="essay-response case-response" id="case-response-' +
        index + '" rows="6" placeholder="Jelaskan fakta dan risiko, asersi terdampak, SA terkait, prosedur dan bukti, serta evaluasi dan kesimpulan.">' +
        esc(state.answers[index]) + '</textarea><div class="essay-actions"><span class="essay-length" id="case-length-' +
        index + '">' + state.answers[index].trim().length +
        ' karakter · minimal 80 karakter untuk membuka jawaban</span><button type="button" class="essay-reveal case-reveal" data-case-reveal="' +
        index + '"' + (state.answers[index].trim().length < 80 || revealed ? " disabled" : "") +
        '>' + (revealed ? "Jawaban model sudah dibuka" : "Lihat jawaban kasus") +
        '</button></div><div class="essay-message" id="case-message-' + index +
        '" aria-live="polite"></div><section class="case-model" id="case-model-' + index + '"' +
        (revealed ? "" : " hidden") + '><div class="model-heading"><b>Jawaban dan analisis lengkap</b><span class="pill">Contoh penyelesaian</span></div>' +
        caseModel(item) + '<div class="answer-method"><h4>Langkah menjawab kasus</h4><ol>' +
        caseMethod().map(step => '<li>' + esc(step) + '</li>').join("") +
        '</ol></div><details class="answer-details"><summary>Poin evaluasi jawabanmu</summary><div class="model-answer"><ol>' +
        answersFor(item) + '</ol></div></details><p class="essay-reminder">Jawaban model bukan satu-satunya redaksi yang benar. Jawaban berbeda dapat memperoleh hasil baik bila analisis fakta, risiko, standar, prosedur, bukti, dan kesimpulannya logis serta sesuai ketentuan.</p></section></article>';
    }).join("");

    function answersFor(item) {
      return (item.answer || []).map((answer, index) =>
        '<li><b>' + esc((item.tasks || [])[index] || ("Aspek " + (index + 1))) +
        ':</b> ' + esc(answer) + '</li>').join("");
    }

    $("caseList").querySelectorAll(".case-response").forEach(area => {
      area.addEventListener("input", () => {
        const index = Number(area.id.split("-").pop());
        state.answers[index] = area.value;
        const length = area.value.trim().length;
        $("case-length-" + index).textContent = length + " karakter · " +
          (length >= 80 ? "siap membuka jawaban model" : "minimal 80 karakter untuk membuka jawaban");
        const button = $("caseList").querySelector('[data-case-reveal="' + index + '"]');
        button.disabled = length < 80 || state.revealed[index];
        $("case-message-" + index).textContent = "";
        updateCaseStatus();
      });
    });
    $("caseList").querySelectorAll("[data-case-reveal]").forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.caseReveal);
        if (state.answers[index].trim().length < 80) return;
        state.revealed[index] = true;
        renderCases();
      });
    });
    updateCaseStatus();
  }

  renderMcq();
  renderEssays();
  renderCases();
})();