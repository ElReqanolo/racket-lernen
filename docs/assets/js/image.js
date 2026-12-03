/* Bilder für den Racket-Interpreter: Teilmenge von 2htdp/image (Formen, Anordnen, Szenen, Farben, Bitmaps).
   Braucht racket.js (window.MiniRacket); in Node lädt racket.js diese Datei selbst. */
(function (root) {
  "use strict";
  var M = typeof module !== "undefined" && module.exports ? require("./racket.js") : root.MiniRacket;
  var Img = M.Img, RacketError = M.RacketError, RecordVal = M.RecordVal, show = M.show, typeName = M.typeName, equal = M.equal;
  var toF = M.toF, isNum = M.isNum, isInt = M.isInt, R = M.R, sub = M.sub;

  function colorOf(c) {
    if (c instanceof RecordVal) return c.vals[3] !== undefined ? "rgba(" + c.vals.slice(0, 3).map(toF).join(",") + "," + (toF(c.vals[3]) / 255) + ")" : "rgb(" + c.vals.slice(0, 3).map(toF).join(",") + ")";
    return String(c).replace(/\s+/g, "").toLowerCase();
  }
  function modeStyle(ctx, mode, color) {
    var m = String(mode), solid = m === "solid" || m === "\"solid\"";
    var alpha = isNum(mode) ? toF(mode) / 255 : 1;
    if (isNum(mode)) solid = true;
    ctx.globalAlpha = alpha;
    if (solid) { ctx.fillStyle = color; } else { ctx.strokeStyle = color; ctx.lineWidth = 1; }
    return solid;
  }
  function checkMode(name, m) {
    if (isNum(m)) return;
    var s = String(m);
    if (s !== "solid" && s !== "outline") throw new RacketError(name + ": Modus muss \"solid\" oder \"outline\" sein, ist aber " + show(m), "type");
  }
  function needNonNeg(name, v, what) { if (!isNum(v) || toF(v) < 0) throw new RacketError(name + ": nicht-negative Zahl als " + what + " erwartet, " + show(v) + " bekommen", "type"); return toF(v); }
  function polyImg(name, pts, mode, color, key) {
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var minx = Math.min.apply(null, xs), miny = Math.min.apply(null, ys);
    var w = Math.max.apply(null, xs) - minx, h = Math.max.apply(null, ys) - miny;
    var col = colorOf(color);
    return new Img(w, h, function (ctx, ox, oy) {
      ctx.save(); var solid = modeStyle(ctx, mode, col);
      ctx.beginPath();
      pts.forEach(function (p, i) { var X = ox + p[0] - minx, Y = oy + p[1] - miny; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
      ctx.closePath(); if (solid) ctx.fill(); else ctx.stroke(); ctx.restore();
    }, key);
  }
  function starPoints(n, k, R) {
    var pts = [], i = 0, cnt = 0;
    // Verbinde Punkt i mit i+k; zeichne als ein Linienzug (für teilerfremde n,k ein Stern)
    do { var a = -Math.PI / 2 + 2 * Math.PI * i / n; pts.push([R * Math.cos(a), R * Math.sin(a)]); i = (i + k) % n; cnt++; } while (i !== 0 && cnt <= n);
    return pts;
  }
  function imageArgs(name, list) { list.forEach(function (x) { if (!(x instanceof Img)) throw new RacketError(name + ": Bild erwartet, " + show(x) + " (" + typeName(x) + ") bekommen", "type"); }); }
  function alignOff(al, total, size, horiz) {
    al = String(al);
    if (al === "left" || al === "top") return 0;
    if (al === "right" || al === "bottom") return total - size;
    return (total - size) / 2;
  }
  function besideImgs(list, align) {
    var w = 0, h = 0; list.forEach(function (i) { w += i.w; h = Math.max(h, i.h); });
    return new Img(w, h, function (ctx, ox, oy) {
      var x = ox; list.forEach(function (i) { i.draw(ctx, x, oy + alignOff(align, h, i.h)); x += i.w; });
    }, "beside[" + align + "](" + list.map(function (i) { return i.key(); }).join(",") + ")");
  }
  function aboveImgs(list, align) {
    var w = 0, h = 0; list.forEach(function (i) { h += i.h; w = Math.max(w, i.w); });
    return new Img(w, h, function (ctx, ox, oy) {
      var y = oy; list.forEach(function (i) { i.draw(ctx, ox + alignOff(align, w, i.w), y); y += i.h; });
    }, "above[" + align + "](" + list.map(function (i) { return i.key(); }).join(",") + ")");
  }
  function overlayImgs(list, under) {
    var w = 0, h = 0; list.forEach(function (i) { w = Math.max(w, i.w); h = Math.max(h, i.h); });
    var order = under ? list.slice() : list.slice().reverse();
    return new Img(w, h, function (ctx, ox, oy) {
      order.forEach(function (i) { i.draw(ctx, ox + (w - i.w) / 2, oy + (h - i.h) / 2); });
    }, (under ? "underlay" : "overlay") + "(" + list.map(function (i) { return i.key(); }).join(",") + ")");
  }
  var textMeasure = function (str, size) { return { w: str.length * size * 0.55, h: size * 1.2 }; };
  M.setTextMeasure = function (f) { textMeasure = f; };

  M.setImageLib(function (it, h) {
    var g = h.g, def = h.def, num = h.num, intg = h.intg, str = h.str, lst = h.lst, toArr = h.toArr, fromArr = h.fromArr;
    var COLOR = M.COLOR(), PEN = M.PEN();
  // Bilder (Teilmenge von 2htdp/image)
  def("image?", 1, 1, function (x) { return x instanceof Img; });
  def("rectangle", 4, 4, function (w, h, m, c) { checkMode("rectangle", m); var W = needNonNeg("rectangle", w, "Breite"), H = needNonNeg("rectangle", h, "Höhe"), col = colorOf(c);
    return new Img(W, H, function (ctx, ox, oy) { ctx.save(); if (modeStyle(ctx, m, col)) ctx.fillRect(ox, oy, W, H); else ctx.strokeRect(ox + 0.5, oy + 0.5, W - 1, H - 1); ctx.restore(); }, "rect(" + W + "," + H + "," + m + "," + col + ")"); });
  def("square", 3, 3, function (s, m, c) { needNonNeg("square", s, "Seitenlänge"); return g.vars.get("rectangle").fn(s, s, m, c); });
  def("ellipse", 4, 4, function (w, h, m, c) { checkMode("ellipse", m); var W = needNonNeg("ellipse", w, "Breite"), H = needNonNeg("ellipse", h, "Höhe"), col = colorOf(c);
    return new Img(W, H, function (ctx, ox, oy) { ctx.save(); var s = modeStyle(ctx, m, col); ctx.beginPath(); ctx.ellipse(ox + W / 2, oy + H / 2, Math.max(W / 2 - (s ? 0 : .5), 0), Math.max(H / 2 - (s ? 0 : .5), 0), 0, 0, 2 * Math.PI); if (s) ctx.fill(); else ctx.stroke(); ctx.restore(); }, "ellipse(" + W + "," + H + "," + m + "," + col + ")"); });
  def("circle", 3, 3, function (r, m, c) { var R2 = needNonNeg("circle", r, "Radius") * 2; return g.vars.get("ellipse").fn(R2, R2, m, c); });
  def("triangle", 3, 3, function (s, m, c) { checkMode("triangle", m); var S = needNonNeg("triangle", s, "Seitenlänge"), H = S * Math.sqrt(3) / 2; return polyImg("triangle", [[S / 2, 0], [S, H], [0, H]], m, c, "tri(" + S + "," + m + "," + colorOf(c) + ")"); });
  def("right-triangle", 4, 4, function (w, h, m, c) { var W = toF(w), H = toF(h); return polyImg("right-triangle", [[0, 0], [0, H], [W, H]], m, c, "rtri(" + W + "," + H + "," + m + "," + colorOf(c) + ")"); });
  def("isosceles-triangle", 4, 4, function (s, ang, m, c) { var S = toF(s), a = toF(ang) * Math.PI / 180, w = 2 * S * Math.sin(a / 2), h = S * Math.cos(a / 2); return polyImg("isosceles-triangle", [[w / 2, 0], [w, h], [0, h]], m, c, "iso(" + S + "," + toF(ang) + "," + m + "," + colorOf(c) + ")"); });
  def("regular-polygon", 4, 4, function (s, n, m, c) { checkMode("regular-polygon", m); var S = toF(s), N = Number(intg("regular-polygon", n).n), Rr = S / (2 * Math.sin(Math.PI / N)); return polyImg("regular-polygon", starPoints(N, 1, Rr), m, c, "rpoly(" + S + "," + N + "," + m + "," + colorOf(c) + ")"); });
  def("star-polygon", 5, 5, function (s, n, k, m, c) { checkMode("star-polygon", m); var S = toF(s), N = Number(intg("star-polygon", n).n), K = Number(intg("star-polygon", k).n), Rr = S / (2 * Math.sin(Math.PI * K / N)); return polyImg("star-polygon", starPoints(N, K, Rr), m, c, "star(" + S + "," + N + "," + K + "," + m + "," + colorOf(c) + ")"); });
  def("star", 3, 3, function (s, m, c) { checkMode("star", m); var S = toF(s), Rr = S / (2 * Math.sin(Math.PI * 2 / 5)); return polyImg("star", starPoints(5, 2, Rr), m, c, "star5(" + S + "," + m + "," + colorOf(c) + ")"); });
  def("line", 3, 3, function (dx, dy, c) { var X = toF(dx), Y = toF(dy), col = colorOf(c); return new Img(Math.abs(X), Math.abs(Y), function (ctx, ox, oy) { ctx.save(); ctx.strokeStyle = col; ctx.beginPath(); var x0 = X < 0 ? -X : 0, y0 = Y < 0 ? -Y : 0; ctx.moveTo(ox + x0, oy + y0); ctx.lineTo(ox + x0 + X, oy + y0 + Y); ctx.stroke(); ctx.restore(); }, "line(" + X + "," + Y + "," + col + ")"); });
  def("text", 3, 3, function (s, size, c) { var S = str("text", s), Z = toF(num("text", size)), col = colorOf(c), m = textMeasure(S, Z); return new Img(m.w, m.h, function (ctx, ox, oy) { ctx.save(); ctx.fillStyle = col; ctx.font = Z + "px sans-serif"; ctx.textBaseline = "top"; ctx.fillText(S, ox, oy + Z * 0.1); ctx.restore(); }, "text(" + S + "," + Z + "," + col + ")"); });
  def("empty-scene", 2, 3, function (w, h, c) { var W = toF(w), H = toF(h), col = c === undefined ? "white" : colorOf(c); return new Img(W, H, function (ctx, ox, oy) { ctx.save(); ctx.fillStyle = col; ctx.fillRect(ox, oy, W, H); ctx.strokeStyle = "black"; ctx.strokeRect(ox + .5, oy + .5, W - 1, H - 1); ctx.restore(); }, "scene(" + W + "," + H + "," + col + ")"); });
  def("beside", 1, -1, function () { var a = Array.prototype.slice.call(arguments); imageArgs("beside", a); return a.length === 1 ? a[0] : besideImgs(a, "center"); });
  def("above", 1, -1, function () { var a = Array.prototype.slice.call(arguments); imageArgs("above", a); return a.length === 1 ? a[0] : aboveImgs(a, "center"); });
  def("beside/align", 2, -1, function (al) { var a = Array.prototype.slice.call(arguments, 1); imageArgs("beside/align", a); return besideImgs(a, String(al)); });
  def("above/align", 2, -1, function (al) { var a = Array.prototype.slice.call(arguments, 1); imageArgs("above/align", a); return aboveImgs(a, String(al)); });
  def("overlay", 1, -1, function () { var a = Array.prototype.slice.call(arguments); imageArgs("overlay", a); return a.length === 1 ? a[0] : overlayImgs(a, false); });
  def("underlay", 1, -1, function () { var a = Array.prototype.slice.call(arguments); imageArgs("underlay", a); return a.length === 1 ? a[0] : overlayImgs(a, true); });
  def("overlay/xy", 4, 4, function (i1, dx, dy, i2) { imageArgs("overlay/xy", [i1, i2]); var X = toF(dx), Y = toF(dy); var minx = Math.min(0, X), miny = Math.min(0, Y); var w = Math.max(i1.w, X + i2.w) - minx, h = Math.max(i1.h, Y + i2.h) - miny;
    return new Img(w, h, function (ctx, ox, oy) { i2.draw(ctx, ox + X - minx, oy + Y - miny); i1.draw(ctx, ox - minx, oy - miny); }, "oxy(" + i1.key() + "," + X + "," + Y + "," + i2.key() + ")"); });
  function place(name, img, x, y, sc, ax, ay) {
    imageArgs(name, [img, sc]); var X = toF(num(name, x)), Y = toF(num(name, y));
    var dx = ax === "left" ? 0 : ax === "right" ? img.w : img.w / 2, dy = ay === "top" ? 0 : ay === "bottom" ? img.h : img.h / 2;
    return new Img(sc.w, sc.h, function (ctx, ox, oy) { sc.draw(ctx, ox, oy); ctx.save(); ctx.beginPath(); ctx.rect(ox, oy, sc.w, sc.h); ctx.clip(); img.draw(ctx, ox + X - dx, oy + Y - dy); ctx.restore(); }, "place(" + img.key() + "," + (X - dx) + "," + (Y - dy) + "," + sc.key() + ")");
  }
  def("place-image", 4, 4, function (img, x, y, sc) { return place("place-image", img, x, y, sc, "center", "center"); });
  def("place-image/align", 6, 6, function (img, x, y, ax, ay, sc) { return place("place-image/align", img, x, y, sc, String(ax), String(ay)); });
  def("scale", 2, 2, function (f, img) { imageArgs("scale", [img]); var F = toF(num("scale", f)); return new Img(img.w * F, img.h * F, function (ctx, ox, oy) { ctx.save(); ctx.translate(ox, oy); ctx.scale(F, F); img.draw(ctx, 0, 0); ctx.restore(); }, "scale(" + F + "," + img.key() + ")"); });
  def("rotate", 2, 2, function (a, img) { imageArgs("rotate", [img]); var A = toF(num("rotate", a)) * Math.PI / 180, c = Math.abs(Math.cos(A)), s = Math.abs(Math.sin(A)); var w = img.w * c + img.h * s, h = img.w * s + img.h * c;
    return new Img(w, h, function (ctx, ox, oy) { ctx.save(); ctx.translate(ox + w / 2, oy + h / 2); ctx.rotate(-A); img.draw(ctx, -img.w / 2, -img.h / 2); ctx.restore(); }, "rot(" + toF(a) + "," + img.key() + ")"); });
  def("flip-horizontal", 1, 1, function (img) { imageArgs("flip-horizontal", [img]); return new Img(img.w, img.h, function (ctx, ox, oy) { ctx.save(); ctx.translate(ox + img.w, oy); ctx.scale(-1, 1); img.draw(ctx, 0, 0); ctx.restore(); }, "fliph(" + img.key() + ")"); });
  def("flip-vertical", 1, 1, function (img) { imageArgs("flip-vertical", [img]); return new Img(img.w, img.h, function (ctx, ox, oy) { ctx.save(); ctx.translate(ox, oy + img.h); ctx.scale(1, -1); img.draw(ctx, 0, 0); ctx.restore(); }, "flipv(" + img.key() + ")"); });
  def("frame", 1, 1, function (img) { imageArgs("frame", [img]); return new Img(img.w, img.h, function (ctx, ox, oy) { img.draw(ctx, ox, oy); ctx.save(); ctx.strokeStyle = "black"; ctx.strokeRect(ox + .5, oy + .5, img.w - 1, img.h - 1); ctx.restore(); }, "frame(" + img.key() + ")"); });
  def("image-width", 1, 1, function (img) { imageArgs("image-width", [img]); return R(Math.round(img.w)); });
  def("image-height", 1, 1, function (img) { imageArgs("image-height", [img]); return R(Math.round(img.h)); });
  def("polygon", 3, 3, function (pts, m, c) { var a = toArr(lst("polygon", pts)).map(function (p) { return [toF(p.vals[0]), toF(p.vals[1])]; }); return polyImg("polygon", a, m, c, "poly(" + JSON.stringify(a) + "," + m + "," + colorOf(c) + ")"); });
  def("make-color", 3, 4, function (r, g2, b, a) { return new RecordVal(COLOR, a === undefined ? [r, g2, b] : [r, g2, b, a]); });

  // ---------- weitere Bildfunktionen (2htdp/image)
  function imgs(name, a) { a = Array.prototype.slice.call(a); imageArgs(name, a); return a; }
  function fit(name, list, under, xa, ya) {
    var w = 0, h = 0; list.forEach(function (i) { w = Math.max(w, i.w); h = Math.max(h, i.h); });
    var order = under ? list.slice() : list.slice().reverse();
    return new Img(w, h, function (ctx, ox, oy) { order.forEach(function (i) { i.draw(ctx, ox + alignOff(xa, w, i.w), oy + alignOff(ya, h, i.h)); }); },
      name + "[" + xa + "," + ya + "](" + list.map(function (i) { return i.key(); }).join(",") + ")");
  }
  function offsetImg(name, i1, dx, dy, i2, under) {
    imageArgs(name, [i1, i2]); var X = toF(num(name, dx)), Y = toF(num(name, dy));
    // i2 wird um (X,Y) gegenüber der Mitte von i1 verschoben (overlay/offset)
    var c1x = i1.w / 2, c1y = i1.h / 2, x2 = c1x + X - i2.w / 2, y2 = c1y + Y - i2.h / 2;
    var minx = Math.min(0, x2), miny = Math.min(0, y2), w = Math.max(i1.w, x2 + i2.w) - minx, h = Math.max(i1.h, y2 + i2.h) - miny;
    return new Img(w, h, function (ctx, ox, oy) {
      if (under) { i1.draw(ctx, ox - minx, oy - miny); i2.draw(ctx, ox + x2 - minx, oy + y2 - miny); }
      else { i2.draw(ctx, ox + x2 - minx, oy + y2 - miny); i1.draw(ctx, ox - minx, oy - miny); }
    }, name + "(" + i1.key() + "," + X + "," + Y + "," + i2.key() + ")");
  }
  g.define("empty-image", new Img(0, 0, function () {}, "empty"));
  def("overlay/align", 4, -1, function (xa, ya) { var a = imgs("overlay/align", Array.prototype.slice.call(arguments, 2)); return fit("overlay/align", a, false, String(xa), String(ya)); });
  def("underlay/align", 4, -1, function (xa, ya) { var a = imgs("underlay/align", Array.prototype.slice.call(arguments, 2)); return fit("underlay/align", a, true, String(xa), String(ya)); });
  def("overlay/offset", 4, 4, function (i1, x, y, i2) { return offsetImg("overlay/offset", i1, x, y, i2, false); });
  def("underlay/offset", 4, 4, function (i1, x, y, i2) { return offsetImg("underlay/offset", i1, x, y, i2, true); });
  def("underlay/xy", 4, 4, function (i1, dx, dy, i2) { imageArgs("underlay/xy", [i1, i2]); var X = toF(dx), Y = toF(dy); var minx = Math.min(0, X), miny = Math.min(0, Y); var w = Math.max(i1.w, X + i2.w) - minx, h = Math.max(i1.h, Y + i2.h) - miny;
    return new Img(w, h, function (ctx, ox, oy) { i1.draw(ctx, ox - minx, oy - miny); i2.draw(ctx, ox + X - minx, oy + Y - miny); }, "uxy(" + i1.key() + "," + X + "," + Y + "," + i2.key() + ")"); });
  def("text/font", 8, 8, function (s, size, c, face, family, style, weight, ul) {
    var S = str("text/font", s), Z = toF(num("text/font", size)), col = colorOf(c);
    var fam = { "default": "sans-serif", "swiss": "Helvetica, Arial, sans-serif", "roman": "Georgia, 'Times New Roman', serif", "modern": "ui-monospace, Menlo, Consolas, monospace", "decorative": "fantasy", "script": "cursive", "symbol": "serif", "system": "system-ui" }[String(family)] || "sans-serif";
    var fnt = (String(style) === "italic" || String(style) === "slant" ? "italic " : "") + (String(weight) === "bold" ? "bold " : String(weight) === "light" ? "300 " : "") + Z + "px " + (face instanceof String || typeof face === "string" ? "'" + face + "', " : "") + fam;
    var m = textMeasure(S, Z, fnt);
    return new Img(m.w, m.h, function (ctx, ox, oy) { ctx.save(); ctx.fillStyle = col; ctx.font = fnt; ctx.textBaseline = "top"; ctx.fillText(S, ox, oy + Z * 0.1); if (ul === true) { ctx.fillRect(ox, oy + Z * 1.08, m.w, Math.max(1, Z / 14)); } ctx.restore(); }, "textf(" + S + "," + Z + "," + col + "," + fnt + "," + ul + ")");
  });
  function lineCol(c) { return c instanceof RecordVal && c.type.name === "pen" ? colorOf(c.vals[0]) : colorOf(c); }
  def("add-line", 6, 6, function (img, x1, y1, x2, y2, c) {
    imageArgs("add-line", [img]); var X1 = toF(x1), Y1 = toF(y1), X2 = toF(x2), Y2 = toF(y2), col = lineCol(c);
    var minx = Math.min(0, X1, X2), miny = Math.min(0, Y1, Y2), w = Math.max(img.w, X1, X2) - minx, h = Math.max(img.h, Y1, Y2) - miny;
    return new Img(w, h, function (ctx, ox, oy) { img.draw(ctx, ox - minx, oy - miny); ctx.save(); ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(ox + X1 - minx + .5, oy + Y1 - miny + .5); ctx.lineTo(ox + X2 - minx + .5, oy + Y2 - miny + .5); ctx.stroke(); ctx.restore(); }, "addline(" + img.key() + "," + [X1, Y1, X2, Y2] + "," + col + ")");
  });
  def("scene+line", 6, 6, function (img, x1, y1, x2, y2, c) {
    imageArgs("scene+line", [img]); var X1 = toF(x1), Y1 = toF(y1), X2 = toF(x2), Y2 = toF(y2), col = lineCol(c);
    return new Img(img.w, img.h, function (ctx, ox, oy) { img.draw(ctx, ox, oy); ctx.save(); ctx.beginPath(); ctx.rect(ox, oy, img.w, img.h); ctx.clip(); ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(ox + X1 + .5, oy + Y1 + .5); ctx.lineTo(ox + X2 + .5, oy + Y2 + .5); ctx.stroke(); ctx.restore(); }, "sceneline(" + img.key() + "," + [X1, Y1, X2, Y2] + "," + col + ")");
  });
  def("place-images", 3, 3, function (is, ps, sc) {
    var bilder = toArr(lst("place-images", is)), orte = toArr(lst("place-images", ps)), r = sc;
    if (bilder.length !== orte.length) throw new RacketError("place-images: Bilder- und Positionsliste müssen gleich lang sein", "type");
    for (var i = 0; i < bilder.length; i++) r = place("place-images", bilder[i], orte[i].vals[0], orte[i].vals[1], r, "center", "center");
    return r;
  });
  def("place-images/align", 5, 5, function (is, ps, ax, ay, sc) {
    var bilder = toArr(lst("place-images/align", is)), orte = toArr(lst("place-images/align", ps)), r = sc;
    if (bilder.length !== orte.length) throw new RacketError("place-images/align: Bilder- und Positionsliste müssen gleich lang sein", "type");
    for (var i = 0; i < bilder.length; i++) r = place("place-images/align", bilder[i], orte[i].vals[0], orte[i].vals[1], r, String(ax), String(ay));
    return r;
  });
  def("put-image", 4, 4, function (img, x, y, sc) { imageArgs("put-image", [img, sc]); return place("put-image", img, x, sub(R(Math.round(sc.h)), num("put-image", y)), sc, "center", "center"); });
  def("scale/xy", 3, 3, function (fx, fy, img) { imageArgs("scale/xy", [img]); var X = toF(num("scale/xy", fx)), Y = toF(num("scale/xy", fy)); return new Img(img.w * X, img.h * Y, function (ctx, ox, oy) { ctx.save(); ctx.translate(ox, oy); ctx.scale(X, Y); img.draw(ctx, 0, 0); ctx.restore(); }, "scalexy(" + X + "," + Y + "," + img.key() + ")"); });
  def("crop", 5, 5, function (x, y, w, h, img) { imageArgs("crop", [img]); var X = toF(x), Y = toF(y), W = toF(w), H = toF(h); return new Img(W, H, function (ctx, ox, oy) { ctx.save(); ctx.beginPath(); ctx.rect(ox, oy, W, H); ctx.clip(); img.draw(ctx, ox - X, oy - Y); ctx.restore(); }, "crop(" + [X, Y, W, H] + "," + img.key() + ")"); });
  def("color-frame", 2, 2, function (c, img) { imageArgs("color-frame", [img]); var col = colorOf(c); return new Img(img.w, img.h, function (ctx, ox, oy) { img.draw(ctx, ox, oy); ctx.save(); ctx.strokeStyle = col; ctx.strokeRect(ox + .5, oy + .5, img.w - 1, img.h - 1); ctx.restore(); }, "cframe(" + col + "," + img.key() + ")"); });
  def("image-baseline", 1, 1, function (img) { imageArgs("image-baseline", [img]); return R(Math.round(img.h)); });
  def("rhombus", 4, 4, function (s, ang, m, c) { checkMode("rhombus", m); var S = toF(s), A = toF(ang) * Math.PI / 180, w = 2 * S * Math.sin(A / 2), h = 2 * S * Math.cos(A / 2); return polyImg("rhombus", [[w / 2, 0], [w, h / 2], [w / 2, h], [0, h / 2]], m, c, "rhombus(" + S + "," + toF(ang) + "," + m + "," + colorOf(c) + ")"); });
  def("radial-star", 5, 5, function (n, inner, outer, m, c) { checkMode("radial-star", m); var N = Number(intg("radial-star", n).n), I = toF(inner), O = toF(outer), pts = [];
    for (var i = 0; i < 2 * N; i++) { var a = -Math.PI / 2 + Math.PI * i / N, r = i % 2 ? I : O; pts.push([r * Math.cos(a), r * Math.sin(a)]); }
    return polyImg("radial-star", pts, m, c, "rstar(" + [N, I, O] + "," + m + "," + colorOf(c) + ")"); });
  def("wedge", 4, 4, function (r, ang, m, c) { checkMode("wedge", m); var Rr = toF(r), A = toF(ang), pts = [[0, 0]], steps = Math.max(2, Math.ceil(A / 5));
    for (var i = 0; i <= steps; i++) { var a = -A * Math.PI / 180 * i / steps; pts.push([Rr * Math.cos(a), Rr * Math.sin(a)]); }
    return polyImg("wedge", pts, m, c, "wedge(" + Rr + "," + A + "," + m + "," + colorOf(c) + ")"); });
  function triSSS(name, a, b, c, m, col) {
    // a = Seite unten links→rechts? Wie 2htdp: Seiten a, b, c; Ecke A gegenüber a
    if (a + b <= c || a + c <= b || b + c <= a) throw new RacketError(name + ": Mit diesen Maßen gibt es kein Dreieck", "type");
    var x = (b * b + c * c - a * a) / (2 * c), y = Math.sqrt(Math.max(0, b * b - x * x));
    return polyImg(name, [[0, y], [c, y], [x, 0]], m, col, "tri3(" + [a, b, c].map(function (v) { return v.toFixed(6); }) + "," + m + "," + colorOf(col) + ")");
  }
  function deg(v) { return toF(v) * Math.PI / 180; }
  def("triangle/sss", 5, 5, function (a, b, c, m, col) { checkMode("triangle/sss", m); return triSSS("triangle/sss", toF(a), toF(b), toF(c), m, col); });
  def("triangle/sas", 5, 5, function (a, B, c, m, col) { checkMode("triangle/sas", m); var A = toF(a), C = toF(c), b = Math.sqrt(A * A + C * C - 2 * A * C * Math.cos(deg(B))); return triSSS("triangle/sas", A, b, C, m, col); });
  def("triangle/ssa", 5, 5, function (a, b, Cang, m, col) { checkMode("triangle/ssa", m); var A = toF(a), Bs = toF(b), c = Math.sqrt(A * A + Bs * Bs - 2 * A * Bs * Math.cos(deg(Cang))); return triSSS("triangle/ssa", A, Bs, c, m, col); });
  def("triangle/ass", 5, 5, function (Aang, b, c, m, col) { checkMode("triangle/ass", m); var Bs = toF(b), C = toF(c), a = Math.sqrt(Bs * Bs + C * C - 2 * Bs * C * Math.cos(deg(Aang))); return triSSS("triangle/ass", a, Bs, C, m, col); });
  function triAngles(name, A, B, C, side, which, m, col) {
    // zwei Winkel + eine Seite → Sinussatz
    var k = side / Math.sin(which === "a" ? A : which === "b" ? B : C);
    return triSSS(name, k * Math.sin(A), k * Math.sin(B), k * Math.sin(C), m, col);
  }
  def("triangle/aas", 5, 5, function (A, B, c, m, col) { checkMode("triangle/aas", m); var a1 = deg(A), b1 = deg(B); return triAngles("triangle/aas", a1, b1, Math.PI - a1 - b1, toF(c), "c", m, col); });
  def("triangle/asa", 5, 5, function (A, b, C, m, col) { checkMode("triangle/asa", m); var a1 = deg(A), c1 = deg(C); return triAngles("triangle/asa", a1, Math.PI - a1 - c1, c1, toF(b), "b", m, col); });
  def("triangle/saa", 5, 5, function (a, B, C, m, col) { checkMode("triangle/saa", m); var b1 = deg(B), c1 = deg(C); return triAngles("triangle/saa", Math.PI - b1 - c1, b1, c1, toF(a), "a", m, col); });
  def("color-list->bitmap", 3, 3, function (l, w, h) {
    var cols = toArr(lst("color-list->bitmap", l)).map(colorOf), W = Number(intg("color-list->bitmap", w).n), H = Number(intg("color-list->bitmap", h).n);
    return new Img(W, H, function (ctx, ox, oy) { ctx.save(); for (var i = 0; i < cols.length && i < W * H; i++) { ctx.fillStyle = cols[i]; ctx.fillRect(ox + i % W, oy + Math.floor(i / W), 1, 1); } ctx.restore(); }, "bitmap(" + W + "," + H + "," + cols.join(";") + ")");
  });
  def("make-pen", 5, 5, function (c, w, st, cap, join) { return new RecordVal(PEN, [c, w, st, cap, join]); });
  def("color-red", 1, 1, function (c) { return c.vals[0]; }); def("color-green", 1, 1, function (c) { return c.vals[1]; }); def("color-blue", 1, 1, function (c) { return c.vals[2]; });
  def("color-alpha", 1, 1, function (c) { return c.vals[3] === undefined ? R(255) : c.vals[3]; });
  def("color?", 1, 1, function (c) { return c instanceof RecordVal && c.type.name === "color"; });
  def("posn?", 1, 1, function (p) { return p instanceof RecordVal && p.type.name === "posn"; });
  def("mode?", 1, 1, function (m) { return m === "solid" || m === "outline" || (isNum(m) && isInt(m) && toF(m) >= 0 && toF(m) <= 255); });
  def("image-color?", 1, 1, function (c) { return typeof c === "string" || (c instanceof RecordVal && c.type.name === "color"); });
  def("x-place?", 1, 1, function (x) { return ["left", "right", "middle", "center", "pinhole"].indexOf(String(x)) >= 0; });
  def("y-place?", 1, 1, function (x) { return ["top", "bottom", "middle", "center", "baseline", "pinhole"].indexOf(String(x)) >= 0; });
  def("angle?", 1, 1, function (x) { return isNum(x) && toF(x) >= 0 && toF(x) < 360; });
  def("side-count?", 1, 1, function (x) { return isNum(x) && isInt(x) && toF(x) >= 3; });
  def("step-count?", 1, 1, function (x) { return isNum(x) && isInt(x) && toF(x) >= 1; });
  // Bilder aus Dateien: der Playground lädt sie vorher und liefert sie über it.onBitmap
  function bitmapImg(name, src, isUrl) {
    var key = String(src);
    if (!(typeof src === "string" || src instanceof String)) throw new RacketError(name + ": erwartet den Dateinamen als Zeichenkette, z. B. (bitmap \"katze.png\")", "type");
    var b = it.onBitmap ? it.onBitmap(key, isUrl) : null;
    if (!b) throw new RacketError(name + ": Das Bild „" + key + "“ ist " + (isUrl ? "nicht geladen (Adresse falsch oder der Server erlaubt das Laden nicht)" : "nicht eingefügt – füge es oben mit „🖼 Bild einfügen“ ein") , "type");
    return new Img(b.w, b.h, function (ctx, ox, oy) { ctx.drawImage(b.el, ox, oy, b.w, b.h); }, "bitmap(" + key + ")");
  }
  def("bitmap", 1, 1, function (f) { return bitmapImg("bitmap", f, false); });
  def("bitmap/url", 1, 1, function (u) { return bitmapImg("bitmap/url", u, true); });
  def("bitmap/file", 1, 1, function (f) { return bitmapImg("bitmap/file", f, false); });
  def("freeze", 1, 3, function (img) { imageArgs("freeze", [img]); return img; });
  def("image->color-list", 1, 1, function (img) {
    imageArgs("image->color-list", [img]);
    if (!it.onPixels) throw new RacketError("image->color-list: geht nur im Browser", "type");
    var px = it.onPixels(img), out = [];
    for (var i = 0; i < px.length; i += 4) out.push(new RecordVal(COLOR, [R(px[i]), R(px[i + 1]), R(px[i + 2]), R(px[i + 3])]));
    return fromArr(out);
  });
  def("image=?", 2, 2, function (a, b) { imageArgs("image=?", [a, b]); return equal(a, b); });
  });
})(this);
