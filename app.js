import { extraTranslations } from "./locales.js";
import { concentration, findings, evidenceCsv } from "./evidence.mjs";
import { evidenceCopy } from "./evidence-copy.mjs";

const slider = document.querySelector("#hour-slider");
const money = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const targetAddresses = {
  cbBTC: "Hz1EtXTGaFEtAWRgRNpDMFV6vnSZtQUY9UqmdM6vfKSS",
  WBTC: "4kdxjt8pKEW4qV4ji4HANixwswDJw3Egn8L4x2BEWQqT",
};
const translations = {
  en: {
    languageLabel: "Language",
    pageTitle: "After Hours — Solana pool volume",
    brandLabel: "After Hours, back to top",
    headerMeta: "Solana pool analytics",
    dateRange: "03–09 DEC 2026 UTC",
    eyebrow: "The volume experiment",
    signalKicker: "168-hour profile",
    signalTitle: "The volume inside the busiest hours",
    signalSubtitle: "Share of each pool's weekly volume removed by the slider",
    source: "Data by CoinGecko API",
    heroFirst: "Remove the 8 busiest hours.",
    heroSecond: "Which pool changes rank?",
    heroLead: "A week's volume can come from just a few hours. Drag the slider to remove the busiest hours from ",
    heroStrong: "each pool",
    heroEnd: " and watch the ranking change.",
    experimentKicker: "01 / Volume experiment",
    experimentTitle: "Same exchange. Same SOL quote.",
    experimentIntro: "Compare cbBTC/SOL and WBTC/SOL on Meteora over the same 168 hours.",
    sevenDays: "7 days",
    oneSixtyEight: "168 hours",
    remainingVolume: "Volume remaining",
    rank: "Rank",
    outOfTen: "/ 10 pools",
    viewPool: "View pool on GeckoTerminal",
    sliderLabel: "Remove the busiest hours",
    keepAll: "Keep all 168 hours",
    eightHours: "8 hours",
    removeTwentyFour: "Remove 24 hours",
    reset: "Reset to 8 hours",
    analysisLabel: "Detailed analysis",
    rankingKicker: "02 / Full sample",
    tenPools: "10 pools",
    rankingTitle: "The ranking moves",
    rankingIntro: "Apply the same busiest-hour rule to all 10 pools. Ranks use the USD volume remaining.",
    tableLabel: "Volume ranking of ten Solana pools",
    rankHeader: "Rank",
    poolHeader: "Pool / exchange",
    volumeHeader: "VOLUME REMAINING",
    changeHeader: "Vs. original",
    chartKicker: "03 / Hourly volume",
    chartTitle: "Which hours disappeared?",
    chartIntro: "Orange bars mark the highest-volume hours removed. Hover or tap a bar for its value.",
    cbChartLabel: "Hourly cbBTC volume on Meteora",
    wbChartLabel: "Hourly WBTC volume on Meteora",
    chartDetail: "Hover or tap a bar to see its hour and volume.",
    methodKicker: "How it works",
    methodTitle: "One experiment, two rankings.",
    methodBody: "Each pool has 168 hourly candles from 03–09 Dec 2026 UTC. Sort hours by USD volume, remove the selected number, then add up what remains. Ranks are relative to these 10 pools.",
    footerDemo: "Solana pool analytics",
    footerSource: "Data by",
    error: "Could not load local data. Run the local server as described in the README, then reload the page.",
    pageDescription: "Explore how removing the busiest trading hours changes the volume ranking of Solana pools.",
    hourCount: count => `${count} ${count === 1 ? "hour" : "hours"}`,
    sliderValue: count => `Remove the ${count} highest-volume hours from each pool`,
    rankUp: move => `↑ ${move} ${move === 1 ? "place" : "places"}`,
    rankDown: move => `↓ ${move} ${move === 1 ? "place" : "places"}`,
    sameRank: "No change",
    removed: percent => `${percent}% OF VOLUME REMOVED`,
    allHours: "With all 168 hours, cbBTC ranks above WBTC in this 10-pool sample.",
    wbAhead: (count, wbRank, cbRank) => `Remove ${count} busiest hours: WBTC moves ahead of cbBTC (#${wbRank} vs #${cbRank}).`,
    cbAhead: (count, cbRank, wbRank) => `Remove ${count} busiest hours: cbBTC stays ahead of WBTC (#${cbRank} vs #${wbRank}).`,
    tied: (count, rank) => `Remove ${count} busiest hours: both pools share rank #${rank}.`,
  },
  vi: {
    languageLabel: "Ngôn ngữ",
    pageTitle: "After Hours — volume pool Solana",
    brandLabel: "After Hours, về đầu trang",
    headerMeta: "PHÂN TÍCH POOL SOLANA",
    dateRange: "03–09 THÁNG 12/2026 UTC",
    eyebrow: "THỬ NGHIỆM VOLUME",
    signalKicker: "HỒ SƠ 168 GIỜ",
    signalTitle: "Volume trong những giờ sôi động nhất",
    signalSubtitle: "Tỷ trọng volume tuần bị loại ở mỗi pool",
    source: "Dữ liệu từ CoinGecko API",
    heroFirst: "Bỏ 8 giờ sôi động nhất.",
    heroSecond: "Pool nào đổi hạng?",
    heroLead: "Volume cả tuần có thể được tạo ra chỉ trong vài giờ. Kéo thanh trượt để bỏ các giờ giao dịch lớn nhất của ",
    heroStrong: "từng pool",
    heroEnd: " và xem bảng xếp hạng thay đổi.",
    experimentKicker: "01 / THỬ NGHIỆM TRỰC TIẾP",
    experimentTitle: "Cùng Meteora. Cùng cặp với SOL.",
    experimentIntro: "So sánh cbBTC/SOL và WBTC/SOL trong đúng 168 giờ.",
    sevenDays: "7 NGÀY",
    oneSixtyEight: "168 GIỜ",
    remainingVolume: "VOLUME CÒN LẠI",
    rank: "Hạng",
    outOfTen: "/ 10 pool",
    viewPool: "Xem pool trên GeckoTerminal",
    sliderLabel: "BỎ CÁC GIỜ CAO ĐIỂM",
    keepAll: "GIỮ ĐỦ 168 GIỜ",
    eightHours: "8 GIỜ",
    removeTwentyFour: "BỎ 24 GIỜ",
    reset: "Đặt lại 8 giờ",
    analysisLabel: "Phân tích chi tiết",
    rankingKicker: "02 / TOÀN BỘ MẪU",
    tenPools: "10 POOL",
    rankingTitle: "Thứ hạng đang thay đổi",
    rankingIntro: "Cùng quy tắc loại giờ cao điểm cho cả 10 pool. Hạng tính theo volume USD còn lại.",
    tableLabel: "Bảng xếp hạng volume của mười pool Solana",
    rankHeader: "HẠNG",
    poolHeader: "POOL / SÀN",
    volumeHeader: "VOLUME CÒN LẠI",
    changeHeader: "SO VỚI BAN ĐẦU",
    chartKicker: "03 / NHÌN VÀO DỮ LIỆU",
    chartTitle: "Giờ nào bị bỏ?",
    chartIntro: "Các cột màu cam là những giờ lớn nhất đã bỏ. Di chuột hoặc chạm một cột để xem số liệu.",
    cbChartLabel: "Volume theo giờ của cbBTC trên Meteora",
    wbChartLabel: "Volume theo giờ của WBTC trên Meteora",
    chartDetail: "Di chuột hoặc chạm một cột để xem giờ và volume.",
    methodKicker: "CÁCH TÍNH",
    methodTitle: "Một phép thử, hai bảng xếp hạng.",
    methodBody: "Mỗi pool có 168 nến giờ từ 03–09/12/2026 UTC. Sắp xếp giờ theo volume USD, bỏ số giờ được chọn, rồi cộng phần còn lại. Thứ hạng chỉ tính trong mẫu 10 pool này.",
    footerDemo: "PHÂN TÍCH POOL SOLANA",
    footerSource: "Dữ liệu từ",
    error: "Không tải được dữ liệu local. Hãy chạy web qua máy chủ local theo README rồi tải lại trang.",
    pageDescription: "Khám phá cách những giờ sôi động nhất thay đổi thứ hạng volume của pool Solana.",
    hourCount: count => `${count} giờ`,
    sliderValue: count => `Bỏ ${count} giờ có volume cao nhất của từng pool`,
    rankUp: move => `↑ ${move} hạng`,
    rankDown: move => `↓ ${move} hạng`,
    sameRank: "Giữ hạng",
    removed: percent => `ĐÃ BỎ ${percent}% VOLUME`,
    allHours: "Với đủ 168 giờ, cbBTC đứng trên WBTC trong mẫu 10 pool.",
    wbAhead: (count, wbRank, cbRank) => `Bỏ ${count} giờ cao điểm: WBTC vượt cbBTC (${wbRank} so với ${cbRank}).`,
    cbAhead: (count, cbRank, wbRank) => `Bỏ ${count} giờ cao điểm: cbBTC vẫn dẫn trước WBTC (${cbRank} so với ${wbRank}).`,
    tied: (count, rank) => `Bỏ ${count} giờ cao điểm: hai pool cùng hạng ${rank}.`,
  },
  ...extraTranslations,
};
const publishedMarketData = document.querySelector('meta[name="market-data"]')?.content;
const params = new URLSearchParams(location.search);
const validModes = ["hourly", "daily", "history"];
const requestedMode = params.get("mode");
const savedSnapshotId = params.has("snapshot") && requestedMode !== "history" ? params.get("snapshot") : null;
const modeSelect = document.querySelector("#window-mode");
const poolSelect = document.querySelector("#focus-pool");
const shareButton = document.querySelector("#share-snapshot");
const shareLink = document.querySelector("#share-link");
const shareStatus = document.querySelector("#share-status");
let language = Object.hasOwn(translations, params.get("lang")) ? params.get("lang") : "en";
let focusedPool = params.get("pool");
let updateView = () => {};
let currentEnvelope = null;
let activeView = null;
let archiveView = null;
let archiveFailed = false;
let shareTimer;

