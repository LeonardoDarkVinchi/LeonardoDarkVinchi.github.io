const canvas = document.querySelector('#app');
const ctx = canvas.getContext('2d');

let state = 'menu';
let selectedGame = null;
let activeGameInstance = null;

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
    dangerBg: '#ef4444',
    dangerHover: '#dc2626',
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
    dangerBg: '#dc2626',
    dangerHover: '#ef4444',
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

let interactiveButtons = [];

const recordsBtn = { x: 20, y: 20, width: 140, height: 40, isHovered: false };
const themeBtn = { x: 0, y: 20, width: 170, height: 40, isHovered: false };
const soundBtn = { x: 0, y: 20, width: 50, height: 40, isHovered: false };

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
  return (
    mx >= rect.x &&
    mx <= rect.x + rect.width &&
    my >= rect.y &&
    my <= rect.y + rect.height
  );
}

function launchGame(descriptor) {
  selectedGame = descriptor;
  activeGameInstance = descriptor.create(
    canvas,
    ctx,
    function () {
      exitToPreviousMenu();
    },
    descriptor.config
  );
  state = 'game';
  canvas.style.cursor = 'default';
}

function exitToPreviousMenu() {
  activeGameInstance = null;
  if (selectedGame && selectedGame.settingsFields) {
    state = 'submenu';
  } else {
    selectedGame = null;
    state = 'menu';
  }
}

canvas.addEventListener('mousedown', function (e) {
  if (e.button !== 0) return;
  if (state === 'game' && activeGameInstance && activeGameInstance.handleMouseDown) {
    const pos = getMousePos(e);
    activeGameInstance.handleMouseDown(pos.x, pos.y);
  }
});

window.addEventListener('mouseup', function (e) {
  if (e.button !== 0) return;
  if (state === 'game' && activeGameInstance && activeGameInstance.handleMouseUp) {
    activeGameInstance.handleMouseUp();
  }
});

canvas.addEventListener('mousemove', function (e) {
  const pos = getMousePos(e);
  themeBtn.isHovered = isInsideRect(pos.x, pos.y, themeBtn);
  soundBtn.isHovered = isInsideRect(pos.x, pos.y, soundBtn);
  recordsBtn.isHovered = (state === 'menu') && isInsideRect(pos.x, pos.y, recordsBtn);

  if (state === 'game' && activeGameInstance) {
    if (activeGameInstance.handleMouseMove) {
      activeGameInstance.handleMouseMove(pos.x, pos.y);
    }
    canvas.style.cursor = (themeBtn.isHovered || soundBtn.isHovered) ? 'pointer' : 'default';
    return;
  }

  let anyHovered = themeBtn.isHovered || soundBtn.isHovered || recordsBtn.isHovered;
  for (let i = 0; i < interactiveButtons.length; i++) {
    const btn = interactiveButtons[i];
    btn.isHovered = isInsideRect(pos.x, pos.y, btn);
    if (btn.isHovered) anyHovered = true;
  }

  canvas.style.cursor = anyHovered ? 'pointer' : 'default';
});

canvas.addEventListener('click', function (e) {
  const pos = getMousePos(e);

  if (isInsideRect(pos.x, pos.y, themeBtn)) {
    isDarkMode = !isDarkMode;
    localStorage.setItem('darkMode', isDarkMode);
    if (typeof Sound !== 'undefined') Sound.play('click');
    return;
  }

  if (isInsideRect(pos.x, pos.y, soundBtn)) {
    if (typeof Sound !== 'undefined') Sound.toggle();
    return;
  }

  if (state === 'menu' && isInsideRect(pos.x, pos.y, recordsBtn)) {
    if (typeof Sound !== 'undefined') Sound.play('click');
    state = 'records';
    recordsBtn.isHovered = false;
    canvas.style.cursor = 'default';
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
      if (typeof Sound !== 'undefined') Sound.play('click');
      btn.onClick();
      canvas.style.cursor = 'default';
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

function drawRoundedRect(x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.rect(x, y, w, h);
  }
  ctx.fill();
}

function drawButton(btn, theme) {
  const isPrimary = btn.variant === 'primary';
  const isDanger = btn.variant === 'danger';

  if (isPrimary) {
    ctx.fillStyle = btn.isHovered ? theme.btnHover : theme.btnBg;
  } else if (isDanger) {
    ctx.fillStyle = btn.isHovered ? theme.dangerHover : theme.dangerBg;
  } else {
    ctx.fillStyle = btn.isHovered ? theme.secBtnHover : theme.secBtnBg;
  }

  drawRoundedRect(btn.x, btn.y, btn.width, btn.height, 8);

  ctx.fillStyle = (isPrimary || isDanger) ? '#ffffff' : theme.secBtnText;
  ctx.font = btn.font || 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(btn.text, btn.x + btn.width / 2, btn.y + btn.height / 2);
  ctx.textBaseline = 'alphabetic';
}

function drawTopControls(theme) {
  if (state === 'menu') {
    ctx.fillStyle = recordsBtn.isHovered ? theme.secBtnHover : theme.secBtnBg;
    drawRoundedRect(recordsBtn.x, recordsBtn.y, recordsBtn.width, recordsBtn.height, 8);
    ctx.fillStyle = theme.secBtnText;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      '🏆 Рекорды',
      recordsBtn.x + recordsBtn.width / 2,
      recordsBtn.y + recordsBtn.height / 2
    );
  }

  ctx.fillStyle = themeBtn.isHovered ? theme.secBtnHover : theme.secBtnBg;
  drawRoundedRect(themeBtn.x, themeBtn.y, themeBtn.width, themeBtn.height, 8);
  ctx.fillStyle = theme.secBtnText;
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    isDarkMode ? '☀️ Светлый режим' : '🌙 Ночной режим',
    themeBtn.x + themeBtn.width / 2,
    themeBtn.y + themeBtn.height / 2
  );

  ctx.fillStyle = soundBtn.isHovered ? theme.secBtnHover : theme.secBtnBg;
  drawRoundedRect(soundBtn.x, soundBtn.y, soundBtn.width, soundBtn.height, 8);
  ctx.fillStyle = theme.secBtnText;
  ctx.font = 'bold 16px sans-serif';
  const soundOn = typeof Sound === 'undefined' || Sound.enabled;
  ctx.fillText(
    soundOn ? '🔊' : '🔇',
    soundBtn.x + soundBtn.width / 2,
    soundBtn.y + soundBtn.height / 2
  );

  ctx.textBaseline = 'alphabetic';
}

