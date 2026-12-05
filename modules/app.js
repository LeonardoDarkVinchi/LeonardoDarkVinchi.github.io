const canvas = document.querySelector('#app');
const ctx = canvas.getContext('2d');
const APP_VERSION = 'v1.8.0';

function drawRoundRectPath(x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(x, y, w, h, radius);
    } else {
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + w, y, x + w, y + h, radius);
        ctx.arcTo(x + w, y + h, x, y + h, radius);
        ctx.arcTo(x, y + h, x, y, radius);
        ctx.arcTo(x, y, x + w, y, radius);
        ctx.closePath();
    }
}

function fillRoundRect(x, y, w, h, r, withShadow) {
    ctx.save();
    if (withShadow) {
        ctx.shadowColor = isDarkMode ? 'rgba(0, 0, 0, 0.45)' : 'rgba(15, 23, 42, 0.14)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 4;
    }
    drawRoundRectPath(x, y, w, h, r);
    ctx.fill();
    ctx.restore();
}

function strokeRoundRect(x, y, w, h, r) {
    drawRoundRectPath(x, y, w, h, r);
    ctx.stroke();
}

// Состояния: 'menu' | 'submenu' | 'settings' | 'records' | 'game'
let state = 'menu';
let selectedGame = null;
let activeGameInstance = null;

// Состояние пагинации главного меню (до 20 кнопок на страницу)
let menuPage = 0;
const ITEMS_PER_PAGE = 20;

// Состояние прокрутки экрана рекордов
let recordsScrollY = 0;
let recordsMaxScroll = 0;
let isDraggingScrollbar = false;
let scrollbarDragStartY = 0;
let scrollbarDragStartScroll = 0;
let scrollbarThumbRect = null;

const themes = {
    light: {
        isDark: false,
        bg: '#f8fafc',
        text: '#0f172a',
        subtext: '#64748b',
        btnBg: '#3b82f6',
        btnHover: '#2563eb',
        secBtnBg: '#e2e8f0',
        secBtnHover: '#cbd5e1',
        secBtnText: '#0f172a',
        cardBg: '#ffffff',
        border: '#cbd5e1',
        cellClosed: '#94a3b8',
        cellOpen: '#e2e8f0'
    },
    dark: {
        isDark: true,
        bg: '#0f172a',
        text: '#f8fafc',
        subtext: '#94a3b8',
        btnBg: '#3b82f6',
        btnHover: '#60a5fa',
        secBtnBg: '#1e293b',
        secBtnHover: '#334155',
        secBtnText: '#f8fafc',
        cardBg: '#1e293b',
        border: '#334155',
        cellClosed: '#334155',
        cellOpen: '#1e293b'
    }
};

let isDarkMode = localStorage.getItem('darkMode') === 'true';
function getCurrentTheme() {
    return isDarkMode ? themes.dark : themes.light;
}

let interactiveButtons = new Array();

const recordsNavBtn = {
    x: 20,
    y: 20,
    width: 44,
    height: 40,
    isHovered: false
};
const themeBtn = {
    x: 0,
    y: 20,
    width: 44,
    height: 40,
    isHovered: false
};
const soundBtn = {
    x: 0,
    y: 20,
    width: 44,
    height: 40,
    isHovered: false
};

const volumePopupRect = {
    x: 0,
    y: 0,
    width: 48,
    height: 148
};
const volumeTrackRect = {
    x: 0,
    y: 0,
    width: 8,
    height: 102
};
let isVolumePopupOpen = false;
let isDraggingVolume = false;

function updateVolumeFromMouseY(my) {
    if (typeof Sound === 'undefined' || typeof Sound.setVolume !== 'function')
        return;
    const ratio = 1 - (my - volumeTrackRect.y) / volumeTrackRect.height;
    Sound.setVolume(ratio);
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    themeBtn.x = canvas.width - themeBtn.width - 20;
    soundBtn.x = themeBtn.x - soundBtn.width - 10;

    if (activeGameInstance && typeof activeGameInstance.updateLayout === 'function') {
        activeGameInstance.updateLayout();
    }
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function getMousePos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };
}

function isInsideRect(mx, my, rect) {
    if (!rect)
        return false;
    return (
        mx >= rect.x &&
        mx <= rect.x + rect.width &&
        my >= rect.y &&
        my <= rect.y + rect.height);
}