if (savedSnapshotId !== null) modeSelect.add(new Option("Archived snapshot", "archive"));
modeSelect.value = savedSnapshotId !== null ? "archive" : validModes.includes(requestedMode) ? requestedMode : "hourly";
const hoursParam = params.get("hours");
if (hoursParam !== null && /^\d{1,2}$/.test(hoursParam) && Number(hoursParam) <= 24) slider.value = hoursParam;
document.querySelector("#language-select").value = language;

const copy = {
 en: ['Window','Rolling: last 168 completed hours','Daily: last 7 completed UTC days','Loading market data…','Updated','Updating; showing the last complete snapshot','Update failed; showing the last complete snapshot','Historical snapshot; live data unavailable','Each pool has 168 completed hourly candles for the period shown above. Sort hours by USD volume, remove the selected number, then add up what remains. Rankings compare these 10 pools.'],
 vi: ['Kỳ dữ liệu','Theo giờ: 168 giờ đã kết thúc gần nhất','Theo ngày: 7 ngày UTC đã kết thúc gần nhất','Đang tải dữ liệu thị trường…','Cập nhật','Đang cập nhật; hiển thị bộ dữ liệu hoàn chỉnh trước đó','Cập nhật thất bại; hiển thị bộ dữ liệu hoàn chỉnh trước đó','Dữ liệu lịch sử; chưa có dữ liệu mới','Mỗi pool có 168 nến giờ đã kết thúc trong kỳ ở trên. Sắp xếp giờ theo volume USD, bỏ số giờ được chọn và cộng phần còn lại. Thứ hạng so sánh 10 pool này.'],
 zh: ['时间范围','按小时：最近 168 个完整小时','按日：最近 7 个完整 UTC 日','正在加载市场数据…','更新于','更新中；显示上次完整数据','更新失败；显示上次完整数据','历史数据；实时数据不可用','每个池使用上方时段的 168 个完整小时。按美元交易量排序，去掉所选小时并合计剩余交易量；排名仅比较这 10 个池。'],
 hi: ['अवधि','प्रति घंटा: पिछले 168 पूरे घंटे','प्रतिदिन: पिछले 7 पूरे UTC दिन','बाज़ार डेटा लोड हो रहा है…','अपडेट','अपडेट जारी; पिछला पूरा डेटा दिख रहा है','अपडेट विफल; पिछला पूरा डेटा दिख रहा है','ऐतिहासिक डेटा; नया डेटा उपलब्ध नहीं','ऊपर दिखाई अवधि के 168 पूरे घंटों को USD वॉल्यूम के अनुसार क्रमबद्ध करें, चुने घंटे हटाएँ और बाकी जोड़ें। रैंक इन 10 पूलों में है।'],
 es: ['Periodo','Por hora: últimas 168 horas completas','Diario: últimos 7 días UTC completos','Cargando datos de mercado…','Actualizado','Actualizando; mostrando la última muestra completa','Falló la actualización; mostrando la última muestra completa','Datos históricos; actualización no disponible','Cada pool tiene 168 horas completas del periodo mostrado. Ordena por volumen USD, elimina las horas elegidas y suma el resto. La clasificación compara estos 10 pools.'],
 ar: ['الفترة','كل ساعة: آخر 168 ساعة مكتملة','يوميًا: آخر 7 أيام UTC مكتملة','جارٍ تحميل بيانات السوق…','آخر تحديث','جارٍ التحديث؛ تظهر آخر بيانات مكتملة','فشل التحديث؛ تظهر آخر بيانات مكتملة','بيانات تاريخية؛ التحديث غير متاح','لكل مجمّع 168 ساعة مكتملة في الفترة أعلاه. رتّب الساعات حسب حجم الدولار واستبعد العدد المحدد ثم اجمع الباقي. يقارن الترتيب هذه المجمّعات العشرة.'],
 fr: ['Période','Horaire : 168 dernières heures complètes','Quotidien : 7 derniers jours UTC complets','Chargement des données…','Actualisé','Actualisation en cours ; dernier jeu complet affiché','Échec ; dernier jeu complet affiché','Données historiques ; actualisation indisponible','Chaque pool contient 168 heures complètes de la période affichée. Triez par volume USD, retirez les heures choisies et additionnez le reste. Le classement compare ces 10 pools.']
};
function formatUtc(value) { return new Date(value).toISOString().replace('T', ' ').slice(0,16) + ' UTC'; }
function updateStatus() {
  const c = copy[language];
  const e = evidenceCopy[language];
  const snapshot = currentEnvelope?.snapshot;
  const mode = modeSelect.value;
  const status = document.querySelector("#data-status");
  document.querySelector("#window-label").textContent = c[0];
  for (const [index, label] of [c[1], c[2], e[0], e[1]].entries()) {
    if (modeSelect.options[index]) modeSelect.options[index].textContent = label;
  }
  const stale = snapshot && Date.now() - Date.parse(snapshot.updatedAt) > 2 * 3600000;
  let message = c[3];
  let warning = false;
  if (mode === "archive") {
    if (archiveView) message = e[1] + " · " + formatUtc(archiveView.updatedAt);
    else if (archiveFailed) { message = e[2]; warning = true; }
  } else if (mode === "history") {
    message = e[0];
  } else if (currentEnvelope?.error || stale) {
    message = snapshot ? c[6] : c[7];
    warning = true;
  } else if (snapshot) {
    message = currentEnvelope.updating ? c[5] : c[4];
  }
  if ((mode === "hourly" || mode === "daily") && snapshot) message += " · " + formatUtc(snapshot.updatedAt);
  if (status.textContent !== message) status.textContent = message;
  document.querySelector(".data-status").dataset.stale = String(warning);
  const range = activeView ? formatUtc(activeView.data.startUtc) + " → " + formatUtc(activeView.data.endUtc) : "—";
  document.querySelector("#data-window").textContent = range;
  document.querySelector('[data-i18n="dateRange"]').textContent = range;
  document.querySelector('[data-i18n="methodBody"]').textContent = c[8];
  document.querySelector("#findings-title").textContent = e[3];
  document.querySelector("#focus-pool-label").textContent = e[4];
  shareButton.textContent = e[5];
  shareLink.setAttribute("aria-label", e[5]);
  document.querySelector("#export-evidence").textContent = e[6];
  document.querySelector("#evidence-limit").textContent = e[14];
}

