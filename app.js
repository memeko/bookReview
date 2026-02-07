const state = {
  title: "",
  author: "",
  publisher: "",
  year: "",
  pages: "",
  coverUrl: "",
  coverDataUrl: "",
  rating: 0,
  fiveWords: ["", "", "", "", ""],
  review: "",
};

const ui = {
  titleInput: document.getElementById("bookTitle"),
  authorInput: document.getElementById("bookAuthor"),
  applyBook: document.getElementById("applyBook"),
  publisherInput: document.getElementById("bookPublisher"),
  yearInput: document.getElementById("bookYear"),
  pagesInput: document.getElementById("bookPages"),
  coverUrlInput: document.getElementById("bookCoverUrl"),
  detailTitle: document.getElementById("detailTitle"),
  detailAuthor: document.getElementById("detailAuthor"),
  detailPublisher: document.getElementById("detailPublisher"),
  detailYear: document.getElementById("detailYear"),
  detailCover: document.getElementById("detailCover"),
  rating: document.getElementById("rating"),
  fiveWordInputs: Array.from(document.querySelectorAll(".five-word")),
  reviewText: document.getElementById("reviewText"),
  formatBold: document.getElementById("formatBold"),
  formatItalic: document.getElementById("formatItalic"),
  exportPdf: document.getElementById("exportPdf"),
  exportPngV: document.getElementById("exportPngV"),
  exportPngH: document.getElementById("exportPngH"),
  printArea: document.getElementById("printArea"),
};

const setText = (el, text) => {
  el.textContent = text || "—";
};

const renderCover = () => {
  ui.detailCover.innerHTML = "";
  if (state.coverDataUrl || state.coverUrl) {
    const img = document.createElement("img");
    img.src = state.coverDataUrl || state.coverUrl;
    img.alt = state.title || "Обложка";
    img.crossOrigin = "anonymous";
    ui.detailCover.appendChild(img);
  } else {
    ui.detailCover.textContent = "Обложка";
  }
};

const renderRating = () => {
  ui.rating.innerHTML = "";
  for (let i = 1; i <= 5; i += 1) {
    const btn = document.createElement("button");
    btn.textContent = i;
    if (i <= state.rating) btn.classList.add("active");
    btn.addEventListener("click", () => {
      state.rating = i;
      renderRating();
    });
    ui.rating.appendChild(btn);
  }
};

const renderDetails = () => {
  ui.detailTitle.textContent = state.title || "Название книги";
  ui.detailAuthor.textContent = state.author || "Автор";
  setText(ui.detailPublisher, state.publisher);
  setText(ui.detailYear, state.year);
  renderCover();
};

const applyBookData = async () => {
  const title = ui.titleInput.value.trim();
  const author = ui.authorInput.value.trim();
  const publisher = ui.publisherInput.value.trim();
  const year = ui.yearInput.value.trim();
  const pages = ui.pagesInput.value.trim();
  const coverUrl = ui.coverUrlInput.value.trim();

  if (!title) {
    alert("Введите название книги.");
    return;
  }

  state.title = title;
  state.author = author;
  state.publisher = publisher;
  state.year = year;
  state.pages = pages;
  state.coverUrl = coverUrl;
  state.coverDataUrl = coverUrl ? await fetchImageAsDataUrl(coverUrl) : "";

  renderDetails();
};

const fetchImageAsDataUrl = async (url) => {
  try {
    const response = await fetch(url, { mode: "cors" });
    if (!response.ok) return "";
    const blob = await response.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    return "";
  }
};

const updateFiveWords = () => {
  state.fiveWords = ui.fiveWordInputs.map((input) => input.value.trim());
};

const exportPdf = () => {
  ui.printArea.innerHTML = buildExportMarkup("vertical");
  window.print();
};

