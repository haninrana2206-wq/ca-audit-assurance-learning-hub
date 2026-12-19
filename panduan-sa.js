(() => {
  const records = window.STANDAR_AUDIT_DETAIL || [];
  const list = document.getElementById("panduanSAList");
  const search = document.getElementById("panduanSASearch");
  const filter = document.getElementById("panduanSAFilter");
  const empty = document.getElementById("panduanSAEmpty");
  if (!list || !search || !filter) return;
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
  const groupOf = code => {
    const n = Number(code);
    if (n >= 200 && n <= 265) return "Tanggung jawab & etika";
    if (n >= 300 && n <= 450) return "Perencanaan & risiko";
    if (n >= 500 && n <= 620) return "Bukti & pelaksanaan audit";
    if (n >= 700 && n <= 810) return "Kesimpulan & pelaporan";
    return "Lainnya";
  };
  const options = [...new Set(records.map(x => groupOf(x.code)))];
  options.forEach(value => {
    const opt = document.createElement("option");
    opt.value = value; opt.textContent = value; filter.appendChild(opt);
  });
  list.innerHTML = records.map(item => {
    const all = (item.code+" "+item.title+" "+item.what+" "+item.contents+" "+item.signal+" "+item.caseTitle+" "+item.application+" "+item.related).toLowerCase();
    return `<article class="panduan-sa-card" data-group="${esc(groupOf(item.code))}" data-search="${esc(all)}">
      <details>
        <summary>
          <span class="panduan-sa-no">SA ${esc(item.code)}</span>
          <span class="panduan-sa-title">${esc(item.title)}</span>
          <span class="panduan-sa-open">Buka ringkasan</span>
        </summary>
        <div class="panduan-sa-body">
          <section><h4>Inti standar — yang perlu diingat</h4><p>${esc(item.what)}</p></section>
          <section><h4>Pokok isi SA</h4><p>${esc(item.contents)}</p></section>
          <section class="panduan-sa-signal"><h4>Petunjuk mengenali SA dalam soal</h4><p>${esc(item.signal)}</p></section>
          <section><h4>Contoh situasi kasus</h4><p>${esc(item.caseTitle)}</p></section>
          <section class="panduan-sa-application"><h4>Bagaimana auditor menerapkannya?</h4><p>${esc(item.application)}</p></section>
          <section><h4>Standar yang berkaitan</h4><p>${esc(item.related)}</p></section>
        </div>
      </details>
    </article>`;
  }).join("");
  function applyFilter(){
    const q = search.value.trim().toLowerCase();
    const g = filter.value;
    let visible = 0;
    list.querySelectorAll(".panduan-sa-card").forEach(card => {
      const ok = (!q || card.dataset.search.includes(q)) && (!g || card.dataset.group === g);
      card.hidden = !ok;
      if (ok) visible++;
    });
    empty.style.display = visible ? "none" : "block";
  }
  search.addEventListener("input", applyFilter);
  filter.addEventListener("change", applyFilter);
  document.getElementById("panduanSABukaSemua").addEventListener("click", () => {
    list.querySelectorAll(".panduan-sa-card:not([hidden]) details").forEach(x => x.open = true);
  });
  document.getElementById("panduanSATutupSemua").addEventListener("click", () => {
    list.querySelectorAll(".panduan-sa-card details").forEach(x => x.open = false);
  });
  document.getElementById("panduanSACetak").addEventListener("click", () => window.print());
  document.getElementById("panduanSATotal").textContent = records.length + " SA";
  applyFilter();
})();