// Evil Tower — renderer; executed only inside the game iframe.
window.EvilTowerSource.definePart("renderer", function () {
    /* ==================== [MODULE 8: DARK FANTASY ARENA RENDERER] ==================== */
    EvilTowerModules.Renderer = (() => {
      const { Data } = EvilTowerModules;

      class ArenaRenderer {
        constructor(canvas) {
          this.canvas = canvas;
          this.ctx = canvas.getContext('2d');
          this.width = 800;
          this.height = 600;
          this.scale = 1;
          this.centerX = 400;
          this.centerY = 300;
          this.weatherParticles = [];
          this.ambientMotes = [];
          this.glowCache = new Map();
          this.beamPaths = new WeakMap();
          this.visualActors = new WeakMap();
          this.trails = new WeakMap();
          this.lastBattle = null;
          this.lastVisualTime = 0;
          this.visualDt = 0;
          this.lastEnemies = new Map();
          this.departures = [];
          this.magePose = 0;
          for (let i = 0; i < 65; i++) {
            this.weatherParticles.push({
              x: (Math.random() - 0.5) * 560,
              y: (Math.random() - 0.5) * 420,
              spd: 25 + Math.random() * 55,
              size: 1 + Math.random() * 2.2
            });
          }
          for (let i = 0; i < 52; i++) {
            this.ambientMotes.push({
              x: (Math.random() - 0.5) * 760,
              y: (Math.random() - 0.5) * 560,
              size: 0.7 + Math.random() * 2.1,
              drift: 0.15 + Math.random() * 1.1,
              phase: Math.random() * Math.PI * 2,
              alpha: 0.08 + Math.random() * 0.22
            });
          }
          this.resize();
        }

        resize() {
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const rect = this.canvas.getBoundingClientRect();
          this.width = Math.max(320, rect.width || window.innerWidth);
          this.height = Math.max(240, rect.height || window.innerHeight);
          this.canvas.width = Math.floor(this.width * dpr);
          this.canvas.height = Math.floor(this.height * dpr);
          this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          const baseW = 500;
          const baseH = 420;
          this.scale = Math.max(0.75, Math.min(this.width / baseW, this.height / baseH) * 1.15);
          this.centerX = this.width * 0.5;
          this.centerY = this.height * 0.51;
        }

        screenToWorld(clientX, clientY) {
          const rect = this.canvas.getBoundingClientRect();
          const sx = clientX - rect.left;
          const sy = clientY - rect.top;
          return {
            x: (sx - this.centerX) / this.scale,
            y: (sy - this.centerY) / this.scale
          };
        }

        render(battle, previewBiome, state, dt = 0.016) {
          const ctx = this.ctx;
          const biome = battle ? battle.biome : (previewBiome || Data.BIOMES[0]);
          const t = battle ? battle.timeElapsed : (performance.now() * 0.001);

          if (this.lastBattle !== battle) {
            this.lastBattle = battle;
            this.lastVisualTime = t;
            this.visualActors = new WeakMap();
            this.trails = new WeakMap();
            this.lastEnemies.clear();
            this.departures.length = 0;
            this.magePose = 0;
          }
          this.visualDt = Math.max(0, Math.min(.12, t - this.lastVisualTime));
          this.lastVisualTime = t;
          ctx.save();
          this._drawBackdrop(ctx, biome, t);

          // Camera shake
          let shakeX = 0, shakeY = 0;
          if (battle && battle.cameraShake > 0) {
            shakeX = Math.sin(t * 67) * 7 * battle.cameraShake;
            shakeY = Math.sin(t * 89 + 1.2) * 7 * battle.cameraShake;
          }

          ctx.translate(this.centerX + shakeX, this.centerY + shakeY);
          ctx.scale(this.scale, this.scale);

          // Arena Courtyard Rings
          this._drawArenaGround(ctx, biome, t);
          this._drawMatrixRain(ctx, t);
          this._glow(ctx, 0, 0, 115, biome.accent || '#b86bff', 0.075 + Math.sin(t * 1.3) * 0.025);

          if (battle) {
            // Decals
            for (const d of battle.decals) {
              ctx.save();
              ctx.globalAlpha = Math.max(0, (d.life / d.maxLife) * 0.45);
              this._glow(ctx, d.x, d.y, d.r * 1.5, d.color, 0.65);
              const scorch = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r);
              scorch.addColorStop(0, '#120b0d'); scorch.addColorStop(.65, d.color); scorch.addColorStop(1, 'transparent');
              ctx.fillStyle = scorch;
              ctx.beginPath();
              ctx.ellipse(d.x, d.y, d.r, d.r * 0.72, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }

            // Arena Traps
            for (const tr of battle.arenaTraps) {
              ctx.save();
              const pulse = 0.85 + Math.sin(t * 6) * 0.15;
              this._glow(ctx, tr.x, tr.y, tr.radius * 1.25, tr.color, 0.22 * pulse);
              ctx.strokeStyle = tr.color;
              ctx.lineWidth = 1.6;
              ctx.setLineDash([4, 3]);
              ctx.beginPath();
              ctx.ellipse(tr.x, tr.y, tr.radius * pulse, tr.radius * 0.72 * pulse, 0, 0, Math.PI * 2);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.font = '14px sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(tr.icon, tr.x, tr.y);
              ctx.restore();
            }

            // Interactive Arena Anomaly
            if (battle.activeAnomaly) {
              this._drawAnomaly(ctx, battle.activeAnomaly, t);
            }

            // Orbit Rings
            const form = Data.ORBIT_FORMATIONS.find(f => f.id === battle.orbitFormation) || Data.ORBIT_FORMATIONS[0];
            ctx.save();
            ctx.strokeStyle = 'rgba(255,255,255,0.08)';
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 5]);
            ctx.beginPath();
            ctx.ellipse(0, -16, form.innerR, form.innerR * 0.74, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(0, -16, form.outerR, form.outerR * 0.74, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // Dark Citadel Tower & Murdolf
          this._drawCitadelTower(ctx, battle, state, t, this.visualDt);

          if (battle) {
            // Summons
            for (const s of battle.summons) {
              this._drawSummon(ctx, s, t);
            }

            // Familiar
            this._drawFamiliar(ctx, battle.familiar, t);

            // Orbiting Modules
            for (const mod of battle.modules) {
              this._drawOrbitModule(ctx, battle, mod, t);
            }

            this._drawDepartures(ctx, battle);
            // Enemies sorted by Y for isometric depth
            const sortedEnemies = [...battle.enemies].sort((a, b) => a.y - b.y);
            for (const e of sortedEnemies) {
              if (e.hp > 0) this._drawEnemy(ctx, e, t);
            }

            // Tactical Orbs
            for (const orb of battle.tacticalOrbs) {
              const bobY = Math.sin(orb.bob) * 3;
              ctx.save();
              this._glow(ctx, orb.x, orb.y + bobY, 20, orb.color, .8);
              ctx.fillStyle = orb.color + '44';
              ctx.beginPath();
              ctx.arc(orb.x, orb.y + bobY, 11, 0, Math.PI * 2);
              ctx.fill();
              ctx.font = '13px sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(orb.icon, orb.x, orb.y + bobY);
              ctx.restore();
            }

            // Projectiles: directional elemental trails with luminous cores.
            for (const p of battle.projectiles) this._drawProjectile(ctx, p, t);
            for (const b of battle.beams) this._drawBeam(ctx, b, t);
            for (const r of battle.rings) this._drawShockwave(ctx, r);
            for (const pt of battle.particles) this._drawParticle(ctx, pt);

            // Floating Combat Text
            for (const ft of battle.floatingTexts) {
              ctx.save();
              ctx.globalAlpha = Math.max(0, Math.min(1, ft.life * 1.4));
              ctx.font = 'bold 11px sans-serif';
              ctx.textAlign = 'center';
              ctx.fillStyle = '#000';
              ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
              ctx.fillStyle = ft.color || '#fff';
              ctx.fillText(ft.text, ft.x, ft.y);
              ctx.restore();
            }
          }

          // Dynamic Weather Overlay
          this._drawWeather(ctx, biome.weather, dt);

          ctx.restore();
        }

        _hexToRgb(color) {
          const hex = String(color || '#ffffff').trim();
          if (/^#[0-9a-f]{3}$/i.test(hex)) {
            return [...hex.slice(1)].map(c => parseInt(c + c, 16));
          }
          if (/^#[0-9a-f]{6}$/i.test(hex)) {
            return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
          }
          return [255, 255, 255];
        }

        _rgba(color, alpha = 1) {
          const [r, g, b] = this._hexToRgb(color);
          return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
        }

        _drawBackdrop(ctx, biome, t) {
          const accent = biome.accent || '#b86bff';
          const ground = biome.ground || '#1a281d';
          const skyGrad = ctx.createLinearGradient(0, 0, 0, this.height);
          skyGrad.addColorStop(0, '#03050b');
          skyGrad.addColorStop(0.28, '#08101a');
          skyGrad.addColorStop(0.68, ground);
          skyGrad.addColorStop(1, '#05070b');
          ctx.fillStyle = skyGrad;
          ctx.fillRect(0, 0, this.width, this.height);

          const horizon = ctx.createRadialGradient(this.centerX, this.centerY * 0.95, 24, this.centerX, this.centerY * 0.95, Math.max(this.width, this.height) * 0.68);
          horizon.addColorStop(0, this._rgba(accent, 0.22));
          horizon.addColorStop(0.45, this._rgba(ground, 0.12));
          horizon.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = horizon;
          ctx.fillRect(0, 0, this.width, this.height);

          // distant silhouette layers for landscape depth
          const layerBaseY = this.height * 0.43;
          const drawRidge = (baseY, amp, freq, alpha, colorShift = 0) => {
            ctx.beginPath();
            ctx.moveTo(0, this.height);
            ctx.lineTo(0, baseY);
            for (let x = 0; x <= this.width + 12; x += 18) {
              const y = baseY + Math.sin((x * 0.012 * freq) + t * 0.04 + colorShift) * amp + Math.cos((x * 0.022 * freq) + colorShift) * amp * 0.4;
              ctx.lineTo(x, y);
            }
            ctx.lineTo(this.width, this.height);
            ctx.closePath();
            ctx.fillStyle = this._rgba(ground, alpha);
            ctx.fill();
          };
          drawRidge(layerBaseY - 62, 9, 0.7, 0.24, 0.3);
          drawRidge(layerBaseY - 28, 13, 1.0, 0.38, 0.9);
          drawRidge(layerBaseY + 10, 18, 1.18, 0.56, 1.5);

          ctx.save();
          ctx.globalAlpha = 0.1;
          for (let i = 0; i < 3; i++) {
            const bandY = this.height * (0.22 + i * 0.16) + Math.sin(t * (0.18 + i * 0.05) + i) * 12;
            const grad = ctx.createLinearGradient(0, bandY, this.width, bandY + 40);
            grad.addColorStop(0, 'rgba(0,0,0,0)');
            grad.addColorStop(0.5, this._rgba(accent, 0.35 - i * 0.08));
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, bandY, this.width, 44);
          }
          ctx.restore();

          for (let i = 0; i < this.ambientMotes.length; i++) {
            const mote = this.ambientMotes[i];
            const x = this.centerX + mote.x + Math.sin(t * mote.drift + mote.phase) * 26;
            const y = this.centerY + mote.y * 0.8 + Math.cos(t * (mote.drift * 0.7) + mote.phase) * 16;
            const twinkle = (0.45 + 0.55 * Math.sin(t * (1.1 + mote.drift) + mote.phase)) * mote.alpha;
            ctx.fillStyle = this._rgba(i % 3 === 0 ? accent : '#dbe7ff', twinkle);
            ctx.beginPath();
            ctx.arc(x, y, mote.size, 0, Math.PI * 2);
            ctx.fill();
          }

          const vignette = ctx.createRadialGradient(this.centerX, this.centerY, Math.min(this.width, this.height) * 0.2, this.centerX, this.centerY, Math.max(this.width, this.height) * 0.7);
          vignette.addColorStop(0, 'rgba(0,0,0,0)');
          vignette.addColorStop(1, 'rgba(0,0,0,0.5)');
          ctx.fillStyle = vignette;
          ctx.fillRect(0, 0, this.width, this.height);
        }

        _drawMatrixRain(ctx, t) {
          // Screen-sized glyphs in world space; the arena is a hard exclusion zone.
          const scale = this.scale;
          const wx = this.width / scale + 20, wy = this.height / scale + 20;
          ctx.save();
          ctx.beginPath();
          ctx.rect(-wx, -wy, wx * 2, wy * 2);
          ctx.ellipse(0, 6, 234, 176, 0, 0, Math.PI * 2);
          ctx.clip('evenodd');
          ctx.scale(1 / scale, 1 / scale);
          const left = -this.centerX, top = -this.centerY;
          const glyphs = '01:¦+<>アイウエオカキクケコ';
          const spacing = 26, cell = 14;
          const cols = Math.ceil(this.width / spacing) + 1;
          const reduced = this.matrixReducedMotion ?? (this.matrixReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches);
          const time = reduced ? 0 : t;
          ctx.font = '12px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          // Deterministic patterns; no combat RNG, no state changes.
          for (let i = 0; i < cols; i++) {
            const x = left + 10 + i * spacing;
            const n = 8 + (i * 7 % 8);
            const travel = this.height + n * cell + 24;
            const speed = 42 + (i * 17 % 67);
            const head = top + ((time * speed + i * 173.71) % travel) - 12;
            for (let j = 0; j < n; j++) {
              const y = head - j * cell;
              if (y < top - 8 || y > top + this.height + 8) continue;
              const r = Math.hypot((x / scale) / 234, (y / scale - 6) / 176);
              if (r < 1) continue;
              const fade = Math.min(1, .32 + (r - 1) * 2.8);
              const trail = Math.pow(1 - j / n, 1.55);
              const index = (i * 13 + j * 7 + Math.floor(time * (2 + (i % 3)) + j * .37)) % glyphs.length;
              const alpha = (j === 0 ? .78 : .42 * trail + .025) * fade;
              ctx.globalAlpha = alpha;
              ctx.fillStyle = j === 0 ? '#c1ffe0' : j === 1 ? '#75fba7' : '#35da7c';
              ctx.fillText(glyphs[index], x, y);
            }
          }
          ctx.restore();
        }

        _drawArenaGround(ctx, biome, t) {
          const accent = biome.accent || '#4cd97b';
          const ground = biome.ground || '#1a281d';
          ctx.save();

          // outer terrain shelf for extra depth
          const shelf = ctx.createRadialGradient(0, 36, 30, 0, 22, 320);
          shelf.addColorStop(0, this._rgba(ground, 0));
          shelf.addColorStop(0.62, this._rgba(ground, 0.28));
          shelf.addColorStop(1, 'rgba(0,0,0,0.42)');
          ctx.fillStyle = shelf;
          ctx.beginPath();
          ctx.ellipse(0, 24, 300, 214, 0, 0, Math.PI * 2);
          ctx.fill();

          const plate = ctx.createRadialGradient(0, -10, 18, 0, 6, 236);
          plate.addColorStop(0, this._rgba(accent, 0.09));
          plate.addColorStop(0.18, this._rgba('#101721', 0.32));
          plate.addColorStop(0.24, this._rgba(ground, 0.96));
          plate.addColorStop(0.82, '#0a0d14');
          plate.addColorStop(1, '#05060a');
          ctx.fillStyle = plate;
          ctx.beginPath();
          ctx.ellipse(0, 6, 228, 170, 0, 0, Math.PI * 2);
          ctx.fill();

          // subtle terrain shadows / inner contouring
          ctx.fillStyle = 'rgba(0,0,0,0.14)';
          ctx.beginPath();
          ctx.ellipse(-16, 38, 182, 92, -0.12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.035)';
          ctx.beginPath();
          ctx.ellipse(22, -24, 168, 72, 0.18, 0, Math.PI * 2);
          ctx.fill();

          const rim = ctx.createLinearGradient(0, -152, 0, 170);
          rim.addColorStop(0, this._rgba('#dce9ff', 0.08));
          rim.addColorStop(0.4, this._rgba(accent, 0.18));
          rim.addColorStop(1, 'rgba(0,0,0,0.45)');
          ctx.strokeStyle = rim;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(0, 6, 224, 166, 0, 0, Math.PI * 2);
          ctx.stroke();

          // layered rings / terrain bands
          [54, 78, 112, 160, 205].forEach((rad, i) => {
            ctx.strokeStyle = this._rgba(i % 2 ? accent : '#d7e4f5', 0.04 + i * 0.018);
            ctx.lineWidth = i === 0 ? 1.6 : 1;
            ctx.setLineDash(i === 0 ? [6, 5] : (i === 3 ? [2, 7] : []));
            ctx.beginPath();
            ctx.ellipse(0, 4, rad, rad * 0.74, 0, 0, Math.PI * 2);
            ctx.stroke();
          });
          ctx.setLineDash([]);

          // small embedded stones / texture fragments (generic, not biome props)
          for (let i = 0; i < 42; i++) {
            const ang = (i / 42) * Math.PI * 2 + Math.sin(t * 0.18 + i) * 0.02;
            const rr = 46 + (i % 3) * 34 + ((i * 19) % 9);
            const x = Math.cos(ang) * rr;
            const y = Math.sin(ang) * rr * 0.74 + 4;
            ctx.fillStyle = this._rgba(i % 2 ? '#0f1520' : accent, i % 2 ? 0.22 : 0.06);
            ctx.fillRect(x, y, 2.1, 2.1);
          }

          // contour grooves leading to the center
          ctx.strokeStyle = 'rgba(255,255,255,0.055)';
          ctx.lineWidth = 1;
          for (let i = 0; i < 10; i++) {
            const ang = i / 10 * Math.PI * 2 + 0.22;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * 54, Math.sin(ang) * 41 + 4);
            ctx.quadraticCurveTo(Math.cos(ang) * 76, Math.sin(ang) * 55 + 4, Math.cos(ang) * 114, Math.sin(ang) * 83 + 4);
            ctx.stroke();
          }

          ctx.strokeStyle = this._rgba(accent, 0.34);
          ctx.lineWidth = 1.5;
          ctx.setLineDash([8, 10]);
          ctx.beginPath();
          ctx.ellipse(0, 4, 42, 31, t * 0.15, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // front foreground falloff to create a raised arena feeling
          const frontFade = ctx.createLinearGradient(0, 52, 0, 176);
          frontFade.addColorStop(0, 'rgba(0,0,0,0)');
          frontFade.addColorStop(1, 'rgba(0,0,0,0.26)');
          ctx.fillStyle = frontFade;
          ctx.beginPath();
          ctx.ellipse(0, 26, 238, 156, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        }

        _drawCitadelArchitecture(ctx, spec, accent) {
          if (!this.citadelSprites) this.citadelSprites = new Map();
          let sprite = this.citadelSprites.get(spec);
          if (!sprite) {
            sprite = document.createElement('canvas');
            sprite.width = 352; sprite.height = 384;
            const c = sprite.getContext('2d');
            c.scale(4,4); c.translate(44,68);
            c.lineJoin = 'round'; c.lineCap = 'round';
            const path = pts => {c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();};
            const poly = (pts, fill, stroke, w=.55) => {path(pts);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}};
            const line = (pts,color,w=.55) => {c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=w;c.stroke();};
            const grad = (x1,y1,x2,y2,stops) => {const g=c.createLinearGradient(x1,y1,x2,y2);stops.forEach(([p,col])=>g.addColorStop(p,col));return g;};
            const stone=grad(-24,-35,26,10,[[0,'#67748a'],[.24,'#414d62'],[.58,'#303a4d'],[1,'#141c2a']]);
            const trim=grad(-25,-20,26,12,[[0,'#8794a5'],[.45,'#4e5e73'],[1,'#263143']]);
            const dark='#151b28', mortar='#151d2b';
            const shadow=c.createRadialGradient(0,12,6,0,12,40);
            shadow.addColorStop(0,'rgba(0,0,0,.7)');shadow.addColorStop(1,'rgba(0,0,0,0)');
            c.save();c.translate(0,12);c.scale(1,.54);c.translate(0,-12);c.fillStyle=shadow;c.beginPath();c.arc(0,12,40,0,Math.PI*2);c.fill();c.restore();
            // Stepped foundation, visible front and side facets.
            poly([[-32,10],[-22,16],[22,16],[32,10],[32,13],[22,19],[-22,19],[-32,13]],'#18202c','#465368');
            poly([[-32,10],[-22,2],[22,2],[32,10],[22,16],[-22,16]],grad(-30,1,25,18,[[0,'#647086'],[.5,'#39475a'],[1,'#202938']]),'#718096');
            line([[-30,10],[-21,15],[21,15],[30,10]],'#929ca9',.65);
            poly([[-26,7],[-19,1],[19,1],[26,7],[20,12],[-20,12]],'#3b4658','#59687e');
            poly([[-26,7],[-20,12],[20,12],[26,7],[26,9],[20,14],[-20,14],[-26,9]],'#252e3d','#445167');
            // Tapered keep with stone courses and staggered joints, clipped to wall.
            const wall=[[-23,8],[-18,-34],[18,-34],[23,8]];
            poly(wall,stone,'#75849b',.85);
            c.save();path(wall);c.clip();
            for(let row=0;row<8;row++){
              const y=-34+row*5.4;
              for(let k=0;k<8;k++){
                const x=-29+k*8.6+(row%2)*4.3;
                const v=Math.sin(row*13.73+k*7.31);
                c.fillStyle=v>.1?'rgba(181,196,213,.075)':'rgba(0,0,0,.10)';c.fillRect(x+.4,y+.4,8.0,4.7);
                line([[x,y+.2],[x+8.6,y+.2]],'rgba(163,181,201,.24)',.48);
                line([[x,y+5.0],[x+8.6,y+5.0]],mortar,.65);
                line([[x,y],[x,y+5.1]],'rgba(7,12,20,.62)',.6);
                if((row*3+k)%5===0) line([[x+2,y+2],[x+4.4,y+1.6],[x+5.5,y+2.2]],'rgba(177,192,208,.16)',.35);
              }
            }
            poly([[8,-35],[18,-35],[24,9],[12,9]],'rgba(5,9,16,.20)');
            c.restore();
            // Reinforced corner buttresses and carved horizontal bands.
            for (const d of [-1,1]){
              poly([[d*18,-35],[d*21,-34],[d*25,8],[d*19,8]],trim,dark,.7);
              line([[d*19,-32],[d*22,6]],d<0?'#99a5b4':'#68778d',.7);
              for(let y=-26;y<7;y+=8)line([[d*(19+(y+26)*.095),y],[d*(22+(y+26)*.095),y]],'#202937',.8);
            }
            poly([[-23,5],[23,5],[23,8],[-23,8]],trim,'#121a27');
            line([[-22,5.2],[22,5.2]],'#8390a0',.7);
            // Deep recessed Gothic lancet windows and arched iron gate.
            const arch = (x,y,w,h,door=false) => {
              const p=(inset=0)=>{const a=w/2-inset, bottom=y+h-inset, top=y+inset;c.beginPath();c.moveTo(x-a,bottom);c.lineTo(x-a,y+h*.38);c.quadraticCurveTo(x-a,y+h*.17,x,top);c.quadraticCurveTo(x+a,y+h*.17,x+a,y+h*.38);c.lineTo(x+a,bottom);c.closePath();};
              p();c.fillStyle='#19212e';c.fill();c.strokeStyle='#7d8999';c.lineWidth=.85;c.stroke();
              p(.85);c.fillStyle=door?'#10131c':grad(x-w/2,y,x+w/2,y+h,[[0,accent],[.45,accent],[1,'#1b2430']]);c.fill();
              if(door){for(let i=-1;i<=1;i++)line([[x+i*2.15,y+4],[x+i*2.15,y+h-.7]],'#515563',.45);line([[x-w/2+1,y+h*.63],[x+w/2-1,y+h*.63]],'#79808a',.6);c.fillStyle='#d5ad6e';c.fillRect(x+1.2,y+h*.72,.8,.8);}
              else{line([[x,y+2],[x,y+h-.9]],'#1c3440',.65);line([[x-w/2+.8,y+h*.56],[x+w/2-.8,y+h*.56]],'#2a414c',.65);}
              line([[x-w/2-1,y+h+.5],[x+w/2+1,y+h+.5]],'#8492a1',.85);
            };
            arch(-10.5,-26,6.6,13);arch(10.5,-26,6.6,13);arch(0,-6,10,14,true);
            // Central carved sigil; small stained glass above the gate.
            poly([[0,-24],[-3.4,-19],[0,-14],[3.4,-19]],'#121a27','#67788a',.7);
            poly([[0,-22.6],[-1.9,-19],[0,-15.5],[1.9,-19]],accent,'#293744',.5);
            // Roof cornice, dark terrace and merlons with 3D top caps.
            poly([[-25,-33],[-19,-39],[19,-39],[25,-33],[19,-29],[-19,-29]],'#536176','#8491a4',.7);
            poly([[-21,-34],[-17,-38],[17,-38],[21,-34],[17,-31],[-17,-31]],'#252e3e','#58697c',.65);
            for(let x=-15;x<=15;x+=5)line([[x,-37.4],[x+1,-32]],'#435064',.45);
            poly([[-25,-33],[-19,-29],[19,-29],[25,-33],[25,-30],[19,-26],[-19,-26],[-25,-30]],trim,'#283344');
            for(let i=0;i<5;i++){
              const x=-22+i*9.5;
              poly([[x,-38],[x+5.7,-38],[x+5.7,-32],[x,-32]],grad(x,-38,x+6,-32,[[0,'#69768a'],[1,'#303b4e']]),'#111a27',.55);
              poly([[x,-38],[x+1.5,-40],[x+7,-40],[x+5.7,-38]],'#8592a4','#3b485b',.5);
              poly([[x+5.7,-38],[x+7,-40],[x+7,-34],[x+5.7,-32]],'#273142','#151e2a',.5);
            }
            // Two solid runic spires replace the previous transparent outlines.
            for(const d of [-1,1]){
              const x=d*24;
              poly([[x-d*4,-29],[x+d*4,-29],[x+d*6,-48],[x+d*3,-58],[x-d*2,-51]],grad(x-5,-58,x+6,-29,[[0,'#8390a2'],[.5,'#435268'],[1,'#1d2838']]),'#172331',.7);
              poly([[x+d*3,-58],[x+d*6,-48],[x+d*4,-29],[x+d*1,-30]],'#273548','#4a6070',.45);
              poly([[x+d*3,-58],[x-d*2,-51],[x+d*1,-48],[x+d*5,-51]],'#8794a6','#46576b',.5);
              line([[x,-48],[x-d*.5,-35]],accent,.8);
              for(let k=0;k<3;k++){let y=-46+k*4;line([[x-1.6,y],[x,y-1.4],[x+1.6,y]],accent,.45);}
              poly([[x-4,-30],[x+4,-30],[x+4,-27],[x-4,-27]],trim,'#233040');
            }
            this.citadelSprites.set(spec,sprite);
          }
          ctx.drawImage(sprite,-44,-68,88,96);
        }

        _drawCitadelTower(ctx, battle, state, t, dt = .016) {
          const spec = state?.spireSpec || 'necropolis';
          const specColors = {
            necropolis: '#69f0ae',
            magoforge: '#ff9100',
            observatory: '#ffd740'
          };
          const spireAccent = specColors[spec] || '#b86bff';

          ctx.save();
          // Architecture is rasterized once per specialization at high resolution.
          this._drawCitadelArchitecture(ctx, spec, spireAccent);
          const light = .11 + .045 * Math.sin(t * 2.2);
          for (const x of [-10.5, 10.5]) this._glow(ctx, x, -19, 12, spireAccent, light);
          this._glow(ctx, 0, -6, 9, spireAccent, light * .8);

          // Murdolf: articulated, shaded miniature. Visual pose only; no combat state writes.
          const castAnim = battle?.hero?.castAnim || 0;
          const castTarget = Math.min(1, castAnim / 0.14);
          const previousPose = this.magePose || 0;
          const pose = this.magePose = previousPose + (castTarget - previousPose) * (1 - Math.exp(-Math.max(0, dt) * 18));
          const staffColor = battle?.hero?.weapon?.color || '#b86bff';
          const breath = Math.sin(t * 2.4) * .32;
          const wind = Math.sin(t * 2.1) * 1.15 + Math.sin(t * 4.3) * .38 + pose*.65;
          const blinkPhase=((t+1.6)%4.8+4.8)%4.8;
          const blink=Math.exp(-Math.pow((blinkPhase-4.55)/.075,2));

          ctx.save();
          ctx.translate(13, -38); // Feet anchored to the battlement.
          ctx.scale(1.24, 1.24);
          ctx.lineJoin = 'round'; ctx.lineCap = 'round';
          const poly = (fill, pts, stroke, width=.65) => {
            ctx.beginPath(); pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
            ctx.closePath(); ctx.fillStyle=fill; ctx.fill();
            if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
          };
          const line = (color,w,pts) => {
            ctx.beginPath(); pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
            ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
          };
          const shade = (x1,y1,x2,y2,stops) => {
            const g=ctx.createLinearGradient(x1,y1,x2,y2);
            stops.forEach(([p,c])=>g.addColorStop(p,c)); return g;
          };
          const cloth=shade(-8,0,9,-1,[[0,'#1b102d'],[.26,'#593476'],[.55,'#8861a2'],[.78,'#422456'],[1,'#21152f']]);
          const gold='#e0bc79', darkGold='#8b633d', edge='#181020';
          const torso=-16+breath-pose*.85;
          const head=torso-6.1;
          // Contact shadow and boots, always attached to the roof.
          ctx.fillStyle='rgba(0,0,0,.42)';ctx.beginPath();ctx.ellipse(0,0,8.5,2,0,0,Math.PI*2);ctx.fill();
          poly('#17151e',[[-5,-3],[-1,-3],[-.7,.1],[-6,.1]],'#090910');
          poly('#24212d',[[1,-3],[4,-3],[6,.1],[.8,.1]],'#090910');
          // Layered cloak, animated hem and tapered folds.
          ctx.fillStyle=shade(-10,-20,9,0,[[0,'#735083'],[.38,'#372147'],[1,'#160d24']]);
          ctx.beginPath();ctx.moveTo(-4.5,torso-1);ctx.quadraticCurveTo(-9,torso+1,-8.5,torso+8);
          ctx.quadraticCurveTo(-10+wind,-5,-11+wind,-1);ctx.quadraticCurveTo(-4,-2,0,-.8);
          ctx.quadraticCurveTo(6,-2,8+wind,-1.2);ctx.quadraticCurveTo(7,-10,5,torso-1);ctx.closePath();ctx.fill();
          ctx.strokeStyle=edge;ctx.lineWidth=.85;ctx.stroke();
          line('#9673a6',.55,[[-6,torso+1],[-7,torso+7],[-9+wind,-2]]);
          line('#23132f',1.1,[[5,torso+2],[6,-8],[7+wind,-2]]);
          poly(cloth,[[-4.7,torso],[-6.3,torso+4],[-3.8,-9],[-6,-1.2],[0,-.6],[6,-1.2],[3.6,-9],[6.1,torso+4],[4.5,torso]],edge,.85);
          // Robe lapels, embroidery and belt.
          poly('#2a193b',[[-4,torso],[-1,torso+5],[-2,-8],[-3,-2],[-5,-1.5],[-2.8,-9]],null);
          poly('#ad86bc',[[2,torso],[3.7,torso+1],[1.2,-9],[2.5,-2],[.4,-1.2],[-.2,-8]],null);
          line(gold,.8,[[-4.8,torso],[-.3,torso+5],[4.2,torso]]);
          line(darkGold,.8,[[-5,-2],[0,-1.25],[5,-2]]);
          line('#1b1325',2.2,[[-4,-9],[4,-9]]);
          poly(gold,[[-1.25,-10],[1.25,-10],[1.25,-8],[-1.25,-8]],'#634833',.45);
          ctx.fillStyle='#563a6b';ctx.fillRect(-.55,-9.6,1.1,1.2);
          for(let k=0;k<3;k++) line('#b89b70',.45,[[-2.7,-6.8+k*1.6],[-1.9,-6.2+k*1.6]]);
          // Embroidered stole, sculpted shoulder mantle and fabric micro-folds.
          poly(shade(-6,torso,6,torso+4,[[0,'#986d9f'],[.5,'#49305f'],[1,'#2d1b3c']]),[[-6.3,torso+.4],[-3.2,torso-1],[0,torso+2.1],[3.4,torso-1],[6.3,torso+.7],[4.4,torso+3.1],[0,torso+4.3],[-4.5,torso+3]],edge,.55);
          line(gold,.65,[[-6.1,torso+.8],[-3.2,torso+2],[0,torso+4.1],[3.5,torso+2.2],[6.1,torso+1]]);
          poly('#d4b37b',[[0,torso+2.5],[1.15,torso+3.8],[0,torso+5.1],[-1.15,torso+3.8]],'#57423f',.4);
          for(let k=0;k<4;k++){
            const y=-7.6+k*1.5;
            line('#d6b780',.40,[[-3.0,y],[-2.25,y-.48],[-1.55,y]]);
            line('#b18b5d',.40,[[2.9,y],[2.2,y-.48],[1.5,y]]);
          }
          line('#a984b8',.52,[[-3.8,-8],[-4.7,-4.5],[-5.0,-2.1]]);
          line('#251635',.7,[[3.7,-8],[4.3,-4.8],[4.9,-2.1]]);
          // Left sleeve raises gently during casting; cuff and glove follow.
          const hx=-8.2-pose*2.7, hy=torso+7-pose*6.6;
          poly(cloth,[[-4.3,torso-.2],[-7,torso+1], [hx-1.6,hy-1],[hx+.4,hy+2],[-3.2,torso+5]],edge,.75);
          line(gold,.65,[[hx-1.3,hy-.5],[hx+.4,hy+1.5]]);
          ctx.fillStyle='#c9a995';ctx.beginPath();ctx.ellipse(hx-.55,hy-.5,1.2,1.5,-.4,0,Math.PI*2);ctx.fill();
          if(pose>.015){
            this._glow(ctx,hx-.6,hy-.8,4+pose*4,staffColor,pose*.30);
            for(let i=0;i<3;i++){const ang=t*4+i*2.1;ctx.fillStyle=this._rgba(staffColor,pose*.7);ctx.beginPath();ctx.arc(hx-.6+Math.cos(ang)*3.1,hy-.8+Math.sin(ang)*3.1,.38,0,Math.PI*2);ctx.fill();}
          }
          // Staff arm and grip; staff swings about the hand.
          const gx=6.9+pose*.8, gy=torso+6.6-pose*2.0;
          poly(cloth,[[4,torso-.6],[6.9,torso+.8],[gx+1.1,gy-1],[gx-.2,gy+1.8],[3.5,torso+4]],edge,.7);
          line(gold,.7,[[gx-1,gy+.9],[gx+.8,gy-.6]]);
          ctx.save();ctx.translate(gx,gy);ctx.rotate(.07+pose*.15+Math.sin(t*2)*.025);
          line('#20151b',2.35,[[0,8.7],[.3,-17.8]]);
          line('#916c42',1.45,[[0,8.7],[.3,-17.8]]);
          line('#d0ad78',.48,[[-.4,7],[-.1,-15]]);
          for(let k=0;k<3;k++)line('#c9a76e',.7,[[-.7,-12-k*1.25],[.9,-12.7-k*1.25]]);
          const orbY=-20;
          this._glow(ctx,.3,orbY,8+pose*8,staffColor,.27+pose*.43);
          poly(darkGold,[[-2.9,-17],[-3.7,-21],[-2.3,-23],[-1.6,-18.3]],'#342332',.5);
          poly(gold,[[2.9,-17],[3.7,-21],[2.3,-23],[1.6,-18.3]],'#342332',.5);
          poly(staffColor,[[.3,-24],[2.75,-20.4],[.3,-17.1],[-2.1,-20.4]],'#fff0d6',.45);
          poly('#fff4e6',[[.3,-23.2],[.6,-20.4],[-1.45,-20.4]],null);
          if(pose>.015){
            ctx.strokeStyle=this._rgba(staffColor,pose*.65);ctx.lineWidth=.75;
            ctx.beginPath();ctx.arc(.3,orbY,5.1+pose*1.9,t*2,t*2+Math.PI*1.6);ctx.stroke();
            for(let k=0;k<3;k++){const a=t*3+k*Math.PI*2/3;ctx.fillStyle=this._rgba(staffColor,pose*.75);ctx.beginPath();ctx.arc(.3+Math.cos(a)*7,orbY+Math.sin(a)*7,.55,0,Math.PI*2);ctx.fill();}
          }
          ctx.restore();
          ctx.fillStyle='#c9a995';ctx.beginPath();ctx.ellipse(gx,gy,1.35,1.05,-.2,0,Math.PI*2);ctx.fill();
          // Finger highlights and cuff seams.
          line('#ead0b8',.42,[[gx-.65,gy-.35],[gx+.4,gy-.35]]);
          line('#84665f',.42,[[gx-.5,gy+.15],[gx+.55,gy+.15]]);
          // Head, expressive features, silver beard and pointed hat.
          ctx.fillStyle='#221929';ctx.beginPath();ctx.ellipse(0,head,4.2,4.7,0,0,Math.PI*2);ctx.fill();
          const skin=shade(-3,head-3,3,head+3,[[0,'#f1d5bc'],[.5,'#c7a38f'],[1,'#775b63']]);
          ctx.fillStyle=skin;ctx.beginPath();ctx.ellipse(0,head+.3,3.35,3.7,0,0,Math.PI*2);ctx.fill();
          ctx.fillStyle='#b38d7d';ctx.beginPath();ctx.ellipse(-3.2,head+.05,.68,1.3,-.08,0,Math.PI*2);ctx.fill();
          ctx.fillStyle='#87636a';ctx.beginPath();ctx.ellipse(3.2,head+.05,.60,1.25,.1,0,Math.PI*2);ctx.fill();
          line('#c1b2c7',.65,[[-3.25,head-.7],[-3.1,head+1.7],[-2.65,head+3]]);
          line('#867a93',.6,[[3.2,head-.6],[3.1,head+1.7],[2.65,head+3]]);
          // Beard has layered locks, not a featureless triangle.
          poly('#958c9e',[[-3.1,head+.9],[-1.6,head+1.9],[0,head+1.5],[1.7,head+1.9],[3.1,head+.8],[2.4,head+4.2],[.6,head+7.5+wind*.22],[-.8,head+6],[-2.6,head+3.7]],'#51485d',.5);
          line('#e1dbe0',.7,[[-2.3,head+1.9],[-1.5,head+4],[-.1,head+6.4]]);
          line('#c5bdce',.65,[[1.6,head+2.2],[1,head+4.9],[.6,head+6.8]]);
          line('#564653',.55,[[-2.4,head-.7],[-.8,head-1.1]]);line('#564653',.55,[[.8,head-1.1],[2.4,head-.7]]);
          line('#211924',.75*(1-blink*.65),[[-2.1,head-.25],[-1.1,head-.25]]);line('#211924',.75*(1-blink*.65),[[1.1,head-.25],[2.1,head-.25]]);
          line('#ecc9ae',.6,[[.1,head-.15],[-.35,head+1.1],[.5,head+1.2]]);
          line('#dfd1ca',.65,[[-2.2,head+1.55],[-.5,head+1.25],[0,head+1.7],[.5,head+1.25],[2.2,head+1.55]]);
          line('#f0e9ed',.42,[[-.9,head+2.2],[-.65,head+4.5],[.15,head+6.6+wind*.15]]);
          line('#73687d',.48,[[2.15,head+2.5],[1.85,head+4.1],[1.05,head+5.6]]);
          ctx.fillStyle=this._rgba('#f0d7b8',1-blink);ctx.fillRect(-1.85,head-.55,.42,.42);ctx.fillRect(1.3,head-.55,.42,.42);
          // Hat: curved silhouette, fold, brim, bronze buckle and gem.
          const hat=shade(-6,head-8,5,head-2,[[0,'#ad83ba'],[.36,'#65407e'],[.72,'#3e2357'],[1,'#21142e']]);
          ctx.fillStyle=hat;ctx.beginPath();ctx.moveTo(-4.4,head-2.2);ctx.quadraticCurveTo(-2.2,head-7.5,-1.2,head-10.8);
          ctx.quadraticCurveTo(.8,head-10.5,4.8+wind*.35,head-8.3);ctx.lineTo(1.8,head-7.7);ctx.lineTo(4.3,head-2.1);ctx.closePath();ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=.7;ctx.stroke();
          line('#a47eb8',.55,[[-3.3,head-3.1],[-1.2,head-8.9],[1.3,head-9.5]]);
          poly('#32203d',[[-3.9,head-3.7],[3.6,head-3.7],[4.3,head-2.1],[-4.4,head-2.1]],null);
          poly(gold,[[-.95,head-3.8],[1.15,head-3.8],[1.15,head-2],[-.95,head-2]],darkGold,.4);
          ctx.fillStyle='#ac78d2';ctx.fillRect(-.45,head-3.35,1.1,.85);
          ctx.fillStyle='#392247';ctx.beginPath();ctx.ellipse(0,head-2.1,6.1,1.35,-.05,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#8c6a9c';ctx.lineWidth=.55;ctx.stroke();
          line(gold,.48,[[-4.9,head-2.25],[-2.5,head-1.65],[1.3,head-1.6],[4.5,head-2.05]]);
          line('#c0a0cc',.43,[[.5,head-8.8],[1.4,head-6.1],[2.7,head-4.1]]);
          ctx.restore();

          const crystalMode = battle?.tower?.crystalMode || 'attack';
          const modeDef = Data.CRYSTAL_MODES.find(m => m.id === crystalMode) || Data.CRYSTAL_MODES[0];
          const cColor = modeDef.color;
          const bob = Math.sin(t * 3.5) * 2.5;
          const isOverload = (battle?.tower?.crystalOverloadTimer || 0) > 0;
          const isReady = (battle?.tower?.crystalCharge || 0) >= 100;

          ctx.strokeStyle = this._rgba(cColor, 0.3);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, -32);
          ctx.lineTo(0, -58 + bob);
          ctx.stroke();
          if (isOverload || isReady) {
            ctx.strokeStyle = isOverload ? '#ff4081' : '#ffd740';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(0, -64 + bob, 12 + Math.sin(t * 8) * 2, 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.save();ctx.translate(0,-64+bob);ctx.rotate(t*.75);
          ctx.strokeStyle=this._rgba(cColor,isOverload?.63:.26);ctx.lineWidth=.8;
          ctx.beginPath();ctx.ellipse(0,0,13,5,0,0,Math.PI*2);ctx.stroke();
          ctx.rotate(Math.PI*.55);ctx.beginPath();ctx.ellipse(0,0,11,4,0,0,Math.PI*2);ctx.stroke();
          for(let i=0;i<3;i++){const angle=t*1.8+i*2.094;ctx.fillStyle=this._rgba('#fff7ee',.65);ctx.beginPath();ctx.arc(Math.cos(angle)*13,Math.sin(angle)*5,.65,0,Math.PI*2);ctx.fill();}
          ctx.restore();
          this._glow(ctx, 0, -64 + bob, isOverload ? 32 : 20, cColor, isOverload ? .95 : .60);
          ctx.fillStyle = cColor;
          ctx.shadowColor = cColor;
          ctx.shadowBlur = isOverload ? 18 : 11;
          ctx.beginPath();
          ctx.moveTo(0, -73 + bob);
          ctx.lineTo(6, -64 + bob);
          ctx.lineTo(0, -55 + bob);
          ctx.lineTo(-6, -64 + bob);
          ctx.closePath();
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(10,7,30,.32)';
          ctx.beginPath();ctx.moveTo(0,-73+bob);ctx.lineTo(6,-64+bob);ctx.lineTo(0,-55+bob);ctx.lineTo(2,-64+bob);ctx.closePath();ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.72)';
          ctx.beginPath();
          ctx.moveTo(0, -70 + bob);
          ctx.lineTo(2.2, -64 + bob);
          ctx.lineTo(0, -60 + bob);
          ctx.lineTo(-2.2, -64 + bob);
          ctx.closePath();
          ctx.fill();

          if (battle && (battle.tower.shield > 0 || battle.shieldFlash > 0)) {
            const flash = Math.min(1, (battle.shieldFlash || 0) / .24);
            const alpha = 0.16 + 0.12 * (battle.tower.shield / Math.max(1, battle.tower.maxShield));
            this._glow(ctx, 0, -24, 55, '#4dd0e1', .15 + flash * .45);
            ctx.strokeStyle = `rgba(120, 224, 255, ${Math.min(1, alpha + 0.25 + flash * .5)})`;
            ctx.fillStyle = `rgba(69, 184, 230, ${alpha * 0.5})`;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.ellipse(0, -24, 34, 48, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.strokeStyle = `rgba(255,255,255,${0.12 + flash * 0.25})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.ellipse(0, -24, 27, 39, 0, Math.PI * 1.05, Math.PI * 1.84);
            ctx.stroke();
            ctx.save();ctx.beginPath();ctx.ellipse(0,-24,34,48,0,0,Math.PI*2);ctx.clip();
            const scan=-24+Math.sin(t*1.4)*43;
            ctx.strokeStyle=this._rgba('#a0efff',.10+flash*.2);ctx.lineWidth=.9;
            ctx.beginPath();ctx.ellipse(0,scan,35,8,0,0,Math.PI*2);ctx.stroke();
            if(flash>0){ctx.strokeStyle=this._rgba('#c9faff',flash*.5);ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,-24,34*(1-flash*.25),48*(1-flash*.25),0,0,Math.PI*2);ctx.stroke();}
            ctx.restore();
          }

          ctx.restore();
        }

        _drawOrbitModule(ctx, battle, mod, t) {
          const def = battle._getModuleDef(mod.id);
          if (!def) return;
          const isSelected = battle.selectedModUid === mod.uid;
          const r = mod.isMythic ? 12 : (mod.isEvolved ? 9.5 : 7.5);
          const phase=String(mod.uid||mod.id||'').split('').reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0)%628/100;
          const pulse = 1 + Math.sin(t * 3 + phase) * 0.05;

          ctx.save();
          ctx.translate(mod.x, mod.y);
          this._glow(ctx, 0, 0, r * 2.7, def.color || '#9aa7bf', .38 + (mod.recoil || 0) * .05);

          if (isSelected) {
            ctx.strokeStyle = '#66e0ff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
            ctx.stroke();
          }

          if (mod.isMythic) {
            ctx.strokeStyle = '#ff4d6d';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, r + 3 + Math.sin(t * 6) * 1.5, 0, Math.PI * 2);
            ctx.stroke();
          } else if (mod.isEvolved) {
            ctx.strokeStyle = '#ffd740';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(0, 0, r + 2.5, 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.strokeStyle = this._rgba(def.color || '#9aa7bf', 0.24);
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.arc(0, 0, (r + 4.5) * pulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle=this._rgba(def.color,.55);ctx.lineWidth=1.1;
          for(let k=0;k<2;k++){const angle=t*1.7+phase+k*Math.PI;ctx.beginPath();ctx.arc(0,0,(r+3.8)*pulse,angle,angle+.7);ctx.stroke();}
          const recoil=Math.min(1,(mod.recoil||0)/5);
          if(recoil>0)this._glow(ctx,0,0,r*(1.6+recoil),def.color,recoil*.34);

          const orbGrad = ctx.createRadialGradient(-r * .35, -r * .4, 0, 0, 0, r);
          orbGrad.addColorStop(0, '#5a698b'); orbGrad.addColorStop(.32, '#334059'); orbGrad.addColorStop(.68, '#1b2334'); orbGrad.addColorStop(1, '#0d1119');
          ctx.fillStyle = orbGrad;
          ctx.strokeStyle = def.color || '#9aa7bf';
          ctx.lineWidth = mod.isMythic ? 2.4 : 1.6;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = 'rgba(255,255,255,0.16)';
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.arc(-r * 0.12, -r * 0.18, r * 0.68, Math.PI * 1.05, Math.PI * 1.8);
          ctx.stroke();

          ctx.font = `${mod.isMythic ? 13 : 10}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#06080d';
          ctx.fillText(def.icon, 0, 1.1);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(def.icon, 0, 0.3);

          const badge = mod.isMythic ? 'IV❖' : (mod.isEvolved ? (Data.STAR_LABELS[mod.stars || 1] || '★') : (Data.ROMAN_LEVELS[mod.level] || 'I'));
          ctx.font = 'bold 8px sans-serif';
          ctx.fillStyle = mod.isMythic ? '#ff80ab' : (mod.isEvolved ? '#ffd740' : '#cbd5e1');
          ctx.fillText(badge, 0, r + 6);

          ctx.restore();
        }

        _drawFamiliar(ctx, fam, t) {
          if (!fam) return;
          const def = Data.FAMILIARS.find(f => f.id === fam.type) || Data.FAMILIARS[0];
          const motion=this._actorMotion(fam);
          const bob=Math.sin(t*2.2)*.7+Math.sin(fam.stepPhase||0)*1.5*motion.walk;
          ctx.save();
          ctx.fillStyle = 'rgba(0,0,0,0.4)';
          ctx.beginPath();
          ctx.ellipse(fam.x, fam.y + 6, 7, 4, 0, 0, Math.PI * 2);
          ctx.fill();

          this._glow(ctx, fam.x, fam.y + bob, 18, def.color, 0.26);
          ctx.strokeStyle = this._rgba(def.color, 0.18);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(fam.x, fam.y + bob, 11.5 + Math.sin(t * 3.5) * 0.8, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#1c162e';
          ctx.strokeStyle = def.color;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(fam.x, fam.y + bob, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = 'rgba(255,255,255,0.12)';
          ctx.beginPath();
          ctx.ellipse(fam.x - 2, fam.y + bob - 3, 3, 1.8, -0.35, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = '11px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#0a0c11';
          ctx.fillText(def.icon, fam.x, fam.y + bob + 0.7);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(def.icon, fam.x, fam.y + bob);
          ctx.restore();
        }

        _drawSummon(ctx, s, t) {
          ctx.save();
          const pulse = 1 + Math.sin(t * 4 + (s.x + s.y) * 0.03) * 0.08;
          this._glow(ctx, s.x, s.y, 14, '#69f0ae', 0.24);
          ctx.fillStyle = 'rgba(105, 240, 174, 0.25)';
          ctx.beginPath();
          ctx.arc(s.x, s.y, 7.2 * pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(190,255,220,0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 10.2 * pulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.font = '10px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#0a0d11';
          ctx.fillText('💀', s.x, s.y + 0.7);
          ctx.fillStyle = '#ffffff';
          ctx.fillText('💀', s.x, s.y);
          ctx.restore();
        }

        _drawAnomaly(ctx, anom, t) {
          ctx.save();
          const pulse = 1 + Math.sin(anom.pulsePhase) * 0.14;
          this._glow(ctx, anom.x, anom.y, 34 * pulse, anom.color, .6);
          ctx.strokeStyle = anom.color; ctx.globalAlpha = .45; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(anom.x, anom.y, 22, t * 1.5, t * 1.5 + Math.PI * 1.4); ctx.stroke(); ctx.globalAlpha = 1;
          ctx.strokeStyle = anom.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(anom.x, anom.y, 16 * pulse, 0, Math.PI * 2);
          ctx.stroke();

          if (anom.channeling) {
            const pct = Math.max(0, Math.min(1, 1 - anom.channelRemaining / 12.0));
            ctx.strokeStyle = '#ffd740';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(anom.x, anom.y, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
            ctx.stroke();
          }

          ctx.font = '16px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(anom.icon, anom.x, anom.y);
          ctx.restore();
        }

        _actorMotion(e) {
          let v=this.visualActors.get(e);
          if (!v) { v={x:e.x,y:e.y,walk:0,attack:0,cd:e.attackCd}; this.visualActors.set(e,v); }
          const dt=this.visualDt;
          if(dt>0){
            const moving=Math.hypot(e.x-v.x,e.y-v.y)>.025 && !(e.freezeTimer>0);
            v.walk+=(Number(moving)-v.walk)*(1-Math.exp(-dt*12));
            v.attack=Math.max(0,v.attack-dt*4.8);
            if(Number.isFinite(v.cd)&&e.attackCd>v.cd+.2) v.attack=1;
            v.x=e.x;v.y=e.y;v.cd=e.attackCd;
          }
          return v;
        }

        _drawDepartures(ctx,battle){
          const current=new Map();
          for(const e of battle.enemies) if(e.hp>0) current.set(e.uid,e);
          for(const [id,e] of this.lastEnemies){
            if(!current.has(id)&&e.hp<=0&&this.departures.length<32){
              this.departures.push({x:e.x,y:e.y,r:e.radius||7.5,color:e.color||'#90a4ae',icon:e.icon,age:0});
            }
          }
          this.lastEnemies=current;
          for(let i=this.departures.length-1;i>=0;i--){
            const d=this.departures[i];d.age+=this.visualDt;
            const q=d.age/.34;if(q>=1){this.departures.splice(i,1);continue;}
            ctx.save();ctx.translate(d.x,d.y);ctx.globalAlpha=(1-q)*.65;
            this._glow(ctx,0,0,d.r*(1+q*1.7),d.color,.35);
            ctx.strokeStyle=d.color;ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,0,d.r*(1+q),d.r*(.6+q*.5),0,0,Math.PI*2);ctx.stroke();
            ctx.fillStyle=d.color;
            for(let k=0;k<6;k++){const angle=k*Math.PI/3+d.x*.02;const r=d.r*(.4+q*1.6);ctx.beginPath();ctx.arc(Math.cos(angle)*r,Math.sin(angle)*r-q*7,Math.max(.25,1.3*(1-q)),0,Math.PI*2);ctx.fill();}
            ctx.restore();
          }
        }

        _drawEnemy(ctx, e, t) {
          const r = e.radius || 7.5;
          const motion=this._actorMotion(e);
          const phase=e.stepPhase||0;
          const bob=e.flying ? -8+Math.sin(t*5+phase)*2.5 : -(1-Math.cos(phase*2))*.95*motion.walk;
          const attack=Math.sin(Math.PI*motion.attack)*2.6;
          const dist=Math.hypot(e.x,e.y)||1;
          const hit=Math.min(1,Math.max(0,(e.hitFlash||0)/.1));

          ctx.save();
          ctx.fillStyle = 'rgba(0,0,0,0.45)';
          ctx.beginPath();
          ctx.ellipse(e.x, e.y + r * 0.68, r * 0.95, r * 0.54, 0, 0, Math.PI * 2);
          ctx.fill();

          if (e.eliteAffix) {
            this._glow(ctx, e.x, e.y, r * 2.3, e.eliteAffix.color, .28);
            ctx.strokeStyle = e.eliteAffix.color;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.ellipse(e.x, e.y + 2, r + 4, (r + 4) * 0.72, 0, 0, Math.PI * 2);
            ctx.stroke();
          }

          if (e.isBoss) {
            this._glow(ctx, e.x, e.y, r * 3, '#ff4d6d', .38 + Math.sin(t * 4) * .1);
            ctx.strokeStyle = '#ff4d6d';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.ellipse(e.x, e.y + 3, r + 6, (r + 6) * 0.72, 0, 0, Math.PI * 2);
            ctx.stroke();
          }

          // A short strike anticipation/recovery and smooth flash, independent of collision coordinates.
          ctx.save();ctx.translate(-e.x/dist*attack,e.y/dist*-attack);
          const bodyColor = e.corrodedTimer > 0 ? '#69f0ae' : (e.color || '#90a4ae');
          const bodyGrad = ctx.createRadialGradient(e.x - r * 0.35, e.y + bob - r * 0.45, 0, e.x, e.y + bob, r * 1.15);
          bodyGrad.addColorStop(0, '#ffffff');
          bodyGrad.addColorStop(0.08, this._rgba(bodyColor, 0.95));
          bodyGrad.addColorStop(0.62, bodyColor);
          bodyGrad.addColorStop(1, '#0d1118');
          ctx.fillStyle = bodyGrad;
          ctx.strokeStyle = e.isBoss ? '#ffd740' : '#141824';
          ctx.lineWidth = e.isBoss ? 2.2 : 1.3;
          ctx.beginPath();
          ctx.arc(e.x, e.y + bob, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = 'rgba(255,255,255,0.18)';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.arc(e.x - r * 0.15, e.y + bob - r * 0.1, r * 0.72, Math.PI * 1.05, Math.PI * 1.78);
          ctx.stroke();

          ctx.font = `${e.isBoss ? 16 : 11}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#0a0c11';
          ctx.fillText(e.icon || '⚔️', e.x, e.y + bob + 0.6);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(e.icon || '⚔️', e.x, e.y + bob);

          if(hit>0){ctx.fillStyle=`rgba(255,255,255,${hit*.58})`;ctx.beginPath();ctx.arc(e.x,e.y+bob,r,0,Math.PI*2);ctx.fill();}
          ctx.restore();
          if (e.freezeTimer > 0) {
            this._glow(ctx, e.x, e.y + bob, r * 2.4, '#84ffff', .45);
            ctx.fillStyle = 'rgba(128, 222, 234, 0.45)';
            ctx.strokeStyle = '#84ffff';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(e.x, e.y + bob, r + 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (e.chillTimer > 0) {
            ctx.strokeStyle = '#4dd0e1';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.arc(e.x, e.y + bob, r + 1.5, 0, Math.PI * 2);
            ctx.stroke();
          }

          if (e.burnTimer > 0) {
            this._glow(ctx, e.x, e.y + bob, r * 2.2, '#ff5722', .40 + Math.sin(t * 9 + e.stepPhase) * .13);
            ctx.font = '9px sans-serif';
            ctx.fillStyle = '#fff1e6';
            ctx.fillText('🔥', e.x + r * 0.7, e.y + bob - r * 0.7);
            for(let k=0;k<3;k++){
              const q=((t*1.6+k/3+phase*.1)%1+1)%1;
              ctx.fillStyle=this._rgba('#ffbc65',(1-q)*.8);
              ctx.beginPath();ctx.arc(e.x+Math.sin(q*5+k)*r*.65,e.y+bob-r*q*2,.8*(1-q)+.25,0,Math.PI*2);ctx.fill();
            }
          }
          if (e.vulnMarkTimer > 0) {
            ctx.font = '9px sans-serif';
            ctx.fillStyle = '#fff7cf';
            ctx.fillText('👁️', e.x - r * 0.7, e.y + bob - r * 0.8);
          }

          if (e.hp < e.maxHp || e.isBoss || e.eliteAffix) {
            const bw = e.isBoss ? 30 : 18;
            const bh = e.isBoss ? 4 : 2.6;
            const bx = e.x - bw * 0.5;
            const by = e.y + bob - r - 6;
            ctx.fillStyle = 'rgba(0,0,0,0.75)';
            ctx.fillRect(bx, by, bw, bh);
            ctx.fillStyle = e.isBoss ? '#ff4d6d' : '#4cd97b';
            ctx.fillRect(bx, by, bw * Math.max(0, Math.min(1, e.hp / e.maxHp)), bh);
            ctx.fillStyle = 'rgba(255,255,255,0.22)';
            ctx.fillRect(bx, by, bw, bh * 0.28);
          }

          ctx.restore();
        }

        // Cached additive glow sprites keep the heavy gradients off the per-frame hot path.
        _glow(ctx, x, y, radius, color, alpha = 1) {
          if (!(radius > 0) || !(alpha > 0)) return;
          color = color || '#ffffff';
          if (/^#[0-9a-f]{3}$/i.test(color)) color = '#' + [...color.slice(1)].map(c=>c+c).join('');
          if (!/^#[0-9a-f]{6}$/i.test(color)) color = '#ffffff';
          let sprite = this.glowCache.get(color);
          if (!sprite) {
            sprite = document.createElement('canvas'); sprite.width = sprite.height = 64;
            const gctx = sprite.getContext('2d');
            const grad = gctx.createRadialGradient(32,32,0,32,32,32);
            grad.addColorStop(0,color); grad.addColorStop(.23,color+'99'); grad.addColorStop(1,color+'00');
            // All current game colors are hex; normalize uncommon formats safely.
            gctx.fillStyle = grad; gctx.fillRect(0,0,64,64);
            if (this.glowCache.size >= 96) this.glowCache.delete(this.glowCache.keys().next().value);
            this.glowCache.set(color,sprite);
          }
          ctx.save(); ctx.globalAlpha *= Math.min(1,alpha); ctx.globalCompositeOperation = 'lighter';
          ctx.drawImage(sprite,x-radius,y-radius,radius*2,radius*2); ctx.restore();
        }

        _drawProjectile(ctx, p, t) {
          const color = p.color || '#ffffff', r = p.radius || 3.5;
          const element = p.sourceDef?.element || (p.dmgType === 'magic' ? 'arcane' : 'physical');
          const speed = Math.hypot(p.vx,p.vy) || 1;
          const len = Math.min(24, Math.max(8, speed * .065)) * (p.isMythic ? 1.4 : 1);
          const dx = p.vx/speed, dy = p.vy/speed;
          let history=this.trails.get(p);
          if(!history){history=[];this.trails.set(p,history);}
          if(!history.length||t-history[history.length-1].t>=.024){history.push({x:p.x,y:p.y,t});if(history.length>8)history.shift();}
          while(history.length&&t-history[0].t>.17)history.shift();
          if(history.length>1){
            ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=color;
            if(element!=='physical')ctx.globalCompositeOperation='lighter';
            for(let i=1;i<history.length;i++){
              const q=Math.max(0,1-(t-history[i].t)/.17);
              ctx.globalAlpha=q*q*.42;ctx.lineWidth=Math.max(.35,r*q*1.25);
              ctx.beginPath();ctx.moveTo(history[i-1].x,history[i-1].y);ctx.lineTo(history[i].x,history[i].y);ctx.stroke();
            }
            ctx.restore();
          }
          ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(Math.atan2(dy,dx));
          const trail = ctx.createLinearGradient(-len,0,r*1.2,0);
          trail.addColorStop(0,'transparent'); trail.addColorStop(.5,this._rgba(color,.35)); trail.addColorStop(.82,color); trail.addColorStop(1,'#ffffff');
          ctx.fillStyle = trail; ctx.globalAlpha = .82;
          ctx.beginPath(); ctx.moveTo(-len,0); ctx.quadraticCurveTo(-len*.24,-r*.95,0,-r*.65);
          ctx.lineTo(r*1.15,0); ctx.lineTo(0,r*.65); ctx.quadraticCurveTo(-len*.24,r*.95,-len,0); ctx.fill();
          ctx.globalAlpha = 1;
          if (element === 'physical') {
            ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(r*1.45,0); ctx.lineTo(-r*.82,-r*.72); ctx.lineTo(-r*.36,0); ctx.lineTo(-r*.82,r*.72); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#edf1f8'; ctx.lineWidth = .85; ctx.beginPath(); ctx.moveTo(-r*.62,-r*.48); ctx.lineTo(r*1.05,0); ctx.stroke();
            ctx.fillStyle = '#fffaf2'; ctx.beginPath(); ctx.arc(r*0.85,0,r*0.22,0,Math.PI*2); ctx.fill();
          } else {
            this._glow(ctx,0,0,r*3.5,color,.78);
            ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(0,0,r*1.16,r*.82,0,0,Math.PI*2); ctx.fill();
            ctx.fillStyle = '#fff7ed'; ctx.beginPath(); ctx.ellipse(r*.24,0,r*.52,r*.38,0,0,Math.PI*2); ctx.fill();
            if (element === 'frost' || element === 'lightning') {
              ctx.strokeStyle = '#e6fbff'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(-r*1.5,-r); ctx.lineTo(-r*.8,0); ctx.lineTo(-r*1.6,r); ctx.stroke();
            }
            if (element === 'fire' || element === 'void') {
              ctx.strokeStyle = this._rgba(color, 0.9); ctx.lineWidth = .9;
              ctx.beginPath(); ctx.moveTo(-r*1.3, -r*.5); ctx.lineTo(-r*.45, 0); ctx.lineTo(-r*1.3, r*.5); ctx.stroke();
            }
          }
          ctx.restore();
        }

        _drawShockwave(ctx, r) {
          const life = Math.max(0,Math.min(1,r.life/(r.maxLife || r.life || 1)));
          const fade=life*life*(3-2*life);
          const radius = Math.max(.1,r.r), color = r.color || '#ffffff';
          ctx.save(); ctx.translate(r.x,r.y); ctx.scale(1,.74);
          ctx.globalCompositeOperation = 'lighter';
          const g = ctx.createRadialGradient(0,0,Math.max(0,radius*.65),0,0,radius*1.15);
          g.addColorStop(0,'transparent'); g.addColorStop(.72,color); g.addColorStop(1,'transparent');
          ctx.globalAlpha = life*.22; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0,0,radius*1.15,0,Math.PI*2); ctx.fill();
          ctx.strokeStyle = color; ctx.globalAlpha = life*.6; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(0,0,radius,0,Math.PI*2); ctx.stroke();
          ctx.strokeStyle = '#fff6e8'; ctx.globalAlpha = life*.82; ctx.lineWidth = 1.1; ctx.stroke();
          ctx.strokeStyle = color; ctx.globalAlpha = life*.36; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(0,0,radius*.82,0,Math.PI*2); ctx.stroke();
          ctx.globalAlpha=fade*.55;ctx.strokeStyle=color;ctx.lineWidth=1.1;
          for(let k=0;k<8;k++){const angle=k*Math.PI/4+(r.x+r.y)*.015;ctx.beginPath();ctx.arc(0,0,radius*1.08,angle,angle+.15+life*.17);ctx.stroke();}
          ctx.restore();
        }

        _drawParticle(ctx, pt) {
          const life = Math.max(0,Math.min(1,pt.life/pt.maxLife));
          const size = Math.max(.25, pt.size * (.45 + life*.55));
          ctx.save(); ctx.globalAlpha = life;
          if (pt.glowing) {
            this._glow(ctx,pt.x,pt.y,size*3.1,pt.color,.7);
            ctx.strokeStyle = pt.color; ctx.lineWidth = size*.9; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(pt.x-pt.vx*.03,pt.y-pt.vy*.03); ctx.lineTo(pt.x,pt.y); ctx.stroke();
            ctx.fillStyle = '#fff5db'; ctx.beginPath(); ctx.arc(pt.x,pt.y,size*.48,0,Math.PI*2); ctx.fill();
          } else {
            ctx.fillStyle = pt.color; ctx.translate(pt.x,pt.y); ctx.rotate(pt.vx*.04+life*3);
            ctx.beginPath();
            ctx.moveTo(0, -size*.7);
            ctx.lineTo(size*.5, 0);
            ctx.lineTo(0, size*.7);
            ctx.lineTo(-size*.5, 0);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }

        _drawBeam(ctx, b, t) {
          const color = b.color || '#4fc3f7', width = b.width || 2;
          const alpha = Math.max(0,Math.min(1,b.life/(b.maxLife || b.life || 1)));
          let points = this.beamPaths.get(b);
          if (!points) {
            points = [[b.x1,b.y1]];
            const dx=b.x2-b.x1,dy=b.y2-b.y1,dist=Math.hypot(dx,dy)||1;
            if (b.jagged) {
              const n=Math.max(3,Math.min(14,Math.ceil(dist/12)));
              for(let i=1;i<n;i++) {
                const k=i/n, off=Math.sin(i*12.9898+b.x1*.91+b.y2*.47)*Math.min(7,dist*.09)*Math.sin(Math.PI*k);
                points.push([b.x1+dx*k-dy/dist*off,b.y1+dy*k+dx/dist*off]);
              }
            }
            points.push([b.x2,b.y2]); this.beamPaths.set(b,points);
          }
          ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round'; ctx.globalCompositeOperation='lighter';
          const dx=b.x2-b.x1,dy=b.y2-b.y1,dist=Math.hypot(dx,dy)||1;
          const animated=points.map(([x,y],i)=>{
            if(!b.jagged||i===0||i===points.length-1)return [x,y];
            const off=Math.sin(t*26+i*2.6)*Math.sin(Math.PI*i/(points.length-1))*Math.min(3,dist*.035)*alpha;
            return [x-dy/dist*off,y+dx/dist*off];
          });
          ctx.beginPath(); animated.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
          ctx.strokeStyle=color; ctx.globalAlpha=alpha*.12; ctx.lineWidth=width*7; ctx.stroke();
          ctx.globalAlpha=alpha*.24; ctx.lineWidth=width*4.2; ctx.stroke();
          ctx.globalAlpha=alpha*.68; ctx.lineWidth=width*2.15; ctx.stroke();
          ctx.strokeStyle='#fff9ed'; ctx.globalAlpha=alpha*.92; ctx.lineWidth=Math.max(.65,width*.62); ctx.stroke();
          this._glow(ctx,b.x1,b.y1,Math.max(7,width*3.4),color,alpha*.26);
          this._glow(ctx,b.x2,b.y2,b.meteor?28:Math.max(10,width*4.8),color,alpha*.72);
          ctx.fillStyle = 'rgba(255,255,255,' + (alpha*0.22) + ')';
          for (let i = 1; i < points.length - 1; i++) {
            const [x,y] = animated[i];
            ctx.beginPath(); ctx.arc(x, y, Math.max(0.9, width * 0.3), 0, Math.PI * 2); ctx.fill();
          }
          // Secondary short-lived electrical branches, anchored to the main beam.
          if(b.jagged&&animated.length>4){ctx.strokeStyle=color;ctx.globalAlpha=alpha*.28;ctx.lineWidth=Math.max(.55,width*.45);
            for(let i=2;i<animated.length-1;i+=4){const [x,y]=animated[i], side=i%3===0?-1:1, off=side*(4+alpha*5);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx/dist*5-dy/dist*off,y+dy/dist*5+dx/dist*off);ctx.lineTo(x+dx/dist*10-dy/dist*off*.6,y+dy/dist*10+dx/dist*off*.6);ctx.stroke();}
          }
          ctx.restore();
        }

        _drawWeather(ctx, weatherId, dt) {
          if (!weatherId || weatherId === 'clear') return;
          ctx.save();
          const wx=Math.max(280,this.width/this.scale/2+12), wy=Math.max(220,this.height/this.scale/2+12);
          if (weatherId === 'blizzard' || weatherId === 'ashfall' || weatherId === 'storm') {
            const snow=weatherId==='blizzard', rain=weatherId==='storm';
            ctx.fillStyle = rain ? 'rgba(28,42,60,0.10)' : snow ? 'rgba(200,228,255,0.04)' : 'rgba(54,22,12,0.06)';
            ctx.fillRect(-wx,-wy,wx*2,wy*2);
            for (const wp of this.weatherParticles) {
              wp.x += (snow ? -42 : rain ? -52 : 15) * dt;
              wp.y += wp.spd * dt * (rain?3.3:1);
              if(wp.y>wy) wp.y=-wy; if(wp.x < -wx) wp.x=wx; if(wp.x>wx) wp.x=-wx;
              const depth=wp.size/3.2;
              if(rain) {
                ctx.strokeStyle=`rgba(151,192,238,${.13+depth*.23})`; ctx.lineWidth=.6+depth*.4;
                ctx.beginPath(); ctx.moveTo(wp.x,wp.y); ctx.lineTo(wp.x+3,wp.y-9-depth*8); ctx.stroke();
              } else {
                ctx.fillStyle=snow?`rgba(218,245,255,${.2+depth*.28})`:`rgba(255,136,68,${.15+depth*.36})`;
                ctx.beginPath(); ctx.arc(wp.x,wp.y,wp.size*(snow?0.8:0.55),0,Math.PI*2); ctx.fill();
                if(!snow&&depth>.75) this._glow(ctx,wp.x,wp.y,wp.size*2,'#ff8844',.24);
              }
            }
          } else if (weatherId === 'fog') {
            const g=ctx.createRadialGradient(0,0,65,0,0,Math.max(wx,wy));
            g.addColorStop(0,'rgba(20,32,34,0)'); g.addColorStop(1,'rgba(45,65,68,.48)');
            ctx.fillStyle=g; ctx.fillRect(-wx,-wy,wx*2,wy*2);
            const t=performance.now()*.00035;
            for(let i=0;i<4;i++) {
              const x=Math.sin(t+i*2.4)*wx*.6, y=-wy*.66+i*wy*.42;
              ctx.save(); ctx.translate(x,y); ctx.scale(2.7,.62);
              const fog=ctx.createRadialGradient(0,0,0,0,0,92);
              fog.addColorStop(0,'rgba(126,161,158,.095)'); fog.addColorStop(1,'transparent');
              ctx.fillStyle=fog; ctx.fillRect(-92,-92,184,184); ctx.restore();
            }
          }
          ctx.restore();
        }

      }

      return { ArenaRenderer };
    })();

});
