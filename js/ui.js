// UI管理器
class UIManager {
    constructor(game) {
        this.game = game;
        
        // 缓存DOM元素
        this.elements = {
            // 菜单
            mainMenu: document.getElementById('main-menu'),
            helpMenu: document.getElementById('help-menu'),
            settingsMenu: document.getElementById('settings-menu'),
            pauseMenu: document.getElementById('pause-menu'),
            levelComplete: document.getElementById('level-complete'),
            gameOver: document.getElementById('game-over'),
            
            // 游戏UI
            gameUI: document.getElementById('game-ui'),
            
            // 玩家状态
            healthBar: document.getElementById('player-health-bar'),
            currentHealth: document.getElementById('player-current-health'),
            maxHealth: document.getElementById('player-max-health'),
            expBar: document.getElementById('player-exp-bar'),
            playerLevel: document.getElementById('player-level'),
            playerExp: document.getElementById('player-exp'),
            playerExpNeeded: document.getElementById('player-exp-needed'),
            
            // 关卡信息
            currentLevel: document.getElementById('current-level'),
            score: document.getElementById('score'),
            
            // 关卡完成
            completeTime: document.getElementById('complete-time'),
            completeKills: document.getElementById('complete-kills'),
            completeScore: document.getElementById('complete-score'),
            completeExp: document.getElementById('complete-exp'),
            
            // 游戏结束
            finalScore: document.getElementById('final-score'),
            finalLevel: document.getElementById('final-level'),
            finalPlayerLevel: document.getElementById('final-player-level'),
            
            // 升级通知
            levelUpNotification: document.getElementById('level-up-notification'),
            newLevel: document.getElementById('new-level'),
            levelUpBonus: document.getElementById('level-up-bonus'),
            
            // 设置
            sfxVolume: document.getElementById('sfx-volume'),
            sfxVolumeValue: document.getElementById('sfx-volume-value'),
            bgmVolume: document.getElementById('bgm-volume'),
            bgmVolumeValue: document.getElementById('bgm-volume-value'),
            showDamage: document.getElementById('show-damage'),
            showFPS: document.getElementById('show-fps')
        };
        
        // 伤害数字容器
        this.damageNumbers = [];
        
        // 设置
        this.settings = {
            sfxVolume: 70,
            bgmVolume: 50,
            showDamage: true,
            showFPS: false
        };
        
        // 绑定事件
        this.bindEvents();
        
        // 绑定自定义事件
        this.bindCustomEvents();
    }

    // 绑定事件
    bindEvents() {
        // 主菜单按钮
        document.getElementById('start-btn')?.addEventListener('click', () => {
            this.game.startGame();
        });
        
        document.getElementById('help-btn')?.addEventListener('click', () => {
            this.showMenu('help');
        });
        
        document.getElementById('settings-btn')?.addEventListener('click', () => {
            this.showMenu('settings');
        });
        
        // 帮助菜单
        document.getElementById('help-back-btn')?.addEventListener('click', () => {
            this.showMenu('main');
        });
        
        // 设置菜单
        document.getElementById('settings-back-btn')?.addEventListener('click', () => {
            this.showMenu('main');
        });
        
        // 暂停菜单
        document.getElementById('pause-btn')?.addEventListener('click', () => {
            this.game.pauseGame();
        });
        
        document.getElementById('resume-btn')?.addEventListener('click', () => {
            this.game.resumeGame();
        });
        
        document.getElementById('pause-settings-btn')?.addEventListener('click', () => {
            this.showMenu('settings');
        });
        
        document.getElementById('quit-btn')?.addEventListener('click', () => {
            this.game.quitToMenu();
        });
        
        // 关卡完成
        document.getElementById('next-level-btn')?.addEventListener('click', () => {
            this.game.nextLevel();
        });
        
        document.getElementById('level-complete-quit-btn')?.addEventListener('click', () => {
            this.game.quitToMenu();
        });
        
        // 游戏结束
        document.getElementById('retry-btn')?.addEventListener('click', () => {
            this.game.startGame();
        });
        
        document.getElementById('game-over-quit-btn')?.addEventListener('click', () => {
            this.game.quitToMenu();
        });
        
        // 设置滑块
        this.elements.sfxVolume?.addEventListener('input', (e) => {
            this.settings.sfxVolume = parseInt(e.target.value);
            this.elements.sfxVolumeValue.textContent = `${this.settings.sfxVolume}%`;
        });
        
        this.elements.bgmVolume?.addEventListener('input', (e) => {
            this.settings.bgmVolume = parseInt(e.target.value);
            this.elements.bgmVolumeValue.textContent = `${this.settings.bgmVolume}%`;
        });
        
        this.elements.showDamage?.addEventListener('change', (e) => {
            this.settings.showDamage = e.target.checked;
        });
        
        this.elements.showFPS?.addEventListener('change', (e) => {
            this.settings.showFPS = e.target.checked;
        });
    }

