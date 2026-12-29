    /* ==================== [MODULE 8: DARK FANTASY ARENA RENDERER] ==================== */
    EvilTowerModules.Renderer = (() => {
      const { Data } = EvilTowerModules;

      class ArenaRenderer {
        constructor(canvas) {
          this.canvas = canvas;
          this.ctx = canvas.getContext('2d');
          this.scenery=document.getElementById('sky');
          this.units=new Map();
          this.projectileTiles=new Map();
          this.sparks=new Map();
          this.textSlots=[];
          this.reduced=matchMedia('(prefers-reduced-motion: reduce)');
          this.drawOrder=[];
          this.previousEnemies=new Map();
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

        resize(quality = this.quality || 'auto') {
          this.quality=quality;
          const rect = this.canvas.getBoundingClientRect();
          this.width=Math.max(1,rect.width || innerWidth);
          this.height=Math.max(1,rect.height || innerHeight);
          const pixels = quality==='eco'?1.0e6:quality==='high'?5e6:2.55e6;
          this.dpr=Math.min(devicePixelRatio||1,quality==='eco'?1:2,Math.sqrt(pixels/(this.width*this.height)));
          for(const layer of [this.canvas,this.scenery]){
            layer.width=Math.ceil(this.width*this.dpr);
            layer.height=Math.ceil(this.height*this.dpr);
            layer.getContext('2d').setTransform(this.dpr,0,0,this.dpr,0,0);
          }
          this.layoutDirty=true;
          this.sceneKey='';
        }

        layout(battle,biome) {
          const {width:w,height:h}=this;
          if(this.layoutDirty || this.lastBattle!==battle){
            this.layoutDirty=false;
            if(battle){
              const top=document.querySelector('.battle-head')?.getBoundingClientRect().bottom || 54;
              const bottom=document.querySelector('.hud-bottom')?.getBoundingClientRect().top || h-100;
              const space=Math.max(1,bottom-top);
              this.centerX=w*.5;
              this.centerY=top+space*.495;
              this.scale=Math.min((w-6)/480,space/396);
            }else{
              const mobile=w<=740;
              const hero=mobile?Math.min(286,Math.max(214,h*.32)):h;
              this.centerX=mobile?w*.5:w*.264;
              this.centerY=hero*(mobile ? .772 : .609);
              this.scale=mobile?Math.min(w/201,(hero*.772-109)/82):Math.min(w*.00315,hero*.00365);
            }
          }
          const key=[battle?'arena':'home',biome.id,this.scale,this.centerX,this.centerY].join('/');
          if(key===this.sceneKey)return;
          this.sceneKey=key;
          const c=this.scenery.getContext('2d');
          c.save();
          this._landscape(c,biome,!!battle);
          c.translate(this.centerX,this.centerY);
          c.scale(this.scale,this.scale);
          if(battle)this._pavement(c,biome);
          else this._plinth(c,biome);
          c.restore();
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

          if(this.quality!==state.settings.quality) this.resize(state.settings.quality);
          this.layout(battle,biome);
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
          ctx.clearRect(0,0,this.width,this.height);
          if(!this.reduced.matches && state.settings.matrix && this.quality!=='eco')this._drawMatrixRain(ctx,t);
          this._ambient(ctx,biome,t,battle);

          // Camera shake
          let shakeX = 0, shakeY = 0;
          if (battle && battle.cameraShake > 0 && state.settings.shake && !this.reduced.matches) {
            shakeX = Math.sin(t * 67) * 7 * battle.cameraShake;
            shakeY = Math.sin(t * 89 + 1.2) * 7 * battle.cameraShake;
          }

          ctx.translate(this.centerX + shakeX, this.centerY + shakeY);
          ctx.scale(this.scale, this.scale);

          if(battle){
            this._glow(ctx,0,0,115,biome.accent,.075+Math.sin(t*1.3)*.025);
            ctx.save();ctx.rotate(t*.15);ctx.setLineDash([6,9]);ctx.strokeStyle=biome.accent+'75';
            ctx.beginPath();ctx.arc(0,0,39,0,Math.PI*2);ctx.stroke();ctx.restore();
          }
          if (battle) {
            // Decals
            for (const d of battle.decals) {
              if(d.field){this._drawField(ctx,d,t);continue;}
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
            const sortedEnemies=this.drawOrder;
            sortedEnemies.length=0;
            for(const e of battle.enemies)sortedEnemies.push(e);
            sortedEnemies.sort((a,b)=>a.y-b.y);
            for (const e of sortedEnemies) {
              if (e.hp > 0) this._drawEnemy(ctx, e, t);
            }

            if(battle.focus?.hp>0){
              const e=battle.focus, radius=e.radius+10;
              ctx.save();ctx.translate(e.x,e.y-2);ctx.rotate(t*.95);
              ctx.lineWidth=1.6;ctx.strokeStyle='#ffde89';
              ctx.beginPath();
              for(let j=0;j<4;j++){const a=j*Math.PI/2;ctx.moveTo(Math.cos(a)*radius,Math.sin(a)*radius);ctx.arc(0,0,radius,a,a+.82);}
              ctx.stroke();ctx.restore();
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

            this._drawCombatText(ctx,battle.floatingTexts);
          }

          if(battle?.siegeCast)this._drawSeal(ctx,battle.siegeCast,t);
          // Dynamic Weather Overlay
          if(this.quality!=='eco')this._drawWeather(ctx, biome.weather, dt);

          ctx.restore();
        }

        _drawCombatText(ctx,list){
          if(!list.length)return;
          // Prefer the newest event. Reserve space for up to three labels per cluster.
          const slots=this.textSlots;
          let n=0;
          ctx.save();ctx.font='bold 11px sans-serif';ctx.textAlign='center';
          for(let i=list.length-1;i>=0 && n<28;i--){
            const ft=list[i];
            const w=ft.labelHalfWidth??(ft.labelHalfWidth=ctx.measureText(ft.text).width/2+2);
            const edge=Math.max(0,(this.width/2-5)/this.scale-w);
            const x=Math.max(-edge,Math.min(edge,ft.x));
            let y=ft.y;
            for(let attempt=0;attempt<3;attempt++){
              let overlap=false;
              for(let j=0;j<n;j++){
                const other=slots[j];
                if(Math.abs(x-other.x)<w+other.w && Math.abs(y-other.y)<12){
                  overlap=true;break;
                }
              }
              if(!overlap)break;
              y-=13;
            }
            if(y<ft.y-27 || y< -191)continue;
            const slot=slots[n]??(slots[n]={});
            slot.x=x;slot.y=y;slot.w=w;n++;
            ctx.globalAlpha=Math.min(1,ft.life*1.4);
            ctx.fillStyle='#000';ctx.fillText(ft.text,x+1,y+1);
            ctx.fillStyle=ft.color||'#fff';ctx.fillText(ft.text,x,y);
          }
          ctx.restore();
        }

        _drawSeal(ctx,cast,t){
          const {x,y,boss,skill,left,duration}=cast;
          const color=skill.color, ratio=left/duration;
          const time=this.reduced.matches?0:t;
          const radius=Math.min(34,Math.max(23,21/this.scale));
          ctx.save();
          ctx.strokeStyle=color;
          ctx.lineWidth=1.5;
          ctx.globalAlpha=.6;
          ctx.setLineDash([2.5,5]);
          ctx.lineDashOffset=-time*22;
          ctx.beginPath();
          ctx.moveTo(boss.x,boss.y-8);
          ctx.quadraticCurveTo(0, y<0?-156:156, x,y);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalAlpha=1;
          ctx.translate(x,y);
          this._glow(ctx,0,0,radius*2.15,color,.48+Math.sin(time*5)*.11);
          const circle=(r,fill,line,width)=>{
            ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);
            if(fill){ctx.fillStyle=fill;ctx.fill();}
            if(line){ctx.lineWidth=width;ctx.strokeStyle=line;ctx.stroke();}
          };
          circle(radius+1.5,'#0d0f1df5','#130d20',3);
          circle(radius,null,color,.75);
          ctx.save();ctx.rotate(time*.45);
          ctx.fillStyle=color;
          for(let k=0;k<8;k++){
            ctx.rotate(Math.PI*.25);
            ctx.beginPath();ctx.moveTo(-2,-radius-1);ctx.lineTo(0,-radius-(k%2?7:4));ctx.lineTo(2,-radius-1);ctx.closePath();ctx.fill();
          }
          ctx.restore();
          circle(radius-4,null,'#474057',3.3);
          ctx.lineWidth=3.3;ctx.strokeStyle=left<1.5?'#fff5cd':color;
          ctx.beginPath();ctx.arc(0,0,radius-4,-Math.PI/2,Math.PI*(2*ratio-.5));ctx.stroke();
          ctx.scale(radius/25,radius/25);
          ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(12,0);ctx.lineTo(0,15);ctx.lineTo(-12,0);ctx.closePath();
          ctx.fillStyle=this._rgba(color,.16);ctx.fill();
          ctx.strokeStyle=color;ctx.lineWidth=1.6;ctx.stroke();
          ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#fff7e2';ctx.lineWidth=2.2;
          ctx.beginPath();
          ctx.moveTo(5,-9);ctx.lineTo(-4,1);ctx.lineTo(3,-1);ctx.lineTo(-4,9);
          ctx.stroke();
          ctx.restore();
        }

        _drawField(ctx,d,t){
          const fade=Math.min(1,d.life*2);
          ctx.save();
          ctx.translate(d.x,d.y);
          ctx.globalAlpha=fade;
          this._glow(ctx,0,0,d.r*1.35,d.color,.42);
          ctx.fillStyle=this._rgba(d.color,.15);ctx.strokeStyle=d.color;
          ctx.lineWidth=1.1;
          ctx.beginPath();ctx.arc(0,0,d.r,0,Math.PI*2);ctx.fill();ctx.stroke();
          ctx.lineWidth=2;
          ctx.beginPath();ctx.arc(0,0,d.r-3,-Math.PI/2,Math.PI*(d.life/d.maxLife*2-.5));ctx.stroke();
          ctx.rotate(d.ice?t*.16:0);
          for(let i=0;i<8;i++){
            if(d.ice){
              ctx.rotate(Math.PI/4);ctx.lineWidth=.85;ctx.strokeStyle='#c2fbff99';
              ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(0,-27);
              ctx.moveTo(-4,-23);ctx.lineTo(0,-18);ctx.lineTo(4,-23);ctx.stroke();
            }else{
              const f=(t*1.12+i*.31)%1,x=Math.sin(i*3.54)*20,y=Math.cos(i*2.13)*14;
              ctx.globalAlpha=fade*(1-f);
              ctx.fillStyle=i%2?'#ffcd63':'#ff793d';
              ctx.beginPath();ctx.moveTo(x-3,y);
              ctx.quadraticCurveTo(x-1,y-4,x+Math.sin(t*7+i)*3,y-9-f*12);
              ctx.quadraticCurveTo(x+7,y-2,x,y+1);ctx.fill();
            }
          }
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

        // All terrain uses its own seed and is painted only when the view changes.
        _landscape(c,biome,battle){
          const rng=new EvilTowerModules.Core.SeededRandom(10439+biome.id);
          const r=()=>rng.next(), w=this.width,h=this.height;
          const x=this.centerX, y=this.centerY;
          const horizon=battle?h*.44:y*.88, u=Math.min(w*.73, horizon*1.72);
          const glow=biome.accent, fire=[4,6,8].includes(biome.id);
          const sky=c.createLinearGradient(0,0,0,horizon*1.65);
          sky.addColorStop(0,'#050818');sky.addColorStop(.34,fire?'#372139':'#21214b');
          sky.addColorStop(.59,fire?'#c16b57':'#7b6ba3');sky.addColorStop(.84,'#142337');sky.addColorStop(1,'#080c18');
          c.fillStyle=sky;c.fillRect(0,0,w,h);
          const halo=(x,y,r,color,a)=>{ const f=c.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,this._rgba(color,a));f.addColorStop(1,this._rgba(color,0));c.fillStyle=f;c.fillRect(x-r,y-r,2*r,2*r); };
          const poly=(color,...points)=>{c.fillStyle=color;c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fill();};
          halo(x,horizon,u*.72,glow,.32);
          for(let i=0;i<w*horizon/740;i++){
            const px=r()*w,py=r()*horizon,sz=.35+r()**4*1.5;
            c.fillStyle=this._rgba('#f6e8ff',.28+r()*.65);c.fillRect(px,py,sz,sz);
            if(sz>1.75){halo(px,py,9,'#a8bfff',.4);c.fillStyle='#ffeed6b0';c.fillRect(px-3,py,7,.6);c.fillRect(px,py-4,.6,9);}
          }
          const mx=battle?w*.122:x-u*.279,my=horizon*(battle ? .55 : .685),mr=u*(battle ? .046 : .059);
          halo(mx,my,mr*4,'#aea5ff',.45);halo(mx,my,mr*1.45,'#f8eaff',.7);
          c.save();c.beginPath();c.arc(mx,my,mr,0,Math.PI*2);c.clip();c.fillStyle='#efe5f6';c.fillRect(mx-mr,my-mr,mr*2,mr*2);
          for(let i=0;i<58;i++){c.beginPath();c.arc(mx+(r()-.5)*mr*2,my+(r()-.5)*mr*2,r()*mr*.32,0,Math.PI*2);c.fillStyle='#7367af14';c.fill();}
          c.restore();
          // Thin ribbons of mist above the ridgeline.
          for(let i=0;i<105;i++){
            const px=w*r(),py=(.5+r()*.52)*horizon;
            c.save();c.translate(px,py);c.scale(1,.035+r()*.09);
            halo(0,0,(.06+r()*.26)*u,i%4?'#b9a2e8':'#ffe0b0',.045+r()*.12);c.restore();
          }
          const ridge=(z,base,amp,color)=>{
            const step=Math.max(1.5,u/215);
            let f=0;
            c.fillStyle=color;c.beginPath();c.moveTo(0,h);
            for(let i=0;i<=w+step;i+=step){
              f=f*.8+(r()-.5)*.24;
              const d=i/u;
              const alt=.36*Math.sin(d*13+z*2)+.32*Math.sin(d*24+z*7)+.18*Math.cos(d*63+z)+f+r()*.085;
              c.lineTo(i,base+amp*alt);
            }
            c.lineTo(w,h);c.fill();
          };
          ridge(1,horizon*.852,u*.101,'#37375899');
          ridge(2,horizon*.919,u*.107,'#2d3158');
          const castle=(px,py,a)=>{
            c.save();c.translate(px,py);c.scale(a,a);
            for(let j=-5;j<=5;j++){
              const ht=(j===0?78:13+r()*40),tw=6+r()*7,b=j*10;
              c.fillStyle='#171e39';c.fillRect(b,-ht,tw,ht+50);
              c.fillStyle='#2e344e';c.fillRect(b,-ht,2,ht);
              poly('#151933',b-2,-ht,b+tw*.48,-ht*1.48,b+tw+2,-ht);
              c.fillStyle='#131939';c.fillRect(b+tw*.48,-ht*1.48-6,.8,9);
              for(let k=5;k<ht;k+=6)if(r()>.55){
                c.fillStyle='#ffe2a6';c.fillRect(b+tw*.4,-ht+k,1.3,2.1);halo(b+tw*.4,-ht+k,4,'#ffb34e',.38);
              }
            }
            c.restore();
          };
          castle(battle?w*.875:x+u*.323,horizon*1.045,u/645);
          if(battle)castle(w*.069,horizon*1.18,u/980);
          ridge(3,horizon*1.135,u*.123,'#171f39');
          const pine=(px,py,len)=>{
            c.beginPath();c.moveTo(px,py-len);
            for(const sign of [-1,1]){
              c.moveTo(px,py-len);
              for(let k=1;k<=8;k++){
                const w=(.012+k*.016)*len,dy=py-len+len*.115*k;
                c.lineTo(px+sign*w*(.62+r()*.61),dy);c.lineTo(px+sign*w*.41,dy-w*.32);
              }
              c.lineTo(px,py-len*.14);
            }
            c.fill();c.fillRect(px-len*.01,py-len*.32,len*.02,len*.32);
          };
          for(let z=0;z<3;z++){
            const col=['#131e32','#0e1728','#0a1020'][z];
            const base=horizon*(1.125+.143*z);
            halo(x,base,u*.7,glow,.09);
            c.fillStyle=col;
            for(let px=0;px<w+u*.05;px+=u*(.004+r()*.019)){
              const dy=base+Math.sin(px/u*16+z)*u*.046-u*.16*Math.min(1,Math.abs((px-x)/u))**2;
              const len=(.035+r()**2*.16)*(1+z*.55)*u;
              pine(px,dy,len);c.fillRect(px,dy-len*.09,u*.026,h);
            }
            if(z<2)for(let k=0;k<8;k++){c.save();c.translate(w*r(),base);c.scale(1,.15);halo(0,0,u*.5,'#8da0d3',.115);c.restore();}
          }
          const ground=c.createLinearGradient(0,horizon,0,horizon*1.62);
          ground.addColorStop(0,'#070c1500');ground.addColorStop(.65,this._rgba(biome.ground,.61));ground.addColorStop(1,'#060b15');
          c.fillStyle=ground;c.fillRect(0,horizon,w,h);
          for(let i=0;i<w*.34;i++){
            const px=w*r(),py=horizon*(1.22+r()*.87),size=.4+r()**3*1.6;
            if(i%8===0)halo(px,py,size*7,glow,.25);
            c.fillStyle=this._rgba(i%3?glow:'#ffde9a',.1+r()*.63);c.fillRect(px,py,size,size);
          }
          const v=c.createRadialGradient(x,y,0,x,y,Math.max(w,h)*.82);
          v.addColorStop(0,'#05081300');v.addColorStop(.68,'#05081366');v.addColorStop(1,'#050813f2');
          c.fillStyle=v;c.fillRect(0,0,w,h);
        }

        _plinth(c,biome){
          const color=biome.accent;
          const ellipse=(rx,ry,y,col,edge)=>{
            c.fillStyle=col;c.beginPath();c.ellipse(0,y,rx,ry,0,0,Math.PI*2);c.fill();
            if(edge){c.lineWidth=.55;c.strokeStyle=edge;c.stroke();}
          };
          this._glow(c,0,-28,95,'#a276ff',.25);
          for(let j=0;j<3;j++){
            const radius=97-j*17;
            ellipse(radius,radius*.227,25-j*4,'#080b17','#33354a');
            ellipse(radius,radius*.227,21-j*4,'#1c2438','#74668a');
            for(let i=0;i<23;i++){
              const a=i/22*Math.PI;
              c.fillStyle='#090f1d';c.fillRect(Math.cos(a)*radius,21-j*4+Math.sin(a)*radius*.227,.55,4);
            }
          }
          ellipse(58,12,13,'#19263a',color+'99');
          ellipse(48,9.5,13,'#172335','#897c77');
          for(const sign of [-1,1]){
            for(const n of [0,1]){
              const px=sign*(49+n*32),py=10+n*10;
              c.save();c.translate(px,py);
              c.fillStyle='#090f20';c.fillRect(-3,-14,6,14);c.fillRect(-5,-1,10,2);
              c.fillStyle='#59607e';c.fillRect(-3,-13,1.3,12);c.fillRect(-4,-13,8,2);
              c.fillStyle='#9991a1';c.fillRect(-5,-15,10,1);
              c.fillStyle='#ab9259';c.fillRect(-3,-9,6,.8);
              this._glow(c,0,-16,16,'#ff8b38',.55);c.restore();
            }
          }
        }

        _pavement(c,biome){
          const rng=new EvilTowerModules.Core.SeededRandom(9381+biome.id);
          const r=()=>rng.next(),tone=biome.accent, tau=2*Math.PI;
          c.save();c.translate(0,6);c.scale(1,.74);
          const ring=(radius,color,line=1,dy=0,fill=false)=>{
            c.beginPath();c.arc(0,dy,radius,0,tau);
            if(fill){c.fillStyle=color;c.fill();}else{c.lineWidth=line;c.strokeStyle=color;c.stroke();}
          };
          ring(240,'#050917',1,12,true);ring(239,'#4c4554',.9,10);ring(239,'#0c1020',1,5,true);
          ring(238,'#10172a',1,0,true);
          const radii=[0,48,74,103,133,164,193,215,235];
          for(let j=1;j<radii.length;j++){
            const inner=radii[j-1],outer=radii[j],n=j===1?1:j*8;
            for(let k=0;k<n;k++){
              const a=tau*(k+.5*(j%2))/n,b=a+tau/n;
              const light=r();
              c.beginPath();c.arc(0,0,outer,a,b);c.arc(0,0,inner,b,a,true);c.closePath();
              c.fillStyle=this._rgba(j===8?'#727594':'#4a5776',j===8?.28+light*.23:.12+light*.13);
              c.fill();c.strokeStyle='#05091a9c';c.lineWidth=j===8?1.2:.66;c.stroke();
              c.beginPath();c.arc(0,0,outer-.87,a,b);c.strokeStyle='#d2d7ff21';c.lineWidth=.65;c.stroke();
            }
          }
          const patina=c.createRadialGradient(0,-25,0,0,0,234);
          patina.addColorStop(0,this._rgba(tone,.19));patina.addColorStop(.56,this._rgba(biome.ground,.45));patina.addColorStop(1,'#06091926');
          ring(234,patina,1,0,true);
          for(let i=0;i<4000;i++){
            const a=tau*r(),d=Math.sqrt(r())*232;
            c.fillStyle=i%3?'#01051025':'#dde0fe10';c.fillRect(Math.cos(a)*d,Math.sin(a)*d,r()*2.2,r()*1.25);
          }
          ring(238,'#9b8a7b',1.25);ring(235,'#d7c6a9',.5);ring(217,'#110f20',2);
          ring(214,tone+'99',.7);ring(209,tone+'65',.5);ring(49,'#977c59',1);
          ring(43,'#a48c63',.5);ring(106,tone+'35',.75);
          for(let i=0;i<64;i++){
            c.save();c.rotate(i*tau/64);
            c.strokeStyle=i%4?tone+'77':'#fee5ab';c.lineWidth=.88;
            c.beginPath();c.moveTo(-2,-229);c.lineTo(1,-225);c.lineTo(-2,-221);c.moveTo(1,-225);c.lineTo(3,-228);c.stroke();
            if(i%8===0){
              c.fillStyle='#141628';c.beginPath();c.moveTo(0,-240);c.lineTo(10,-225);c.lineTo(0,-210);c.lineTo(-10,-225);c.closePath();c.fill();c.stroke();
              this._glow(c,0,-225,19,tone,.65);
              c.fillStyle=tone;c.beginPath();c.moveTo(0,-232);c.lineTo(4,-225);c.lineTo(0,-218);c.lineTo(-4,-225);c.closePath();c.fill();
              c.fillStyle='#fcffde';c.fillRect(-.67,-229,1.4,6.6);
              c.strokeStyle=tone+'46';c.lineWidth=.6;
              c.beginPath();c.moveTo(-3,-207);c.lineTo(0,-110);c.lineTo(3,-207);c.stroke();
            }
            c.restore();
          }
          c.restore();
        }

        _ambient(c,biome,t,battle){
          const {width:w,height:h,scale:s,centerX:x,centerY:y}=this;
          if(this.quality==='eco' && battle)return;
          if(this.quality!=='eco')for(const m of this.ambientMotes){
            const px=x+m.x*w/680+Math.sin(m.phase+t*m.drift)*21;
            const py=y+m.y*h/580+Math.cos(m.phase+t*m.drift)*18;
            c.globalAlpha=m.alpha*(1.4+Math.sin(m.phase+t*m.drift*2));
            c.fillStyle=m.phase<3?biome.accent:'#f5d6ff';
            c.fillRect(px,py,m.size,m.size);
          }
          c.globalAlpha=1;
          if(battle)return;
          c.save();c.translate(x,y);c.scale(s,s);
          for(let i=0;i<4;i++){
            const n=i%2,px=(i<2?-1:1)*(49+n*32),py=-5+n*10;
            const a=Math.sin(t*7+i*10);
            this._glow(c,px,py-3,10+a*1.25,'#ff8431',.84);
            for(let j=0;j<3;j++){
              c.beginPath();c.moveTo(px-3+j,py);
              c.quadraticCurveTo(px-4+j,py-3,px+a*(1+j),py-9+j*2+a);
              c.quadraticCurveTo(px+4-j,py-3,px+2.7-j,py);
              c.fillStyle=['#fe6624','#ffb749','#fffdd1'][j];c.fill();
            }
          }
          c.restore();
        }

        _drawMatrixRain(c,t){
          // Reuse a small atlas of glyph trains. Keep the centre clear.
          if(!this.rain){
            this.rain=[];
            const rng=new EvilTowerModules.Core.SeededRandom(3157), chars='01:¦+<>アイウエオカキクケコ';
            for(let k=0;k<16;k++){
              const img=document.createElement('canvas'),g=img.getContext('2d');
              const count=7+k%9;
              img.width=32;img.height=28*count;
              g.font='22px monospace';g.textAlign='center';
              for(let i=0;i<count;i++){
                g.fillStyle=i?'#61eabb':'#c3fff4';g.globalAlpha=i?Math.pow(1-i/count,1.3)*.65:1;
                g.fillText(chars[rng.int(0,chars.length-1)],16,img.height-i*28-3);
              }
              this.rain.push(img);
            }
          }
          c.save();
          const gap=Math.min(this.scale*245,this.width*.43);
          c.beginPath();c.rect(0,0,this.width,this.height);c.moveTo(this.centerX+gap,this.centerY);
          c.ellipse(this.centerX,this.centerY,gap,this.scale*184,0,0,Math.PI*2);c.clip('evenodd');
          c.globalAlpha=.42;
          for(let i=0;i<this.width/34;i++){
            const strip=this.rain[(i*7)%16],h=strip.height*.5;
            const y=(t*(28+i*17%51)+i*173.71)%(this.height+h+30)-h;
            c.drawImage(strip,5+i*34,y,16,h);
          }
          c.restore();
        }

        // Reusable unit miniatures. Boots, attack lean, damage states and flying
        // motion are animated separately so health and position stay authoritative.
        _miniature(e){
          const id=e.isBoss?'boss'+e.bossIndex:e.id;
          const cached=this.units.get(id);
          if(cached)return cached;
          const tile=document.createElement('canvas');tile.width=tile.height=160;
          const c=tile.getContext('2d');c.translate(80,80);c.scale(4,4);
          c.lineJoin='round';c.lineCap='round';
          const ink='#0b1020',gold='#fac672',pale='#fff2ca',steel='#aebed9',dark='#41455f',red='#cb3557';
          const path=(p,fill,edge=ink,width=1)=>{
            const q=new Path2D(p);
            if(fill){c.fillStyle=fill;c.fill(q);}
            if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(q);}
          };
          const line=(p,col,w=1)=>path(p,null,col,w);
          const shade=(lo,hi)=>{const g=c.createLinearGradient(-5,-6,5,4);g.addColorStop(0,hi);g.addColorStop(1,lo);return g;};
          const metal=shade(dark,'#edfbff'),trim=shade('#8d532d',pale);
          if(id==='hound'){
            path('M-7 0L-14 -7L-12 0L-7 5L-2 4L3 6L7 1L12 0L13 -3L9 -4L7 -10L3 -5L-6 -4Z',shade('#573340','#bf8365'));
            path('M1 -4L4 -2L6 2L4 5L2 1L-2 -3Z',red);
            line('M7 -3L9 -3',pale,1.5);line('M9 0L9 1',pale);
          }else if(id==='ram'||id==='siege_tower'||e.flying){
            if(e.flying){
              path('M-12 -6Q-10 -15 2 -14Q11 -14 13 -6Q11 2 0 2Q-10 2 -12 -6Z',shade('#812f38','#ffbd6d'));
              line('M-11 -7H12M-6 -12Q-10 -6 -5 1L-4 6M6 -12Q10 -6 5 1L4 6',gold);
              path('M-6 5H6L4 9H-4Z',trim);
            }else{
              if(id==='siege_tower'){
                path('M-8 5L-6 -11H6L8 5Z',shade('#452439','#bd805a'));
                line('M-5 -9L5 1M-5 1L5 -9M-6 -5H6',gold);
                path('M-8 -9V-14H-5V-12H-2V-14H2V-12H5V-14H8V-9Z',metal);
              }else{
                path('M-12 -4H10L15 0L10 4H-12Z','#96604a');path('M6 -5H11L15 0L11 5H6Z',metal);
                line('M-9 -4V4M-2 -4V4',gold,2);
              }
              for(const x of [-6,6]){c.beginPath();c.arc(x,5,3.8,0,Math.PI*2);c.fillStyle=dark;c.fill();c.strokeStyle=gold;c.stroke();}
            }
          }else{
            const mage=e.healer||id==='battlemage',archer=id==='archer',king=e.isBoss,angel=e.auraShield;
            const robe=king?Data.SIEGE_SKILLS[e.bossIndex-1].color:mage?e.color:archer?'#48ac78':angel?pale:'#5079be';
            if(king && e.bossIndex===5){
              for(const sign of [-1,1]){
                c.save();c.scale(sign,1);
                path('M3 2Q5 -8 18 -15L14 -5L18 -8L13 1L16 -1L10 6Z',shade('#9a2c6d',robe),gold,.7);
                line('M6 0L13 -8M7 2L13 -3',pale,.7);c.restore();
              }
            }
            if(angel){
              for(let i of [1,-1]){c.save();c.scale(i,1);path('M3 2Q8 -11 16 -12L12 -4L14 -5L9 1L11 1L4 6Z',pale);c.restore();}
            }
            path('M-5 -4L-10 7L-3 5L3 7L6 2L4 -4Z',robe);
            path('M-4 -5H4L6 5L1 7L-5 5Z',mage||archer?shade(dark,robe):metal);
            line('M-4 2L5 2',ink,2);line('M0 2L2 2',gold,1.5);
            if(mage||archer){
              path('M-6 -5L-4 -10L0 -14L5 -10L6 -4L1 -1L-4 -2Z',robe);
              path('M-3 -5L0 -9L4 -7L4 -4L0 -3Z',ink);
            }else{
              path('M-6 -6L-5 -10L-1 -12L4 -11L6 -8L6 -3L2 -1L-4 -3Z',king||angel?trim:metal);
              path('M-4 -7L1 -6L6 -7L5 -4L1 -3L-4 -5Z',ink,null);
              line('M0 -10L1 -6V-2',king?gold:steel,1);
              if(king){
                if(e.bossIndex===1 || e.bossIndex===3){
                  path('M-4 -9L-10 -11L-12 -17L-7 -13L-3 -12Z M4 -9L10 -11L12 -17L7 -13L3 -12Z',e.bossIndex===1?pale:metal);
                }else if(e.bossIndex===4)path('M-6 -9Q-3 -17 0 -18Q4 -16 6 -9L0 -11Z',shade('#452467',robe),gold,.65);
                else path('M-6 -9L-8 -15L-3 -12L0 -17L3 -12L7 -15L5 -9Z',gold);
                path('M0 -14L2 -11L0 -9L-2 -11Z',robe,pale,.5);
              }
              else if(angel)line('M-5 -13Q0 -16 5 -13Q0 -11 -5 -13Z',gold,1.5);
              else if(id!=='peasant')path('M-1 -11Q-2 -17 -10 -12L-7 -9Q-5 -13 -1 -11Z',red,.0);
            }
            line('M-1 -6L0 -6M3 -6L4 -6',king?'#ff8e69':'#b0faff',1.25);
            if(king && e.bossIndex===3){
              line('M6 5L12 -11',gold,2.4);
              path('M6 -11L10 -15L18 -11L16 -4L6 -8Z',metal,gold,1);
            }else if(king && e.bossIndex===4){
              line('M8 8L11 -11',gold,2);
              path('M11 -17L15 -12L11 -6L7 -12Z',robe,pale);
            }else if(archer){
              line('M8 -10Q17 0 8 9Z','#e7ba75',1.55);line('M4 0H16M14 -2L16 0L14 2',pale);
            }else if(mage||angel){
              line('M8 7L10 -12','#ae7740',2.2);line('M8 6L10 -11',gold,.8);
              if(e.healer)line('M10 -15V-7M6 -11H14',pale,2.4);
              else if(angel)path('M9 -14L16 -11L16 -5L9 -8Z',red);
              else path('M10 -16L13 -11L10 -7L7 -11Z','#85eaff',pale);
            }else{
              line('M6 4L10 -5',gold,2);
              path('M7 -2L11 -11L14 -13L14 -9L10 -1Z',pale);
              line('M6 -3L11 -1',gold,1.6);
            }
            path('M4 -2L8 -2L9 1L6 2L4 1Z',metal);
            if(king||id==='shieldbearer'||id==='knight'){
              path('M-11 -3L-6 -5L-1 -3L-2 3L-6 7L-10 4Z',king?shade('#481936',robe):'#39537f',gold,1.2);
              line('M-6 -3V4M-9 -1H-3',pale,1.15);
            }
          }
          this.units.set(id,tile);
          return tile;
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
          ctx.strokeStyle=this._rgba(cColor,isOverload ? .63 : .26);ctx.lineWidth=.8;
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
          const phase=mod.visualPhase ?? (mod.visualPhase=String(mod.uid||mod.id||'').split('').reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0)%628/100);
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
          const current=this.previousEnemies; current.clear();
          for(const e of battle.enemies) if(e.hp>0) current.set(e.uid,e);
          for(const [id,e] of this.lastEnemies){
            if(!current.has(id)&&e.hp<=0&&this.departures.length<32){
              this.departures.push({x:e.x,y:e.y,r:e.radius||7.5,color:e.color||'#90a4ae',icon:e.icon,age:0});
            }
          }
          this.previousEnemies=this.lastEnemies;this.lastEnemies=current;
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
          const stride=Math.sin(phase)*motion.walk*1.85;
          const scale=r/8.4;
          ctx.translate(e.x,e.y+bob);
          ctx.scale(e.x>0?-scale:scale,scale);
          if(!e.flying && e.id!=='ram' && e.id!=='siege_tower'){
            const spread=e.id==='hound'?5:2.5;
            ctx.fillStyle='#101322';
            ctx.fillRect(-spread-1.6+stride,3,3.4,6-Math.max(0,stride));
            ctx.fillRect(spread-1.6-stride,3,3.4,6+Math.min(0,stride));
            ctx.fillStyle='#8b7b79';
            ctx.fillRect(-spread-1+stride,7-Math.max(0,stride),3,1.4);
            ctx.fillRect(spread-1-stride,7+Math.min(0,stride),3,1.4);
          }
          ctx.rotate(attack*.085);
          ctx.drawImage(this._miniature(e),-20,-20,40,40);
          ctx.restore();
          ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
          if(e.corrodedTimer>0)this._glow(ctx,e.x,e.y,r*1.7,'#69f0ae',.48);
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
          if(e.ward>0){
            ctx.save();ctx.strokeStyle='#9ddbff';ctx.fillStyle='#459fff30';ctx.lineWidth=1.8;
            ctx.beginPath();
            for(let k=0;k<6;k++){
              const a=k*Math.PI/3+t*.5;
              ctx.lineTo(e.x+Math.cos(a)*(r+9),e.y-4+Math.sin(a)*(r+9));
            }
            ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
          }
          if(e.rush>0){
            ctx.save();ctx.translate(e.x,e.y);ctx.rotate(Math.atan2(e.y,e.x));
            ctx.lineWidth=1;ctx.strokeStyle='#ffba78';
            for(let k=-1;k<=1;k++){ctx.beginPath();ctx.moveTo(r,k*4);ctx.lineTo(r+6+Math.sin(t*15+k)*4,k*4);ctx.stroke();}
            ctx.restore();
          }
          if(e.bleedTime>0){
            ctx.fillStyle='#ff3056';
            for(let k=0;k<3;k++){
              const phase=(t*1.7+k/3)%1;
              ctx.beginPath();ctx.arc(e.x+r+k*1.8,e.y-5+phase*12,1.8*(1-phase),0,Math.PI*2);ctx.fill();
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
            const by = e.y + bob - r*1.98 - 5;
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
          // Tint and profile are static. Only the local transform and tail vary per frame.
          const span=Math.round(len);
          const key=color+'|'+element+'|'+r+'|'+span;
          let tile=this.projectileTiles.get(key);
          if(!tile){
            if(this.projectileTiles.size>=112)this.projectileTiles.clear();
            tile=document.createElement('canvas');
            tile.width=240;tile.height=184;
            const c=tile.getContext('2d');
            c.translate(148,92);c.scale(4,4);
            this._paintBolt(c,span,r,color,element);
            this.projectileTiles.set(key,tile);
          }
          ctx.drawImage(tile,-37,-23,60,46);
          ctx.restore();
        }

        _paintBolt(ctx,len,r,color,element){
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
          ctx.beginPath();
          const ring=radius*1.08;
          for(let k=0;k<8;k++){
            const angle=k*Math.PI/4+(r.x+r.y)*.015;
            ctx.moveTo(Math.cos(angle)*ring,Math.sin(angle)*ring);
            ctx.arc(0,0,ring,angle,angle+.15+life*.17);
          }
          ctx.stroke();
          ctx.restore();
        }

        _drawParticle(ctx, pt) {
          const life = Math.max(0,Math.min(1,pt.life/pt.maxLife));
          const size = Math.max(.25, pt.size * (.45 + life*.55));
          ctx.save(); ctx.globalAlpha = life;
          if (pt.glowing) {
            let spark=this.sparks.get(pt.color);
            if(!spark){
              if(this.sparks.size>=96)this.sparks.delete(this.sparks.keys().next().value);
              spark=document.createElement('canvas');spark.width=spark.height=48;
              const c=spark.getContext('2d');
              this._glow(c,24,24,24,pt.color,.7);
              c.fillStyle='#fff5db';c.beginPath();c.arc(24,24,3.72,0,Math.PI*2);c.fill();
              this.sparks.set(pt.color,spark);
            }
            ctx.strokeStyle = pt.color; ctx.lineWidth = size*.9; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(pt.x-pt.vx*.03,pt.y-pt.vy*.03); ctx.lineTo(pt.x,pt.y); ctx.stroke();
            ctx.globalCompositeOperation='lighter';
            ctx.drawImage(spark,pt.x-size*3.1,pt.y-size*3.1,size*6.2,size*6.2);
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
          const animated=points.animated??(points.animated=points.map(()=>[0,0]));
          ctx.beginPath();
          for(let i=0;i<points.length;i++){
            const off=(!b.jagged||i===0||i===points.length-1)?0:
              Math.sin(t*26+i*2.6)*Math.sin(Math.PI*i/(points.length-1))*Math.min(3,dist*.035)*alpha;
            const xy=animated[i];
            xy[0]=points[i][0]-dy/dist*off;xy[1]=points[i][1]+dx/dist*off;
            if(i)ctx.lineTo(xy[0],xy[1]);else ctx.moveTo(xy[0],xy[1]);
          }
          ctx.strokeStyle=color; ctx.globalAlpha=alpha*.12; ctx.lineWidth=width*7; ctx.stroke();
          ctx.globalAlpha=alpha*.24; ctx.lineWidth=width*4.2; ctx.stroke();
          ctx.globalAlpha=alpha*.68; ctx.lineWidth=width*2.15; ctx.stroke();
          ctx.strokeStyle='#fff9ed'; ctx.globalAlpha=alpha*.92; ctx.lineWidth=Math.max(.65,width*.62); ctx.stroke();
          this._glow(ctx,b.x1,b.y1,Math.max(7,width*3.4),color,alpha*.26);
          this._glow(ctx,b.x2,b.y2,b.meteor?28:Math.max(10,width*4.8),color,alpha*.72);
          ctx.fillStyle = 'rgba(255,255,255,' + (alpha*0.22) + ')';
          if(points.length>2){
            const r=Math.max(.9,width*.3);
            ctx.beginPath();
            for(let i=1;i<points.length-1;i++){
              const [x,y]=animated[i];
              ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,Math.PI*2);
            }
            ctx.fill();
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

