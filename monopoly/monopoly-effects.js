// Monopoly — effects
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("soviet-posters", function () {
        /**
         * ============================================================================
         * 13. ПЕРЕМЕЩЕНИЕ ПО КЛЕТКАМ, СОБЫТИЯ И СОВЕТСКИЕ СЮЖЕТНЫЕ АНИМАЦИИ
         * ============================================================================
         */
        function triggerSovietPoster(kind, playerName = '', extraText = '') {
            const overlay = document.getElementById('tauntOverlay');
            overlay.classList.remove('hidden');

            if (kind === 'obkhss') {
                sfx.obkhssSiren();
                overlay.innerHTML = `
                    <div class="taunt-banner obkhss-siren bg-[#1a1012]/95 border-4 border-red-500 rounded-2xl p-4 sm:p-6 text-center max-w-md shadow-2xl">
                        <div class="inline-block px-3 py-0.5 rounded bg-red-600 text-white font-black text-[10px] tracking-widest uppercase mb-2">
                            🚨 СОВЕРШЕННО СЕКРЕТНО • ОБХСС СССР 🚨
                        </div>
                        <div class="text-3xl sm:text-4xl mb-2">🕵️‍♂️🔦</div>
                        <div class="font-extrabold text-sm sm:text-lg text-amber-200 leading-snug">
                            «Товарищу майору будет интересно знать, откуда у гражданина <span class="text-white underline">${playerName}</span> столько денег!»
                        </div>
                    </div>`;
            } else if (kind === 'party_rent') {
                sfx.sovietAnthemFanfare();
                spawnConfetti();
                overlay.innerHTML = `
                    <div class="taunt-banner bg-gradient-to-b from-red-800 to-red-950 border-4 border-amber-400 rounded-2xl p-4 sm:p-6 text-center max-w-md shadow-2xl">
                        <div class="text-3xl sm:text-4xl mb-1">🎖️☭🎖️</div>
                        <div class="font-black text-base sm:text-xl text-amber-300 leading-snug">
                            «Партия вас не забудет, товарищ ${playerName}, вы верно служили Родине!»
                        </div>
                        <div class="text-xs text-amber-100/90 mt-2 font-semibold">${extraText}</div>
                    </div>`;
            } else if (kind === 'five_year_plan') {
                sfx.sovietAnthemFanfare();
                overlay.innerHTML = `
                    <div class="taunt-banner bg-red-800/95 border-4 border-amber-300 rounded-2xl p-4 sm:p-5 text-center max-w-md shadow-2xl">
                        <div class="text-3xl mb-1">🏭★🚩</div>
                        <div class="font-black text-base sm:text-lg text-amber-300 uppercase">
                            «Пятилетку — в три года! Ударный труд на благо Республики!»
                        </div>
                    </div>`;
            } else if (kind === 'nationalized') {
                sfx.jail();
                overlay.innerHTML = `
                    <div class="taunt-banner bg-slate-950/95 border-4 border-red-600 rounded-2xl p-4 sm:p-5 text-center max-w-md shadow-2xl">
                        <div class="text-3xl mb-1">📜☭</div>
                        <div class="font-black text-base sm:text-lg text-red-400">
                            «Активы гражданина ${playerName} национализированы в фонд пятилетки!»
                        </div>
                    </div>`;
            }

            setTimeout(() => overlay.classList.add('hidden'), 4200);
        }

});

window.MonopolyModules.definePart("particles", function () {
        const fxCanvas = document.getElementById('fxCanvas');
        const fxCtx = fxCanvas.getContext('2d');
        let particles = [];

        function resizeFxCanvas() {
            fxCanvas.width = fxCanvas.clientWidth || 400;
            fxCanvas.height = fxCanvas.clientHeight || 400;
        }

        function spawnEmojiRain(emojis, count = 36) {
            resizeFxCanvas();
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * fxCanvas.width,
                    y: -20 - Math.random() * 120,
                    vx: (Math.random() - 0.5) * 3,
                    vy: 2.5 + Math.random() * 4.5,
                    size: 18 + Math.random() * 14,
                    emoji: emojis[i % emojis.length],
                    life: 110 + Math.random() * 35
                });
            }
            requestAnimationFrame(animateParticles);
        }

        function spawnConfetti() {
            spawnEmojiRain(['🎉', '🎊', '✨', '💰', '🏆'], 45);
        }

        function spawnTeleportBurst() {
            resizeFxCanvas();
            for (let i = 0; i < 35; i++) {
                const ang = (Math.PI * 2 * i) / 35;
                particles.push({
                    x: fxCanvas.width / 2,
                    y: fxCanvas.height / 2,
                    vx: Math.cos(ang) * (2 + Math.random() * 4),
                    vy: Math.sin(ang) * (2 + Math.random() * 4),
                    size: 3 + Math.random() * 3,
                    color: '#38bdf8',
                    life: 40
                });
            }
            requestAnimationFrame(animateParticles);
        }

        function animateParticles() {
            if (particles.length === 0) {
                fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
                return;
            }
            fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
            particles.forEach(pt => {
                pt.x += pt.vx;
                pt.y += pt.vy;
                if (!pt.emoji) pt.vy += 0.15;
                pt.life--;
                if (pt.emoji) {
                    fxCtx.font = `${Math.round(pt.size)}px sans-serif`;
                    fxCtx.fillText(pt.emoji, pt.x, pt.y);
                } else {
                    fxCtx.fillStyle = pt.color;
                    fxCtx.fillRect(pt.x, pt.y, pt.size, pt.size);
                }
            });
            particles = particles.filter(pt => pt.life > 0);
            requestAnimationFrame(animateParticles);
        }

});

