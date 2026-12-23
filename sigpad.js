/* משטח חתימה: ציור באצבע/עכבר, ויצוא לתמונת PNG חתוכה (רקע שקוף) */
window.SigPad = function (box) {
  const c = box.querySelector("canvas"), ph = box.querySelector(".ph"), ctx = c.getContext("2d");
  let strokes = [], cur = null;
  function size() {
    const r = c.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (!r.width) return;
    c.width = r.width * dpr; c.height = r.height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); redraw();
  }
  function paint(t, list, map, lw) {
    t.lineWidth = lw; t.lineCap = "round"; t.lineJoin = "round"; t.strokeStyle = "#16245c";
    for (const s of list) {
      t.beginPath();
      s.forEach((p, i) => { const [x, y] = map(p); i ? t.lineTo(x, y) : t.moveTo(x, y); });
      if (s.length === 1) { const [x, y] = map(s[0]); t.lineTo(x + 0.5, y); }
      t.stroke();
    }
  }
  function redraw() {
    const r = c.getBoundingClientRect();
    ctx.clearRect(0, 0, r.width, r.height);
    paint(ctx, strokes, (p) => p, 2.4);
    ph.style.display = strokes.length ? "none" : "flex";
  }
  const pt = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  c.addEventListener("pointerdown", (e) => { e.preventDefault(); c.setPointerCapture(e.pointerId); cur = [pt(e)]; strokes.push(cur); redraw(); });
  c.addEventListener("pointermove", (e) => { if (!cur) return; e.preventDefault(); cur.push(pt(e)); redraw(); });
  ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => c.addEventListener(ev, () => {
    if (cur) { cur = null; box.closest("[data-field]")?.classList.remove("invalid"); }
  }));
  new ResizeObserver(size).observe(c);
  return {
    clear() { strokes = []; redraw(); },
    empty() { return !strokes.some((s) => s.length > 2); },
    // PNG חתוך סביב החתימה, עד 600x200 פיקסלים
    toPng() {
      const pts = strokes.flat(); if (!pts.length) return "";
      const pad = 6;
      const minX = Math.min(...pts.map((p) => p[0])) - pad, maxX = Math.max(...pts.map((p) => p[0])) + pad;
      const minY = Math.min(...pts.map((p) => p[1])) - pad, maxY = Math.max(...pts.map((p) => p[1])) + pad;
      const w = maxX - minX, h = maxY - minY, s = Math.min(600 / w, 200 / h, 2);
      const o = document.createElement("canvas"); o.width = Math.max(1, Math.round(w * s)); o.height = Math.max(1, Math.round(h * s));
      paint(o.getContext("2d"), strokes, (p) => [(p[0] - minX) * s, (p[1] - minY) * s], Math.max(2.4, 2.4 * s));
      return o.toDataURL("image/png");
    }
  };
};