// Правило расчёта колонок: если игр больше N^2, то колонок = N (1..4->1, 5..9->2, 10..16->3, 17..20->4)
function getMenuColumnsCount(count) {
    return Math.trunc(Math.sqrt(count));
}

function launchGame(descriptor) {
    selectedGame = descriptor;
    activeGameInstance = descriptor.create(
            canvas,
            ctx,
            function () {
            exitToPreviousMenu();
        },
            descriptor.config);
    state = 'game';
    canvas.style.cursor = 'default';
}

function exitToPreviousMenu() {
    if (activeGameInstance && typeof activeGameInstance.destroy === 'function') {
        activeGameInstance.destroy();
    }
    activeGameInstance = null;
    if (selectedGame && selectedGame.settingsFields) {
        state = 'submenu';
    } else {
        selectedGame = null;
        state = 'menu';
    }
}

// --- События мыши и колеса прокрутки ---
canvas.addEventListener('wheel', function (e) {
    if (state === 'records') {
        e.preventDefault();
        recordsScrollY = Math.max(0, Math.min(recordsMaxScroll, recordsScrollY + e.deltaY * 0.6));
    } else if (state === 'menu') {
        const games = window.GAMES_REGISTRY || new Array();
        const totalPages = Math.ceil(games.length / ITEMS_PER_PAGE);
        if (totalPages > 1) {
            e.preventDefault();
            if (e.deltaY > 0 && menuPage < totalPages - 1)
                menuPage++;
            else if (e.deltaY < 0 && menuPage > 0)
                menuPage--;
        }
    }
}, {
    passive: false
});

canvas.addEventListener('mousedown', function (e) {
    if (e.button !== 0)
        return;
    const pos = getMousePos(e);

    if (isVolumePopupOpen && isInsideRect(pos.x, pos.y, volumePopupRect)) {
        isDraggingVolume = true;
        updateVolumeFromMouseY(pos.y);
        return;
    }

    if (state === 'records' && scrollbarThumbRect && isInsideRect(pos.x, pos.y, scrollbarThumbRect)) {
        isDraggingScrollbar = true;
        scrollbarDragStartY = pos.y;
        scrollbarDragStartScroll = recordsScrollY;
        return;
    }

    if (state === 'game' && activeGameInstance && activeGameInstance.handleMouseDown) {
        activeGameInstance.handleMouseDown(pos.x, pos.y);
    }
});

window.addEventListener('mouseup', function (e) {
    if (e.button !== 0)
        return;
    if (isDraggingVolume) {
        isDraggingVolume = false;
        if (typeof Sound !== 'undefined')
            Sound.play('click');
        return;
    }
    isDraggingScrollbar = false;

    if (state === 'game' && activeGameInstance && activeGameInstance.handleMouseUp) {
        activeGameInstance.handleMouseUp();
    }
});

canvas.addEventListener('mousemove', function (e) {
    const pos = getMousePos(e);

    if (isDraggingVolume) {
        updateVolumeFromMouseY(pos.y);
        return;
    }

    if (isDraggingScrollbar && state === 'records' && recordsMaxScroll > 0) {
        const listAreaH = Math.max(200, canvas.height - 235);
        const thumbH = scrollbarThumbRect ? scrollbarThumbRect.height : 40;
        const trackTravel = Math.max(1, listAreaH - thumbH);
        const deltaY = pos.y - scrollbarDragStartY;
        const scrollDelta = (deltaY / trackTravel) * recordsMaxScroll;
        recordsScrollY = Math.max(0, Math.min(recordsMaxScroll, scrollbarDragStartScroll + scrollDelta));
        return;
    }

    themeBtn.isHovered = isInsideRect(pos.x, pos.y, themeBtn);
    soundBtn.isHovered = isInsideRect(pos.x, pos.y, soundBtn);
    recordsNavBtn.isHovered = (state === 'menu') && isInsideRect(pos.x, pos.y, recordsNavBtn);

    const hoverPopup = isVolumePopupOpen && (
            pos.x >= volumePopupRect.x - 6 && pos.x <= volumePopupRect.x + volumePopupRect.width + 6 &&
            pos.y >= soundBtn.y && pos.y <= volumePopupRect.y + volumePopupRect.height + 6);
    isVolumePopupOpen = soundBtn.isHovered || hoverPopup;

    if (state === 'game' && activeGameInstance) {
        if (activeGameInstance.handleMouseMove) {
            activeGameInstance.handleMouseMove(pos.x, pos.y);
        }
        canvas.style.cursor = (themeBtn.isHovered || soundBtn.isHovered || isVolumePopupOpen) ? 'pointer' : 'default';
        return;
    }

    let anyHovered = themeBtn.isHovered || soundBtn.isHovered || recordsNavBtn.isHovered || isVolumePopupOpen;
    if (state === 'records' && scrollbarThumbRect && isInsideRect(pos.x, pos.y, scrollbarThumbRect)) {
        anyHovered = true;
    }

    for (let i = 0; i < interactiveButtons.length; i++) {
        const btn = interactiveButtons[i];
        btn.isHovered = isInsideRect(pos.x, pos.y, btn);
        if (btn.isHovered)
            anyHovered = true;
    }

    canvas.style.cursor = anyHovered ? 'pointer' : 'default';
});

