/**
 * AuraFX - High-Performance Animated Background Library
 * Version: 1.0.0
 * Author: AuraFX Studio
 * License: MIT
 */
class AuraFX {
  constructor(selector, options = {}) {
    this.container = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (!this.container) {
      throw new Error(`AuraFX: Container "${selector}" not found.`);
    }

    // Merge user options with intelligent defaults
    this.options = {
      preset: options.preset || 'constellation', // 10 presets available
      colors: options.colors || ['#6366f1', '#ec4899', '#06b6d4'],
      backgroundColor: options.backgroundColor || '#020617',
      count: options.count !== undefined ? options.count : 75,
      speed: options.speed !== undefined ? options.speed : 1.2,
      glowIntensity: options.glowIntensity !== undefined ? options.glowIntensity : 15,
      connectDistance: options.connectDistance !== undefined ? options.connectDistance : 130,
      mouseInteraction: options.mouseInteraction || 'connect', // 'connect' | 'repel' | 'attract' | 'none'
      mouseRadius: options.mouseRadius || 160,
    };

    // Internal state
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.elements = [];
    this.animationFrameId = null;
    this.isPaused = false;
    this.tick = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Pointer tracking
    this.mouse = {
      x: null,
      y: null,
      targetX: null,
      targetY: null,
      active: false,
    };

    this._init();
  }

  _init() {
    const computedStyle = window.getComputedStyle(this.container);
    if (computedStyle.position === 'static') {
      this.container.style.position = 'relative';
    }
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.container.appendChild(this.canvas);

    this._bindEvents();
    this.resize();
    this._buildScene();
    this._loop();
  }

  _bindEvents() {
    this._onResize = () => {
      this.resize();
      if (['cyberWaves', 'matrixRain', 'hexGrid', 'dnaHelix'].includes(this.options.preset)) {
        this._buildScene();
      }
    };

    this._onPointerMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      this.mouse.targetX = clientX - rect.left;
      this.mouse.targetY = clientY - rect.top;
      this.mouse.active = true;
    };

    this._onPointerLeave = () => {
      this.mouse.active = false;
      this.mouse.targetX = null;
      this.mouse.targetY = null;
    };

