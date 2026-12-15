/* Original vector art for creatures, drawn in code. Two styles:
   "classic" (smooth, shaded) and "brick" (block-built). Both share the same shapes. */
(function () {
  let uid = 0;
  const E = (cx, cy, rx, ry, fill, rot) => ({ t: "e", cx, cy, rx, ry, fill, rot });
  const R = (x, y, w, h, fill, r) => ({ t: "r", x, y, w, h, fill, r: r == null ? 6 : r });
  const P = (d, fill) => ({ t: "p", d, fill });
  const C = (cx, cy, r, fill) => ({ t: "e", cx, cy, rx: r, ry: r, fill });

  function eyes(x1, x2, y, r) {
    r = r || 7;
    const out = [C(x1, y, r, "#ffffff"), C(x2, y, r, "#ffffff"),
      C(x1 + 1.5, y + 1, r * 0.55, "#1d2340"), C(x2 + 1.5, y + 1, r * 0.55, "#1d2340"),
      C(x1 + 1.5 + r * 0.2, y - r * 0.2, r * 0.2, "#ffffff"), C(x2 + 1.5 + r * 0.2, y - r * 0.2, r * 0.2, "#ffffff")];
    return x2 ? out : out.filter((_, i) => i % 2 === 0);
  }
  const smile = (x, y, w, color) => P("M" + (x - w) + " " + y + " Q " + x + " " + (y + w * 0.9) + " " + (x + w) + " " + y, "none:" + (color || "#3a2230"));
  const blush = (x1, x2, y) => [E(x1, y, 6, 3.5, "#ff8fa3"), E(x2, y, 6, 3.5, "#ff8fa3")];
  const line = (d, color, w) => P(d, "none:" + color);

  const CREATURES = {
    rexo() {
      const b = "#3aa6a0", d = "#2a7f7b", belly = "#f6e7c1";
      return [
        P("M40 150 Q10 160 6 132 Q28 140 48 134 Z", d),
        E(100, 140, 56, 50, b), E(100, 152, 36, 34, belly),
        E(62, 184, 16, 10, d), E(138, 184, 16, 10, d),
        E(50, 146, 10, 20, d, -20), E(150, 146, 10, 20, d, 20),
        E(128, 86, 40, 36, b), E(156, 96, 22, 16, b),
        ...eyes(118, 144, 80, 9),
        line("M107 80 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 M133 80 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 M129 80 L133 80", "#5b3b8c"),
        ...blush(110, 152, 94),
        smile(150, 100, 9),
        line("M108 68 Q118 62 128 68", "#eaf7f5"), line("M136 68 Q146 62 154 68", "#eaf7f5"),
        R(66, 160, 68, 10, "#23232b", 4), R(94, 157, 12, 16, "#ffd166", 3),
      ];
    },
    pip() {
      const b = "#8bd450", d = "#62a832", belly = "#f3f7c8";
      return [
        P("M30 186 Q34 160 52 158 Q60 166 54 172 Q64 170 68 186 Z", "#fff6dc"),
        P("M60 150 Q20 160 14 128 Q40 142 66 136 Z", d),
        E(100, 142, 46, 42, b), E(100, 152, 28, 28, belly),
        E(74, 180, 14, 9, d), E(126, 180, 14, 9, d),
        C(112, 88, 40, b), E(142, 98, 18, 14, b),
        P("M96 54 L102 36 L110 54 Z M112 52 L120 38 L126 54 Z", d),
        ...eyes(104, 130, 82, 9), ...blush(96, 140, 96), smile(136, 102, 8),
      ];
    },
    turtle() {
      const sh = "#8a5a2b", sk = "#9ad36a";
      return [
        E(62, 160, 14, 9, sk), E(138, 160, 14, 9, sk), E(92, 166, 13, 8, sk),
        E(160, 110, 12, 10, sk, 30),
        C(166, 96, 22, sk),
        E(100, 124, 62, 42, sh), E(100, 120, 52, 34, "#b5793f"),
        P("M100 90 L118 106 L112 130 L88 130 L82 106 Z", "#d9a05b"),
        C(88, 140, 7, "#d9a05b"), C(112, 140, 7, "#d9a05b"), C(70, 118, 6, "#d9a05b"), C(130, 118, 6, "#d9a05b"),
        ...eyes(160, 176, 92, 6), smile(172, 104, 6), ...blush(156, 182, 102),
      ];
    },
    tri() {
      const b = "#e8a24a", d = "#c07c2c", fr = "#f2c26b";
      return [
        P("M52 146 Q16 150 10 126 Q34 136 58 132 Z", d),
        E(90, 140, 58, 40, b), E(60, 176, 14, 10, d), E(120, 176, 14, 10, d),
        C(142, 96, 44, fr), P("M104 64 L100 50 L116 60 Z M136 52 L142 38 L150 54 Z M170 62 L182 52 L178 68 Z", "#fff1c9"),
        E(150, 106, 34, 28, b), P("M178 100 L198 108 L178 116 Z", d),
        P("M138 84 L128 50 L148 80 Z", "#fff4d6"), P("M160 82 L168 48 L172 82 Z", "#fff4d6"), P("M184 104 L198 94 L188 110 Z", "#fff4d6"),
        ...eyes(146, 168, 98, 7), smile(176, 116, 6), ...blush(140, 176, 112),
      ];
    },
    stego() {
      const b = "#7c6bd6", d = "#5a4aa8", pl = "#f28fb0";
      return [
        P("M46 140 Q10 138 6 112 Q28 126 52 126 Z", d),
        E(96, 136, 62, 36, b), E(60, 170, 12, 10, d), E(126, 170, 12, 10, d),
        P("M50 108 L58 82 L70 106 Z M74 100 L86 70 L98 98 Z M102 98 L114 70 L126 100 Z M130 104 L140 82 L148 110 Z", pl),
        E(160, 120, 26, 18, b), E(176, 124, 14, 10, b),
        ...eyes(160, 176, 114, 6), smile(176, 128, 5),
      ];
    },
    gecko() {
      const b = "#5cc8f2", d = "#2f97c4", sp = "#ffd166";
      return [
        line("M70 130 Q30 120 20 150 Q16 176 40 170", d),
        E(70, 100, 12, 8, d, -30), E(70, 150, 12, 8, d, 30), E(128, 100, 12, 8, d, 30), E(128, 150, 12, 8, d, -30),
        C(66, 94, 6, d), C(66, 156, 6, d), C(134, 94, 6, d), C(134, 156, 6, d),
        E(100, 124, 54, 30, b),
        E(150, 116, 30, 24, b),
        C(84, 116, 4, sp), C(100, 112, 4, sp), C(114, 120, 4, sp), C(92, 132, 4, sp), C(110, 136, 4, sp),
        ...eyes(144, 166, 108, 8), smile(158, 124, 8), ...blush(138, 172, 120),
      ];
    },
    bronto() {
      const b = "#6fbf73", d = "#4a9450", belly = "#dff2c0";
      return [
        P("M50 150 Q10 150 4 130 Q30 138 56 136 Z", d),
        E(86, 146, 60, 36, b), E(86, 156, 40, 22, belly),
        E(50, 178, 12, 12, d), E(80, 180, 12, 12, d), E(110, 178, 12, 12, d),
        P("M118 130 Q126 80 146 60 L168 70 Q150 96 146 136 Z", b),
        E(160, 58, 26, 20, b),
        ...eyes(156, 174, 54, 6), smile(172, 66, 5),
      ];
    },
    cham() {
      const b = "#9bd64a", d = "#6aa62c";
      return [
        line("M56 132 Q20 140 24 112 Q26 96 40 100 Q30 110 40 120 Q50 128 62 124", d),
        E(80, 156, 10, 8, d), E(126, 156, 10, 8, d),
        E(104, 128, 50, 30, b),
        P("M128 96 Q150 62 176 90 Q186 112 168 128 L134 128 Z", b),
        E(112, 130, 22, 10, "#f5b942"),
        C(150, 96, 12, "#f4f1c8"), C(152, 96, 6, "#1d2340"), C(154, 94, 2, "#fff"),
        line("M170 116 Q178 118 172 124", "#3a2230"),
      ];
    },
    anky() {
      const b = "#b08a5a", d = "#85643c", ar = "#d8b98a";
      return [
        P("M50 144 Q20 146 14 136 Q34 134 54 134 Z", d), C(12, 136, 12, d),
        E(60, 170, 12, 9, d), E(100, 172, 12, 9, d), E(138, 170, 12, 9, d),
        E(100, 138, 66, 34, b),
        P("M44 124 L54 104 L66 122 L78 100 L90 120 L102 98 L114 120 L126 102 L138 124 Z", ar),
        E(164, 134, 26, 20, b), ...eyes(160, 178, 128, 6), smile(174, 142, 5),
      ];
    },
    croc() {
      const b = "#4f9d5a", d = "#357a40", belly = "#d8e8a0";
      return [
        P("M40 140 Q10 130 8 150 Q26 150 46 152 Z", d),
        E(60, 166, 14, 7, d), E(120, 166, 14, 7, d),
        E(90, 142, 60, 26, b), E(90, 152, 44, 12, belly),
        P("M40 126 L48 112 L56 126 L64 112 L72 126 L80 112 L88 126 Z", d),
        E(150, 136, 44, 18, b), E(152, 146, 40, 7, belly),
        line("M120 142 L126 136 L130 142 L136 136 L140 142 L146 136 L150 142", "#ffffff"),
        C(134, 118, 12, b), C(158, 118, 12, b), ...eyes(134, 158, 117, 7),
      ];
    },
    para() {
      const b = "#f28b50", d = "#c9632e", belly = "#ffe0b8";
      return [
        P("M50 160 Q10 176 6 150 Q30 150 56 142 Z", d),
        E(70, 182, 16, 9, d), E(124, 182, 16, 9, d),
        E(96, 146, 50, 40, b), E(100, 156, 30, 26, belly),
        E(56, 146, 10, 20, d, -10),
        P("M120 120 Q120 80 136 70 L160 78 Q144 96 146 124 Z", b),
        P("M136 56 Q120 30 96 30 Q112 44 128 66 Z", d),
        E(150, 66, 26, 20, b), E(170, 72, 14, 8, b),
        ...eyes(148, 166, 62, 6), smile(168, 76, 5),
      ];
    },
    iguana() {
      const b = "#6cc24a", d = "#479230";
      return [
        P("M50 150 Q10 160 8 186 Q30 170 56 160 Z", d),
        E(66, 172, 14, 7, d), E(124, 172, 14, 7, d),
        E(96, 150, 54, 26, b),
        P("M120 140 Q124 110 140 104 L162 112 Q146 124 146 146 Z", b),
        E(158, 104, 24, 18, b), E(176, 110, 12, 8, b),
        line("M136 92 L140 80 L146 92 L150 80 L156 92 L160 84 L164 96", d),
        line("M50 128 L58 116 L66 128 L74 116 L82 128 L90 118 L98 130 L106 120 L114 132 L122 124 L128 136", d),
        C(166, 118, 6, "#f2a65a"),
        ...eyes(154, 172, 100, 6), smile(176, 114, 4),
      ];
    },
    ptero() {
      const b = "#d97bb5", d = "#a9538a", wing = "#f0a9d2";
      return [
        P("M96 110 Q50 70 6 92 Q40 100 52 124 Q70 112 96 124 Z", wing),
        P("M104 110 Q150 70 194 92 Q160 100 148 124 Q130 112 104 124 Z", wing),
        E(100, 126, 22, 30, b),
        P("M92 72 Q80 44 60 40 Q84 60 96 80 Z", d),
        C(100, 86, 20, b),
        P("M112 86 L150 96 L112 98 Z", "#ffd166"),
        ...eyes(94, 108, 84, 5),
      ];
    },
    raptor() {
      const b = "#c9a25c", d = "#9c7738", belly = "#f4e4bd";
      return [
        P("M60 150 Q10 160 4 132 Q34 140 66 134 Z", d),
        P("M80 172 L76 188 L94 176 Z M112 172 L118 190 L124 174 Z", d),
        E(100, 142, 46, 34, b), E(104, 152, 28, 20, belly),
        E(126, 140, 10, 6, d),
        P("M124 120 Q130 92 144 84 L164 92 Q148 100 148 126 Z", b),
        P("M132 74 Q120 56 112 60 Q126 70 134 82 Z", "#e76f51"),
        E(156, 82, 24, 16, b), E(176, 88, 12, 7, b),
        ...eyes(154, 170, 78, 6), smile(176, 92, 4),
      ];
    },
    spino() {
      const b = "#5b8fd6", d = "#3c67a6", sail = "#f28b50";
      return [
        P("M56 160 Q14 176 8 150 Q34 150 62 144 Z", d),
        E(76, 180, 14, 9, d), E(124, 180, 14, 9, d),
        P("M64 116 Q80 60 112 62 Q128 70 132 116 Z", sail),
        E(100, 146, 52, 36, b),
        E(60, 142, 9, 16, d),
        P("M128 124 Q132 96 146 88 L164 96 Q150 106 150 128 Z", b),
        E(164, 90, 30, 12, b), E(184, 92, 12, 6, b),
        C(158, 84, 6, "#fff"), C(159, 85, 3, "#1d2340"),
      ];
    },
    trex() {
      const b = "#6bbf59", d = "#48913a", belly = "#e6f3bf";
      return [
        P("M64 150 Q20 170 6 146 Q36 146 70 132 Z", d),
        E(84, 180, 18, 10, d), E(122, 180, 18, 10, d),
        E(100, 136, 50, 46, b), E(108, 146, 28, 30, belly),
        E(126, 124, 9, 6, d),
        E(136, 78, 40, 32, b), E(166, 88, 22, 16, b),
        line("M140 96 L146 102 L150 96 L156 102 L160 96 L166 102 L172 96", "#ffffff"),
        ...eyes(130, 154, 70, 8), smile(164, 92, 7, "#2d4a22"), ...blush(122, 162, 84),
      ];
    },
    tortoise() {
      const sh = "#7a6a3a", sk = "#b7a26a";
      return [
        E(60, 166, 12, 10, sk), E(132, 166, 12, 10, sk),
        E(172, 132, 14, 12, sk), C(176, 118, 18, sk), ...eyes(172, 186, 114, 5), smile(182, 126, 4),
        P("M36 146 Q40 84 100 80 Q160 84 164 146 Z", sh),
        E(100, 146, 66, 10, "#5b4e28"),
        P("M100 92 L116 112 L108 136 L92 136 L84 112 Z M70 110 L80 126 L66 140 L56 128 Z M130 110 L144 128 L134 140 L120 126 Z", "#a8925a"),
      ];
    },
    plesio() {
      const b = "#4fb3c9", d = "#2f8599", belly = "#d6f3f7";
      return [
        P("M56 150 Q40 176 60 180 Q70 164 76 156 Z M126 152 Q146 176 130 182 Q120 166 112 156 Z", d),
        E(96, 146, 56, 30, b), E(96, 154, 38, 18, belly),
        P("M120 130 Q126 90 144 70 Q156 60 160 72 Q146 90 144 134 Z", b),
        E(156, 64, 22, 16, b),
        ...eyes(152, 168, 60, 5), smile(166, 70, 4),
        line("M10 186 Q30 178 50 186 T90 186 T130 186 T170 186 T200 186", "#9fd8ea"),
      ];
    },
    monitor() {
      const b = "#7d8a55", d = "#586238", sp = "#d6cf8a";
      return [
        P("M60 150 Q10 150 6 170 Q30 160 66 162 Z", d),
        E(66, 168, 14, 6, d), E(130, 168, 14, 6, d),
        E(100, 148, 54, 22, b),
        E(156, 140, 30, 16, b), E(180, 144, 12, 8, b),
        line("M190 144 Q198 142 202 136 M190 144 Q198 146 202 152", "#e63946"),
        C(80, 142, 4, sp), C(96, 138, 4, sp), C(112, 142, 4, sp), C(90, 152, 4, sp), C(108, 154, 4, sp),
        ...eyes(152, 170, 134, 5),
      ];
    },
    diplo() {
      const b = "#8f86c9", d = "#665da3", belly = "#e2ddf7";
      return [
        P("M60 146 Q20 140 2 120 Q30 132 66 134 Z", d),
        E(60, 174, 11, 11, d), E(84, 176, 11, 11, d), E(112, 174, 11, 11, d),
        E(90, 146, 54, 30, b), E(90, 154, 36, 18, belly),
        P("M118 132 Q140 100 150 60 Q152 44 166 46 Q176 50 170 62 Q160 70 156 92 Q152 120 146 138 Z", b),
        E(164, 50, 18, 13, b),
        ...eyes(162, 174, 47, 4.5), smile(174, 56, 4),
      ];
    },
  };

  function renderShape(s, brick) {
    const isLine = s.fill && s.fill.indexOf("none:") === 0;
    const strokeAttr = isLine
      ? 'fill="none" stroke="' + s.fill.slice(5) + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"'
      : 'fill="' + s.fill + '"';
    if (s.t === "e") {
      const rot = s.rot ? ' transform="rotate(' + s.rot + " " + s.cx + " " + s.cy + ')"' : "";
      if (brick && !isLine && s.fill !== "#ffffff" && s.fill !== "#1d2340") {
        return '<rect x="' + (s.cx - s.rx) + '" y="' + (s.cy - s.ry) + '" width="' + s.rx * 2 + '" height="' + s.ry * 2 + '" rx="3" ' + strokeAttr + rot + "/>";
      }
      return '<ellipse cx="' + s.cx + '" cy="' + s.cy + '" rx="' + s.rx + '" ry="' + s.ry + '" ' + strokeAttr + rot + "/>";
    }
    if (s.t === "r") return '<rect x="' + s.x + '" y="' + s.y + '" width="' + s.w + '" height="' + s.h + '" rx="' + (brick ? 2 : s.r) + '" ' + strokeAttr + "/>";
    return '<path d="' + s.d + '" ' + strokeAttr + "/>";
  }

  function creature(artName, opts) {
    opts = opts || {};
    const style = opts.style || (document.body.classList.contains("style-brick") ? "brick" : "classic");
    const brick = style === "brick";
    const shapes = (CREATURES[artName] || CREATURES.pip)();
    const id = "g" + ++uid;
    if (opts.locked) {
      const body = shapes.map((s) => renderShape(Object.assign({}, s, { fill: s.fill && s.fill.indexOf("none:") === 0 ? "none:#8d96ad" : "#9aa3ba" }), brick)).join("");
      return '<svg class="creature locked" viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="190" rx="62" ry="7" fill="rgba(20,20,60,.12)"/><g opacity="0.8">' + body + '</g><text x="100" y="125" text-anchor="middle" font-size="70" font-weight="bold" fill="#4d5675" font-family="Andika, sans-serif">?</text></svg>';
    }
    const solid = shapes.filter((s) => !(s.fill && s.fill.indexOf("none:") === 0));
    const clipShapes = solid.map((s) => renderShape(Object.assign({}, s, { fill: "#000" }), brick)).join("");
    const body = shapes.map((s) => renderShape(s, brick)).join("");
    let defs, overlay;
    if (brick) {
      defs = '<pattern id="' + id + 'p" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="none"/><rect x="0" y="0" width="16" height="2" fill="rgba(0,0,0,.12)"/><rect x="0" y="0" width="2" height="16" fill="rgba(0,0,0,.12)"/><circle cx="8" cy="8" r="3.6" fill="rgba(255,255,255,.22)"/><circle cx="8" cy="9.2" r="3.6" fill="rgba(0,0,0,.07)"/></pattern>' +
        '<clipPath id="' + id + 'c">' + clipShapes + "</clipPath>";
      overlay = '<rect width="200" height="200" fill="url(#' + id + 'p)" clip-path="url(#' + id + 'c)"/>';
    } else {
      defs = '<linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".20"/></linearGradient>' +
        '<radialGradient id="' + id + 'h" cx=".35" cy=".22" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
        '<clipPath id="' + id + 'c">' + clipShapes + "</clipPath>";
      overlay = '<rect width="200" height="200" fill="url(#' + id + 's)" clip-path="url(#' + id + 'c)"/><rect width="200" height="200" fill="url(#' + id + 'h)" clip-path="url(#' + id + 'c)"/>';
    }
    return '<svg class="creature ' + (brick ? "brick" : "") + '" viewBox="0 0 200 200" aria-hidden="true"><defs>' + defs + '</defs><ellipse cx="100" cy="190" rx="62" ry="7" fill="rgba(20,20,60,.18)"/>' +
      "<g" + (brick ? ' stroke="rgba(0,0,0,.2)" stroke-width="1.5"' : "") + ">" + body + "</g>" + overlay + "</svg>";
  }

  function belt(level, size) {
    const c = level.color;
    const w = size || 120;
    const edge = level.id === "white" ? "#b9b4a4" : "rgba(0,0,0,.28)";
    return '<svg class="belt-svg" viewBox="0 0 140 70" width="' + w + '" aria-hidden="true">' +
      '<defs><linearGradient id="bg' + level.id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs>' +
      '<path d="M56 40 L50 66 L60 61 L66 68 L66 40 Z" fill="' + c + '" stroke="' + edge + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M74 40 L74 68 L80 61 L90 66 L84 40 Z" fill="' + c + '" stroke="' + edge + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M3 24 Q4 20 10 20 L52 24 L52 40 L10 44 Q4 44 3 40 Z" fill="' + c + '" stroke="' + edge + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M137 24 Q136 20 130 20 L88 24 L88 40 L130 44 Q136 44 137 40 Z" fill="' + c + '" stroke="' + edge + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M14 25 L44 27 M14 38 L44 37" stroke="rgba(0,0,0,.12)" stroke-width="1.5"/>' +
      '<path d="M126 25 L96 27 M126 38 L96 37" stroke="rgba(0,0,0,.12)" stroke-width="1.5"/>' +
      '<rect x="50" y="16" width="40" height="30" rx="6" fill="' + c + '" stroke="' + edge + '" stroke-width="2.5"/>' +
      '<rect x="50" y="16" width="40" height="30" rx="6" fill="url(#bg' + level.id + ')"/>' +
      '<path d="M70 18 L70 44" stroke="rgba(0,0,0,.14)" stroke-width="2"/>' +
      "</svg>";
  }

  DR.art = { creature, belt, names: Object.keys(CREATURES) };
})();