canvas.addEventListener('click', function (e) {
    const pos = getMousePos(e);

    if (isVolumePopupOpen && isInsideRect(pos.x, pos.y, volumePopupRect)) {
        return;
    }

    if (isInsideRect(pos.x, pos.y, themeBtn)) {
        isDarkMode = !isDarkMode;
        localStorage.setItem('darkMode', isDarkMode);
        if (typeof Sound !== 'undefined')
            Sound.play('click');
        return;
    }

    if (isInsideRect(pos.x, pos.y, soundBtn)) {
        if (typeof Sound !== 'undefined')
            Sound.toggle();
        return;
    }

    if (state === 'menu' && isInsideRect(pos.x, pos.y, recordsNavBtn)) {
        if (typeof Sound !== 'undefined')
            Sound.play('click');
        recordsScrollY = 0;
        state = 'records';
        return;
    }

    if (state === 'game' && activeGameInstance) {
        if (activeGameInstance.handleLeftClick) {
            activeGameInstance.handleLeftClick(pos.x, pos.y);
        }
        return;
    }

    for (let i = 0; i < interactiveButtons.length; i++) {
        const btn = interactiveButtons[i];
        if (isInsideRect(pos.x, pos.y, btn)) {
            if (typeof Sound !== 'undefined')
                Sound.play('click');
            const prevState = state;
            btn.onClick();
            // Сбрасываем курсор в стрелку только если произошёл переход на другой экран
            if (state !== prevState) {
                canvas.style.cursor = 'default';
            }
            return;
        }
    }
});

canvas.addEventListener('contextmenu', function (e) {
    e.preventDefault();
    if (state === 'game' && activeGameInstance && activeGameInstance.handleRightClick) {
        const pos = getMousePos(e);
        activeGameInstance.handleRightClick(pos.x, pos.y);
    }
});

window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        if (state === 'game') {
            if (activeGameInstance && typeof activeGameInstance.handleEscape === 'function') {
                if (activeGameInstance.handleEscape())
                    return;
            }
            exitToPreviousMenu();
        } else if (state === 'settings') {
            state = 'submenu';
        } else if (state === 'submenu' || state === 'records') {
            selectedGame = null;
            state = 'menu';
        }
        return;
    }
    if (state === 'game' && activeGameInstance && activeGameInstance.handleKeyDown) {
        activeGameInstance.handleKeyDown(e.key);
    }
});

function drawButton(btn, theme) {
    const isPrimary = btn.variant === 'primary';
    ctx.fillStyle = isPrimary
         ? (btn.isHovered ? theme.btnHover : theme.btnBg)
         : (btn.isHovered ? theme.secBtnHover : theme.secBtnBg);

    fillRoundRect(btn.x, btn.y, btn.width, btn.height, 10, true);

    if (!isPrimary) {
        ctx.strokeStyle = theme.border;
        ctx.lineWidth = 1;
        strokeRoundRect(btn.x, btn.y, btn.width, btn.height, 10);
    }

    ctx.fillStyle = isPrimary ? '#ffffff' : theme.secBtnText;
    ctx.font = btn.font || 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(btn.text, btn.x + btn.width / 2, btn.y + btn.height / 2);
    ctx.textBaseline = 'alphabetic';
}