const exportPng = async (orientation) => {
  const container = document.createElement("div");
  container.innerHTML = buildExportMarkup(orientation);
  container.style.padding = "24px";
  container.style.background = "#f1f1f1";
  document.body.appendChild(container);

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  await new Promise((resolve) => requestAnimationFrame(resolve));

  const canvas = await html2canvas(container, {
    scale: 2,
    useCORS: true,
    allowTaint: false,
    backgroundColor: "#f1f1f1",
  });
  await new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) return resolve();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = `${state.title || "review"}-${orientation}.png`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
      resolve();
    }, "image/png");
  });
  container.remove();
};

const escapeHtml = (value) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");

const renderReviewMarkup = (text) => {
  if (!text) return "<p>Отзыв пока не написан.</p>";
  const escaped = escapeHtml(text);
  const withBold = escaped.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const withItalic = withBold.replace(/\*(.+?)\*/g, "<em>$1</em>");
  const paragraphs = withItalic
    .split(/\n{2,}/)
    .map((para) => para.replace(/\n/g, "<br />"));
  return paragraphs.map((para) => `<p style="line-height:1.6; margin: 0 0 12px;">${para}</p>`).join("");
};

const formatRating = () => {
  if (!state.rating) return "не задана";
  return "🏮".repeat(state.rating);
};