function translatePage() {
  const t = translations[language];
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  document.title = t.pageTitle;
  document.querySelector('meta[name="description"]').content = t.pageDescription;
  document.querySelectorAll("[data-i18n]").forEach(element => {
    element.textContent = t[element.dataset.i18n];
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(element => {
    element.setAttribute("aria-label", t[element.dataset.i18nAria]);
  });
  clearShareFeedback();
  updateView();
  updateStatus();
}

document.querySelector("#language-select").addEventListener("change", event => {
  language = event.target.value;
  translatePage();
});

function millions(value) {
  return `$${money.format(value / 1_000_000)}<small>M</small>`;
}

function rankChange(original, current) {
  const move = original - current;
  const t = translations[language];
  return move > 0 ? t.rankUp(move) : move < 0 ? t.rankDown(Math.abs(move)) : t.sameRank;
}

function rankClass(original, current) {
  return original > current ? "up" : original < current ? "down" : "same";
}

function preparePool(pool) {
  const order = pool.hours.map((volume, index) => ({ volume, index }))
    .sort((a, b) => b.volume - a.volume || a.index - b.index);
  const total = pool.hours.reduce((sum, volume) => sum + volume, 0);
  const removedAt = new Map(order.map((hour, index) => [hour.index, index]));
  return { ...pool, order, total, removedAt };
}

function remaining(pool, count) {
  let removed = 0;
  for (let i = 0; i < count; i++) removed += pool.order[i].volume;
  return pool.total - removed;
}

function renderRanks(rows, originalRanks) {
  const body = document.querySelector("#ranking-body");
  const existing = new Map([...body.children].map(row => [row.dataset.address, row]));
  rows.forEach(({ pool, amount }, index) => {
    const rank = index + 1;
    const initial = originalRanks.get(pool.address);
    const focus = pool.address === targetAddresses.cbBTC ? "cb" : pool.address === targetAddresses.WBTC ? "wb" : "";
    let row = existing.get(pool.address);
    if (row) {
      row.querySelector('.table-rank').textContent = String(rank).padStart(2, '0');
      row.children[2].textContent = `$${money.format(amount / 1_000_000)}M`;
      row.children[3].textContent = rankChange(initial, rank);
      row.children[3].className = `table-delta ${rankClass(initial, rank)}`;
      if (body.moveBefore) body.moveBefore(row, null); else body.append(row);
      return;
    }
    row = document.createElement("tr");
    row.dataset.address = pool.address;
    if (focus) row.className = "featured";
    const cellRank = document.createElement("th");
    cellRank.scope = "row";
    cellRank.innerHTML = `<span class="table-rank">${String(rank).padStart(2, "0")}</span>`;
    const cellPool = document.createElement("td");
    const label = document.createElement("div");
    label.className = "table-pool";
    const chip = document.createElement("img");
    chip.className = `chip ${focus}`;
    chip.setAttribute("aria-hidden", "true");
    {
      const symbol = pool.name.split("/")[0].trim();
      const icons = { cbBTC: "cbbtc.webp", WBTC: "wbtc.png", SOL: "solana.jpg", CASH: "cash.jpg", SPYx: "spyx.png" };
      chip.src = `./assets/${icons[symbol]}`;
      chip.alt = "";
      chip.width = 23;
      chip.height = 23;
      chip.loading = "lazy";
    }
    const name = document.createElement("span");
    name.textContent = pool.name;
    const dex = document.createElement("small");
    dex.textContent = pool.dex.replace("-clmm", " CLMM");
    label.append(chip, name, dex);
    cellPool.append(label);
    const cellAmount = document.createElement("td");
    cellAmount.textContent = `$${money.format(amount / 1_000_000)}M`;
    const cellDelta = document.createElement("td");
    cellDelta.className = `table-delta ${rankClass(initial, rank)}`;
    cellDelta.textContent = rankChange(initial, rank);
    row.append(cellRank, cellPool, cellAmount, cellDelta);
    body.append(row);
  });
}

function chartBars(pool, key, startUtc) {
  const chart = document.querySelector(`#${key}-chart`);
  const max = Math.max(1, ...pool.hours);
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < pool.hours.length; i++) {
    const bar = document.createElement("div");
    bar.className = `bar ${key === "wbtc" ? "wb" : "cb"}`;
    bar.style.height = `${Math.max(3, 100 * Math.sqrt(pool.hours[i] / max))}%`;
    bar.dataset.rank = pool.removedAt.get(i);
    bar.dataset.index = i;
    fragment.append(bar);
  }
  chart.replaceChildren(fragment);
  function showHour(event) {
    const bar = event.target.closest(".bar");
    if (!bar) return;
    const start = Date.parse(startUtc);
    const date = new Date(start + Number(bar.dataset.index) * 3_600_000);
    const stamp = `${date.toISOString().slice(0,10)} · ${String(date.getUTCHours()).padStart(2, "0")}:00 UTC`;
    document.querySelector("#chart-detail").textContent =
      `${pool.name} · ${stamp} · $${whole.format(pool.hours[Number(bar.dataset.index)])}`;
  }
  chart.onpointermove = showHour;
  chart.onpointerdown = showHour;
  chart.onpointerleave = () => {
    document.querySelector("#chart-detail").textContent = translations[language].chartDetail;
  };
}

function poolLabel(pool) {
  return `${pool.name} · ${pool.dex.replace("-clmm", " CLMM")} · ${pool.address.slice(0, 4)}…`;
}

function clearShareFeedback() {
  clearTimeout(shareTimer);
  shareStatus.textContent = "";
  shareLink.hidden = true;
}

function renderEvidence(rows, originalRanks, count) {
  const e = evidenceCopy[language];
  const result = findings(rows, originalRanks, count);
  const nameAndRank = ({ pool, rank }) => `${poolLabel(pool)} (#${originalRanks.get(pool.address)} → #${rank})`;
  const list = (items, render) => items.length ? items.map(render).join(" | ") : "—";
  const values = [
    [e[9], `${result.reversals} / ${rows.length * (rows.length - 1) / 2}`],
    [e[10], list(result.gains, nameAndRank)],
    [e[11], list(result.declines, nameAndRank)],
    [e[12], list(result.concentrations, item => `${poolLabel(item.pool)} · ${item.share.toFixed(1)}%`)],
  ];
  document.querySelector("#findings").replaceChildren(...values.map(([label, value]) => {
    const group = document.createElement("div");
    const term = document.createElement("dt");
    const detail = document.createElement("dd");
    term.textContent = label;
    detail.textContent = value;
    group.append(term, detail);
    return group;
  }));
  const selected = result.moved.find(({ pool }) => pool.address === focusedPool);
  const range = `#${originalRanks.get(focusedPool)} → #${selected.rank}`;
  document.querySelector("#focus-result").textContent = `${range} · ${e[13]}: ${selected.share.toFixed(1)}%`;
  for (const row of document.querySelectorAll("#ranking-body tr")) {
    row.classList.toggle("inspected", row.dataset.address === focusedPool);
  }
  document.querySelector("#export-evidence").onclick = () => {
    const csv = evidenceCsv(activeView.data, rows, originalRanks, count, activeView.id);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.download = `after-hours-${activeView.data.startUtc.slice(0, 10)}-${activeView.data.endUtc.slice(0, 10)}-remove-${count}h.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
}

function run(data) {
  const pools = data.pools.map(preparePool);
  if (pools.length !== 10 || pools.some(pool => pool.hours.length !== 168)) throw new Error("Dataset incomplete");
  const byAddress = new Map(pools.map(pool => [pool.address, pool]));
  const cb = byAddress.get(targetAddresses.cbBTC);
  const wb = byAddress.get(targetAddresses.WBTC);
  if (!cb || !wb) throw new Error("Featured pools missing");
  const sortRows = count => pools.map(pool => ({ pool, amount: remaining(pool, count) }))
    .sort((a, b) => b.amount - a.amount || a.pool.address.localeCompare(b.pool.address));
  const originalRanks = new Map(sortRows(0).map(({ pool }, index) => [pool.address, index + 1]));
  if (!byAddress.has(focusedPool)) focusedPool = cb.address;
  poolSelect.replaceChildren(...pools.map(pool => new Option(poolLabel(pool), pool.address)));
  poolSelect.value = focusedPool;
  document.querySelector("#chart-detail").textContent = translations[language].chartDetail;
  chartBars(cb, "cbbtc", data.startUtc);
  chartBars(wb, "wbtc", data.startUtc);
  document.querySelector("#cbbtc-link").href = `https://www.geckoterminal.com/solana/pools/${cb.address}`;
  document.querySelector("#wbtc-link").href = `https://www.geckoterminal.com/solana/pools/${wb.address}`;

  function update() {
    const t = translations[language];
    const count = Number(slider.value);
    const rows = sortRows(count);
    const ranks = new Map(rows.map(({ pool }, index) => [pool.address, index + 1]));
    const cbRank = ranks.get(cb.address);
    const wbRank = ranks.get(wb.address);
    document.querySelector("#hour-count").textContent = t.hourCount(count);
    slider.setAttribute("aria-valuetext", t.sliderValue(count));
    slider.style.setProperty("--fill", `${(count / Number(slider.max)) * 100}%`);
    for (const [pool, key] of [[cb, "cbbtc"], [wb, "wbtc"]]) {
      const rank = ranks.get(pool.address);
      const initial = originalRanks.get(pool.address);
      document.querySelector(`#${key}-volume`).innerHTML = millions(remaining(pool, count));
      document.querySelector(`#${key}-rank`).textContent = String(rank).padStart(2, "0");
      const change = document.querySelector(`#${key}-change`);
      change.textContent = rankChange(initial, rank);
      change.className = `rank-change ${rankClass(initial, rank)}`;
      const removedPercent = concentration(pool, count).toFixed(1);
      document.querySelector(`#${key}-removed`).textContent = t.removed(removedPercent);
      const signalMeter = document.querySelector(`#signal-${key}-meter`);
      signalMeter.setAttribute("aria-valuenow", removedPercent);
      signalMeter.setAttribute("aria-valuetext", t.removed(removedPercent));
      document.querySelector(`#signal-${key}-fill`).style.width = `${removedPercent}%`;
      document.querySelector(`#signal-${key}-percent`).textContent = `${removedPercent}%`;
      document.querySelector(`#${key}-chart`).querySelectorAll(".bar").forEach(bar => {
        bar.classList.toggle("removed", Number(bar.dataset.rank) < count);
      });
    }
    document.querySelector("#live-caption").textContent = `${t.hourCount(count)} · cbBTC #${cbRank} · WBTC #${wbRank}`;
    renderRanks(rows, originalRanks);
    renderEvidence(rows, originalRanks, count);
  }
  slider.oninput = () => { clearShareFeedback(); update(); };
  document.querySelector("#reset-button").onclick = () => {
    clearShareFeedback();
    slider.value = "8";
    update();
    slider.focus();
  };
  updateView = update;
  update();
}

const history = fetch("./data.json").then(async response => {
  if (!response.ok) return null;
  const data = await response.json();
  data.endUtc = new Date(Date.parse(data.startUtc) + 168 * 3600000).toISOString();
  return { data, id: "history", mode: "history" };
}).catch(() => null);
let historicalView = null;

function renderSelection() {
  const mode = modeSelect.value;
  const snapshot = currentEnvelope?.snapshot;
  let view;
  if (mode === "archive") view = archiveView;
  else if (mode === "history") view = historicalView;
  else if (snapshot) view = { data: snapshot[mode], id: currentEnvelope.snapshotId, mode };
  else view = historicalView;

  for (const element of document.querySelectorAll(".signal-figure, .experiment, .analysis-grid, #evidence")) {
    element.hidden = !view;
  }
  if (view && view.data !== activeView?.data) {
    activeView = view;
    clearShareFeedback();
    run(view.data);
  } else if (!view) {
    activeView = null;
    updateView = () => {};
  }
  if (view) {
    activeView = view;
    shareButton.disabled = !view.id;
  }
  updateStatus();
}

modeSelect.addEventListener("change", renderSelection);
poolSelect.addEventListener("change", () => {
  focusedPool = poolSelect.value;
  clearShareFeedback();
  updateView();
});

async function copySnapshotLink() {
  const { id, mode } = activeView;
  if (!id) return;
  const url = new URL(location.pathname, location.origin);
  url.search = new URLSearchParams({ mode, hours: slider.value, pool: focusedPool, lang: language });
  if (mode !== "history") url.searchParams.set("snapshot", id);
  const e = evidenceCopy[language];
  clearShareFeedback();
  shareLink.value = url.href;
  shareLink.hidden = false;
  try {
    await navigator.clipboard.writeText(url.href);
    shareStatus.textContent = e[7];
    shareTimer = setTimeout(() => { shareStatus.textContent = ""; }, 4000);
  } catch {
    shareLink.focus();
    shareLink.select();
    shareStatus.textContent = e[8];
  }
}

const usesCommands = "CommandEvent" in window && "commandForElement" in HTMLButtonElement.prototype;
if (usesCommands) {
  shareButton.setAttribute("command", "--copy-snapshot");
  shareButton.setAttribute("commandfor", shareLink.id);
  shareLink.addEventListener("command", event => {
    if (event.command === "--copy-snapshot") copySnapshotLink();
  });
} else {
  shareButton.addEventListener("click", copySnapshotLink);
}

async function loadArchive() {
  if (savedSnapshotId === null) return;
  const mode = requestedMode === "daily" ? "daily" : "hourly";
  try {
    const saved = await readSnapshot(savedSnapshotId);
    archiveView = { data: saved[mode], id: savedSnapshotId, mode, updatedAt: saved.updatedAt };
  } catch {
    archiveFailed = true;
  }
  renderSelection();
}

async function readJson(path, options) {
  const response = await fetch(path, { signal: AbortSignal.timeout(10000), ...options });
  if (!response.ok) throw new Error("Market data unavailable");
  return response.json();
}

function readSnapshot(snapshotId) {
  if (!/^[a-f0-9]{64}$/.test(snapshotId)) throw new Error("Invalid snapshot ID");
  const endpoint = publishedMarketData
    ? `${publishedMarketData}/snapshots/${snapshotId}.json`
    : `./api/snapshots/${snapshotId}`;
  return readJson(endpoint);
}

async function latestSnapshot() {
  if (!publishedMarketData) return readJson("./api/snapshot", { cache: "no-store" });
  const { snapshotId, error } = await readJson(`${publishedMarketData}/latest.json`, { cache: "no-store" });
  const snapshot = currentEnvelope?.snapshotId === snapshotId
    ? currentEnvelope.snapshot
    : await readSnapshot(snapshotId);
  return { snapshotId, snapshot, error };
}

async function poll() {
  try {
    const next = await latestSnapshot();
    // Keep the existing data reference on status-only polls to avoid rebuilding charts.
    if (next.snapshot && next.snapshot.updatedAt === currentEnvelope?.snapshot?.updatedAt) {
      next.snapshot = currentEnvelope.snapshot;
    }
    currentEnvelope = next;
  } catch {
    currentEnvelope = { ...currentEnvelope, error: true, updating: false };
  }
  renderSelection();
  setTimeout(poll, 15000);
}

translatePage();
renderSelection();
history.then(view => {
  historicalView = view;
  document.querySelector("#error-message").hidden = Boolean(view || activeView);
  renderSelection();
});
loadArchive();
poll();