    // 绑定自定义事件
    bindCustomEvents() {
        // 伤害数字显示
        window.addEventListener('showDamage', (e) => {
            if (this.settings.showDamage) {
                this.showDamageNumber(e.detail);
            }
        });
        
        // 升级通知
        window.addEventListener('playerLevelUp', (e) => {
            this.showLevelUpNotification(e.detail);
        });
    }

    // 显示指定菜单
    showMenu(menuType) {
        // 隐藏所有菜单
        this.elements.mainMenu.classList.remove('active');
        this.elements.helpMenu.classList.remove('active');
        this.elements.settingsMenu.classList.remove('active');
        this.elements.pauseMenu.classList.remove('active');
        this.elements.levelComplete.classList.remove('active');
        this.elements.gameOver.classList.remove('active');
        
        // 显示指定菜单
        switch (menuType) {
            case 'main':
                this.elements.mainMenu.classList.add('active');
                break;
            case 'help':
                this.elements.helpMenu.classList.add('active');
                break;
            case 'settings':
                this.elements.settingsMenu.classList.add('active');
                break;
            case 'pause':
                this.elements.pauseMenu.classList.add('active');
                break;
            case 'levelComplete':
                this.elements.levelComplete.classList.add('active');
                break;
            case 'gameOver':
                this.elements.gameOver.classList.add('active');
                break;
        }
    }

    // 隐藏所有菜单
    hideAllMenus() {
        this.elements.mainMenu.classList.remove('active');
        this.elements.helpMenu.classList.remove('active');
        this.elements.settingsMenu.classList.remove('active');
        this.elements.pauseMenu.classList.remove('active');
        this.elements.levelComplete.classList.remove('active');
        this.elements.gameOver.classList.remove('active');
    }

    // 显示/隐藏游戏UI
    showGameUI(show = true) {
        if (show) {
            this.elements.gameUI.style.display = 'block';
        } else {
            this.elements.gameUI.style.display = 'none';
        }
    }

    // 更新玩家状态UI
    updatePlayerUI(player) {
        // 更新血条
        const healthPercent = player.health / player.maxHealth;
        this.elements.healthBar.style.width = `${healthPercent * 100}%`;
        this.elements.currentHealth.textContent = Math.floor(player.health);
        this.elements.maxHealth.textContent = player.maxHealth;
        
        // 更新血条颜色
        if (healthPercent > 0.5) {
            this.elements.healthBar.style.background = 'linear-gradient(90deg, #4ecdc4, #44a08d)';
        } else if (healthPercent > 0.25) {
            this.elements.healthBar.style.background = 'linear-gradient(90deg, #ffd93d, #ffb347)';
        } else {
            this.elements.healthBar.style.background = 'linear-gradient(90deg, #e94560, #ff6b6b)';
        }
        
        // 更新经验条
        const expPercent = player.exp / player.expNeeded;
        this.elements.expBar.style.width = `${expPercent * 100}%`;
        this.elements.playerLevel.textContent = player.level;
        this.elements.playerExp.textContent = player.exp;
        this.elements.playerExpNeeded.textContent = player.expNeeded;
    }

    // 更新关卡信息UI
    updateLevelUI(level, player) {
        this.elements.currentLevel.textContent = level.levelNumber;
        this.elements.score.textContent = Utils.formatNumber(player.score);
    }

    // 更新关卡完成UI
    updateLevelCompleteUI(level, player) {
        const elapsedTime = level.getElapsedTime();
        
        this.elements.completeTime.textContent = Utils.formatTime(elapsedTime);
        this.elements.completeKills.textContent = level.killCount;
        this.elements.completeScore.textContent = Utils.formatNumber(player.score);
        
        // 计算本关获得的经验（简化处理）
        const expGained = level.killCount * 20;
        this.elements.completeExp.textContent = `+${expGained}`;
    }