const buildExportMarkup = (orientation) => {
  const coverSrc = state.coverDataUrl || state.coverUrl;
  const reviewMarkup = renderReviewMarkup(state.review);
  const wordsMarkup = state.fiveWords
    .filter(Boolean)
    .map(
      (word) =>
        `<span style=\"display:inline-block; padding:6px 12px; border-radius:999px; background:#fff1e4; border:1px solid rgba(182,76,25,0.35); color:#b64c19; font-family:'Great Vibes', cursive; font-size:18px;\">${escapeHtml(word)}</span>`
    )
    .join(" ");

  const bgImage = orientation === "horizontal"
    ? "assets/bg-horizontal.png"
    : "assets/bg-vertical.png";

  const layout = orientation === "horizontal"
    ? "grid-template-columns: 180px 1fr;"
    : "grid-template-columns: 140px 1fr;";

  const ratingChips = state.rating
    ? Array.from({ length: state.rating })
        .map(
          () =>
            "<span style=\"display:inline-flex; align-items:center; justify-content:center; width:34px; height:34px; border-radius:14px; background:#fff1e4; border:1px solid rgba(182,76,25,0.35); font-size:22px;\">🏮</span>"
        )
        .join(" ")
    : "<span style=\"font-size:12px; color:#5a5f6a;\">оценка не задана</span>";

  const contentBlock = orientation === "horizontal"
    ? `
        <div style="display:grid; grid-template-columns: 1.1fr 1fr; gap: 18px; align-items: start; margin: 16px 0;">
          <div>
            <div style="display:grid; grid-template-columns: 180px 1fr; gap: 16px; align-items: start;">
              <div>
                <div style="width: 180px; height: 240px; background: #ffe4ca; border-radius: 12px; overflow: hidden; border: 1px solid rgba(182,76,25,0.25);">
                  ${coverSrc ? `<img src="${coverSrc}" alt="${state.title}" style="width:100%; height:100%; object-fit:cover;" />` : ""}
                </div>
                <div style="display:flex; flex-wrap:nowrap; gap:6px; margin-top:10px; white-space:nowrap;">
                  ${ratingChips}
                </div>
              </div>
              <div>
                <p style="margin: 6px 0;"><strong>Издательство:</strong> ${state.publisher || "—"}</p>
                <p style="margin: 6px 0;"><strong>Год выпуска:</strong> ${state.year || "—"}</p>
                <p style="margin: 6px 0;"><strong>Страниц:</strong> ${state.pages || "—"}</p>
              </div>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:8px; margin: 14px 0 6px;">
              ${wordsMarkup || `<span style="font-size:13px; color:#5a5f6a;">Пять слов не заполнены</span>`}
            </div>
          </div>
          <div style="min-width:0;">
            <h3 style="margin: 0 0 6px;">Отзыв</h3>
            <div style="word-break: break-word; overflow-wrap:anywhere;">${reviewMarkup}</div>
          </div>
        </div>
      `
    : `
        <div style="display:grid; ${layout} gap: 16px; align-items: start; margin: 16px 0;">
          <div style="width: 140px; height: 196px; background: #ffe4ca; border-radius: 12px; overflow: hidden; border: 1px solid rgba(182,76,25,0.25);">
            ${coverSrc ? `<img src="${coverSrc}" alt="${state.title}" style="width:100%; height:100%; object-fit:cover;" />` : ""}
          </div>
          <div>
            <p style="margin: 6px 0;"><strong>Издательство:</strong> ${state.publisher || "—"}</p>
            <p style="margin: 6px 0;"><strong>Год выпуска:</strong> ${state.year || "—"}</p>
            <p style="margin: 6px 0;"><strong>Страниц:</strong> ${state.pages || "—"}</p>
            <div style="display:flex; flex-wrap:nowrap; gap:6px; margin-top:8px; white-space:nowrap;">
              ${ratingChips}
            </div>
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:8px; margin: 10px 0 18px;">
          ${wordsMarkup || `<span style="font-size:13px; color:#5a5f6a;">Пять слов не заполнены</span>`}
        </div>
        <h3 style="margin-bottom: 6px;">Отзыв</h3>
        <div style="word-break: break-word; overflow-wrap:anywhere;">${reviewMarkup}</div>
      `;

  return `
    <div style="font-family: 'Manrope', sans-serif; max-width: ${orientation === "horizontal" ? "980px" : "720px"}; margin: 0 auto; border-radius: 24px; padding: 28px; background: rgba(255, 247, 239, 0.92); position: relative; overflow: hidden; box-shadow: 0 18px 40px rgba(0,0,0,0.2);">
      <div style="position:absolute; inset:0; background-image: url('${bgImage}'); background-size: cover; background-position: center; opacity: 0.3;"></div>
      <div style="position:absolute; inset:16px; border: 1px solid rgba(182,76,25,0.35); border-radius: 18px; pointer-events:none;"></div>
      <div style="position:relative; z-index:1;">
        <div style="display:flex; align-items:center; gap:10px; margin-bottom:10px;">
          <span style="font-size:18px; color:#b64c19;">◆◆◆</span>
          <span style="font-size:12px; letter-spacing:0.4px; text-transform: uppercase; color:#b64c19;">Лисий дневник</span>
          <span style="margin-left:auto; font-size:12px; color:#b64c19;">春 · 冬</span>
        </div>
        <h2 style="margin: 0 0 6px; color: #b64c19; font-family:'Great Vibes', cursive; font-size: 36px;">${state.title || "Название книги"}</h2>
        <p style="margin-top: 0; color: #5a5f6a;">${state.author || "Автор"}</p>
        ${contentBlock}
      </div>
      <div style="position:absolute; right:24px; bottom:20px; font-size:12px; color:#b64c19; letter-spacing:0.3px;">тгк: @brfox_cosplay</div>
    </div>
  `;
};

const wrapSelection = (textarea, wrapper) => {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const value = textarea.value;
  const selected = value.slice(start, end);
  const next = value.slice(0, start) + wrapper + selected + wrapper + value.slice(end);
  textarea.value = next;
  textarea.focus();
  textarea.selectionStart = start + wrapper.length;
  textarea.selectionEnd = end + wrapper.length;
  state.review = textarea.value;
};

ui.applyBook.addEventListener("click", applyBookData);
ui.fiveWordInputs.forEach((input) => input.addEventListener("input", updateFiveWords));
ui.reviewText.addEventListener("input", (event) => {
  state.review = event.target.value;
});
ui.formatBold.addEventListener("click", () => wrapSelection(ui.reviewText, "**"));
ui.formatItalic.addEventListener("click", () => wrapSelection(ui.reviewText, "*"));
ui.exportPdf.addEventListener("click", exportPdf);
ui.exportPngV.addEventListener("click", () => exportPng("vertical"));
ui.exportPngH.addEventListener("click", () => exportPng("horizontal"));

renderRating();
renderDetails();