    window.addEventListener('resize', this._onResize);
    window.addEventListener('mousemove', this._onPointerMove, { passive: true });
    window.addEventListener('touchmove', this._onPointerMove, { passive: true });
    window.addEventListener('mouseleave', this._onPointerLeave);
    window.addEventListener('touchend', this._onPointerLeave);
  }

  resize() {
    const rect = this.container.getBoundingClientRect();
    this.width = rect.width || window.innerWidth;
    this.height = rect.height || window.innerHeight;
    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  _randomColor() {
    const palette = this.options.colors;
    return palette[Math.floor(Math.random() * palette.length)];
  }

  _hexToRgba(hex, alpha = 1) {
    let clean = hex.replace('#', '');
    if (clean.length === 3) {
      clean = clean.split('').map((c) => c + c).join('');
    }
    const num = parseInt(clean, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  _buildScene() {
    this.elements = [];
    const { preset, count } = this.options;

    if (preset === 'constellation') {
      for (let i = 0; i < count; i++) {
        this.elements.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.4,
          baseRadius: Math.random() * 2.5 + 1.5,
          pulseOffset: Math.random() * Math.PI * 2,
          color: this._randomColor(),
        });
      }
    } else if (preset === 'auroraOrbs') {
      const orbCount = Math.max(5, Math.min(24, Math.floor(count / 5)));
      for (let i = 0; i < orbCount; i++) {
        this.elements.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: (Math.random() - 0.5) * 0.9,
          vy: (Math.random() - 0.5) * 0.9,
          radius: Math.random() * 140 + 90,
          color: this._randomColor(),
          phase: Math.random() * Math.PI * 2,
        });
      }
    } else if (preset === 'cyberWaves') {
      const waveCount = Math.max(3, Math.min(14, Math.floor(count / 12)));
      for (let i = 0; i < waveCount; i++) {
        this.elements.push({
          amplitude: 35 + i * 14,
          frequency: 0.004 + i * 0.0012,
          phase: (i * Math.PI) / 3,
          speedFactor: 0.015 + i * 0.004,
          yOffset: this.height * 0.5 + (i - waveCount / 2) * 22,
          color: this.options.colors[i % this.options.colors.length],
          lineWidth: Math.max(1.5, 3.5 - i * 0.2),
        });
      }
    } else if (preset === 'starfieldWarp') {
      const starCount = Math.max(50, count * 2);
      for (let i = 0; i < starCount; i++) {
        this.elements.push({
          x: (Math.random() - 0.5) * this.width * 2,
          y: (Math.random() - 0.5) * this.height * 2,
          z: Math.random() * this.width,
          pz: 0,
          color: this._randomColor(),
        });
      }
    } else if (preset === 'matrixRain') {
      const fontSize = 16;
      const cols = Math.ceil(this.width / fontSize);
      const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
      for (let i = 0; i < cols; i++) {
        this.elements.push({
          x: i * fontSize,
          y: Math.random() * -this.height,
          speed: Math.random() * 4 + 2,
          fontSize,
          length: Math.floor(Math.random() * 14 + 8),
          chars: Array.from({ length: 24 }, () => chars[Math.floor(Math.random() * chars.length)]),
          color: this._randomColor(),
        });
      }
    } else if (preset === 'fireflies') {
      const flyCount = Math.max(20, Math.floor(count * 0.9));
      for (let i = 0; i < flyCount; i++) {
        this.elements.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          angle: Math.random() * Math.PI * 2,
          turnSpeed: (Math.random() - 0.5) * 0.06,
          baseSpeed: Math.random() * 0.8 + 0.4,
          radius: Math.random() * 3 + 1.5,
          pulsePhase: Math.random() * Math.PI * 2,
          pulseRate: Math.random() * 0.04 + 0.02,
          color: this._randomColor(),
        });
      }
    } else if (preset === 'hexGrid') {
      const hexRadius = Math.max(24, 52 - Math.floor(count / 6));
      const hexWidth = Math.sqrt(3) * hexRadius;
      const hexHeight = 1.5 * hexRadius;
      const cols = Math.ceil(this.width / hexWidth) + 2;
      const rows = Math.ceil(this.height / hexHeight) + 2;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * hexWidth + (row % 2 === 1 ? hexWidth / 2 : 0);
          const y = row * hexHeight;
          this.elements.push({
            x,
            y,
            radius: hexRadius - 2,
            phase: (col * 0.35 + row * 0.35),
            color: this.options.colors[(col + row) % this.options.colors.length],
          });
        }
      }
    } else if (preset === 'geometricBokeh') {
      const shapeCount = Math.max(12, Math.floor(count / 2.2));
      const types = ['triangle', 'hexagon', 'ring', 'diamond'];
      for (let i = 0; i < shapeCount; i++) {
        this.elements.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: (Math.random() - 0.5) * 0.8,
          vy: (Math.random() - 0.5) * 0.8,
          size: Math.random() * 26 + 12,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.025,
          depth: Math.random() * 0.7 + 0.3,
          type: types[i % types.length],
          filled: i % 3 === 0,
          color: this._randomColor(),
        });
      }
    } else if (preset === 'pulseRings') {
      const ringCount = Math.max(6, Math.min(25, Math.floor(count / 5)));
      for (let i = 0; i < ringCount; i++) {
        this.elements.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          radius: (i / ringCount) * 260,
          maxRadius: Math.random() * 160 + 180,
          growth: Math.random() * 1.1 + 0.6,
          color: this._randomColor(),
        });
      }
    } else if (preset === 'dnaHelix') {
      const nodes = Math.max(24, Math.min(80, Math.floor(count * 0.7)));
      for (let i = 0; i < nodes; i++) {
        this.elements.push({
          ratio: i / nodes,
          colorA: this.options.colors[0],
          colorB: this.options.colors[1 % this.options.colors.length],
          bridgeColor: this.options.colors[2 % this.options.colors.length],
        });
      }
    }
  }

  _updateMouseSmoothing() {
    if (this.mouse.active && this.mouse.targetX !== null) {
      if (this.mouse.x === null) {
        this.mouse.x = this.mouse.targetX;
        this.mouse.y = this.mouse.targetY;
      } else {
        this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.15;
        this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.15;
      }
    } else {
      this.mouse.x = null;
      this.mouse.y = null;
    }
  }

  _renderConstellation() {
    const { speed, glowIntensity, connectDistance, mouseInteraction, mouseRadius } = this.options;
    const ctx = this.ctx;

    ctx.save();
    ctx.shadowBlur = glowIntensity;

    for (let i = 0; i < this.elements.length; i++) {
      const p = this.elements[i];

      p.x += p.vx * speed;
      p.y += p.vy * speed;

      if (p.x < 0) { p.x = 0; p.vx *= -1; }
      if (p.x > this.width) { p.x = this.width; p.vx *= -1; }
      if (p.y < 0) { p.y = 0; p.vy *= -1; }
      if (p.y > this.height) { p.y = this.height; p.vy *= -1; }

      if (this.mouse.x !== null && mouseInteraction !== 'none') {
        const dx = this.mouse.x - p.x;
        const dy = this.mouse.y - p.y;
        const dist = Math.hypot(dx, dy);

        if (dist < mouseRadius && dist > 0.1) {
          const force = (mouseRadius - dist) / mouseRadius;
          if (mouseInteraction === 'repel') {
            p.x -= (dx / dist) * force * 4 * speed;
            p.y -= (dy / dist) * force * 4 * speed;
          } else if (mouseInteraction === 'attract') {
            p.x += (dx / dist) * force * 2.5 * speed;
            p.y += (dy / dist) * force * 2.5 * speed;
          } else if (mouseInteraction === 'connect') {
            ctx.beginPath();
            ctx.strokeStyle = this._hexToRgba(p.color, force * 0.75);
            ctx.lineWidth = 1.2;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(this.mouse.x, this.mouse.y);
            ctx.stroke();
          }
        }
      }

      const radius = p.baseRadius + Math.sin(this.tick * 0.05 + p.pulseOffset) * 0.7;

      ctx.beginPath();
      ctx.shadowColor = p.color;
      ctx.fillStyle = p.color;
      ctx.arc(p.x, p.y, Math.max(0.8, radius), 0, Math.PI * 2);
      ctx.fill();

      for (let j = i + 1; j < this.elements.length; j++) {
        const p2 = this.elements[j];
        const dist = Math.hypot(p.x - p2.x, p.y - p2.y);

        if (dist < connectDistance) {
          const alpha = (1 - dist / connectDistance) * 0.6;
          const grad = ctx.createLinearGradient(p.x, p.y, p2.x, p2.y);
          grad.addColorStop(0, this._hexToRgba(p.color, alpha));
          grad.addColorStop(1, this._hexToRgba(p2.color, alpha));

          ctx.beginPath();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
          ctx.shadowBlur = glowIntensity;
        }
      }
    }
    ctx.restore();
  }

  _renderAuroraOrbs() {
    const { speed, glowIntensity, mouseInteraction } = this.options;
    const ctx = this.ctx;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    this.elements.forEach((orb) => {
      orb.x += orb.vx * speed;
      orb.y += orb.vy * speed;
      orb.phase += 0.015 * speed;

      if (orb.x < -orb.radius) orb.x = this.width + orb.radius;
      if (orb.x > this.width + orb.radius) orb.x = -orb.radius;
      if (orb.y < -orb.radius) orb.y = this.height + orb.radius;
      if (orb.y > this.height + orb.radius) orb.y = -orb.radius;

      if (this.mouse.x !== null && mouseInteraction !== 'none') {
        const dx = this.mouse.x - orb.x;
        const dy = this.mouse.y - orb.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 300 && dist > 1) {
          const dir = mouseInteraction === 'repel' ? -1 : 1;
          orb.x += (dx / dist) * dir * 1.2 * speed;
          orb.y += (dy / dist) * dir * 1.2 * speed;
        }
      }

      const dynamicRadius = orb.radius + Math.sin(orb.phase) * 20 + glowIntensity * 1.5;
      const gradient = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, dynamicRadius);
      gradient.addColorStop(0, this._hexToRgba(orb.color, 0.55));
      gradient.addColorStop(0.5, this._hexToRgba(orb.color, 0.2));
      gradient.addColorStop(1, this._hexToRgba(orb.color, 0));

      ctx.beginPath();
      ctx.fillStyle = gradient;
      ctx.arc(orb.x, orb.y, dynamicRadius, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  _renderCyberWaves() {
    const { speed, glowIntensity, mouseInteraction } = this.options;
    const ctx = this.ctx;

    ctx.save();
    ctx.shadowBlur = glowIntensity;

    const mouseInfluenceY = this.mouse.y !== null && mouseInteraction !== 'none'
      ? (this.mouse.y - this.height / 2) * (mouseInteraction === 'repel' ? -0.25 : 0.25)
      : 0;

    this.elements.forEach((wave) => {
      wave.phase += wave.speedFactor * speed;
      ctx.beginPath();
      ctx.shadowColor = wave.color;
      ctx.strokeStyle = this._hexToRgba(wave.color, 0.85);
      ctx.lineWidth = wave.lineWidth;

      for (let x = 0; x <= this.width; x += 8) {
        const distFromCenter = 1 - Math.abs(x - this.width / 2) / (this.width / 2);
        const y =
          wave.yOffset +
          mouseInfluenceY * distFromCenter +
          Math.sin(x * wave.frequency + wave.phase) * wave.amplitude * distFromCenter +
          Math.cos(x * wave.frequency * 0.5 - wave.phase * 0.8) * (wave.amplitude * 0.4);

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });

    ctx.restore();
  }

  _renderStarfieldWarp() {
    const { speed, glowIntensity, mouseInteraction } = this.options;
    const ctx = this.ctx;

    const centerX = this.mouse.x !== null && mouseInteraction !== 'none'
      ? this.width / 2 + (this.mouse.x - this.width / 2) * (mouseInteraction === 'repel' ? -0.35 : 0.35)
      : this.width / 2;
    const centerY = this.mouse.y !== null && mouseInteraction !== 'none'
      ? this.height / 2 + (this.mouse.y - this.height / 2) * (mouseInteraction === 'repel' ? -0.35 : 0.35)
      : this.height / 2;

    ctx.save();
    ctx.shadowBlur = glowIntensity * 0.7;

    const warpSpeed = speed * 9;

    this.elements.forEach((star) => {
      star.pz = star.z;
      star.z -= warpSpeed;

      if (star.z <= 1) {
        star.x = (Math.random() - 0.5) * this.width * 2;
        star.y = (Math.random() - 0.5) * this.height * 2;
        star.z = this.width;
        star.pz = star.z;
      }

      const sx = (star.x / star.z) * (this.width / 2) + centerX;
      const sy = (star.y / star.z) * (this.height / 2) + centerY;
      const px = (star.x / star.pz) * (this.width / 2) + centerX;
      const py = (star.y / star.pz) * (this.height / 2) + centerY;

      const size = Math.max(0.5, (1 - star.z / this.width) * 3.2);
      const alpha = Math.min(1, (1 - star.z / this.width) * 1.3);

      ctx.beginPath();
      ctx.shadowColor = star.color;
      ctx.strokeStyle = this._hexToRgba(star.color, alpha);
      ctx.lineWidth = size;
      ctx.lineCap = 'round';
      ctx.moveTo(px, py);
      ctx.lineTo(sx, sy);
      ctx.stroke();
    });

    ctx.restore();
  }

  _renderMatrixRain() {
    const { speed, glowIntensity, mouseInteraction, mouseRadius } = this.options;
    const ctx = this.ctx;

    ctx.save();
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';

    this.elements.forEach((col) => {
      col.y += col.speed * speed * 1.6;
      if (col.y - col.length * col.fontSize > this.height) {
        col.y = Math.random() * -120;
        col.color = this._randomColor();
      }

      if (this.tick % 4 === 0) {
        const idx = Math.floor(Math.random() * col.chars.length);
        const pool = '01アイウエオカキクケコサシスセソタチツテトナニヌネノ';
        col.chars[idx] = pool[Math.floor(Math.random() * pool.length)];
      }

      for (let i = 0; i < col.length; i++) {
        const charY = col.y - i * col.fontSize;
        if (charY < -20 || charY > this.height + 20) continue;

        let charX = col.x + col.fontSize / 2;
        const alpha = (1 - i / col.length) * 0.9;
        let isHighlighted = i === 0;

        if (this.mouse.x !== null && mouseInteraction !== 'none') {
          const dx = charX - this.mouse.x;
          const dy = charY - this.mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < mouseRadius && dist > 1) {
            const force = (mouseRadius - dist) / mouseRadius;
            if (mouseInteraction === 'repel') charX += (dx / dist) * force * 24;
            else if (mouseInteraction === 'attract') charX -= (dx / dist) * force * 18;
            else if (mouseInteraction === 'connect') isHighlighted = true;
          }
        }

        ctx.shadowBlur = isHighlighted ? glowIntensity + 6 : 0;
        ctx.shadowColor = col.color;
        ctx.fillStyle = isHighlighted ? '#ffffff' : this._hexToRgba(col.color, alpha);
        ctx.fillText(col.chars[i % col.chars.length], charX, charY);
      }
    });

    ctx.restore();
  }

  _renderFireflies() {
    const { speed, glowIntensity, mouseInteraction, mouseRadius } = this.options;
    const ctx = this.ctx;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    this.elements.forEach((fly) => {
      fly.angle += fly.turnSpeed * speed + (Math.random() - 0.5) * 0.08;
      fly.pulsePhase += fly.pulseRate * speed;

      fly.x += Math.cos(fly.angle) * fly.baseSpeed * speed;
      fly.y += Math.sin(fly.angle) * fly.baseSpeed * speed;

      if (fly.x < -20) fly.x = this.width + 20;
      if (fly.x > this.width + 20) fly.x = -20;
      if (fly.y < -20) fly.y = this.height + 20;
      if (fly.y > this.height + 20) fly.y = -20;

      if (this.mouse.x !== null && mouseInteraction !== 'none') {
        const dx = this.mouse.x - fly.x;
        const dy = this.mouse.y - fly.y;
        const dist = Math.hypot(dx, dy);
        if (dist < mouseRadius * 1.4 && dist > 2) {
          const factor = (1 - dist / (mouseRadius * 1.4)) * 2.2 * speed;
          const dir = mouseInteraction === 'repel' ? -1 : 1;
          fly.x += (dx / dist) * factor * dir;
          fly.y += (dy / dist) * factor * dir;
        }
      }

      const pulse = 0.35 + (Math.sin(fly.pulsePhase) + 1) * 0.325;
      const haloRadius = fly.radius * 4 + glowIntensity * 0.6;

      const grad = ctx.createRadialGradient(fly.x, fly.y, 0, fly.x, fly.y, haloRadius);
      grad.addColorStop(0, this._hexToRgba('#ffffff', pulse));
      grad.addColorStop(0.3, this._hexToRgba(fly.color, pulse * 0.8));
      grad.addColorStop(1, this._hexToRgba(fly.color, 0));

      ctx.beginPath();
      ctx.fillStyle = grad;
      ctx.arc(fly.x, fly.y, haloRadius, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  _renderHexGrid() {
    const { speed, glowIntensity, mouseInteraction, mouseRadius } = this.options;
    const ctx = this.ctx;

    ctx.save();

    this.elements.forEach((hex) => {
      const wave = (Math.sin(this.tick * 0.03 * speed + hex.phase) + 1) * 0.5;
      let hoverBoost = 0;

      if (this.mouse.x !== null && mouseInteraction !== 'none') {
        const dist = Math.hypot(this.mouse.x - hex.x, this.mouse.y - hex.y);
        if (dist < mouseRadius * 1.3) {
          hoverBoost = (1 - dist / (mouseRadius * 1.3));
          if (mouseInteraction === 'repel') hoverBoost = -hoverBoost * 0.3;
        }
      }

      const intensity = Math.max(0.06, Math.min(1, wave * 0.25 + hoverBoost * 0.85));

      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const px = hex.x + hex.radius * Math.cos(angle);
        const py = hex.y + hex.radius * Math.sin(angle);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      ctx.shadowBlur = hoverBoost > 0.2 ? glowIntensity : 0;
      ctx.shadowColor = hex.color;
      ctx.strokeStyle = this._hexToRgba(hex.color, intensity);
      ctx.lineWidth = hoverBoost > 0.2 ? 1.8 : 1;
      ctx.stroke();

      if (hoverBoost > 0.15) {
        ctx.fillStyle = this._hexToRgba(hex.color, hoverBoost * 0.22);
        ctx.fill();
      }
    });

    ctx.restore();
  }

  _renderGeometricBokeh() {
    const { speed, glowIntensity, mouseInteraction } = this.options;
    const ctx = this.ctx;

    ctx.save();
    ctx.shadowBlur = glowIntensity;

    const offsetX = this.mouse.x !== null && mouseInteraction !== 'none'
      ? (this.mouse.x - this.width / 2) * (mouseInteraction === 'repel' ? -0.06 : 0.06)
      : 0;
    const offsetY = this.mouse.y !== null && mouseInteraction !== 'none'
      ? (this.mouse.y - this.height / 2) * (mouseInteraction === 'repel' ? -0.06 : 0.06)
      : 0;

    this.elements.forEach((shape) => {
      shape.x += shape.vx * speed;
      shape.y += shape.vy * speed;
      shape.rotation += shape.rotSpeed * speed;

      if (shape.x < -50) shape.x = this.width + 50;
      if (shape.x > this.width + 50) shape.x = -50;
      if (shape.y < -50) shape.y = this.height + 50;
      if (shape.y > this.height + 50) shape.y = -50;

      const drawX = shape.x + offsetX * shape.depth * 3;
      const drawY = shape.y + offsetY * shape.depth * 3;

      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.rotate(shape.rotation);
      ctx.shadowColor = shape.color;
      ctx.strokeStyle = this._hexToRgba(shape.color, 0.7);
      ctx.fillStyle = this._hexToRgba(shape.color, 0.14);
      ctx.lineWidth = 1.8;

      ctx.beginPath();
      if (shape.type === 'ring') {
        ctx.arc(0, 0, shape.size * 0.7, 0, Math.PI * 2);
      } else {
        const sides = shape.type === 'triangle' ? 3 : shape.type === 'diamond' ? 4 : 6;
        for (let i = 0; i < sides; i++) {
          const a = (Math.PI * 2 * i) / sides;
          const px = Math.cos(a) * shape.size;
          const py = Math.sin(a) * shape.size;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      }

      if (shape.filled && shape.type !== 'ring') ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    ctx.restore();
  }

  _renderPulseRings() {
    const { speed, glowIntensity, mouseInteraction } = this.options;
    const ctx = this.ctx;

    ctx.save();
    ctx.shadowBlur = glowIntensity;

    this.elements.forEach((ring) => {
      ring.radius += ring.growth * speed * 1.4;
      if (ring.radius >= ring.maxRadius) {
        ring.radius = 0;
        if (this.mouse.x !== null && mouseInteraction !== 'none' && Math.random() > 0.35) {
          ring.x = this.mouse.x + (Math.random() - 0.5) * 60;
          ring.y = this.mouse.y + (Math.random() - 0.5) * 60;
        } else {
          ring.x = Math.random() * this.width;
          ring.y = Math.random() * this.height;
        }
        ring.color = this._randomColor();
      }

      const alpha = (1 - ring.radius / ring.maxRadius) * 0.75;
      ctx.beginPath();
      ctx.shadowColor = ring.color;
      ctx.strokeStyle = this._hexToRgba(ring.color, alpha);
      ctx.lineWidth = Math.max(0.8, (1 - ring.radius / ring.maxRadius) * 3);
      ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.restore();
  }

  _renderDnaHelix() {
    const { speed, glowIntensity, mouseInteraction } = this.options;
    const ctx = this.ctx;

    ctx.save();
    ctx.shadowBlur = glowIntensity;

    const baseAmplitude = Math.min(this.height * 0.24, 135);
    const mouseShift = this.mouse.y !== null && mouseInteraction !== 'none'
      ? (this.mouse.y - this.height / 2) * (mouseInteraction === 'repel' ? -0.25 : 0.25)
      : 0;
    const phaseShift = this.mouse.x !== null && mouseInteraction !== 'none'
      ? (this.mouse.x / this.width) * Math.PI * 2
      : 0;

    this.elements.forEach((node) => {
      const x = this.width * 0.08 + node.ratio * (this.width * 0.84);
      const angle = node.ratio * Math.PI * 4 + this.tick * 0.03 * speed + phaseShift;

      const y1 = this.height / 2 + mouseShift + Math.sin(angle) * baseAmplitude;
      const y2 = this.height / 2 + mouseShift + Math.sin(angle + Math.PI) * baseAmplitude;

      const z1 = Math.cos(angle);
      const z2 = Math.cos(angle + Math.PI);

      ctx.beginPath();
      ctx.strokeStyle = this._hexToRgba(node.bridgeColor, 0.28);
      ctx.lineWidth = 1.2;
      ctx.moveTo(x, y1);
      ctx.lineTo(x, y2);
      ctx.stroke();

      const r1 = Math.max(2, (z1 + 1.6) * 2.6);
      ctx.beginPath();
      ctx.shadowColor = node.colorA;
      ctx.fillStyle = this._hexToRgba(node.colorA, 0.45 + (z1 + 1) * 0.27);
      ctx.arc(x, y1, r1, 0, Math.PI * 2);
      ctx.fill();

      const r2 = Math.max(2, (z2 + 1.6) * 2.6);
      ctx.beginPath();
      ctx.shadowColor = node.colorB;
      ctx.fillStyle = this._hexToRgba(node.colorB, 0.45 + (z2 + 1) * 0.27);
      ctx.arc(x, y2, r2, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  _loop() {
    if (this.isPaused) return;

    this.tick++;
    this._updateMouseSmoothing();

    this.ctx.fillStyle = this.options.backgroundColor;
    this.ctx.fillRect(0, 0, this.width, this.height);

    switch (this.options.preset) {
      case 'auroraOrbs':
        this._renderAuroraOrbs();
        break;
      case 'cyberWaves':
        this._renderCyberWaves();
        break;
      case 'starfieldWarp':
        this._renderStarfieldWarp();
        break;
      case 'matrixRain':
        this._renderMatrixRain();
        break;
      case 'fireflies':
        this._renderFireflies();
        break;
      case 'hexGrid':
        this._renderHexGrid();
        break;
      case 'geometricBokeh':
        this._renderGeometricBokeh();
        break;
      case 'pulseRings':
        this._renderPulseRings();
        break;
      case 'dnaHelix':
        this._renderDnaHelix();
        break;
      case 'constellation':
      default:
        this._renderConstellation();
        break;
    }

    this.animationFrameId = requestAnimationFrame(() => this._loop());
  }

  setPreset(presetName) {
    this.options.preset = presetName;
    this._buildScene();
  }

  updateOptions(newOptions = {}) {
    const needsRebuild =
      newOptions.preset !== undefined ||
      newOptions.count !== undefined ||
      newOptions.colors !== undefined;

    Object.assign(this.options, newOptions);

    if (needsRebuild) {
      this._buildScene();
    }
  }

  pause() {
    this.isPaused = true;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  resume() {
    if (!this.isPaused) return;
    this.isPaused = false;
    this._loop();
  }

  destroy() {
    this.pause();
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('mousemove', this._onPointerMove);
    window.removeEventListener('touchmove', this._onPointerMove);
    window.removeEventListener('mouseleave', this._onPointerLeave);
    window.removeEventListener('touchend', this._onPointerLeave);
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}