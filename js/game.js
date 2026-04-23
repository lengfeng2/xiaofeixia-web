// 游戏主类
class Game {
    constructor() {
        // 游戏状态
        this.state = GAME_CONSTANTS.GAME_STATES.MENU;
        this.currentLevelNumber = 1;
        
        // 画布
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // 设置画布尺寸
        this.canvas.width = GAME_CONSTANTS.CANVAS_WIDTH;
        this.canvas.height = GAME_CONSTANTS.CANVAS_HEIGHT;
        
        // 游戏组件
        this.keyboard = new Keyboard();
        this.camera = new Camera(GAME_CONSTANTS.CANVAS_WIDTH, GAME_CONSTANTS.CANVAS_HEIGHT);
        this.particles = new ParticleManager();
        this.itemManager = new ItemManager();
        this.ui = new UIManager(this);
        
        // 游戏对象
        this.player = null;
        this.currentLevel = null;
        
        // 游戏循环
        this.lastTime = 0;
        this.deltaTime = 0;
        this.fps = 0;
        this.fpsTime = 0;
        this.frameCount = 0;
        this.gameLoopId = null;
        
        // 暂停状态
        this.isPaused = false;
        
        // 初始化
        this.init();
    }

    // 初始化游戏
    init() {
        // 绑定事件
        window.addEventListener('keydown', (e) => {
            this.handleKeyPress(e);
        });
        
        // 初始化UI
        this.ui.showMenu('main');
        this.ui.showGameUI(false);
        
        // 开始游戏循环（即使在菜单状态也运行，用于动画）
        this.startGameLoop();
    }

    // 处理按键
    handleKeyPress(e) {
        // ESC键暂停/继续
        if (e.code === 'Escape') {
            if (this.state === GAME_CONSTANTS.GAME_STATES.PLAYING) {
                this.pauseGame();
            } else if (this.state === GAME_CONSTANTS.GAME_STATES.PAUSED) {
                this.resumeGame();
            }
        }
    }

    // 开始游戏
    startGame() {
        this.currentLevelNumber = 1;
        this.state = GAME_CONSTANTS.GAME_STATES.PLAYING;
        this.isPaused = false;
        
        // 隐藏菜单，显示游戏UI
        this.ui.hideAllMenus();
        this.ui.showGameUI(true);
        
        // 重置粒子和道具
        this.particles.clear();
        this.itemManager.clear();
        
        // 创建玩家
        this.player = new Player(100, 400);
        
        // 加载第一关
        this.loadLevel(this.currentLevelNumber);
    }

    // 加载关卡
    loadLevel(levelNumber) {
        // 创建关卡数据
        const levelData = LevelFactory.getLevel(levelNumber);
        this.currentLevel = new Level(levelData);
        this.currentLevel.init();
        
        // 重置玩家位置
        this.player.init(100, 400);
        
        // 重置玩家状态（保留等级和经验）
        this.player.reset();
        
        // 设置摄像机边界
        this.camera.setBounds(0, this.currentLevel.width, 0, this.currentLevel.height);
        this.camera.setFollowTarget(this.player);
        this.camera.focusOnTarget(this.player, true);
        
        // 生成本关卡的道具
        this.itemManager.clear();
        this.itemManager.spawnLevelItems(this.currentLevel);
        
        // 清空粒子
        this.particles.clear();
        
        // 更新UI
        this.ui.updatePlayerUI(this.player);
        this.ui.updateLevelUI(this.currentLevel, this.player);
    }

    // 下一关
    nextLevel() {
        this.currentLevelNumber++;
        this.state = GAME_CONSTANTS.GAME_STATES.PLAYING;
        this.isPaused = false;
        
        // 隐藏菜单
        this.ui.hideAllMenus();
        this.ui.showGameUI(true);
        
        // 加载下一关
        this.loadLevel(this.currentLevelNumber);
    }

    // 暂停游戏
    pauseGame() {
        if (this.state !== GAME_CONSTANTS.GAME_STATES.PLAYING) return;
        
        this.state = GAME_CONSTANTS.GAME_STATES.PAUSED;
        this.isPaused = true;
        
        // 显示暂停菜单
        this.ui.showMenu('pause');
    }

    // 继续游戏
    resumeGame() {
        if (this.state !== GAME_CONSTANTS.GAME_STATES.PAUSED) return;
        
        this.state = GAME_CONSTANTS.GAME_STATES.PLAYING;
        this.isPaused = false;
        
        // 隐藏暂停菜单
        this.ui.hideAllMenus();
    }

    // 返回主菜单
    quitToMenu() {
        this.state = GAME_CONSTANTS.GAME_STATES.MENU;
        this.isPaused = false;
        
        // 显示主菜单，隐藏游戏UI
        this.ui.showMenu('main');
        this.ui.showGameUI(false);
        
        // 清空游戏对象
        this.player = null;
        this.currentLevel = null;
        this.particles.clear();
        this.itemManager.clear();
        this.camera.reset();
    }