function drawMainMenu(theme) {
  const games = window.GAMES_REGISTRY || [];
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  interactiveButtons = [];

  if (games.length === 0) {
    ctx.fillStyle = theme.subtext;
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Нет подключённых игр', cx, cy);
    return;
  }

  const cols = games.length > 4 ? 2 : 1;
  const rows = Math.ceil(games.length / cols);
  const btnW = 240;
  const btnH = 56;
  const gapX = 20;
  const gapY = 16;

  const totalH = rows * btnH + (rows - 1) * gapY;
  const startY = cy - totalH / 2 + 25;

  ctx.fillStyle = theme.text;
  ctx.font = 'bold 38px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Игровой центр', cx, startY - 45);

  games.forEach(function (gameDesc, index) {
    const col = index % cols;
    const row = Math.floor(index / cols);

    const rowItemsCount = Math.min(cols, games.length - row * cols);
    const rowW = rowItemsCount * btnW + (rowItemsCount - 1) * gapX;
    const startX = cx - rowW / 2;

    interactiveButtons.push({
      x: startX + col * (btnW + gapX),
      y: startY + row * (btnH + gapY),
      width: btnW,
      height: btnH,
      text: gameDesc.title,
      variant: 'primary',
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

  interactiveButtons.forEach(function (btn) {
    drawButton(btn, theme);
  });
}

function drawSubmenu(theme) {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  ctx.fillStyle = theme.text;
  ctx.font = 'bold 36px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(selectedGame.title, cx, cy - 115);

  if (selectedGame.getSummary && selectedGame.config) {
    ctx.fillStyle = theme.subtext;
    ctx.font = '15px sans-serif';
    ctx.fillText(selectedGame.getSummary(selectedGame.config), cx, cy - 78);
  }

  interactiveButtons = [
    {
      x: cx - 120,
      y: cy - 45,
      width: 240,
      height: 52,
      text: 'Играть',
      variant: 'primary',
      onClick: function () {
        launchGame(selectedGame);
      }
    },
    {
      x: cx - 120,
      y: cy + 20,
      width: 240,
      height: 52,
      text: 'Настройка',
      variant: 'secondary',
      onClick: function () {
        state = 'settings';
      }
    },
    {
      x: cx - 120,
      y: cy + 85,
      width: 240,
      height: 44,
      text: '← В главное меню',
      variant: 'secondary',
      font: '15px sans-serif',
      onClick: function () {
        selectedGame = null;
        state = 'menu';
      }
    }
  ];

  interactiveButtons.forEach(function (btn) {
    drawButton(btn, theme);
  });
}

function drawSettings(theme) {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const cfg = selectedGame.config;
  const fields = selectedGame.settingsFields || [];

  function clampAll() {
    for (let i = 0; i < fields.length; i++) {
      const f = fields[i];
      const minVal = typeof f.min === 'function' ? f.min(cfg) : f.min;
      const maxVal = typeof f.max === 'function' ? f.max(cfg) : f.max;
      cfg[f.key] = Math.max(minVal, Math.min(maxVal, cfg[f.key]));
    }
  }

  ctx.fillStyle = theme.text;
  ctx.font = 'bold 32px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Настройки: ' + selectedGame.title, cx, cy - 165);

  interactiveButtons = [];

  if (selectedGame.presets && selectedGame.presets.length > 0) {
    const presetW = 140;
    const gap = 12;
    const totalW = selectedGame.presets.length * presetW + (selectedGame.presets.length - 1) * gap;
    const startX = cx - totalW / 2;

    selectedGame.presets.forEach(function (p, i) {
      interactiveButtons.push({
        x: startX + i * (presetW + gap),
        y: cy - 125,
        width: presetW,
        height: 38,
        text: p.label,
        variant: 'secondary',
        font: 'bold 13px sans-serif',
        onClick: function () {
          Object.assign(cfg, p.values);
          clampAll();
        }
      });
    });
  }

  fields.forEach(function (field, idx) {
    const rowY = cy - 55 + idx * 58;

    ctx.fillStyle = theme.text;
    ctx.font = '17px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(field.label, cx - 210, rowY + 20);

    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(cfg[field.key], cx + 135, rowY + 20);
    ctx.textBaseline = 'alphabetic';

    interactiveButtons.push({
      x: cx + 65,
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
      x: cx + 165,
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
  });

  interactiveButtons.push({
    x: cx - 120,
    y: cy + 135,
    width: 240,
    height: 48,
    text: 'Готово',
    variant: 'primary',
    onClick: function () {
      state = 'submenu';
    }
  });

  interactiveButtons.forEach(function (btn) {
    drawButton(btn, theme);
  });
}

function getGameRecordText(gameDesc) {
  if (typeof gameDesc.getRecord === 'function') {
    return gameDesc.getRecord();
  }
  if (gameDesc.id === 'snake') {
    return 'Рекорд: ' + (Number(localStorage.getItem('snakeHighScore')) || 0);
  }
  if (gameDesc.id === 'tetris') {
    return 'Рекорд: ' + (Number(localStorage.getItem('tetrisHighScore')) || 0);
  }
  if (gameDesc.id === 'flappy') {
    return 'Рекорд: ' + (Number(localStorage.getItem('flappyHighScore')) || 0);
  }
  if (gameDesc.id === 'loderunner') {
    return 'Рекорд: ' + (Number(localStorage.getItem('lodeRunnerHighScore')) || 0);
  }
  if (gameDesc.id === '2048') {
    let best = 0;
    for (let s = 3; s <= 6; s++) {
      const val = Number(localStorage.getItem('2048HighScore_' + s)) || 0;
      if (val > best) best = val;
    }
    return 'Рекорд: ' + best;
  }
  if (gameDesc.id === 'minesweeper') {
    const wins = Number(localStorage.getItem('minesweeperWins')) || 0;
    const bestTime = Number(localStorage.getItem('minesweeperBestTime')) || 0;
    return bestTime > 0 ? ('Побед: ' + wins + ' | Лучшее: ' + bestTime + 'с') : ('Побед: ' + wins);
  }
  return 'Нет данных';
}

function resetAllGameRecords(games) {
  for (let i = 0; i < games.length; i++) {
    if (typeof games[i].resetRecord === 'function') {
      games[i].resetRecord();
    }
  }
  localStorage.removeItem('snakeHighScore');
  localStorage.removeItem('tetrisHighScore');
  localStorage.removeItem('flappyHighScore');
  localStorage.removeItem('lodeRunnerHighScore');
  localStorage.removeItem('minesweeperWins');
  localStorage.removeItem('minesweeperBestTime');
  for (let s = 3; s <= 6; s++) {
    localStorage.removeItem('2048HighScore_' + s);
  }
}

function drawRecords(theme) {
  const games = window.GAMES_REGISTRY || [];
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  const rowH = 48;
  const gap = 10;
  const listH = Math.max(1, games.length) * (rowH + gap);
  const startY = cy - listH / 2 - 15;

  ctx.fillStyle = theme.text;
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🏆 Таблица рекордов', cx, startY - 40);

  if (games.length === 0) {
    ctx.fillStyle = theme.subtext;
    ctx.font = '18px sans-serif';
    ctx.fillText('Нет подключённых игр', cx, cy);
  } else {
    const cardW = Math.min(480, canvas.width - 40);
    const cardX = cx - cardW / 2;

    games.forEach(function (gameDesc, index) {
      const y = startY + index * (rowH + gap);
      ctx.fillStyle = theme.cardBg;
      drawRoundedRect(cardX, y, cardW, rowH, 8);

      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 1;
      ctx.strokeRect(cardX, y, cardW, rowH);

      ctx.fillStyle = theme.text;
      ctx.font = 'bold 17px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(gameDesc.title, cardX + 18, y + rowH / 2);

      ctx.fillStyle = theme.btnBg;
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(getGameRecordText(gameDesc), cardX + cardW - 18, y + rowH / 2);
      ctx.textBaseline = 'alphabetic';
    });
  }

  const controlsY = startY + listH + 20;
  interactiveButtons = [
    {
      x: cx - 190,
      y: controlsY,
      width: 180,
      height: 46,
      text: '← В меню',
      variant: 'secondary',
      font: 'bold 16px sans-serif',
      onClick: function () {
        state = 'menu';
      }
    },
    {
      x: cx + 10,
      y: controlsY,
      width: 180,
      height: 46,
      text: 'Сбросить всё',
      variant: 'danger',
      font: 'bold 16px sans-serif',
      onClick: function () {
        resetAllGameRecords(games);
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
    drawRecords(theme);
  } else if (state === 'game' && activeGameInstance) {
    interactiveButtons = [];
    activeGameInstance.draw(theme, timestamp);
  }

  drawTopControls(theme);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
