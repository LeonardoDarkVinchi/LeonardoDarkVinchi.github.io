__mods["src/main.js"] = (() => {
    const { claimAniki } = __mods["src/competition/AbilityPresentation.js"];
    const { unlock } = __mods["src/characters/Progression.js"];
    const { chooseReputation } = __mods["src/story/ReputationStories.js"];
    const { resolveDialogue } = __mods["src/competition/DialogueChoices.js"];
    const { grudge } = __mods["src/competition/TensionSystem.js"];
    const { socialPreview } = __mods["src/competition/SocialSystem.js"];
    const { appealOptions, appealDescription } = __mods["src/obhss/RuleEngine.js"];
    const { chooseChapterStory } = __mods["src/story/HeroStories.js"];
    const { camera, crowd } = __mods["src/ui/Broadcast.js"];
    const { radioView, refreshRadio } = __mods["src/ui/RadioView.js"];
    const { pose, playExchange, spinPerformance } = __mods["src/ui/CharacterAnimation.js"];
    const { linesFor } = __mods["src/ui/Performance.js"];
    const { newGame, log } = __mods["src/core/GameState.js"];
    const { heroes, cast, leagues } = __mods["data/characters.js"];
    const { intro, chooseIntro, hubAction, finish } = __mods["src/story/StoryEngine.js"];
    const { startMatch, throwGesture, finishGesture, enemySpinDone, enemyAnswerDone, finishEnemyTurn, setRoles, setupRound, playerSpin, useSkill, answerQuestion, nextRound, postMatch, prize, appealCurrent } = __mods["src/competition/MatchManager.js"];
    const { save, load, valid, readSettings, storeSettings, exportSave } = __mods["src/persistence/SaveManager.js"];
    const { AudioEngine } = __mods["src/audio/AudioEngine.js"];
    const { Dialogue } = __mods["src/ui/Dialogue.js"];
    const { animateSlot } = __mods["src/ui/SlotAnimation.js"];
    const { animateGesture } = __mods["src/ui/GestureAnimation.js"];
    const V = __mods["src/ui/Views.js"];
    const app = document.querySelector('#app'),
    modal = document.querySelector('#modal'),
    mc = document.querySelector('#modal-content');
    let lastInspection = null;
    const seenReactions = new WeakMap();
    let s = null,
    view = 'menu',
    introIndex = 0,
    locked = false,
    toastTimer = null;
    const settings = readSettings(),
    audio = new AudioEngine(settings),
    dialogue = new Dialogue(audio, settings);
    const e = V.esc;
    function scrollMobile(selector, opts) {
        if (innerWidth < 980 || innerHeight < 600)
            app.querySelector(selector)?.scrollIntoView(opts);
    }
    function prepareDesk() {
        const panel = app.querySelector('.control-panel'),
        body = panel?.querySelector('.control-body'),
        actions = panel?.querySelector('.control-actions');
        if (!body || !actions)
            return;
        const social = body.querySelector('#social'),
        field = body.querySelector('.rival-field');
        if (social && field) {
            const update = () => {
                field.hidden = !['taunt', 'provoke', 'peace'].includes(social.value);
                const preview = body.querySelector('#social-preview');
                if (!preview)
                    return;
                const actor = body.querySelector('#target')?.value,
                target = body.querySelector('#rival-target')?.value;
                const v = field.hidden || social.value === 'peace' ? null : socialPreview(s, social.value, actor, target);
                preview.textContent = v ? `Ожидаемое давление: +${v.impact} стресса. ${social.value === 'taunt' ? 'Без нарушения.' : v.severity ? 'ОБХСС: повтор или низкий самоконтроль — замечание.' : 'Первый вызов без замечания при достаточном самоконтроле.'}${v.recent ? ' Эффект ослаблен повтором.' : ''} Неприязнь адресата: ${v.memory}/100.` : ({
                    focus: 'Снижает напряжение и усталость выбранного участника.',
                    support: 'Восстанавливает выбранного товарища. Эффект зависит от доверия.',
                    joke: 'Снижает стресс всей команды.',
                    respect: 'Повышает мораль и доверие.',
                    peace: `Неприязнь ${grudge(s, target, actor)} / 100. Перемирие снижает её на 25 в обе стороны, стресс обоих уменьшается.`,
                    timeout: 'Один раз за матч: вся команда восстанавливает 22 стресса и усталости, +11 морали. Заменяет обычную тактику, ход не теряется.',
                    argue: 'Среднее нарушение: −100/150 очков.',
                    cheat: 'Грубое нарушение: дисквалификация.'
                }
                        [social.value] || '');
            };
            for (const el of[social, body.querySelector('#target'), body.querySelector('#rival-target')])
                el?.addEventListener('change', update);
            update();
        }
        const buttons = body.querySelectorAll('[data-act=setup],[data-act=spin],[data-act=enemy-finish],[data-act=next-round],[data-act=appeal]');
        for (const button of buttons)
            actions.append(button);
        actions.hidden = !actions.childElementCount;
    }
    function toast(t) {
        const el = document.querySelector('#toast');
        el.textContent = t;
        el.classList.add('visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('visible'), 2800);
    }
    function commit() {
        if (s && !save(s))
            toast('Не удалось сохранить прогресс. Экспортируйте сохранение вручную.');
    }
    function render() {
        dialogue.stop();
        document.body.classList.toggle('reduced', settings.reduced);
        const scene = view === 'game' && s ? s.scene : view;
        let bg = 'menu',
        html = '';
        if (scene === 'menu')
            html = V.menu(!!load());
        else if (scene === 'select')
            html = V.selectHero(settings);
        else if (scene === 'letter') {
            bg = 'apartment';
            html = V.letter(s);
        } else if (scene === 'intro') {
            bg = 'apartment';
            html = V.introView(s, introIndex);
        } else if (scene === 'hub') {
            bg = 'apartment';
            html = V.hub(s);
        } else if (scene === 'match') {
            bg = leagues[s.league].bg;
            html = V.match(s);
        } else if (scene === 'postmatch') {
            bg = leagues[s.league].bg;
            html = V.post(s);
        } else if (scene === 'prize') {
            bg = 'palace';
            html = V.prizeView(s);
        } else if (scene === 'ending') {
            bg = 'palace';
            html = V.endingView(s);
        }
        document.body.dataset.bg = bg;
        document.body.classList.toggle('match-layout', scene === 'match');
        app.innerHTML = V.header(view === 'game' ? s : null) + radioView(settings) + html;
        if (scene === 'match')
            prepareDesk();
        refreshRadio(app, audio.radio);
        audio.setScene(scene === 'ending' ? 'ending' : bg);
        audio.setCamera(scene === 'match' ? (s.match.phase.startsWith('enemy-') ? 'enemy' : 'player') : null);
        const d = app.querySelector('.dialogue');
        if (d) {
            const text = d.querySelector('.dialogue-text').textContent;
            const name = d.querySelector('.speaker').textContent;
            dialogue.show(d, name, text);
            const id = Object.keys(cast).find(id => cast[id].name === name);
            if (id) {
                pose(app, id, 'talk');
                const nodes = [...app.querySelectorAll(`.rig[data-character="${id}"]`)];
                setTimeout(() => nodes.forEach(n => {
                        if (n.isConnected && n.dataset.pose === 'talk')
                            n.dataset.pose = 'idle';
                    }), Math.min(7000, Math.max(800, text.length * 25)));
            }
        }
        if (scene === 'match') {
            const cut = app.querySelector('.inspector-cut');
            if (cut) {
                const key = `${s.league}:${s.match.round}:${s.match.violations.length}`;
                if (lastInspection !== key) {
                    lastInspection = key;
                    pose(app, 'inspector', 'talk');
                    audio.play('stamp');
                    cut.classList.add('stamping');
                    setTimeout(() => {
                        if (cut.isConnected) {
                            pose(app, 'inspector', 'idle');
                            cut.classList.remove('stamping');
                        }
                    }, 1400);
                }
            }
            const h = app.querySelector('.host-line');
            if (h) {
                pose(app, 'host', 'talk');
                const hostRig = h.querySelector('.rig');
                setTimeout(() => {
                    if (hostRig?.isConnected && hostRig.dataset.pose === 'talk')
                        hostRig.dataset.pose = 'idle';
                }, 2200);
                if (!['enemy-spin', 'enemy-quiz', 'enemy-result', 'result', 'quiz', 'tiequiz'].includes(s.match.phase))
                    audio.speak('Ведущий', h.lastElementChild.lastElementChild.textContent);
            }
            if (['result', 'enemy-result'].includes(s.match.phase)) {
                const r = s.match.phase === 'result' ? s.match.result.player : s.match.result.enemy;
                if (s.match.phase !== 'result' || s.match.first === 'enemy')
                    reactRound(r.correct);
                else if (s.match.result.incidents?.some(e => e.kind === 'conflict'))
                    reactRound(r.correct, 'conflict');
            } else if (s.match.phase === 'quiz')
                pose(app, s.match.roles.quiz, 'think');
        }
        if (scene === 'postmatch') {
            for (const h of heroes)
                pose(app, h.id, s.match.outcome === 'win' ? 'cheer' : 'sad');
        }
        if (scene === 'match' && ['quiz', 'tiequiz'].includes(s.match.phase)) {
            const q = app.querySelector('.quiz');
            if (q)
                audio.speak('Ведущий', s.match.question.text);
        }
        if (scene !== 'match')
            window.scrollTo({
                top: 0,
                behavior: 'instant'
            });
        if (scene === 'match') {
            if (s.match.phase === 'setup')
                scrollMobile('.control-panel', {
                    block: 'nearest',
                    behavior: 'instant'
                });
            observe();
        }
    }
    async function observe() {
        if (locked || view !== 'game' || s.scene !== 'match')
            return;
        const m = s.match,
        phase = m.phase;
        if (!['rps-reveal', 'enemy-spin', 'enemy-quiz'].includes(phase))
            return;
        locked = true;
        const controls = [...app.querySelectorAll('button,select')].filter(x => !x.disabled && !x.matches('[data-radio],[data-radio-select],[data-act=settings],[data-act=fullscreen],.skip-exchange'));
        controls.forEach(x => x.disabled = true);
        try {
            const speed = settings.reduced ? 5 : Math.max(1, settings.speed || 1);
            if (phase === 'rps-reveal') {
                scrollMobile('#rps-duel', {
                    block: 'center',
                    behavior: 'instant'
                });
                await animateGesture(app.querySelector('#rps-duel'), m.rpsResult, audio, settings);
                return;
            }
            if (phase === 'enemy-spin') {
                scrollMobile('.stage', {
                    block: 'center',
                    behavior: 'instant'
                });
                const lines = linesFor(s, 'spin');
                if (claimAniki(s))
                    commit();
                await playExchange(app, lines, audio, settings);
                spinPerformance(app, m.enemyRoles.slot, true);
                try {
                    await animateSlot(app.querySelector('#reels'), m.result.enemy.reels, audio, settings);
                } finally {
                    spinPerformance(app, m.enemyRoles.slot, false);
                }
                pose(app, m.enemyRoles.slot, m.result.enemy.points ? 'cheer' : 'sad');
                crowd(app, m.result.enemy.points >= 90 ? 'applause' : m.result.enemy.points === 0 ? 'gasp' : 'idle', audio);
                await new Promise(r => setTimeout(r, 500 / speed));
                enemySpinDone(s);
            } else {
                scrollMobile('.control-panel', {
                    block: 'center',
                    behavior: 'instant'
                });
                await playExchange(app, linesFor(s, 'think'), audio, settings);
                pose(app, m.enemyRoles.quiz, 'think');
                audio.speak('Ведущий', m.enemyQuestion.text);
                await new Promise(r => setTimeout(r, Math.max(800, Math.min(6500, 1800 + m.enemyQuestion.text.length * 22) / speed)));
                enemyAnswerDone(s);
                audio.play(m.result.enemy.correct ? 'correct' : 'wrong');
            }
            commit();
        } catch (err) {
            console.error(err);
            toast('Не удалось воспроизвести анимацию');
            if (phase === 'enemy-spin')
                enemySpinDone(s);
            if (phase === 'enemy-quiz')
                enemyAnswerDone(s);
            commit();
        } finally {
            locked = false;
            controls.forEach(x => x.disabled = false);
            if (phase !== 'rps-reveal') {
                render();
                if (phase === 'enemy-quiz')
                    scrollMobile('.control-panel', {
                        block: 'center',
                        behavior: 'instant'
                    });
            } else if (innerWidth < 680)
                scrollMobile('#rps-duel', {
                    block: 'center',
                    behavior: 'instant'
                });
        }
    }
    function show(html) {
        mc.innerHTML = `<button class="modal-close secondary" data-act="close-modal" aria-label="Закрыть">✕</button>${html}`;
        if (!modal.open)
            modal.showModal();
    }
    function close() {
        if (modal.open)
            modal.close();
    }
    function changeGame(fn) {
        if (fn()) {
            commit();
            render();
            return true;
        }
        toast('Действие сейчас недоступно');
        return false;
    }
    const rules = `<h2>Государственный регламент</h2><p>Цель каждой лиги — 1998 очков. Обе команды получают один запуск и один вопрос за полный раунд. При равном счёте после достижения цели — дополнительная викторина.</p><p>Распределите роли: автомат, викторина, поддержка. Способность каждого друга доступна один раз за матч, одна за раунд. Поддержка снижает стресс, её эффективность зависит от доверия. Подкол без штрафа повышает стресс выбранного соперника. Жёсткая провокация сильнее, но повтор в течение двух раундов или потеря самоконтроля (ниже 28) вызывают замечание. Повторное давление на одного адресата за три раунда ослабевает. Провокации накапливают личную неприязнь, перемирие её уменьшает. После ошибки при высоком стрессе возможен конфликт внутри команды, снижающий точность NPC. Один тайм-аут каждой команды за матч заменяет тактическое действие и восстанавливает всех участников. Эмоции сами по себе не считаются нарушением. Соперники тоже подшучивают, провоцируют и поддерживают товарищей. Неудачи, отставание в раунде и усталость снижают концентрацию и вероятность ответа NPC. Способности недоступны при стрессе от 78, усталости от 85 или концентрации ниже 30. Правильный ручной ответ всегда получает полные очки. Каждый соперник может применить свою открытую способность один раз за матч, не более одной способности команды за раунд. После дисквалификации одного героя команда играет вдвоём; после второй — техническое поражение.</p><p>Замечания: повторное лёгкое нарушение −25; среднее −100; грубое −300 и дисквалификация. Повторное среднее нарушение −150. Одна апелляция за матч: лёгкий штраф может быть отменён, первое среднее нарушение смягчено до 25; грубые нарушения и повторные средние остаются в силе.</p><p>В финальной лиге соперники получают открытый бонус подготовки к викторине: +14 процентных пунктов к вероятности ответа (максимум 98%). Автомат работает по общим правилам. Поражение допускает повторную квалификацию. Добровольный выход завершает сюжет. Все рубли и очки вымышлены, покупок за реальные деньги нет.</p>`;
    function settingsView() {
        return `<h2>Настройки эфира</h2>${[['master', 'Общая громкость'], ['music', 'Музыка'], ['sfx', 'Эффекты и записи способностей'], ['speech', 'Речь']].map(([k, t]) => `<label class="field">${t} <output data-setting-output="${k}">${Math.round(settings[k] * 100)}%</output><input type="range" min="0" max="1" step="0.01" data-setting="${k}" value="${settings[k]}"></label>`).join('')}<label class="check"><input type="checkbox" data-setting="musicAuto" ${settings.musicAuto ? 'checked' : ''}> Автоматический подбор музыки по лигам</label><label class="check"><input type="checkbox" data-setting="voice" ${settings.voice ? 'checked' : ''}> Синтез русской речи (если есть системный голос)</label><label class="check"><input type="checkbox" data-setting="censor" ${settings.censor ? 'checked' : ''}> Советский телеэфир (цензура)</label><label class="check"><input type="checkbox" data-setting="reduced" ${settings.reduced ? 'checked' : ''}> Уменьшить анимацию</label><label class="field">Скорость анимаций<select data-setting="speed">${[1, 2, 5].map(x => `<option ${settings.speed === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label><button data-act="test-voice" class="secondary">Проверить озвучивание</button>${s && !locked ? '<button data-act="saves" class="secondary">Сохранения</button>' : ''}`;
    }
    function savesView() {
        return `<h2>Архив личных дел</h2>${['auto', '1', '2', '3'].map(slot => {
            const x = load(slot);
            return `<div class="save-row"><div><b>${slot === 'auto' ? 'Автосохранение' : 'Слот ' + slot}</b><small>${x ? `${e(cast[x.hero].name)} · ${e(leagues[x.league].name)} · ${e(x.scene)}` : 'Пусто'}</small></div><button data-act="load-slot" data-value="${slot}" ${x ? '' : 'disabled'} class="secondary">Загрузить</button>${slot !== 'auto' && s ? `<button data-act="save-slot" data-value="${slot}" class="secondary">Записать</button>` : ''}</div>`;
        }).join('')}<div class="row-actions">${s ? '<button data-act="export" class="secondary">Экспорт JSON</button>' : ''}<label class="file-label">Импорт JSON<input type="file" id="import-save" accept="application/json,.json"></label></div>`;
    }
    function violations() {
        const m = s.match,
        opts = appealOptions(s);
        return `<h2>ОБХСС • Дело № ${s.league + 1}/${m.round}</h2><p>Комиссия рассматривает один протест за матч. Лёгкий штраф может быть отменён; первое среднее нарушение — смягчено до 25 очков, повторное и грубое остаются в силе. Возвращаются только фактически снятые очки.</p>${m.violations.length ? m.violations.map((v, i) => `<article class="violation"><div class="eyebrow">ПРОТОКОЛ № ${i + 1} · РАУНД ${v.round} · ${v.side === 'player' ? 'КАЛ' : 'СОПЕРНИКИ'}</div><b>${e(cast[v.id].name)} · ${e(v.reason)}</b><p>${v.penalty ? 'Назначено −' + v.penalty + ' · фактически −' + (v.deducted ?? v.penalty) : 'Предупреждение'} ${v.disqualified ? '· Дисквалификация' : ''}</p>${v.review ? `<p class="round-note">Решение: ${e(v.review.text)} · возвращено ${v.review.refund}</p>` : v.appealed ? '<p>Пересмотрено ранее.</p>' : opts.includes(i) ? `<p>${e(appealDescription(v))}</p><button class="secondary" data-act="appeal-submit" data-value="${i}">Подать протест по № ${i + 1}</button>` : ''}</article>`).join('') : '<p>Нарушений не зафиксировано.</p>'}<p>${m.appealed ? 'Право апелляции использовано.' : m.phase === 'result' ? 'Можно подать протест до следующего раунда.' : 'Протест доступен после завершения полного раунда.'}</p>`;
    }
    function debug() {
        if (!s)
            return;
        show(`<h2>Отладочный пульт</h2><p>Изменения помечают сохранение как тестовое.</p><div class="choice-stack">${leagues.map((l, i) => `<button class="secondary" data-act="debug-league" data-value="${i}">${e(l.name)}</button>`).join('')}<button class="secondary" data-act="debug-score">Счёт КАЛ: 1950</button><button class="secondary" data-act="debug-recover">Восстановить героев</button></div><pre>${e(JSON.stringify({
                    scene: s.scene,
                    league: s.league,
                    rng: s.rng,
                    phase: s.match?.phase,
                    relations: s.relations
                }, null, 2))}</pre>`);
    }
    app.addEventListener('change', ev => {
        const t = ev.target;
        if (locked || !t.matches('[data-role]'))
            return;
        const r = t.dataset.role,
        other = [...app.querySelectorAll('[data-role]')].find(x => x !== t && x.value === t.value);
        if (other) {
            const prev = s.match.roles[r];
            other.value = prev;
        }
        const roles = {
            slot: app.querySelector('#role-slot').value,
            quiz: app.querySelector('#role-quiz').value,
            support: app.querySelector('#role-support')?.value || null
        };
        if (setRoles(s, roles)) {
            commit();
            const panel = app.querySelector('.character-live');
            if (panel)
                pose(app, roles.slot, 'listen');
        } else
            render();
    });
    modal.addEventListener('input', ev => {
        const t = ev.target,
        k = t.dataset.setting;
        if (!k)
            return;
        settings[k] = t.type === 'checkbox' ? t.checked : Number(t.value);
        if (k === 'musicAuto')
            audio.radio.setAutomatic(settings.musicAuto);
        const output = modal.querySelector(`[data-setting-output="${k}"]`);
        if (output)
            output.textContent = Math.round(settings[k] * 100) + '%';
        storeSettings(settings);
        audio.update();
        document.body.classList.toggle('reduced', settings.reduced);
        if (k === 'voice' && !settings.voice || k === 'master' && settings.master === 0 || k === 'speech' && settings.speech === 0)
            audio.stopSpeech();
    });
    modal.addEventListener('change', async ev => {
        if (ev.target.id !== 'import-save' || locked)
            return;
        try {
            const f = ev.target.files[0];
            if (!f || f.size > 3000000)
                throw Error();
            const x = JSON.parse(await f.text());
            if (locked || !valid(x))
                throw Error();
            s = x;
            view = 'game';
            introIndex = s.flags.introIndex || 0;
            commit();
            close();
            render();
            toast('Сохранение загружено');
        } catch {
            toast('Некорректный файл сохранения');
        }
    });
    modal.addEventListener('close', () => {
        document.body.classList.toggle('reduced', settings.reduced);
    });
    document.addEventListener('keydown', ev => {
        if (!locked && ev.ctrlKey && ev.shiftKey && ev.code === 'KeyD') {
            ev.preventDefault();
            debug();
        }
    });
    document.addEventListener('click', async ev => {
        const b = ev.target.closest('[data-act]');
        if (!b || b.disabled)
            return;
        const act = b.dataset.act,
        v = b.dataset.value;
        if (locked && !['settings', 'close-modal', 'test-voice', 'rules', 'codex', 'odds', 'journal', 'violations', 'mental', 'fullscreen'].includes(act))
            return;
        audio.init();
        audio.play('click');
        try {
            switch (act) {
            case 'menu':
                if (s && view === 'game')
                    commit();
                view = 'menu';
                close();
                render();
                break;
            case 'new':
                if (load() && view !== 'select') {
                    show('<h2>Новая история</h2><p>Автосохранение будет заменено после выбора героя. Ручные слоты останутся.</p><button class="primary" data-act="confirm-new">Продолжить</button>');
                } else {
                    view = 'select';
                    render();
                }
                break;
            case 'confirm-new':
                view = 'select';
                close();
                render();
                break;
            case 'hero':
                lastInspection = null;
                s = newGame(v);
                view = 'game';
                introIndex = 0;
                commit();
                render();
                break;
            case 'continue':
            case 'load-slot': {
                    const x = load(act === 'continue' ? 'auto' : v);
                    if (!x) {
                        toast('Сохранение отсутствует');
                        break;
                    }
                    s = x;
                    view = 'game';
                    introIndex = s.flags.introIndex || 0;
                    commit();
                    close();
                    render();
                    break;
                }
            case 'open-letter':
                s.scene = 'intro';
                introIndex = 0;
                audio.play('paper');
                commit();
                render();
                break;
            case 'intro-next':
                if (dialogue.reveal())
                    break;
                introIndex++;
                s.flags.introIndex = introIndex;
                commit();
                render();
                break;
            case 'intro-choice':
                changeGame(() => chooseIntro(s, v));
                break;
            case 'perks':
                if (s)
                    show(V.perksView(s));
                break;
            case 'unlock-perk': {
                    const [id, node] = v.split(':');
                    if (changeGame(() => unlock(s, id, node)))
                        show(V.perksView(s));
                    break;
                }
            case 'strategy':
                if (s)
                    show(V.strategyView(s));
                break;
            case 'press-choice':
                changeGame(() => chooseReputation(s, v));
                break;
            case 'reply-choice':
                changeGame(() => resolveDialogue(s, v));
                break;
            case 'chapter-story':
                changeGame(() => chooseChapterStory(s, v));
                break;
            case 'hub-action':
                if (v === 'talk') {
                    show(`<h2>С кем поговорить?</h2>${heroes.map(h => `<button class="secondary" data-act="talk-target" data-value="${h.id}">${h.name}</button>`).join('')}`);
                    break;
                }
                changeGame(() => hubAction(s, v));
                break;
            case 'talk-target':
                close();
                changeGame(() => hubAction(s, 'talk', v));
                break;
            case 'start-match':
                lastInspection = null;
                changeGame(() => startMatch(s));
                break;
            case 'rps':
                changeGame(() => throwGesture(s, v, app.querySelector('#rps-representative')?.value || s.hero));
                break;
            case 'rps-finish':
                changeGame(() => finishGesture(s));
                break;
            case 'enemy-finish':
                changeGame(() => finishEnemyTurn(s));
                break;
            case 'setup': {
                    const roles = {
                        slot: app.querySelector('#role-slot').value,
                        quiz: app.querySelector('#role-quiz').value,
                        support: app.querySelector('#role-support')?.value || null
                    };
                    if (!setRoles(s, roles)) {
                        toast('Назначьте каждому отдельную роль');
                        break;
                    }
                    changeGame(() => setupRound(s, app.querySelector('#social').value, app.querySelector('#target').value, app.querySelector('#rival-target')?.value));
                    break;
                }
            case 'spin': {
                    if (s.match.phase !== 'spin')
                        break;
                    const result = playerSpin(s);
                    if (!result)
                        break;
                    commit();
                    locked = true;
                    app.querySelectorAll('button,select').forEach(x => {
                        if (!x.matches('[data-radio],[data-radio-select],[data-act=settings],[data-act=fullscreen],.skip-exchange'))
                            x.disabled = true;
                    });
                    scrollMobile('.stage', {
                        block: 'center',
                        behavior: 'instant'
                    });
                    try {
                        await playExchange(app, linesFor({
                                ...s,
                                match: {
                                    ...s.match,
                                    phase: 'spin'
                                }
                            }, 'spin'), audio, settings);
                        spinPerformance(app, result.slotId || s.match.roles.slot, true);
                        await animateSlot(app.querySelector('#reels'), result.reels, audio, settings);
                        spinPerformance(app, s.match.roles.slot, false);
                        pose(app, s.match.roles.slot, result.points ? 'cheer' : 'sad');
                        crowd(app, result.points >= 90 ? 'applause' : result.points === 0 ? 'gasp' : 'idle', audio);
                        await new Promise(r => setTimeout(r, 650 / (settings.reduced ? 5 : settings.speed)));
                    } finally {
                        spinPerformance(app, s.match.roles.slot, false);
                        locked = false;
                        render();
                        scrollMobile('.control-panel', {
                            block: 'center',
                            behavior: 'instant'
                        });
                    }
                    break;
                }
            case 'skill':
                changeGame(() => useSkill(s, v));
                break;
            case 'answer':
            case 'delegate': {
                    const phase = s.match.phase;
                    if (!answerQuestion(s, v, act === 'delegate')) {
                        toast('Действие сейчас недоступно');
                        break;
                    }
                    commit();
                    const ok = s.match.tieFeedback?.ok ?? s.match.result?.player?.correct;
                    audio.play(ok ? 'correct' : 'wrong');
                    if (phase === 'quiz' && s.match.phase === 'enemy-spin') {
                        locked = true;
                        const controls = [...app.querySelectorAll('button,select')].filter(x => !x.matches('[data-radio],[data-radio-select],[data-act=settings],[data-act=fullscreen],.skip-exchange'));
                        controls.forEach(x => x.disabled = true);
                        try {
                            await playExchange(app, linesFor({
                                    ...s,
                                    match: {
                                        ...s.match,
                                        phase: 'quiz'
                                    }
                                }, 'reaction', ok), audio, settings);
                        } finally {
                            locked = false;
                            render();
                        }
                    } else
                        render();
                    break;
                }
            case 'next-round':
                changeGame(() => nextRound(s));
                if (s.match?.outcome === 'win')
                    audio.play('win');
                break;
            case 'post':
                changeGame(() => postMatch(s, v));
                break;
            case 'prize':
                changeGame(() => prize(s, v));
                break;
            case 'appeal':
                show(violations());
                break;
            case 'appeal-submit':
                if (changeGame(() => appealCurrent(s, Number(v)))) {
                    audio.play('stamp');
                    show(violations());
                }
                break;
            case 'withdraw':
                show('<h2>Покинуть соревнование?</h2><p>Друзья останутся вместе. Это завершит текущую историю.</p><button data-act="withdraw-confirm" class="primary">Подтвердить</button>');
                break;
            case 'withdraw-confirm':
                finish(s, 'withdraw');
                commit();
                close();
                render();
                break;
            case 'settings':
                show(settingsView());
                break;
            case 'test-voice':
                audio.speak('Ведущий', 'Товарищи! Проверка государственного звукового оборудования.');
                toast(settings.voice ? 'Проверка русской речи' : 'Включите озвучивание в настройках');
                break;
            case 'rules':
                show(rules);
                break;
            case 'codex':
                show(V.codex(settings));
                break;
            case 'odds':
                show(V.odds(s));
                break;
            case 'violations':
                show(violations());
                break;
            case 'bonds':
                if (s)
                    show(V.relationshipView(s));
                break;
            case 'report':
                if (s?.match)
                    show(V.reportView(s));
                break;
            case 'mental':
                show(V.mentalView(s));
                break;
            case 'journal':
                show(`<h2>Журнал диалогов</h2>${s.log.length ? s.log.map(l => `<p><b>${e(l.speaker)}:</b> ${e(l.text)}</p>`).join('') : '<p>Журнал пока пуст.</p>'}`);
                break;
            case 'saves':
                show(savesView());
                break;
            case 'save-slot':
                toast(save(s, v) ? 'Сохранено' : 'Ошибка записи');
                show(savesView());
                break;
            case 'export':
                if (s)
                    exportSave(s);
                break;
            case 'fullscreen':
                if (document.fullscreenElement)
                    await document.exitFullscreen();
                else if (document.documentElement.requestFullscreen)
                    await document.documentElement.requestFullscreen();
                else
                    toast('Полноэкранный режим недоступен');
                break;
            case 'close-modal':
                close();
                break;
            case 'debug-league':
                s.debug = true;
                s.league = Number(v);
                s.scene = 'hub';
                s.match = null;
                s.hubActions = 0;
                commit();
                close();
                render();
                break;
            case 'debug-score':
                if (s.match) {
                    s.debug = true;
                    s.match.scores.player = 1950;
                    commit();
                    close();
                    render();
                }
                break;
            case 'debug-recover':
                s.debug = true;
                heroes.forEach(h => Object.assign(s.people[h.id], {
                        stress: 0,
                        fatigue: 0,
                        morale: 100
                    }));
                commit();
                close();
                render();
                break;
            }
        } catch (err) {
            console.error(err);
            locked = false;
            toast('Ошибка действия: ' + err.message);
        }
    });

    function reactRound(success, kind = 'reaction') {
        const root = app.querySelector('.character-live');
        if (!root)
            return;
        const current = s;
        const phase = s.match.phase;
        const round = s.match.round;
        const key = `${s.league}:${round}:${phase}`;
        let seen = seenReactions.get(s.match);
        if (!seen) {
            seen = new Set();
            seenReactions.set(s.match, seen);
        }
        if (seen.has(key))
            return;
        seen.add(key);
        root.dataset.reaction = key;
        playExchange(app, linesFor(current, kind, success), audio, settings).catch(console.error);
    }
    document.addEventListener('dodep-music', () => refreshRadio(app, audio.radio));
    app.addEventListener('click', ev => {
        const b = ev.target.closest('[data-radio]');
        if (!b)
            return;
        const cmd = b.dataset.radio;
        if (cmd === 'toggle') {
            if (!audio.radio.started) {
                audio.init();
                return;
            }
            audio.radio.toggle();
        } else {
            audio.init();
            audio.radio.next(cmd === 'prev' ? -1 : 1);
        }
    });
    app.addEventListener('change', ev => {
        if (!ev.target.matches('[data-radio-select]'))
            return;
        audio.radio.automatic = false;
        settings.musicAuto = false;
        storeSettings(settings);
        audio.init();
        audio.radio.select(Number(ev.target.value));
    });
    app.addEventListener('input', ev => {
        if (!ev.target.matches('[data-radio-volume]'))
            return;
        settings.music = Number(ev.target.value);
        storeSettings(settings);
        audio.update();
    });

    render();

    return {};
})();
