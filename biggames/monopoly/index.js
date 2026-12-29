(function () {
    const id = "monopoly",
    title = "🎩 Монополия",
    url = "./biggames/monopoly/Monopoly_2.2.html";
    class Game {
        constructor(canvas, ctx, onExit) {
            this.onExit = onExit;
            this.destroyed = false;
            this.root = document.createElement('div');
            Object.assign(this.root.style, {
                position: 'fixed',
                inset: '0',
                zIndex: '2147483000',
                background: '#111',
                display: 'flex',
                flexDirection: 'column'
            });
            const bar = document.createElement('div');
            Object.assign(bar.style, {
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '5px 12px',
                background: '#161b24',
                color: '#eee',
                font: '13px sans-serif'
            });
            const button = document.createElement('button');
            button.textContent = '← Игровой центр';
            button.style.cssText = 'cursor:pointer;padding:6px 12px;border:1px solid #687386;border-radius:6px;background:#283344;color:white';
            button.onclick = () => {
                if (confirm('Вернуться в игровой центр? Текущая сетевая сессия может быть прервана.'))
                    this.exit();
            };
            const label = document.createElement('span');
            label.textContent = title;
            bar.append(button, label);
            this.frame = document.createElement('iframe');
            this.frame.title = title;
            this.frame.allow = 'autoplay';
            this.frame.style.cssText = 'width:100%;flex:1;min-height:0;border:0';
            this.frame.src = url;
            this.root.append(bar, this.frame);
            document.body.append(this.root);
        }
        draw() {}
        handleLeftClick() {}
        handleKeyDown() {}
        handleKeyUp() {}
        exit() {
            if (this.destroyed)
                return;
            this.destroy();
            if (typeof this.onExit === 'function')
                this.onExit();
        }
        destroy() {
            if (this.destroyed)
                return;
            this.destroyed = true;
            this.root.remove();
        }
    }
    registerGame({
        id,
        title,
        config: {},
        getSummary: () => title,
        getRecord: () => {
            try {
                const p = JSON.parse(localStorage.getItem('m1_player_profile_v5'));
                return 'MMR: ' + (p?.mmr ?? 1000) + ' | Побед: ' + (p?.wins ?? 0);
            } catch (e) {
                return 'Нет данных';
            }
        },
        create: (canvas, ctx, onExit) => new Game(canvas, ctx, onExit)
    });
})();
