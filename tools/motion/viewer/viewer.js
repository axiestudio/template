(function () {
  "use strict";

  var canvas = document.getElementById("viewport");
  var titleEl = document.getElementById("inspector-title");
  var statsEl = document.getElementById("inspector-stats");
  var linksEl = document.getElementById("inspector-links");
  var switchEl = document.getElementById("model-switch");
  var ctx = canvas.getContext("2d");
  var W = canvas.width;
  var H = canvas.height;
  var FOV = (32 * Math.PI) / 180;
  var image = ctx.createImageData(W, H);
  var depth = new Float32Array(W * H);
  var rawModels = window.CORBI_MODELS;
  if (rawModels === undefined) {
    throw new Error("CORBI_MODELS missing");
  }
  if (rawModels.length === 0) {
    throw new Error("CORBI_MODELS is empty");
  }

  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function unit(v) {
    var len = Math.hypot(v[0], v[1], v[2]);
    if (len < 1e-9) return [0, 1, 0];
    return [v[0] / len, v[1] / len, v[2] / len];
  }
  function parseHex(hex) {
    var body = hex.charAt(0) === "#" ? hex.slice(1) : hex;
    return [parseInt(body.slice(0, 2), 16), parseInt(body.slice(2, 4), 16), parseInt(body.slice(4, 6), 16)];
  }

  var light = unit([-0.55, 0.82, 0.5]);

  function buildBackground() {
    var data = new Uint8ClampedArray(W * H * 4);
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var vx = (x + 0.5) / W;
        var vy = (y + 0.5) / H;
        var glow = Math.max(0, 1 - Math.hypot((vx - 0.5) * 1.2, (vy - 0.45) * 1.25) * 1.55);
        var r = 7 + glow * 8;
        var g = 9 + glow * 20;
        var b = 13 + glow * 40;
        var dx = (vx - 0.5) / 0.34;
        var dy = (vy - 0.8) / 0.085;
        var d = dx * dx + dy * dy;
        if (d < 1) {
          var k = (1 - d) * (1 - d) * 0.55;
          r *= 1 - k;
          g *= 1 - k;
          b *= 1 - k;
        }
        var o = (y * W + x) * 4;
        data[o] = r;
        data[o + 1] = g;
        data[o + 2] = b;
        data[o + 3] = 255;
      }
    }
    return data;
  }

  var background = buildBackground();

  function prepare(model) {
    var b = model.bounds;
    var size = [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]];
    var maxDim = Math.max(size[0], size[1], size[2]);
    var scale = 2 / maxDim;
    var cx = (b.min[0] + b.max[0]) / 2;
    var cy = (b.min[1] + b.max[1]) / 2;
    var cz = (b.min[2] + b.max[2]) / 2;
    var positions = model.positions.map(function (p) {
      return [(p[0] - cx) * scale, (p[1] - cy) * scale, (p[2] - cz) * scale];
    });
    var radius = 0.5 * Math.hypot(size[0], size[1], size[2]) * scale;
    return {
      id: model.id,
      title: model.title,
      kind: model.kind,
      positions: positions,
      normals: model.normals,
      triangles: model.triangles,
      colors: model.colors.map(parseHex),
      distance: (radius / Math.sin(FOV / 2)) * 1.02,
      stats: model.stats,
      links: model.links,
      sx: new Float32Array(positions.length),
      sy: new Float32Array(positions.length),
      iz: new Float32Array(positions.length),
      valid: new Uint8Array(positions.length),
    };
  }

  var models = rawModels.map(prepare);
  var current = 0;
  var yaw = 0.62;
  var pitch = 0.36;
  var dragging = false;
  var lastX = 0;
  var lastY = 0;
  var hovered = false;
  var focused = false;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function render() {
    var m = models[current];
    var dir = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
    var forward = [-dir[0], -dir[1], -dir[2]];
    var right = unit(cross(forward, [0, 1, 0]));
    var up = cross(right, forward);
    var eye = [dir[0] * m.distance, dir[1] * m.distance, dir[2] * m.distance];
    var focal = H / 2 / Math.tan(FOV / 2);
    var positions = m.positions;
    var normals = m.normals;
    var n = positions.length;
    var i;
    for (i = 0; i < n; i++) {
      var p = positions[i];
      var rx = p[0] - eye[0];
      var ry = p[1] - eye[1];
      var rz = p[2] - eye[2];
      var cx = rx * right[0] + ry * right[1] + rz * right[2];
      var cy = rx * up[0] + ry * up[1] + rz * up[2];
      var cz = rx * forward[0] + ry * forward[1] + rz * forward[2];
      if (cz < 0.05) {
        m.valid[i] = 0;
        continue;
      }
      m.valid[i] = 1;
      m.sx[i] = W / 2 + (cx / cz) * focal;
      m.sy[i] = H / 2 - (cy / cz) * focal;
      m.iz[i] = 1 / cz;
    }
    image.data.set(background);
    depth.fill(Infinity);
    var sx = m.sx;
    var sy = m.sy;
    var iz = m.iz;
    var tris = m.triangles;
    var colors = m.colors;
    for (var t = 0; t < tris.length; t++) {
      var tri = tris[t];
      var a = tri[0];
      var b = tri[1];
      var c = tri[2];
      if (m.valid[a] === 0 || m.valid[b] === 0 || m.valid[c] === 0) continue;
      var x0 = sx[a];
      var y0 = sy[a];
      var x1 = sx[b];
      var y1 = sy[b];
      var x2 = sx[c];
      var y2 = sy[c];
      var area = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
      if (Math.abs(area) < 1e-6) continue;
      var minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
      var maxX = Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2)));
      var minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
      var maxY = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2)));
      if (maxX < minX || maxY < minY) continue;
      var albedo = colors[t];
      var iza = iz[a];
      var izb = iz[b];
      var izc = iz[c];
      var pa = positions[a];
      var pb = positions[b];
      var pc = positions[c];
      var na = normals[a];
      var nb = normals[b];
      var nc = normals[c];
      for (var py = minY; py <= maxY; py++) {
        var cyp = py + 0.5;
        for (var px = minX; px <= maxX; px++) {
          var cxp = px + 0.5;
          var w0 = ((x1 - cxp) * (y2 - cyp) - (y1 - cyp) * (x2 - cxp)) / area;
          var w1 = ((x2 - cxp) * (y0 - cyp) - (y2 - cyp) * (x0 - cxp)) / area;
          var w2 = 1 - w0 - w1;
          if (w0 < -1e-5 || w1 < -1e-5 || w2 < -1e-5) continue;
          var b0 = w0 * iza;
          var b1 = w1 * izb;
          var b2 = w2 * izc;
          var sum = b0 + b1 + b2;
          var z = 1 / sum;
          var idx = py * W + px;
          if (z >= depth[idx]) continue;
          depth[idx] = z;
          var k0 = b0 / sum;
          var k1 = b1 / sum;
          var k2 = b2 / sum;
          var nx = na[0] * k0 + nb[0] * k1 + nc[0] * k2;
          var ny = na[1] * k0 + nb[1] * k1 + nc[1] * k2;
          var nz = na[2] * k0 + nb[2] * k1 + nc[2] * k2;
          var nlen = Math.hypot(nx, ny, nz);
          if (nlen > 1e-9) {
            nx /= nlen;
            ny /= nlen;
            nz /= nlen;
          }
          var wx = pa[0] * k0 + pb[0] * k1 + pc[0] * k2;
          var wy = pa[1] * k0 + pb[1] * k1 + pc[1] * k2;
          var wz = pa[2] * k0 + pb[2] * k1 + pc[2] * k2;
          var vd = unit([eye[0] - wx, eye[1] - wy, eye[2] - wz]);
          var ndl = Math.max(0, nx * light[0] + ny * light[1] + nz * light[2]);
          var fill = Math.max(0, nx * -0.5 + ny * 0.25 + nz * -0.7) * 0.22;
          var hemi = 0.09 + 0.22 * (ny * 0.5 + 0.5);
          var hx = light[0] + vd[0];
          var hy = light[1] + vd[1];
          var hz = light[2] + vd[2];
          var hlen = Math.hypot(hx, hy, hz);
          var spec = 0;
          if (hlen > 1e-9) spec = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hlen), 46) * 0.36;
          var ndv = Math.max(0, nx * vd[0] + ny * vd[1] + nz * vd[2]);
          var rim = Math.pow(1 - ndv, 3) * 0.24;
          var illumination = hemi + ndl * 0.95 + fill;
          var o = idx * 4;
          image.data[o] = Math.min(255, albedo[0] * illumination + spec * 255 + rim * 82);
          image.data[o + 1] = Math.min(255, albedo[1] * illumination + spec * 255 + rim * 168);
          image.data[o + 2] = Math.min(255, albedo[2] * illumination + spec * 255 + rim * 255);
          image.data[o + 3] = 255;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  function updateInspector() {
    var m = models[current];
    titleEl.textContent = m.title;
    statsEl.textContent = "";
    var rows = [
      ["Model ID", m.id],
      ["Kind", m.kind],
      ["Vertices", m.stats.vertices.toLocaleString("en-US")],
      ["Triangles", m.stats.triangles.toLocaleString("en-US")],
      ["Materials", String(m.stats.materials)],
      ["Bounds", m.stats.size],
      ["Hero render", "900x675 / 2x SSAA"],
      ["Turntable", "24 frames / 480x360"],
    ];
    rows.forEach(function (row) {
      var dt = document.createElement("dt");
      dt.textContent = row[0];
      var dd = document.createElement("dd");
      dd.textContent = row[1];
      statsEl.appendChild(dt);
      statsEl.appendChild(dd);
    });
    linksEl.textContent = "";
    m.links.forEach(function (link) {
      var anchor = document.createElement("a");
      anchor.className = "chip";
      anchor.href = link.href;
      anchor.target = "_blank";
      anchor.rel = "noopener";
      anchor.textContent = link.label;
      linksEl.appendChild(anchor);
    });
    canvas.setAttribute("aria-label", "Interactive 3D preview of " + m.title + ". Drag to orbit, arrow keys rotate.");
  }

  function buildSwitch() {
    switchEl.textContent = "";
    models.forEach(function (model, index) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "chip";
      button.textContent = model.id;
      button.setAttribute("aria-pressed", index === current ? "true" : "false");
      button.addEventListener("click", function () {
        current = index;
        yaw = 0.62;
        pitch = 0.36;
        Array.prototype.forEach.call(switchEl.children, function (child, childIndex) {
          child.setAttribute("aria-pressed", childIndex === current ? "true" : "false");
        });
        updateInspector();
        render();
      });
      switchEl.appendChild(button);
    });
  }

  function clampPitch(value) {
    return Math.max(-0.2, Math.min(1.2, value));
  }

  canvas.addEventListener("pointerdown", function (event) {
    dragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
    canvas.classList.add("dragging");
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", function (event) {
    if (!dragging) return;
    yaw += (event.clientX - lastX) * 0.01;
    pitch = clampPitch(pitch + (event.clientY - lastY) * 0.006);
    lastX = event.clientX;
    lastY = event.clientY;
    render();
  });
  function endDrag(event) {
    if (!dragging) return;
    dragging = false;
    canvas.classList.remove("dragging");
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  }
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("pointerenter", function () {
    hovered = true;
  });
  canvas.addEventListener("pointerleave", function () {
    hovered = false;
  });
  canvas.addEventListener("focus", function () {
    focused = true;
  });
  canvas.addEventListener("blur", function () {
    focused = false;
  });
  canvas.addEventListener("keydown", function (event) {
    var handled = true;
    if (event.key === "ArrowLeft") yaw -= 0.14;
    else if (event.key === "ArrowRight") yaw += 0.14;
    else if (event.key === "ArrowUp") pitch = clampPitch(pitch + 0.08);
    else if (event.key === "ArrowDown") pitch = clampPitch(pitch - 0.08);
    else if (event.key === "Home") {
      yaw = 0.62;
      pitch = 0.36;
    } else handled = false;
    if (handled) {
      event.preventDefault();
      render();
    }
  });

  function tick() {
    if (!reduced && !dragging && !hovered && !focused) {
      yaw += 0.0085;
      render();
    }
    window.requestAnimationFrame(tick);
  }

  buildSwitch();
  updateInspector();
  render();
  window.requestAnimationFrame(tick);
})();