function drawTopControls(theme) {
    if (state === 'menu') {
        ctx.fillStyle = recordsNavBtn.isHovered ? theme.secBtnHover : theme.secBtnBg;
        fillRoundRect(recordsNavBtn.x, recordsNavBtn.y, recordsNavBtn.width, recordsNavBtn.height, 10, true);
        ctx.strokeStyle = theme.border;
        ctx.lineWidth = 1;
        strokeRoundRect(recordsNavBtn.x, recordsNavBtn.y, recordsNavBtn.width, recordsNavBtn.height, 10);

        ctx.fillStyle = theme.secBtnText;
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🏆', recordsNavBtn.x + recordsNavBtn.width / 2, recordsNavBtn.y + recordsNavBtn.height / 2);
    }

    // Кнопка переключения темы
    ctx.fillStyle = themeBtn.isHovered ? theme.secBtnHover : theme.secBtnBg;
    fillRoundRect(themeBtn.x, themeBtn.y, themeBtn.width, themeBtn.height, 10, true);
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1;
    strokeRoundRect(themeBtn.x, themeBtn.y, themeBtn.width, themeBtn.height, 10);

    ctx.fillStyle = theme.secBtnText;
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
        isDarkMode ? '☀️' : '🌙',
        themeBtn.x + themeBtn.width / 2,
        themeBtn.y + themeBtn.height / 2);

    // Кнопка звука
    ctx.fillStyle = soundBtn.isHovered ? theme.secBtnHover : theme.secBtnBg;
    fillRoundRect(soundBtn.x, soundBtn.y, soundBtn.width, soundBtn.height, 10, true);
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1;
    strokeRoundRect(soundBtn.x, soundBtn.y, soundBtn.width, soundBtn.height, 10);

    ctx.fillStyle = theme.secBtnText;
    ctx.font = '18px sans-serif';
    const soundOn = typeof Sound === 'undefined' || Sound.enabled;
    const currentVol = (typeof Sound !== 'undefined' && typeof Sound.volume === 'number') ? Sound.volume : 0.5;
    const soundIcon = !soundOn ? '🔇' : (currentVol < 0.5 ? '🔉' : '🔊');
    ctx.fillText(
        soundIcon,
        soundBtn.x + soundBtn.width / 2,
        soundBtn.y + soundBtn.height / 2);

    // Всплывающий скруглённый ползунок громкости
    volumePopupRect.x = Math.round(soundBtn.x + (soundBtn.width - volumePopupRect.width) / 2);
    volumePopupRect.y = soundBtn.y + soundBtn.height + 6;

    if (isVolumePopupOpen) {
        ctx.fillStyle = theme.cardBg;
        fillRoundRect(volumePopupRect.x, volumePopupRect.y, volumePopupRect.width, volumePopupRect.height, 10, true);
        ctx.strokeStyle = theme.border;
        ctx.lineWidth = 1.5;
        strokeRoundRect(volumePopupRect.x, volumePopupRect.y, volumePopupRect.width, volumePopupRect.height, 10);

        const displayVol = soundOn ? Math.round(currentVol * 100) : 0;
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(displayVol + '%', volumePopupRect.x + volumePopupRect.width / 2, volumePopupRect.y + 16);

        volumeTrackRect.x = Math.round(volumePopupRect.x + (volumePopupRect.width - volumeTrackRect.width) / 2);
        volumeTrackRect.y = volumePopupRect.y + 32;

        ctx.fillStyle = theme.secBtnBg;
        fillRoundRect(volumeTrackRect.x, volumeTrackRect.y, volumeTrackRect.width, volumeTrackRect.height, 4, false);

        const fillH = Math.round(volumeTrackRect.height * (displayVol / 100));
        const fillY = volumeTrackRect.y + volumeTrackRect.height - fillH;
        if (fillH > 0) {
            ctx.fillStyle = theme.btnBg;
            fillRoundRect(volumeTrackRect.x, fillY, volumeTrackRect.width, fillH, 4, false);
        }

        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(volumeTrackRect.x + volumeTrackRect.width / 2, fillY, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }

    ctx.textBaseline = 'alphabetic';
}

