/* Procedural Realistic Acoustic Workshop Background Renderer */
class WorkshopBackground {
  constructor() {
    this.cache = document.createElement("canvas");
    this.cacheCtx = this.cache.getContext("2d");
    this.width = 0;
    this.height = 0;
    this.motes = [];
    this.initMotes(65);
  }

  initMotes(count) {
    this.motes = [];
    for (let i = 0; i < count; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.7 + Math.random() * 2.1,
        vx: 0.004 + Math.random() * 0.011,
        vy: -0.002 + Math.random() * 0.008,
        alpha: 0.16 + Math.random() * 0.48,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  resize(width, height) {
    if (this.width === width && this.height === height) return;
    this.width = width;
    this.height = height;
    this.cache.width = Math.max(1, width);
    this.cache.height = Math.max(1, height);
    this.buildStaticScene(this.cacheCtx, width, height);
  }

  // Deterministic pseudo-random helper for stable wood grain / plaster
  rand(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  buildStaticScene(ctx, w, h) {
    ctx.save();
    const benchY = h * 0.68;

    // 1. Aged warm plaster back wall
    const wallGrad = ctx.createLinearGradient(0, 0, w, benchY);
    wallGrad.addColorStop(0, "#4b3829");
    wallGrad.addColorStop(0.32, "#3a291c");
    wallGrad.addColorStop(0.7, "#2a1d14");
    wallGrad.addColorStop(1, "#1e140d");
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, w, benchY);

    // 1b. Grand Astronomical Observatory Dome & Starfield Arch
    this.drawObservatoryDome(ctx, w, h, benchY);

    // Subtle plaster mottling / stucco texture
    for (let i = 0; i < 160; i++) {
      const x = this.rand(i * 3.1) * w;
      const y = this.rand(i * 7.3) * benchY;
      const r = 18 + this.rand(i * 11.7) * 75;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      const bright = this.rand(i * 5.9) > 0.5;
      g.addColorStop(0, bright ? "rgba(215, 170, 120, 0.04)" : "rgba(12, 7, 4, 0.06)");
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Timber wainscoting lower wall panels
    const wainscotY = benchY * 0.58;
    const panelGrad = ctx.createLinearGradient(0, wainscotY, 0, benchY);
    panelGrad.addColorStop(0, "#3d2616");
    panelGrad.addColorStop(1, "#25160c");
    ctx.fillStyle = panelGrad;
    ctx.fillRect(0, wainscotY, w, benchY - wainscotY);

    const plankW = Math.max(46, w * 0.048);
    ctx.strokeStyle = "rgba(15, 8, 4, 0.55)";
    ctx.lineWidth = 1.5;
    for (let x = 0; x < w; x += plankW) {
      ctx.beginPath();
      ctx.moveTo(x, wainscotY);
      ctx.lineTo(x, benchY);
      ctx.stroke();

      ctx.strokeStyle = "rgba(180, 130, 82, 0.06)";
      ctx.beginPath();
      ctx.moveTo(x + 2, wainscotY);
      ctx.lineTo(x + 2, benchY);
      ctx.stroke();
      ctx.strokeStyle = "rgba(15, 8, 4, 0.55)";
    }
    // Wainscot chair rail molding
    const railGrad = ctx.createLinearGradient(0, wainscotY - 6, 0, wainscotY + 10);
    railGrad.addColorStop(0, "#6d482b");
    railGrad.addColorStop(0.5, "#4c301a");
    railGrad.addColorStop(1, "#211208");
    ctx.fillStyle = railGrad;
    ctx.fillRect(0, wainscotY - 5, w, 14);

    // 3. Sunlit arched/paned workshop window on the left
    this.drawWindow(ctx, w, h, benchY);

    // 4. Floating timber shelf with tonewood billets & varnish jars
    this.drawShelf(ctx, w, h, benchY);

    // 5. Wooden pegboard tool rack with detailed luthier tools
    this.drawToolRack(ctx, w, h, benchY);

    // 6. Hanging acoustic guitar & soundboard template on the right
    this.drawHangingInstruments(ctx, w, h, benchY);

    // 6b. Advanced acoustic wall details: resonator pipes & X-braced soundboard mold
    this.drawAcousticWallDetails(ctx, w, h, benchY);

    // 7. Heavy foreground maple/walnut workbench
    this.drawWorkbench(ctx, w, h, benchY);

    // 8. Dedicated Brass Astrolabe Stations (left & right pedestals)
    this.drawAstrolabeStations(ctx, w, h, benchY);

    // 9. Soft cinematic workshop vignette
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    vig.addColorStop(0, "rgba(0, 0, 0, 0)");
    vig.addColorStop(1, "rgba(8, 4, 2, 0.58)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();
  }

  drawWindow(ctx, w, h, benchY) {
    const winX = w * 0.045;
    const winY = h * 0.07;
    const winW = Math.min(250, w * 0.19);
    const winH = benchY * 0.72;

    // Outer sunlight glow halo on plaster wall
    const halo = ctx.createRadialGradient(
      winX + winW * 0.5, winY + winH * 0.45, winW * 0.2,
      winX + winW * 0.5, winY + winH * 0.45, winW * 2.1
    );
    halo.addColorStop(0, "rgba(255, 224, 158, 0.34)");
    halo.addColorStop(0.5, "rgba(240, 180, 102, 0.12)");
    halo.addColorStop(1, "rgba(240, 180, 102, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w * 0.65, benchY + 60);

    // Sky glass
    const sky = ctx.createLinearGradient(winX, winY, winX + winW, winY + winH);
    sky.addColorStop(0, "#fff2cf");
    sky.addColorStop(0.45, "#f8d38d");
    sky.addColorStop(0.85, "#dfa057");
    sky.addColorStop(1, "#bc7e40");
    ctx.fillStyle = sky;
    ctx.fillRect(winX, winY, winW, winH);

    // Soft distant foliage silhouettes outside
    ctx.save();
    ctx.beginPath();
    ctx.rect(winX, winY, winW, winH);
    ctx.clip();
    ctx.fillStyle = "rgba(118, 86, 46, 0.26)";
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(winX + (i * winW) / 4.5, winY + winH * 0.88 - this.rand(i * 9) * 32, 34 + this.rand(i * 4) * 28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Wooden window mullions
    ctx.strokeStyle = "#3a2313";
    ctx.lineWidth = 7;
    ctx.strokeRect(winX, winY, winW, winH);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(winX + winW / 2, winY);
    ctx.lineTo(winX + winW / 2, winY + winH);
    ctx.moveTo(winX, winY + winH * 0.34);
    ctx.lineTo(winX + winW, winY + winH * 0.34);
    ctx.moveTo(winX, winY + winH * 0.67);
    ctx.lineTo(winX + winW, winY + winH * 0.67);
    ctx.stroke();

    // Window sill
    const sill = ctx.createLinearGradient(0, winY + winH, 0, winY + winH + 16);
    sill.addColorStop(0, "#8f6137");
    sill.addColorStop(0.5, "#59381f");
    sill.addColorStop(1, "#26160b");
    ctx.fillStyle = sill;
    ctx.fillRect(winX - 12, winY + winH - 2, winW + 24, 15);
  }

  drawShelf(ctx, w, h, benchY) {
    const sx = w * 0.31;
    const sy = h * 0.22;
    const sw = Math.min(340, w * 0.28);

    // Shelf bracket shadows
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.fillRect(sx + 6, sy + 12, sw, 14);

    // Stacked tonewood billets (spruce, cedar, rosewood)
    const woods = ["#d7b483", "#b87c4b", "#5c3322", "#c89c68"];
    woods.forEach((col, i) => {
      const bx = sx + 14 + i * 26;
      const bh = 38 + this.rand(i * 3.7) * 26;
      ctx.fillStyle = col;
      ctx.fillRect(bx, sy - bh, 18, bh);
      ctx.strokeStyle = "rgba(20, 10, 4, 0.45)";
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, sy - bh, 18, bh);
    });

    // Amber shellac / hide-glue jars
    const jarPositions = [0.56, 0.69, 0.81];
    jarPositions.forEach((frac, i) => {
      const jx = sx + sw * frac;
      const jh = 34 + i * 6;
      const jw = 22;
      const jg = ctx.createLinearGradient(jx, sy - jh, jx + jw, sy);
      jg.addColorStop(0, "rgba(245, 175, 72, 0.85)");
      jg.addColorStop(0.5, "rgba(182, 102, 34, 0.92)");
      jg.addColorStop(1, "rgba(104, 52, 16, 0.95)");
      ctx.fillStyle = jg;
      ctx.fillRect(jx, sy - jh, jw, jh);
      // Specular glass highlight
      ctx.fillStyle = "rgba(255, 244, 210, 0.35)";
      ctx.fillRect(jx + 4, sy - jh + 4, 4, jh - 8);
      // Cork/brass lid
      ctx.fillStyle = i === 1 ? "#c69c53" : "#704d2f";
      ctx.fillRect(jx + 2, sy - jh - 7, jw - 4, 7);
    });

    // Wooden shelf plank
    const shelfGrad = ctx.createLinearGradient(0, sy, 0, sy + 12);
    shelfGrad.addColorStop(0, "#8f6037");
    shelfGrad.addColorStop(0.5, "#59381f");
    shelfGrad.addColorStop(1, "#2a180c");
    ctx.fillStyle = shelfGrad;
    ctx.fillRect(sx, sy, sw, 12);

    // Brass hygrometer gauge mounted beside shelf
    const gx = sx + sw + 46;
    const gy = sy - 16;
    if (gx < w * 0.78) {
      ctx.beginPath();
      ctx.arc(gx, gy, 24, 0, Math.PI * 2);
      const brass = ctx.createRadialGradient(gx - 6, gy - 6, 4, gx, gy, 26);
      brass.addColorStop(0, "#f0c975");
      brass.addColorStop(0.7, "#b68335");
      brass.addColorStop(1, "#5c3e16");
      ctx.fillStyle = brass;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(gx, gy, 18, 0, Math.PI * 2);
      ctx.fillStyle = "#efe0c4";
      ctx.fill();

      // Tick marks & needle (ideal 45% RH workshop humidity)
      ctx.strokeStyle = "#3a2514";
      ctx.lineWidth = 1.2;
      for (let a = -2.2; a <= 0.6; a += 0.45) {
        ctx.beginPath();
        ctx.moveTo(gx + Math.cos(a) * 12, gy + Math.sin(a) * 12);
        ctx.lineTo(gx + Math.cos(a) * 16, gy + Math.sin(a) * 16);
        ctx.stroke();
      }
      ctx.strokeStyle = "#a53322";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + Math.cos(-0.9) * 13, gy + Math.sin(-0.9) * 13);
      ctx.stroke();
    }
  }

  drawToolRack(ctx, w, h, benchY) {
    const rx = w * 0.30;
    const ry = h * 0.30;
    const rw = Math.min(390, w * 0.33);
    const rh = Math.min(180, benchY - ry - 20);

    // Pegboard panel
    ctx.fillStyle = "#4d3320";
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = "#2b1a0e";
    ctx.lineWidth = 3;
    ctx.strokeRect(rx, ry, rw, rh);

    // Pegboard holes grid
    ctx.fillStyle = "rgba(18, 10, 5, 0.42)";
    const step = 16;
    for (let y = ry + 12; y < ry + rh - 8; y += step) {
      for (let x = rx + 12; x < rx + rw - 8; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Hanging Japanese pull saw
    const sawX = rx + rw * 0.14;
    const sawY = ry + 26;
    ctx.fillStyle = "#b5b8bc";
    ctx.fillRect(sawX, sawY + 46, 22, 68);
    ctx.fillStyle = "#c8a16b";
    ctx.fillRect(sawX + 7, sawY, 8, 48);

    // Trio of chisels
    for (let i = 0; i < 3; i++) {
      const cx = rx + rw * 0.31 + i * 24;
      const cy = ry + 28;
      ctx.fillStyle = "#8d5830";
      ctx.beginPath();
      ctx.roundRect(cx, cy, 11, 36, 4);
      ctx.fill();
      ctx.fillStyle = "#d3a353";
      ctx.fillRect(cx + 1, cy + 34, 9, 5);
      ctx.fillStyle = "#c5c9ce";
      ctx.fillRect(cx + 2, cy + 39, 7, 42 - i * 4);
    }

    // Wooden hand plane silhouette
    const px = rx + rw * 0.56;
    const py = ry + 48;
    ctx.fillStyle = "#764623";
    ctx.beginPath();
    ctx.roundRect(px, py + 24, 72, 22, 5);
    ctx.fill();
    ctx.fillStyle = "#c7ccd1";
    ctx.save();
    ctx.translate(px + 34, py + 26);
    ctx.rotate(-0.55);
    ctx.fillRect(-5, -24, 12, 34);
    ctx.restore();

    // Brass caliper
    const calX = rx + rw * 0.84;
    const calY = ry + 34;
    ctx.strokeStyle = "#d6a856";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(calX, calY + 26, 18, 0.35, Math.PI - 0.35, true);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(calX, calY + 26, 18, Math.PI + 0.35, -0.35, true);
    ctx.stroke();
  }

  drawHangingInstruments(ctx, w, h, benchY) {
    // Hanging completed acoustic guitar on right wall
    const gx = w * 0.82;
    const gy = h * 0.34;
    const s = Math.min(1.08, w / 1180);

    ctx.save();
    ctx.translate(gx, gy);
    ctx.scale(s, s);
    ctx.rotate(-0.04);

    // Wall drop shadow
    ctx.fillStyle = "rgba(0,0,0,0.34)";
    ctx.beginPath();
    ctx.ellipse(14, 122, 74, 92, 0, 0, Math.PI * 2);
    ctx.fill();

    // Guitar neck & headstock
    ctx.fillStyle = "#4d2c19";
    ctx.fillRect(-13, -155, 26, 175);
    ctx.fillStyle = "#3a1f10";
    ctx.beginPath();
    ctx.roundRect(-20, -210, 40, 58, 6);
    ctx.fill();
    // Tuning pegs
    ctx.fillStyle = "#e0c285";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(-26, -195 + i * 16, 4.2, 0, Math.PI * 2);
      ctx.arc(26, -195 + i * 16, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dreadnought acoustic body (warm amber sunburst)
    const bodyGrad = ctx.createRadialGradient(-8, 65, 16, 0, 95, 118);
    bodyGrad.addColorStop(0, "#e9b56a");
    bodyGrad.addColorStop(0.55, "#b76d2b");
    bodyGrad.addColorStop(1, "#4a240e");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, 42, 62, 56, 0, 0, Math.PI * 2);
    ctx.ellipse(0, 126, 82, 78, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body binding rim
    ctx.strokeStyle = "rgba(248, 224, 182, 0.45)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 126, 80, 76, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Soundhole & rosette
    ctx.beginPath();
    ctx.arc(0, 62, 26, 0, Math.PI * 2);
    ctx.fillStyle = "#1b0e07";
    ctx.fill();
    ctx.strokeStyle = "#e2bc78";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Bridge
    ctx.fillStyle = "#2d170b";
    ctx.beginPath();
    ctx.roundRect(-28, 134, 56, 13, 3);
    ctx.fill();

    // Thin strings
    ctx.strokeStyle = "rgba(240, 226, 198, 0.52)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const sx = -9 + i * 3.6;
      ctx.beginPath();
      ctx.moveTo(sx, -152);
      ctx.lineTo(sx, 140);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawWorkbench(ctx, w, h, benchY) {
    // Rich maple/walnut top surface
    const topGrad = ctx.createLinearGradient(0, benchY, 0, h);
    topGrad.addColorStop(0, "#7a4e2b");
    topGrad.addColorStop(0.28, "#633c1f");
    topGrad.addColorStop(0.75, "#462813");
    topGrad.addColorStop(1, "#2b170b");
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, benchY, w, h - benchY);

    // Front bevel highlight
    ctx.fillStyle = "rgba(248, 206, 140, 0.22)";
    ctx.fillRect(0, benchY, w, 3);
    ctx.fillStyle = "rgba(18, 8, 3, 0.5)";
    ctx.fillRect(0, benchY + 3, w, 3);

    // Procedural wood grain streaks
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 64; i++) {
      const y = benchY + 8 + this.rand(i * 4.3) * (h - benchY - 12);
      const dark = this.rand(i * 2.1) > 0.35;
      ctx.strokeStyle = dark ? "rgba(28, 14, 5, 0.24)" : "rgba(220, 170, 108, 0.1)";
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= w; x += 80) {
        const wave = Math.sin(x * 0.008 + i * 1.3) * (2.5 + this.rand(i) * 4);
        ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }

    // Scattered curled wood shavings on the bench edges
    const shavings = [
      { x: w * 0.09, y: benchY + 42, r: 16, rot: 0.4 },
      { x: w * 0.13, y: benchY + 62, r: 12, rot: 1.7 },
      { x: w * 0.17, y: benchY + 36, r: 14, rot: 2.5 },
      { x: w * 0.87, y: benchY + 46, r: 18, rot: 0.9 },
      { x: w * 0.91, y: benchY + 72, r: 13, rot: 2.1 },
    ];
    ctx.strokeStyle = "rgba(236, 198, 138, 0.62)";
    ctx.lineWidth = 2.6;
    shavings.forEach((sh) => {
      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.rot);
      ctx.beginPath();
      ctx.arc(0, 0, sh.r, 0, Math.PI * 1.45);
      ctx.stroke();
      ctx.restore();
    });
  }

  drawObservatoryDome(ctx, w, h, benchY) {
    const cx = w * 0.5;
    const domeR = Math.min(w * 0.34, benchY * 0.86);
    const baseY = benchY * 0.72;

    ctx.save();
    // Recessed arched observatory skylight aperture
    ctx.beginPath();
    ctx.arc(cx, baseY, domeR, Math.PI, 0, false);
    ctx.closePath();
    ctx.save();
    ctx.clip();

    // Deep twilight-to-midnight observatory sky gradient
    const sky = ctx.createRadialGradient(cx, baseY - domeR * 0.35, 10, cx, baseY - domeR * 0.1, domeR);
    sky.addColorStop(0, "#1c2a46");
    sky.addColorStop(0.55, "#10182b");
    sky.addColorStop(1, "#070b15");
    ctx.fillStyle = sky;
    ctx.fillRect(cx - domeR, baseY - domeR, domeR * 2, domeR);

    // Subtle Milky Way dust band
    ctx.save();
    ctx.translate(cx, baseY - domeR * 0.45);
    ctx.rotate(-0.35);
    const mw = ctx.createRadialGradient(0, 0, 12, 0, 0, domeR * 0.75);
    mw.addColorStop(0, "rgba(182, 200, 238, 0.14)");
    mw.addColorStop(0.5, "rgba(140, 165, 210, 0.06)");
    mw.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = mw;
    ctx.scale(1.4, 0.45);
    ctx.beginPath();
    ctx.arc(0, 0, domeR * 0.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crisp background starfield
    for (let i = 0; i < 95; i++) {
      const sx = cx + (this.rand(i * 6.3) * 2 - 1) * domeR * 0.94;
      const sy = baseY - this.rand(i * 9.1) * domeR * 0.94;
      const sr = 0.6 + this.rand(i * 3.7) * 1.6;
      const sa = 0.35 + this.rand(i * 2.9) * 0.6;
      ctx.fillStyle = i % 7 === 0 ? `rgba(255, 230, 172, ${sa})` : `rgba(220, 234, 255, ${sa})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grand brass meridian arc & telescope silhouette inside dome
    ctx.strokeStyle = "rgba(220, 178, 98, 0.28)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, baseY, domeR * 0.78, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    // Brass dome structural ribs
    ctx.strokeStyle = "rgba(196, 152, 82, 0.22)";
    ctx.lineWidth = 2;
    [-0.55, -0.25, 0.25, 0.55].forEach((offset) => {
      ctx.beginPath();
      ctx.moveTo(cx + offset * domeR * 1.25, baseY);
      ctx.quadraticCurveTo(cx + offset * domeR * 0.4, baseY - domeR * 0.65, cx, baseY - domeR);
      ctx.stroke();
    });

    // Subtle refractor telescope tube silhouette leaning toward sky
    ctx.save();
    ctx.translate(cx + domeR * 0.26, baseY - 6);
    ctx.rotate(-0.62);
    ctx.fillStyle = "rgba(38, 28, 20, 0.85)";
    ctx.fillRect(-10, -domeR * 0.58, 20, domeR * 0.62);
    ctx.strokeStyle = "rgba(232, 188, 102, 0.55)";
    ctx.lineWidth = 2;
    ctx.strokeRect(-10, -domeR * 0.58, 20, domeR * 0.62);
    ctx.restore();

    ctx.restore();

    // Heavy stone/brass observatory arch border
    const archGrad = ctx.createLinearGradient(cx - domeR, baseY - domeR, cx + domeR, baseY);
    archGrad.addColorStop(0, "#6e4e2d");
    archGrad.addColorStop(0.5, "#d8b068");
    archGrad.addColorStop(1, "#4d341c");
    ctx.strokeStyle = archGrad;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, baseY, domeR, Math.PI, 0, false);
    ctx.stroke();

    ctx.restore();
  }

  drawAcousticWallDetails(ctx, w, h, benchY) {
    if (w < 680) return;

    // Brass acoustic resonator pipe rack (upper center-right wall)
    const rx = w * 0.64;
    const ry = h * 0.14;
    ctx.save();
    // Wooden mounting bar
    ctx.fillStyle = "#3f2616";
    ctx.fillRect(rx - 6, ry - 4, 88, 10);
    // 5 graduated brass acoustic resonator tubes
    for (let i = 0; i < 5; i++) {
      const tx = rx + i * 16;
      const th = 38 + i * 12;
      const tg = ctx.createLinearGradient(tx, ry, tx + 10, ry);
      tg.addColorStop(0, "#7c531b");
      tg.addColorStop(0.45, "#f0c975");
      tg.addColorStop(1, "#5c3b12");
      ctx.fillStyle = tg;
      ctx.fillRect(tx, ry + 6, 10, th);
    }

    // Hanging spruce soundboard mold with scalloped X-bracing
    const mx = w * 0.245;
    const my = benchY * 0.68;
    ctx.translate(mx, my);
    ctx.fillStyle = "#cfa56b";
    ctx.strokeStyle = "#4d2c18";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -14, 24, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(0, 18, 31, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soundhole cutout
    ctx.fillStyle = "#2b190d";
    ctx.beginPath();
    ctx.arc(0, -4, 10, 0, Math.PI * 2);
    ctx.fill();

    // Internal X-bracing struts
    ctx.strokeStyle = "#f2dfb8";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-20, 4);
    ctx.lineTo(20, 32);
    ctx.moveTo(20, 4);
    ctx.lineTo(-20, 32);
    ctx.stroke();
    ctx.restore();
  }

  drawAstrolabeStations(ctx, w, h, benchY) {
    if (w < 680) return;

    // Subtle pinned celestial star-chart blueprint on upper-left wall
    const chartX = w * 0.16;
    const chartY = benchY * 0.28;
    const chartW = Math.min(118, w * 0.095);
    const chartH = Math.min(82, benchY * 0.22);
    ctx.save();
    ctx.fillStyle = "rgba(24, 44, 62, 0.72)";
    ctx.strokeStyle = "#d9b06a";
    ctx.lineWidth = 1.5;
    ctx.fillRect(chartX, chartY, chartW, chartH);
    ctx.strokeRect(chartX, chartY, chartW, chartH);
    ctx.strokeStyle = "rgba(235, 212, 162, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(chartX + chartW * 0.5, chartY + chartH * 0.5, Math.min(chartW, chartH) * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Helper: draw a brass astrolabe station on a walnut pedestal
    const stations = [
      { x: Math.max(76, w * 0.11), type: "armillary", label: "STATION I" },
      { x: Math.min(w - 76, w * 0.89), type: "compass", label: "STATION II" },
    ];

    for (const st of stations) {
      const sy = benchY + 12;
      ctx.save();

      // Warm amber station lamp pool on workbench
      const pool = ctx.createRadialGradient(st.x, sy - 24, 4, st.x, sy, 86);
      pool.addColorStop(0, "rgba(255, 214, 130, 0.26)");
      pool.addColorStop(1, "rgba(255, 190, 90, 0)");
      ctx.fillStyle = pool;
      ctx.beginPath();
      ctx.arc(st.x, sy - 8, 86, 0, Math.PI * 2);
      ctx.fill();

      // Walnut pedestal base
      const baseGrad = ctx.createLinearGradient(st.x - 32, sy, st.x + 32, sy + 18);
      baseGrad.addColorStop(0, "#4d2d18");
      baseGrad.addColorStop(0.5, "#6b4123");
      baseGrad.addColorStop(1, "#2a160b");
      ctx.fillStyle = baseGrad;
      ctx.beginPath();
      ctx.roundRect(st.x - 32, sy - 4, 64, 16, 4);
      ctx.fill();

      // Brass column stem
      ctx.fillStyle = "#c99748";
      ctx.fillRect(st.x - 4, sy - 34, 8, 30);

      if (st.type === "armillary") {
        // Miniature brass armillary sphere
        ctx.strokeStyle = "#f0c66f";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(st.x, sy - 54, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(st.x, sy - 54, 22, 9, 0.45, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(st.x, sy - 54, 9, 22, -0.3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#fff1c4";
        ctx.beginPath();
        ctx.arc(st.x, sy - 54, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Brass celestial compass & sighting alidade
        ctx.strokeStyle = "#e8bc66";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(st.x, sy - 52, 21, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#1b140d";
        ctx.beginPath();
        ctx.arc(st.x, sy - 52, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#f4ce7c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(st.x - 16, sy - 58);
        ctx.lineTo(st.x + 16, sy - 46);
        ctx.stroke();
        ctx.fillStyle = "#fff1c4";
        ctx.beginPath();
        ctx.arc(st.x, sy - 52, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  render(ctx, w, h, timeSec) {
    this.resize(w, h);
    ctx.drawImage(this.cache, 0, 0);

    // Animated diagonal golden sunlight shafts from window
    const winX = w * 0.05;
    const winY = h * 0.09;
    ctx.save();
    const rayGrad = ctx.createLinearGradient(winX, winY, w * 0.56, h * 0.86);
    rayGrad.addColorStop(0, "rgba(255, 226, 156, 0.14)");
    rayGrad.addColorStop(0.55, "rgba(255, 204, 124, 0.055)");
    rayGrad.addColorStop(1, "rgba(255, 200, 120, 0)");
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(winX, winY);
    ctx.lineTo(winX + Math.min(240, w * 0.19), winY);
    ctx.lineTo(w * 0.66, h);
    ctx.lineTo(w * 0.22, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Cinematic cool starlight / moonlight volumetric shafts from grand observatory dome
    const domeCx = w * 0.5;
    const domeTopY = h * 0.04;
    const shimmer = 0.85 + Math.sin(timeSec * 0.7) * 0.15;
    ctx.save();
    const moonGrad = ctx.createLinearGradient(domeCx, domeTopY, domeCx, h * 0.78);
    moonGrad.addColorStop(0, `rgba(170, 205, 255, ${(0.13 * shimmer).toFixed(3)})`);
    moonGrad.addColorStop(0.45, `rgba(145, 185, 240, ${(0.055 * shimmer).toFixed(3)})`);
    moonGrad.addColorStop(1, "rgba(120, 160, 220, 0)");
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.moveTo(domeCx - Math.min(120, w * 0.12), domeTopY);
    ctx.lineTo(domeCx + Math.min(120, w * 0.12), domeTopY);
    ctx.lineTo(domeCx + Math.min(340, w * 0.32), h * 0.82);
    ctx.lineTo(domeCx - Math.min(340, w * 0.32), h * 0.82);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Gently swaying overhead brass pendant lamp
    const sway = Math.sin(timeSec * 0.55) * 4.5;
    const lx = w * 0.5 + sway;
    const ly = h * 0.115;

    ctx.save();
    // Lamp cone light
    const cone = ctx.createRadialGradient(lx, ly + 12, 10, lx, ly + 230, Math.max(w * 0.42, 340));
    cone.addColorStop(0, "rgba(255, 224, 150, 0.26)");
    cone.addColorStop(0.5, "rgba(255, 192, 104, 0.08)");
    cone.addColorStop(1, "rgba(255, 180, 90, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(lx - 26, ly + 16);
    ctx.lineTo(lx + 26, ly + 16);
    ctx.lineTo(lx + w * 0.42, h);
    ctx.lineTo(lx - w * 0.42, h);
    ctx.closePath();
    ctx.fill();

    // Cord
    ctx.strokeStyle = "#1c120b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 0);
    ctx.lineTo(lx, ly - 16);
    ctx.stroke();

    // Brass shade
    const shadeGrad = ctx.createLinearGradient(lx - 38, ly - 16, lx + 38, ly + 18);
    shadeGrad.addColorStop(0, "#7c5420");
    shadeGrad.addColorStop(0.45, "#e6be6c");
    shadeGrad.addColorStop(1, "#5c3b13");
    ctx.fillStyle = shadeGrad;
    ctx.beginPath();
    ctx.moveTo(lx - 12, ly - 16);
    ctx.lineTo(lx + 12, ly - 16);
    ctx.lineTo(lx + 38, ly + 14);
    ctx.lineTo(lx - 38, ly + 14);
    ctx.closePath();
    ctx.fill();

    // Warm filament bulb glow
    ctx.fillStyle = "#fff4cf";
    ctx.beginPath();
    ctx.ellipse(lx, ly + 14, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Floating illuminated sawdust motes
    ctx.save();
    for (const m of this.motes) {
      const mx = ((m.x + timeSec * m.vx) % 1) * w;
      const my = ((m.y + timeSec * m.vy + Math.sin(timeSec * 0.8 + m.phase) * 0.01 + 1) % 1) * h;
      const twinkle = 0.72 + Math.sin(timeSec * 1.9 + m.phase) * 0.28;
      ctx.fillStyle = `rgba(255, 228, 166, ${(m.alpha * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

window.WorkshopBackground = WorkshopBackground;
