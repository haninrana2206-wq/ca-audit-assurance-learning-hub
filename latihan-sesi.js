// Pembagian tetap untuk latihan bertahap. Indeks merujuk bank soal yang dimuat sebelum file ini.
(() => {
  const bank = window.LATIHAN_CA || { mcq: [], essays: [], cases: [] };
  const pick = (items, indices) => indices.map(index => items[index]).filter(Boolean);
  const mcqIndices = [
    [0,79,48,4,50,51,8,52,94,53,14,56,109,58,59,116,61,22,63,25,66,28,69,31,72,34,37,40,43,82],
    [1,2,89,49,5,85,87,88,95,12,55,106,57,111,113,60,118,62,64,65,67,68,70,71,73,74,38,41,44,83],
    [46,47,3,91,6,7,9,10,11,13,15,16,17,18,19,20,21,23,24,26,27,29,30,32,33,35,36,39,42,45]
  ];
  const essayIndices = [
    [0,1,3,4,5,26,6,7,10,11],
    [2,15,22,23,27,28,8,9,12,13],
    [16,17,24,25,29,14,30,31,40,41]
  ];
  const caseIndices = [
    [0,1,2,3,4],
    [5,6,7,8,9],
    [10,11,12,13,14],
    [15,16,17,18,19],
    [20,21,22,23,24]
  ];
  window.LATIHAN_SESI = {
    mcq: mcqIndices.map(indices => pick(bank.mcq, indices)),
    essays: essayIndices.map(indices => pick(bank.essays, indices)),
    cases: caseIndices.map(indices => pick(bank.cases, indices))
  };
})();