// 1. Главное меню с сеткой колонок (по квадратам чисел) и пагинацией от 20 кнопок
function drawMainMenu(theme) {
    const games = window.GAMES_REGISTRY || new Array();
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    interactiveButtons = new Array();

    if (games.length === 0) {
        ctx.fillStyle = theme.subtext;
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Нет подключённых игр', cx, cy);
        return;
    }

    const totalPages = Math.max(1, Math.ceil(games.length / ITEMS_PER_PAGE));
    if (menuPage >= totalPages)
        menuPage = totalPages - 1;
    if (menuPage < 0)
        menuPage = 0;

    const startIndex = menuPage * ITEMS_PER_PAGE;
    const pageGames = games.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    // Расчёт колонок: >4 -> 2, >9 -> 3, >16 -> 4
    const cols = getMenuColumnsCount(pageGames.length);
    const rows = Math.ceil(pageGames.length / cols);

    const gapX = 16;
    const gapY = 14;
    const maxGridW = canvas.width - 60;
    const btnW = Math.min(230, Math.floor((maxGridW - (cols - 1) * gapX) / cols));
    const btnH = rows >= 5 ? 48 : 54;

    const totalH = rows * btnH + (rows - 1) * gapY;
    const startY = cy - totalH / 2 + (totalPages > 1 ? 10 : 25);

    ctx.fillStyle = theme.text;
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Игровой центр', cx, startY - 38);

    pageGames.forEach(function (gameDesc, index) {
        const col = index % cols;
        const row = Math.floor(index / cols);

        const rowItemsCount = Math.min(cols, pageGames.length - row * cols);
        const rowW = rowItemsCount * btnW + (rowItemsCount - 1) * gapX;
        const startX = cx - rowW / 2;

        interactiveButtons.push({
            x: startX + col * (btnW + gapX),
            y: startY + row * (btnH + gapY),
            width: btnW,
            height: btnH,
            text: gameDesc.title,
            variant: 'primary',
            font: cols >= 3 ? 'bold 15px sans-serif' : 'bold 17px sans-serif',
            onClick: function () {
                selectedGame = gameDesc;
                if (gameDesc.settingsFields) {
                    state = 'submenu';
                } else {
                    launchGame(gameDesc);
                }
            }
        });
    });

    // Кнопки переключения страниц, если игр больше 20
    if (totalPages > 1) {
        const navY = startY + totalH + 22;

        interactiveButtons.push({
            x: cx - 175,
            y: navY,
            width: 100,
            height: 38,
            text: '◀ Пред.',
            variant: 'secondary',
            font: 'bold 14px sans-serif',
            onClick: function () {
                if (menuPage > 0)
                    menuPage--;
            }
        });

        ctx.fillStyle = theme.subtext;
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Стр. ' + (menuPage + 1) + ' из ' + totalPages, cx, navY + 19);
        ctx.textBaseline = 'alphabetic';

        interactiveButtons.push({
            x: cx + 75,
            y: navY,
            width: 100,
            height: 38,
            text: 'След. ▶',
            variant: 'secondary',
            font: 'bold 14px sans-serif',
            onClick: function () {
                if (menuPage < totalPages - 1)
                    menuPage++;
            }
        });
    }

    interactiveButtons.forEach(function (btn) {
        drawButton(btn, theme);
    });

    ctx.fillStyle = theme.subtext;
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(APP_VERSION, 20, canvas.height - 16);
    ctx.textBaseline = 'alphabetic';
}

// 2. Подменю игры
function launchSelectedGame(extraLaunchCfg) {
    if (!selectedGame)
        return;
    const runConfig = Object.assign({}, selectedGame.config || {}, extraLaunchCfg || {});
    activeGameInstance = selectedGame.create(
            canvas,
            ctx,
            function () {
            exitToPreviousMenu();
        },
            runConfig);
    state = 'game';
    canvas.style.cursor = 'default';
}

