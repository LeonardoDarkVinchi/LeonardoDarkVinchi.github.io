// Собственные стили игры.
window.MonopolyModules.defineText("styles", String.raw`<style>
        :root {
            --bg-main: #26292e;
            --bg-center: #2f3338;
            --bg-card: #363a40;
            --accent-gold: #f5b041;
            --board-size: 720px;
        }
        * {
            box-sizing: border-box;
        }
        /* Игровое поле 11x11 с адаптивным масштабом от --board-size */
        #boardWrapper {
            width: var(--board-size);
            height: var(--board-size);
            flex-shrink: 0;
        }
        .m1-board-grid {
            display: grid;
            grid-template-columns: 1.55fr repeat(9, 1fr) 1.55fr;
            grid-template-rows: 1.55fr repeat(9, 1fr) 1.55fr;
            width: 100%;
            height: 100%;
            background-color: #2f3338;
            position: relative;
        }

        .board-cell {
            background-color: #ffffff;
            border: 1px solid #26292e;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: filter 0.25s cubic-bezier(0.22, 1, 0.36, 1), transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease, background-color 0.25s ease;
            cursor: pointer;
        }
        .board-cell:hover {
            filter: brightness(0.96);
            transform: scale(1.035);
            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.45);
            z-index: 15;
        }
        .board-cell.mortgaged-cell {
            background-color: #cbd5e1;
        }

        /* Внешняя цветная плашка цены/ренты пропорционально --board-size */
        .price-tag {
            position: absolute;
            font-family: 'Roboto Condensed', 'Inter', sans-serif;
            font-weight: 800;
            color: #ffffff;
            display: flex;
            align-items: center;
            justify-content: center;
            text-shadow: 0 1px 2px rgba(0,0,0,0.65);
            letter-spacing: -0.2px;
            line-height: 1;
            pointer-events: none;
            font-size: clamp(9px, calc(var(--board-size) * 0.0155), 15px);
        }
        .side-top .price-tag {
            top: calc(var(--board-size) * -0.029);
            left: -1px; right: -1px;
            height: calc(var(--board-size) * 0.028);
            border-radius: 4px 4px 0 0;
        }
        .side-bottom .price-tag {
            bottom: calc(var(--board-size) * -0.029);
            left: -1px; right: -1px;
            height: calc(var(--board-size) * 0.028);
            border-radius: 0 0 4px 4px;
        }
        .side-left .price-tag {
            left: calc(var(--board-size) * -0.034);
            top: -1px; bottom: -1px;
            width: calc(var(--board-size) * 0.033);
            border-radius: 4px 0 0 4px;
            writing-mode: vertical-rl;
            transform: rotate(180deg);
        }
        .side-right .price-tag {
            right: calc(var(--board-size) * -0.034);
            top: -1px; bottom: -1px;
            width: calc(var(--board-size) * 0.033);
            border-radius: 0 4px 4px 0;
            writing-mode: vertical-rl;
        }

        /* Звёзды филиалов на внутреннем краю клетки */
        .stars-bar {
            position: absolute;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 1px;
            pointer-events: none;
            z-index: 12;
        }
        .side-top .stars-bar { bottom: 2px; left: 0; right: 0; }
        .side-bottom .stars-bar { top: 2px; left: 0; right: 0; }
        .side-left .stars-bar { right: 2px; top: 0; bottom: 0; flex-direction: column; }
        .side-right .stars-bar { left: 2px; top: 0; bottom: 0; flex-direction: column; }

        /* Фишка игрока на поле */
        @keyframes pawnHop {
            0%   { transform: scale(0.82) translateY(3px); }
            55%  { transform: scale(1.18) translateY(-5px); }
            100% { transform: scale(1) translateY(0); }
        }
        .player-pawn {
            width: clamp(20px, calc(var(--board-size) * 0.034), 38px);
            height: clamp(20px, calc(var(--board-size) * 0.034), 38px);
            border-radius: 50%;
            border: 2.5px solid #ffffff;
            box-shadow: 0 3px 9px rgba(0,0,0,0.75), inset 0 -2px 4px rgba(0,0,0,0.35);
            transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease;
            animation: pawnHop 0.24s cubic-bezier(0.22, 1, 0.36, 1);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: clamp(10px, calc(var(--board-size) * 0.016), 16px);
            font-weight: 900;
            color: #fff;
            z-index: 25;
        }

        /* Насмешки и Советские сюжетные плакаты */
        @keyframes tauntFade {
            0% { opacity: 0; transform: scale(0.72) rotate(-2deg); }
            10% { opacity: 1; transform: scale(1.04) rotate(0deg); }
            88% { opacity: 1; transform: scale(1) rotate(0deg); }
            100% { opacity: 0; transform: scale(0.92); }
        }
        .taunt-banner {
            animation: tauntFade 4.4s ease-in-out forwards;
        }

        @keyframes screenShake {
            0%, 100% { transform: translate(0, 0) rotate(0deg); }
            15% { transform: translate(-7px, 5px) rotate(-1deg); }
            30% { transform: translate(7px, -5px) rotate(1deg); }
            45% { transform: translate(-6px, -4px) rotate(-0.8deg); }
            60% { transform: translate(6px, 4px) rotate(0.8deg); }
            75% { transform: translate(-4px, 3px) rotate(0deg); }
        }
        .shake-active {
            animation: screenShake 0.55s ease-in-out;
        }

        @keyframes mlgGlassesDrop {
            0% { transform: translateY(-90px) rotate(-25deg) scale(0.5); opacity: 0; }
            65% { transform: translateY(6px) rotate(4deg) scale(1.1); opacity: 1; }
            100% { transform: translateY(0px) rotate(-2deg) scale(1); opacity: 1; }
        }
        .mlg-glasses {
            display: inline-block;
            animation: mlgGlassesDrop 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        @keyframes cloverSpin {
            0% { transform: rotate(0deg) scale(0.9); }
            50% { transform: rotate(180deg) scale(1.15); }
            100% { transform: rotate(360deg) scale(0.9); }
        }
        .clover-spin {
            display: inline-block;
            animation: cloverSpin 2s linear infinite;
        }

        @keyframes firePulse {
            0%, 100% { transform: scaleY(1) translateY(0); filter: brightness(1); }
            50% { transform: scaleY(1.14) translateY(-4px); filter: brightness(1.3); }
        }
        .fire-flicker {
            display: inline-block;
            animation: firePulse 0.35s infinite alternate;
        }

        @keyframes sirenBlink {
            0%, 100% { box-shadow: 0 0 28px rgba(239, 68, 68, 0.95), inset 0 0 18px rgba(239, 68, 68, 0.65); border-color: #ef4444; }
            50% { box-shadow: 0 0 28px rgba(59, 130, 246, 0.95), inset 0 0 18px rgba(59, 130, 246, 0.65); border-color: #3b82f6; }
        }
        .obkhss-siren {
            animation: sirenBlink 0.5s infinite alternate;
        }

        /* Кастомный скроллбар в стиле M1 */
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: rgba(0, 0, 0, 0.25); }
        ::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.22); border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.35); }

        /* ==================== КОНТРАСТНЫЕ 3D КУБИКИ (CSS 3D) ==================== */
        .dice-scene {
            width: 58px;
            height: 58px;
            perspective: 460px;
            filter: drop-shadow(0 8px 14px rgba(0, 0, 0, 0.65));
        }
        .dice-cube {
            width: 100%;
            height: 100%;
            position: relative;
            transform-style: preserve-3d;
            transition: transform 0.95s cubic-bezier(0.18, 0.89, 0.32, 1.12);
            will-change: transform;
        }
        .dice-cube.rolling {
            animation: diceTumble 0.85s cubic-bezier(0.22, 1, 0.36, 1);
        }
        @keyframes diceTumble {
            0%   { transform: translateY(-65px) scale(0.68) rotateX(0deg) rotateY(0deg) rotateZ(0deg); }
            35%  { transform: translateY(10px) scale(1.14) rotateX(320deg) rotateY(210deg) rotateZ(120deg); }
            65%  { transform: translateY(-18px) scale(1.05) rotateX(580deg) rotateY(440deg) rotateZ(240deg); }
            100% { transform: translateY(0px) scale(1) rotateX(720deg) rotateY(720deg) rotateZ(360deg); }
        }
        .dice-face {
            position: absolute;
            width: 58px;
            height: 58px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            backface-visibility: hidden;
            box-shadow: inset 0 0 0 2.5px rgba(15, 23, 42, 0.85), inset 0 2px 6px rgba(255, 255, 255, 0.45);
        }
        .face-1 { transform: rotateY(0deg) translateZ(29px); }
        .face-2 { transform: rotateY(90deg) translateZ(29px); }
        .face-3 { transform: rotateY(180deg) translateZ(29px); }
        .face-4 { transform: rotateY(-90deg) translateZ(29px); }
        .face-5 { transform: rotateX(90deg) translateZ(29px); }
        .face-6 { transform: rotateX(-90deg) translateZ(29px); }

        /* Сверхконтрастные скины кубиков (никогда не сливаются с фоном!) */
        .skin-classic .dice-face {
            background: linear-gradient(145deg, #ffffff 0%, #f1f5f9 100%);
            color: #0f172a;
            box-shadow: inset 0 0 0 2.5px #0f172a, inset 0 0 0 4.5px #ffffff, 0 0 12px rgba(255,255,255,0.22);
        }
        .skin-neon .dice-face {
            background: #0f172a;
            color: #38bdf8;
            box-shadow: inset 0 0 0 2.5px #38bdf8, inset 0 0 12px rgba(56, 189, 248, 0.45), 0 0 14px rgba(56, 189, 248, 0.4);
        }
        .skin-ice .dice-face {
            background: linear-gradient(135deg, #f0f9ff, #bae6fd);
            color: #0c4a6e;
            box-shadow: inset 0 0 0 2.5px #0284c7, inset 0 0 0 4.5px #ffffff;
        }
        .skin-avantgarde .dice-face {
            background: linear-gradient(135deg, #1e1b4b, #312e81);
            color: #fde047;
            box-shadow: inset 0 0 0 2.5px #f59e0b, inset 0 0 10px rgba(245, 158, 11, 0.35);
        }
        .skin-lightning .dice-face {
            background: linear-gradient(135deg, #1d4ed8, #1e40af);
            color: #ffffff;
            box-shadow: inset 0 0 0 2.5px #93c5fd, inset 0 0 10px rgba(147, 197, 253, 0.45);
        }
        .skin-soviet .dice-face {
            background: linear-gradient(135deg, #dc2626, #991b1b);
            color: #fde047;
            box-shadow: inset 0 0 0 2.5px #fde047, inset 0 0 10px rgba(253, 224, 71, 0.35);
        }
        .pip-dot {
            border-radius: 50%;
            box-shadow: 0 1px 1px rgba(255,255,255,0.35), inset 0 1px 2px rgba(0,0,0,0.45);
        }

        /* Подсветка доступных целей для «Автобус» и «Трипл» */
        @keyframes pulseTarget {
            0%, 100% { box-shadow: inset 0 0 0 3px #f5b041, 0 0 14px rgba(245, 176, 65, 0.85); }
            50% { box-shadow: inset 0 0 0 5px #fbbf24, 0 0 22px rgba(251, 191, 36, 1); }
        }
        .cell-selectable {
            animation: pulseTarget 0.85s infinite;
            z-index: 18;
        }

        /* Редкости скинов инвентаря */
        .rarity-common    { border: 2px solid #94a3b8; }
        .rarity-uncommon  { border: 2px solid #38bdf8; box-shadow: 0 0 10px rgba(56,189,248,0.25); }
        .rarity-rare      { border: 2px solid #a855f7; box-shadow: 0 0 12px rgba(168,85,247,0.35); }
        .rarity-mythical  { border: 2px solid #ec4899; box-shadow: 0 0 14px rgba(236,72,153,0.45); }
        .rarity-legendary { border: 2px solid #f59e0b; box-shadow: 0 0 18px rgba(245,158,11,0.55); }

        @keyframes modalPop {
            0% { opacity: 0; transform: scale(0.93) translateY(12px); }
            100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .modal-anim {
            animation: modalPop 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes logSlideIn {
            0% { opacity: 0; transform: translateY(6px); }
            100% { opacity: 1; transform: translateY(0); }
        }
        #eventFeed > div {
            animation: logSlideIn 0.24s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes floatCashDelta {
            0%   { opacity: 0; transform: translate(-50%, 6px) scale(0.85); }
            18%  { opacity: 1; transform: translate(-50%, -4px) scale(1.05); }
            80%  { opacity: 1; transform: translate(-50%, -18px) scale(1); }
            100% { opacity: 0; transform: translate(-50%, -28px) scale(0.95); }
        }
        .cash-delta-float {
            position: absolute;
            left: 50%;
            top: 42%;
            z-index: 40;
            pointer-events: none;
            font-weight: 900;
            font-size: 13px;
            padding: 2px 8px;
            border-radius: 999px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.65);
            white-space: nowrap;
            animation: floatCashDelta 1.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        button {
            transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
        }

        /* Подсветка всей отрасли при наведении */
        .board-cell.industry-hover-highlight {
            box-shadow: inset 0 0 0 3px #38bdf8, 0 0 14px rgba(56, 189, 248, 0.85) !important;
            transform: scale(1.03);
            z-index: 17;
        }
        @keyframes toastSlideIn {
            0% { opacity: 0; transform: translateX(40px) scale(0.92); }
            12% { opacity: 1; transform: translateX(0) scale(1); }
            88% { opacity: 1; transform: translateX(0) scale(1); }
            100% { opacity: 0; transform: translateX(30px) scale(0.95); }
        }
        .ach-toast {
            animation: toastSlideIn 4.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
    </style>`);
