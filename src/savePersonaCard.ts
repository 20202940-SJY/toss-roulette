/** Render a self-contained PNG locally without sending the card to any server. */
export async function savePersonaCard(card: HTMLElement, title: string) {
  await document.fonts.ready;
  const illustration = card.querySelector("img, svg");
  const description = card.querySelector("[data-card-description]")?.textContent ?? "";
  const metaphor = [...card.querySelectorAll("[data-card-metaphor]")].map(e=>e.textContent??"").join("\n");
  if (!illustration) throw new Error("Illustration missing");

  const raster = illustration instanceof HTMLImageElement;
  const clone = illustration.cloneNode(true) as SVGSVGElement;
  const originals = [illustration, ...illustration.querySelectorAll("*")];
  const copies = [clone, ...clone.querySelectorAll("*")];
  originals.forEach((element, index) => {
    const computed = getComputedStyle(element);
    const copy = copies[index];
    // Resolve CSS variables so the serialized SVG can be drawn independently.
    for (const property of ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "opacity", "font-family", "font-size", "font-weight"]) {
      copy.setAttribute(property, computed.getPropertyValue(property));
    }
    copy.removeAttribute("class");
  });
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", "520");
  clone.setAttribute("height", "332");
  const svgUrl = raster ? (illustration as HTMLImageElement).src : URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Illustration could not be rendered"));
      image.src = svgUrl;
    });
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    const css = getComputedStyle(card);
    const token = (name: string) => css.getPropertyValue(name).trim();
    const font = css.fontFamily;
    const wrap = (text: string, maxWidth: number) => {
      const lines: string[] = [];
      let line = "";
      for (const char of text) {
        if (char === "\n" || (line && context.measureText(line + char).width > maxWidth)) {
          lines.push(line); line = char === "\n" ? "" : char;
        } else line += char;
      }
      if (line) lines.push(line);
      return lines;
    };
    canvas.width = 780;
    context.font = `28px ${font}`;
    const lines = wrap(description, 652);
    context.font = `26px ${font}`;
    const lessonLines = wrap(metaphor, 652);
    const illustrationHeight = 520 * image.naturalHeight / image.naturalWidth;
    const lessonTop = 180 + illustrationHeight + 39;
    const descriptionTop = lessonTop + 29 + lessonLines.length * 36;
    canvas.height = descriptionTop + lines.length * 44 + 65;
    context.fillStyle = token("--color-report-surface");
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.textAlign = "center";
    context.fillStyle = token("--color-report-muted");
    context.font = `500 26px ${font}`;
    context.fillText("이번 체험에서 닮은 유형", 390, 65);
    context.fillStyle = token("--color-report-ink");
    context.font = `700 56px ${font}`;
    context.fillText(title, 390, 145, 680);
    context.drawImage(image, 130, 180, 520, illustrationHeight);
    context.fillStyle = token("--color-report-link");
    context.font = `600 26px ${font}`;
    lessonLines.forEach((line,i)=>context.fillText(line,390,lessonTop+i*36));
    context.fillStyle = token("--color-report-ink");
    context.textAlign = "left";
    context.font = `28px ${font}`;
    lines.forEach((line, index) => context.fillText(line, 64, descriptionTop + index * 44));
    context.fillStyle = token("--color-report-muted");
    context.font = `22px ${font}`;
    context.textAlign = "center";
    context.fillText("교육용 시뮬레이션 · 실제 성향이나 중독 위험 진단이 아닙니다", 390, canvas.height - 28);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(
      (value) => value ? resolve(value) : reject(new Error("PNG unavailable")), "image/png",
    ));
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `나의-도박-성향-${title}.png`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } finally {
    if (!raster) URL.revokeObjectURL(svgUrl);
  }
}