function drawSubmenu(theme) {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    const extraBtns = (selectedGame && Array.isArray(selectedGame.extraButtons)) ? selectedGame.extraButtons : [];
    const hasSettings = selectedGame && selectedGame.settingsFields && selectedGame.settingsFields.length > 0 ||
        (selectedGame && selectedGame.presets && selectedGame.presets.length > 0);
    const hasRecord = selectedGame && typeof selectedGame.getRecord === 'function';

    // Динамически центрируем весь стек кнопок по вертикали
    const totalBtns = 2 + (hasSettings ? 1 : 0) + extraBtns.length;
    const btnH = 48;
    const btnGap = 14;
    const stackH = totalBtns * btnH + (totalBtns - 1) * btnGap;
    let curY = Math.max(150, Math.floor(cy - stackH / 2 + 20));

    ctx.fillStyle = theme.text;
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(selectedGame.title, cx, curY - 68);

    if (typeof selectedGame.getSummary === 'function') {
        ctx.fillStyle = theme.subtext;
        ctx.font = '15px sans-serif';
        ctx.fillText(selectedGame.getSummary(selectedGame.config), cx, curY - 38);
    }

    if (hasRecord) {
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(selectedGame.getRecord(), cx, curY - 14);
    }

    interactiveButtons = [];

    // 1. Кнопка «Играть»
    interactiveButtons.push({
        x: cx - 140,
        y: curY,
        width: 280,
        height: btnH,
        text: '▶️ Играть',
        variant: 'primary',
        onClick: function () {
            launchSelectedGame();
        }
    });
    curY += btnH + btnGap;

    // 2. Кнопка «Настройки» (если у игры есть пресеты или поля)
    if (hasSettings) {
        interactiveButtons.push({
            x: cx - 140,
            y: curY,
            width: 280,
            height: btnH,
            text: '⚙️ Настройки',
            variant: 'secondary',
            onClick: function () {
                state = 'settings';
            }
        });
        curY += btnH + btnGap;
    }

    // 3. Дополнительные кнопки игры (extraButtons) — перед возвратом в меню!
    for (let i = 0; i < extraBtns.length; i++) {
        const eb = extraBtns[i];
        interactiveButtons.push({
            x: cx - 140,
            y: curY,
            width: 280,
            height: btnH,
            text: eb.label,
            variant: eb.variant || 'secondary',
            onClick: function () {
                if (typeof eb.onClick === 'function') {
                    eb.onClick(selectedGame.config, launchSelectedGame);
                }
            }
        });
        curY += btnH + btnGap;
    }

    // 4. Кнопка «← В главное меню»
    interactiveButtons.push({
        x: cx - 140,
        y: curY,
        width: 280,
        height: btnH,
        text: '← В главное меню',
        variant: 'secondary',
        onClick: function () {
            selectedGame = null;
            state = 'menu';
        }
    });

    // Кнопка сброса рекорда (если поддерживается)
    if (hasRecord && typeof selectedGame.resetRecord === 'function') {
        interactiveButtons.push({
            x: cx - 95,
            y: curY + btnH + 18,
            width: 190,
            height: 32,
            text: '🗑️ Сбросить рекорд',
            variant: 'secondary',
            font: '12px sans-serif',
            onClick: function () {
                selectedGame.resetRecord();
            }
        });
    }

    interactiveButtons.forEach(function (btn) {
        drawButton(btn, theme);
    });

    // Версия игры в левом нижнем углу подменю
    if (selectedGame && selectedGame.version) {
        ctx.fillStyle = theme.subtext;
        ctx.font = 'bold 13px monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillText(selectedGame.version, 20, canvas.height - 16);
        ctx.textBaseline = 'alphabetic';
    }
}

// 3. Экран настроек игры (с поддержкой стильных тумблеров 0|I для бинарных опций)
function isPresetActive(cfg, presetValues) {
    const keys = Object.keys(presetValues);
    for (let i = 0; i < keys.length; i++) {
        if (cfg[keys[i]] !== presetValues[keys[i]])
            return false;
    }
    return true;
}