    // 更新游戏结束UI
    updateGameOverUI(level, player) {
        this.elements.finalScore.textContent = Utils.formatNumber(player.score);
        this.elements.finalLevel.textContent = level.levelNumber;
        this.elements.finalPlayerLevel.textContent = player.level;
    }

    // 显示伤害数字
    showDamageNumber(detail) {
        const damageNumber = {
            x: detail.x,
            y: detail.y,
            damage: detail.damage,
            color: detail.color || '#e94560',
            startTime: Date.now(),
            duration: 1000,
            startY: detail.y
        };
        
        this.damageNumbers.push(damageNumber);
    }

    // 更新伤害数字
    updateDamageNumbers(camera, dt = 1) {
        const currentTime = Date.now();
        
        // 移除过期的伤害数字
        this.damageNumbers = this.damageNumbers.filter(dn => {
            return currentTime - dn.startTime < dn.duration;
        });
    }

    // 渲染伤害数字
    renderDamageNumbers(ctx, camera) {
        const currentTime = Date.now();
        
        this.damageNumbers.forEach(dn => {
            const progress = (currentTime - dn.startTime) / dn.duration;
            const screenX = dn.x - camera.x;
            const screenY = dn.startY - progress * 50; // 向上移动
            
            // 透明度随时间变化
            const alpha = 1 - progress;
            const scale = 1 + progress * 0.5; // 逐渐变大
            
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = dn.color;
            ctx.font = `bold ${Math.floor(20 * scale)}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            
            // 阴影效果
            ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
            ctx.shadowBlur = 4;
            ctx.shadowOffsetX = 2;
            ctx.shadowOffsetY = 2;
            
            ctx.fillText(`-${dn.damage}`, screenX, screenY);
            ctx.restore();
        });
    }

    // 显示升级通知
    showLevelUpNotification(detail) {
        this.elements.newLevel.textContent = detail.level;
        
        // 构建加成文本
        let bonusText = '';
        if (detail.stats) {
            bonusText = `生命 +${GAME_CONSTANTS.LEVELING.HEALTH_BONUS} | ` +
                        `攻击 +${GAME_CONSTANTS.LEVELING.ATTACK_BONUS}`;
        }
        this.elements.levelUpBonus.textContent = bonusText;
        
        // 显示通知
        this.elements.levelUpNotification.classList.add('active');
        
        // 3秒后隐藏
        setTimeout(() => {
            this.elements.levelUpNotification.classList.remove('active');
        }, 3000);
    }

    // 渲染帧率
    renderFPS(ctx, fps) {
        if (this.settings.showFPS) {
            ctx.save();
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            
            // 背景
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(10, 10, 80, 30);
            
            // 文字
            ctx.fillStyle = '#4ecdc4';
            ctx.fillText(`FPS: ${Math.floor(fps)}`, 15, 15);
            ctx.restore();
        }
    }

    // 渲染提示文字
    renderHint(ctx, text, x, y, options = {}) {
        const defaultOptions = {
            fontSize: 16,
            color: '#fff',
            textAlign: 'center',
            background: 'rgba(0, 0, 0, 0.7)',
            padding: 10
        };
        
        const settings = { ...defaultOptions, ...options };
        
        ctx.save();
        ctx.font = `bold ${settings.fontSize}px Arial`;
        ctx.textAlign = settings.textAlign;
        
        // 测量文本宽度
        const metrics = ctx.measureText(text);
        const textWidth = metrics.width;
        const textHeight = settings.fontSize;
        
        let bgX = x;
        let bgY = y;
        
        if (settings.textAlign === 'center') {
            bgX = x - textWidth / 2 - settings.padding;
        } else if (settings.textAlign === 'right') {
            bgX = x - textWidth - settings.padding * 2;
        }
        
        // 绘制背景
        ctx.fillStyle = settings.background;
        ctx.fillRect(
            bgX,
            bgY - settings.padding,
            textWidth + settings.padding * 2,
            textHeight + settings.padding * 2
        );
        
        // 绘制文字
        ctx.fillStyle = settings.color;
        ctx.fillText(text, x, y + textHeight / 4);
        ctx.restore();
    }

    // 重置UI状态
    reset() {
        this.damageNumbers = [];
        this.elements.levelUpNotification.classList.remove('active');
    }
}

// 导出UI管理器
window.UIManager = UIManager;