    // 游戏结束
    gameOver() {
        this.state = GAME_CONSTANTS.GAME_STATES.GAME_OVER;
        
        // 更新UI
        this.ui.updateGameOverUI(this.currentLevel, this.player);
        this.ui.showMenu('gameOver');
        this.ui.showGameUI(false);
    }

    // 关卡完成
    levelComplete() {
        this.state = GAME_CONSTANTS.GAME_STATES.LEVEL_COMPLETE;
        
        // 更新UI
        this.ui.updateLevelCompleteUI(this.currentLevel, this.player);
        this.ui.showMenu('levelComplete');
        this.ui.showGameUI(false);
    }

    // 开始游戏循环
    startGameLoop() {
        this.lastTime = performance.now();
        this.gameLoop();
    }

    // 游戏主循环
    gameLoop(currentTime = performance.now()) {
        // 计算增量时间
        this.deltaTime = (currentTime - this.lastTime) / 16.67; // 标准化到60fps
        this.lastTime = currentTime;
        
        // 计算FPS
        this.frameCount++;
        this.fpsTime += currentTime - this.lastTime;
        if (this.fpsTime >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.fpsTime = 0;
        }
        
        // 清除画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 根据游戏状态执行不同逻辑
        if (this.state === GAME_CONSTANTS.GAME_STATES.PLAYING && !this.isPaused) {
            this.update();
        }
        
        // 渲染（即使在暂停状态也渲染）
        if (this.state !== GAME_CONSTANTS.GAME_STATES.MENU) {
            this.render();
        }
        
        // 更新键盘状态
        this.keyboard.update();
        
        // 更新UI中的伤害数字
        if (this.state === GAME_CONSTANTS.GAME_STATES.PLAYING) {
            this.ui.updateDamageNumbers(this.camera, this.deltaTime);
        }
        
        // 继续循环
        this.gameLoopId = requestAnimationFrame((time) => this.gameLoop(time));
    }

    // 更新游戏逻辑
    update() {
        if (!this.player || !this.currentLevel) return;
        
        // 更新玩家
        this.player.update(
            this.keyboard,
            this.currentLevel,
            this.currentLevel.getEnemies(),
            this.itemManager.getItems(),
            this.particles,
            this.deltaTime
        );
        
        // 更新关卡
        this.currentLevel.update(
            this.player,
            this.particles,
            this.deltaTime
        );
        
        // 更新道具
        this.itemManager.update(this.currentLevel, this.deltaTime);
        
        // 更新粒子
        this.particles.update(this.deltaTime);
        
        // 更新摄像机
        this.camera.update(this.deltaTime);
        
        // 检查玩家死亡
        if (this.player.health <= 0) {
            this.gameOver();
            return;
        }
        
        // 检查关卡完成
        if (this.currentLevel.isCompleted) {
            this.levelComplete();
            return;
        }
        
        // 更新UI
        this.ui.updatePlayerUI(this.player);
        this.ui.updateLevelUI(this.currentLevel, this.player);
    }

    // 渲染游戏
    render() {
        // 渲染关卡背景和元素
        if (this.currentLevel) {
            this.currentLevel.render(this.ctx, this.camera);
        }
        
        // 渲染道具
        this.itemManager.render(this.ctx, this.camera);
        
        // 渲染敌人
        if (this.currentLevel) {
            this.currentLevel.getEnemies().forEach(enemy => {
                enemy.render(this.ctx, this.camera);
            });
        }
        
        // 渲染玩家
        if (this.player) {
            this.player.render(this.ctx, this.camera);
        }
        
        // 渲染粒子
        this.particles.render(this.ctx);
        
        // 渲染伤害数字
        this.ui.renderDamageNumbers(this.ctx, this.camera);
        
        // 渲染FPS
        this.ui.renderFPS(this.ctx, this.fps);
    }

    // 处理敌人死亡事件
    handleEnemyDeath(event) {
        const detail = event.detail;
        
        // 添加经验和分数
        this.player.addExperience(detail.expValue);
        this.player.score += detail.scoreValue;
        
        // 增加击杀数
        this.currentLevel.onEnemyKilled();
        
        // 掉落道具
        this.itemManager.spawnDrop(detail.x, detail.y);
        
        // 摄像机抖动
        this.camera.shake(3, 150);
    }
}

// 等待DOM加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    // 创建游戏实例
    const game = new Game();
    
    // 绑定敌人死亡事件
    window.addEventListener('enemyDeath', (e) => {
        game.handleEnemyDeath(e);
    });
    
    // 导出游戏实例到全局（用于调试）
    window.gameInstance = game;
});

// 导出游戏类
window.Game = Game;