function drawSettings(theme) {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const cfg = selectedGame.config;
    const allFields = selectedGame.settingsFields || new Array();

    function clampAll() {
        for (let i = 0; i < allFields.length; i++) {
            const f = allFields[i];
            if (f.type === 'toggle' || (f.min === 0 && f.max === 1)) {
                cfg[f.key] = cfg[f.key] ? 1 : 0;
            } else {
                const minVal = typeof f.min === 'function' ? f.min(cfg) : f.min;
                const maxVal = typeof f.max === 'function' ? f.max(cfg) : f.max;
                cfg[f.key] = Math.max(minVal, Math.min(maxVal, cfg[f.key]));
            }
        }
    }

    // Отбираем только те поля, которые должны отображаться при текущем конфиге
    const fields = allFields.filter(function (f) {
        return typeof f.visibleIf === 'function' ? f.visibleIf(cfg) : true;
    });

    const hasPresets = selectedGame.presets && selectedGame.presets.length > 0;
    const maxPerRow = 3;
    const presetRows = hasPresets ? Math.ceil(selectedGame.presets.length / maxPerRow) : 0;
    const presetsBlockH = presetRows > 0 ? (presetRows * 46 + 10) : 0;

    const rowStep = fields.length >= 5 ? 46 : (fields.length >= 4 ? 50 : 56);
    const totalContentH = presetsBlockH + fields.length * rowStep + 68;
    const topY = Math.max(80, Math.floor(cy - totalContentH / 2 - 16));

    ctx.fillStyle = theme.text;
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Настройки: ' + selectedGame.title, cx, topY);

    interactiveButtons = new Array();

    if (hasPresets) {
        const presetW = 160;
        const gap = 12;

        selectedGame.presets.forEach(function (p, i) {
            const row = Math.floor(i / maxPerRow);
            const col = i % maxPerRow;
            const itemsInThisRow = Math.min(maxPerRow, selectedGame.presets.length - row * maxPerRow);
            const rowW = itemsInThisRow * presetW + (itemsInThisRow - 1) * gap;
            const startX = cx - rowW / 2;

            const active = isPresetActive(cfg, p.values);
            interactiveButtons.push({
                x: startX + col * (presetW + gap),
                y: topY + 26 + row * 46,
                width: presetW,
                height: 38,
                text: p.label,
                variant: active ? 'primary' : 'secondary',
                font: 'bold 13px sans-serif',
                onClick: function () {
                    Object.assign(cfg, p.values);
                    clampAll();
                }
            });
        });
    }

    const startRowY = topY + (hasPresets ? (30 + presetsBlockH) : 36);

    fields.forEach(function (field, idx) {
        const rowY = startRowY + idx * rowStep;
        const isToggle = field.type === 'toggle' || (field.min === 0 && field.max === 1);

        ctx.fillStyle = theme.text;
        ctx.font = '17px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(field.label, cx - 220, rowY + 20);

        if (isToggle) {
            const isOn = Boolean(cfg[field.key]);
            const toggleW = 84;
            const toggleH = 34;
            const toggleX = cx + 136;
            const toggleY = rowY + 3;

            const stateLabel = isOn ? (field.onLabel || 'Вкл') : (field.offLabel || 'Выкл');
            ctx.fillStyle = isOn ? theme.btnBg : theme.subtext;
            ctx.font = 'bold 14px sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(stateLabel, toggleX - 12, rowY + 20);

            ctx.fillStyle = isOn ? theme.btnBg : theme.secBtnBg;
            fillRoundRect(toggleX, toggleY, toggleW, toggleH, 8, false);
            ctx.strokeStyle = theme.border;
            ctx.lineWidth = 1.5;
            strokeRoundRect(toggleX, toggleY, toggleW, toggleH, 8);

            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = isOn ? 'rgba(255, 255, 255, 0.75)' : theme.subtext;
            ctx.fillText('0', toggleX + 20, toggleY + toggleH / 2);
            ctx.fillStyle = isOn ? '#ffffff' : theme.subtext;
            ctx.fillText('I', toggleX + toggleW - 20, toggleY + toggleH / 2);

            const knobW = 36;
            const knobX = isOn ? (toggleX + toggleW - knobW - 3) : (toggleX + 3);
            ctx.fillStyle = '#ffffff';
            fillRoundRect(knobX, toggleY + 3, knobW, toggleH - 6, 6, true);

            ctx.fillStyle = isOn ? theme.btnBg : '#64748b';
            ctx.fillRect(knobX + knobW / 2 - 1, toggleY + 9, 2, toggleH - 18);

            interactiveButtons.push({
                x: toggleX - 80,
                y: toggleY,
                width: toggleW + 80,
                height: toggleH,
                text: '',
                onClick: function () {
                    cfg[field.key] = isOn ? 0 : 1;
                    if (typeof field.onChange === 'function') {
                        field.onChange(cfg);
                    }
                    clampAll();
                }
            });
        } else {
            ctx.font = 'bold 20px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(cfg[field.key], cx + 145, rowY + 20);

            interactiveButtons.push({
                x: cx + 75,
                y: rowY,
                width: 40,
                height: 40,
                text: '−',
                variant: 'secondary',
                onClick: function () {
                    cfg[field.key]--;
                    clampAll();
                }
            });

            interactiveButtons.push({
                x: cx + 175,
                y: rowY,
                width: 40,
                height: 40,
                text: '+',
                variant: 'secondary',
                onClick: function () {
                    cfg[field.key]++;
                    clampAll();
                }
            });
        }
        ctx.textBaseline = 'alphabetic';
    });

    const doneY = startRowY + fields.length * rowStep + 18;
    interactiveButtons.push({
        x: cx - 120,
        y: doneY,
        width: 240,
        height: 48,
        text: 'Готово',
        variant: 'primary',
        onClick: function () {
            state = 'submenu';
        }
    });

    interactiveButtons.forEach(function (btn) {
        if (btn.text !== '')
            drawButton(btn, theme);
    });
}

// 4. Экран рекордов со скроллбаром и прокруткой колесом мыши
function drawRecordsScreen(theme) {
    const cx = canvas.width / 2;
    const games = window.GAMES_REGISTRY || new Array();

    ctx.fillStyle = theme.text;
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏆 Таблица рекордов', cx, 105);

    const listTop = 135;
    const bottomBarH = 95;
    const listAreaH = Math.max(180, canvas.height - listTop - bottomBarH);
    const cardW = Math.min(500, canvas.width - 70);
    const cardX = cx - cardW / 2;
    const rowH = 54;
    const rowGap = 10;

    const contentH = games.length > 0 ? games.length * rowH + (games.length - 1) * rowGap : 60;
    recordsMaxScroll = Math.max(0, contentH - listAreaH);
    recordsScrollY = Math.max(0, Math.min(recordsMaxScroll, recordsScrollY));

    ctx.save();
    ctx.beginPath();
    ctx.rect(cardX - 4, listTop, cardW + 24, listAreaH);
    ctx.clip();

    if (games.length === 0) {
        ctx.fillStyle = theme.subtext;
        ctx.font = '16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Нет подключённых игр', cx, listTop + 40);
    } else {
        for (let i = 0; i < games.length; i++) {
            const g = games[i];
            const y = listTop + i * (rowH + rowGap) - recordsScrollY;
            if (y + rowH < listTop || y > listTop + listAreaH)
                continue;
            ctx.fillStyle = theme.cardBg;
            fillRoundRect(cardX, y, cardW, rowH, 10, true);
            ctx.strokeStyle = theme.border;
            ctx.lineWidth = 1;
            strokeRoundRect(cardX, y, cardW, rowH, 10);
            ctx.fillStyle = theme.text;
            ctx.font = 'bold 17px sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(g.title, cardX + 18, y + rowH / 2);
            const recText = typeof g.getRecord === 'function' ? g.getRecord() : 'Нет данных';
            ctx.fillStyle = theme.btnBg;
            ctx.font = 'bold 16px sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(recText, cardX + cardW - 18, y + rowH / 2);
            ctx.textBaseline = 'alphabetic';
        }
    }
    ctx.restore();
    // Отрисовка полосы прокрутки (Scrollbar), если список не помещается целиком
    if (recordsMaxScroll > 0) {
        const trackX = cardX + cardW + 8;
        const trackW = 8;
        ctx.fillStyle = theme.secBtnBg;
        ctx.fillRect(trackX, listTop, trackW, listAreaH);
        const thumbH = Math.max(36, Math.floor((listAreaH / contentH) * listAreaH));
        const scrollRatio = recordsScrollY / recordsMaxScroll;
        const thumbY = listTop + Math.floor(scrollRatio * (listAreaH - thumbH));
        scrollbarThumbRect = {
            x: trackX - 4,
            y: thumbY,
            width: trackW + 8,
            height: thumbH
        };
        ctx.fillStyle = isDraggingScrollbar ? theme.btnHover : theme.btnBg;
        ctx.fillRect(trackX, thumbY, trackW, thumbH);
    } else {
        scrollbarThumbRect = null;
    }
    const footerY = canvas.height - 68;
    interactiveButtons = [{
            x: cx - 185,
            y: footerY,
            width: 175,
            height: 46,
            text: '← Назад в меню',
            variant: 'secondary',
            font: 'bold 15px sans-serif',
            onClick: function () {
                state = 'menu';
            }
        }, {
            x: cx + 10,
            y: footerY,
            width: 175,
            height: 46,
            text: '🗑 Сбросить всё',
            variant: 'secondary',
            font: 'bold 15px sans-serif',
            onClick: function () {
                for (let i = 0; i < games.length; i++) {
                    if (typeof games[i].resetRecord === 'function') {
                        games[i].resetRecord();
                    }
                }
                recordsScrollY = 0;
            }
        }
    ];
    interactiveButtons.forEach(function (btn) {
        drawButton(btn, theme);
    });
}

function loop(timestamp) {
    const theme = getCurrentTheme();
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (state === 'menu') {
        drawMainMenu(theme);
    } else if (state === 'submenu' && selectedGame) {
        drawSubmenu(theme);
    } else if (state === 'settings' && selectedGame) {
        drawSettings(theme);
    } else if (state === 'records') {
        drawRecordsScreen(theme);
    } else if (state === 'game' && activeGameInstance) {
        interactiveButtons = new Array();
        activeGameInstance.draw(theme, timestamp);
    }
    drawTopControls(theme);
    requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
