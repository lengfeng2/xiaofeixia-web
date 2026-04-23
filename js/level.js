// 关卡类
class Level {
    constructor(levelData) {
        this.levelNumber = levelData.levelNumber || 1;
        this.name = levelData.name || `第 ${this.levelNumber} 关`;
        
        // 关卡尺寸
        this.width = levelData.width || 3000;
        this.height = GAME_CONSTANTS.CANVAS_HEIGHT;
        
        // 地面Y坐标
        this.groundY = levelData.groundY || GAME_CONSTANTS.CANVAS_HEIGHT - 80;
        
        // 平台
        this.platforms = levelData.platforms || [];
        
        // 陷阱
        this.traps = levelData.traps || [];
        
        // 障碍物
        this.obstacles = levelData.obstacles || [];
        
        // 终点门
        this.door = levelData.door || null;
        
        // 敌人配置
        this.enemyConfigs = levelData.enemies || [];
        this.enemies = [];
        
        // 背景元素
        this.backgroundLayers = levelData.backgroundLayers || [];
        
        // 关卡状态
        this.isCompleted = false;
        this.startTime = 0;
        this.killCount = 0;
        
        // 粒子系统
        this.particles = [];
    }

    // 初始化关卡
    init() {
        this.isCompleted = false;
        this.startTime = Date.now();
        this.killCount = 0;
        this.enemies = [];
        this.particles = [];
        
        // 创建敌人
        this.createEnemies();
    }

    // 创建敌人
    createEnemies() {
        this.enemyConfigs.forEach(config => {
            const enemy = new Enemy(config.x, config.y, config.type);
            this.enemies.push(enemy);
        });
    }

    // 更新关卡
    update(player, particles, dt = 1) {
        // 更新敌人
        this.enemies.forEach(enemy => {
            if (enemy.isAlive) {
                enemy.update(player, this, particles, dt);
            }
        });
        
        // 移除死亡的敌人
        this.enemies = this.enemies.filter(enemy => enemy.isAlive);
        
        // 检查是否完成关卡
        this.checkLevelComplete(player);
        
        // 更新背景粒子等
        this.updateBackground(dt);
    }

    // 更新背景
    updateBackground(dt) {
        // 可以添加漂浮的背景粒子等
    }

    // 检查关卡完成
    checkLevelComplete(player) {
        if (this.door && player.checkDoorCollision(this) && player.interactPressed) {
            // 检查是否所有BOSS都已击败（如果有）
            const bossesAlive = this.enemies.some(e => e.type === 'BOSS' && e.isAlive);
            
            if (!bossesAlive) {
                this.isCompleted = true;
            }
        }
    }

    // 获取地面Y坐标
    getGroundY() {
        return this.groundY;
    }

    // 获取平台列表
    getPlatforms() {
        return this.platforms;
    }

    // 获取陷阱列表
    getTraps() {
        return this.traps;
    }

    // 获取障碍物列表
    getObstacles() {
        return this.obstacles;
    }

    // 获取终点门
    getDoor() {
        return this.door;
    }

    // 获取敌人列表
    getEnemies() {
        return this.enemies;
    }

    // 玩家击杀敌人时调用
    onEnemyKilled() {
        this.killCount++;
    }

    // 获取关卡用时
    getElapsedTime() {
        return Date.now() - this.startTime;
    }

    // 渲染关卡
    render(ctx, camera) {
        // 渲染背景
        this.renderBackground(ctx, camera);
        
        // 渲染地面
        this.renderGround(ctx, camera);
        
        // 渲染平台
        this.renderPlatforms(ctx, camera);
        
        // 渲染陷阱
        this.renderTraps(ctx, camera);
        
        // 渲染障碍物
        this.renderObstacles(ctx, camera);
        
        // 渲染终点门
        this.renderDoor(ctx, camera);
        
        // 渲染敌人（在Game类中渲染，因为需要与玩家交互）
    }

    // 渲染背景
    renderBackground(ctx, camera) {
        // 渐变背景
        const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#1a1a2e');
        gradient.addColorStop(0.5, '#16213e');
        gradient.addColorStop(1, '#0f3460');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, GAME_CONSTANTS.CANVAS_WIDTH, GAME_CONSTANTS.CANVAS_HEIGHT);
        
        // 渲染远景背景层（视差效果）
        this.renderBackgroundLayers(ctx, camera);
        
        // 星星
        this.renderStars(ctx, camera);
    }

    // 渲染背景层（视差滚动）
    renderBackgroundLayers(ctx, camera) {
        // 山脉层
        ctx.fillStyle = 'rgba(15, 52, 96, 0.5)';
        this.renderMountains(ctx, camera, 0.1, 100);
        
        // 近山层
        ctx.fillStyle = 'rgba(22, 33, 62, 0.7)';
        this.renderMountains(ctx, camera, 0.3, 60);
        
        // 树木层
        ctx.fillStyle = 'rgba(26, 26, 46, 0.8)';
        this.renderTrees(ctx, camera, 0.5, 80);
    }

    // 渲染山脉
    renderMountains(ctx, camera, parallax, baseHeight) {
        ctx.beginPath();
        
        const startX = -camera.x * parallax;
        const segmentWidth = 200;
        
        ctx.moveTo(0, this.groundY);
        
        for (let x = -segmentWidth; x < this.width + segmentWidth; x += segmentWidth) {
            const screenX = x + startX;
            const height = baseHeight + Math.sin(x * 0.005) * 30 + Math.cos(x * 0.003) * 20;
            
            ctx.lineTo(screenX, this.groundY - height);
            ctx.lineTo(screenX + segmentWidth / 2, this.groundY - height - 40);
        }
        
        ctx.lineTo(GAME_CONSTANTS.CANVAS_WIDTH, this.groundY);
        ctx.closePath();
        ctx.fill();
    }

    // 渲染树木
    renderTrees(ctx, camera, parallax, spacing) {
        const startX = -camera.x * parallax;
        
        for (let x = 0; x < this.width; x += spacing) {
            const screenX = x + startX;
            const height = 50 + Math.sin(x * 0.01) * 20;
            
            // 树干
            ctx.fillStyle = 'rgba(60, 40, 20, 0.6)';
            ctx.fillRect(screenX - 5, this.groundY - height / 2, 10, height / 2);
            
            // 树冠
            ctx.fillStyle = 'rgba(30, 60, 30, 0.6)';
            ctx.beginPath();
            ctx.moveTo(screenX, this.groundY - height);
            ctx.lineTo(screenX - 25, this.groundY - height / 2);
            ctx.lineTo(screenX + 25, this.groundY - height / 2);
            ctx.closePath();
            ctx.fill();
        }
    }

    // 渲染星星
    renderStars(ctx, camera) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        
        for (let i = 0; i < 50; i++) {
            const x = ((i * 137) % this.width) - camera.x * 0.05;
            const y = (i * 83) % (this.groundY * 0.6);
            const size = (i % 3) + 1;
            
            // 闪烁效果
            const alpha = 0.3 + Math.sin(Date.now() * 0.002 + i) * 0.3;
            ctx.globalAlpha = alpha;
            
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.globalAlpha = 1;
    }

    // 渲染地面
    renderGround(ctx, camera) {
        const screenX = -camera.x;
        
        // 地面主体
        ctx.fillStyle = GAME_CONSTANTS.LEVEL.GROUND_COLOR;
        ctx.fillRect(screenX, this.groundY, this.width + GAME_CONSTANTS.CANVAS_WIDTH, this.height - this.groundY);
        
        // 草地
        ctx.fillStyle = '#27ae60';
        ctx.fillRect(screenX, this.groundY - 10, this.width + GAME_CONSTANTS.CANVAS_WIDTH, 15);
        
        // 草地细节
        ctx.fillStyle = '#2ecc71';
        for (let x = screenX; x < screenX + this.width + GAME_CONSTANTS.CANVAS_WIDTH; x += 20) {
            const grassHeight = 8 + Math.sin(x * 0.1) * 3;
            ctx.fillRect(x, this.groundY - grassHeight, 3, grassHeight);
        }
    }

    // 渲染平台
    renderPlatforms(ctx, camera) {
        this.platforms.forEach(platform => {
            const screenX = platform.x - camera.x;
            
            // 只渲染屏幕可见范围内的平台
            if (screenX + platform.width < 0 || screenX > GAME_CONSTANTS.CANVAS_WIDTH) {
                return;
            }
            
            // 平台主体
            ctx.fillStyle = GAME_CONSTANTS.LEVEL.PLATFORM_COLOR;
            ctx.fillRect(screenX, platform.y, platform.width, platform.height);
            
            // 平台顶部高亮
            ctx.fillStyle = '#4a6785';
            ctx.fillRect(screenX, platform.y, platform.width, 5);
            
            // 平台阴影
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.fillRect(screenX, platform.y + platform.height - 5, platform.width, 5);
            
            // 平台边缘细节
            ctx.fillStyle = '#5d7a99';
            ctx.fillRect(screenX, platform.y, 5, platform.height);
            ctx.fillRect(screenX + platform.width - 5, platform.y, 5, platform.height);
        });
    }

    // 渲染陷阱
    renderTraps(ctx, camera) {
        this.traps.forEach(trap => {
            const screenX = trap.x - camera.x;
            
            // 只渲染屏幕可见范围内的陷阱
            if (screenX + trap.width < 0 || screenX > GAME_CONSTANTS.CANVAS_WIDTH) {
                return;
            }
            
            // 尖刺陷阱
            if (trap.type === 'spike') {
                ctx.fillStyle = GAME_CONSTANTS.LEVEL.SPIKE_COLOR;
                
                const spikeCount = Math.floor(trap.width / 20);
                const spikeWidth = trap.width / spikeCount;
                
                for (let i = 0; i < spikeCount; i++) {
                    ctx.beginPath();
                    ctx.moveTo(screenX + i * spikeWidth, trap.y + trap.height);
                    ctx.lineTo(screenX + i * spikeWidth + spikeWidth / 2, trap.y);
                    ctx.lineTo(screenX + (i + 1) * spikeWidth, trap.y + trap.height);
                    ctx.closePath();
                    ctx.fill();
                }
                
                // 危险闪烁警告
                if (Math.floor(Date.now() / 500) % 2 === 0) {
                    ctx.fillStyle = 'rgba(255, 0, 0, 0.1)';
                    ctx.fillRect(screenX, trap.y, trap.width, trap.height);
                }
            }
        });
    }

    // 渲染障碍物
    renderObstacles(ctx, camera) {
        this.obstacles.forEach(obstacle => {
            const screenX = obstacle.x - camera.x;
            
            // 只渲染屏幕可见范围内的障碍物
            if (screenX + obstacle.width < 0 || screenX > GAME_CONSTANTS.CANVAS_WIDTH) {
                return;
            }
            
            // 根据类型渲染不同障碍物
            if (obstacle.type === 'box') {
                // 箱子
                ctx.fillStyle = '#8b4513';
                ctx.fillRect(screenX, obstacle.y, obstacle.width, obstacle.height);
                
                // 箱子装饰
                ctx.strokeStyle = '#654321';
                ctx.lineWidth = 3;
                ctx.strokeRect(screenX + 5, obstacle.y + 5, obstacle.width - 10, obstacle.height - 10);
                
                // 十字交叉
                ctx.beginPath();
                ctx.moveTo(screenX + 5, obstacle.y + 5);
                ctx.lineTo(screenX + obstacle.width - 5, obstacle.y + obstacle.height - 5);
                ctx.moveTo(screenX + obstacle.width - 5, obstacle.y + 5);
                ctx.lineTo(screenX + 5, obstacle.y + obstacle.height - 5);
                ctx.stroke();
            }
        });
    }

    // 渲染终点门
    renderDoor(ctx, camera) {
        if (!this.door) return;
        
        const screenX = this.door.x - camera.x;
        
        // 只渲染屏幕可见范围内的门
        if (screenX + this.door.width < 0 || screenX > GAME_CONSTANTS.CANVAS_WIDTH) {
            return;
        }
        
        // 门框
        ctx.fillStyle = '#4a4a4a';
        ctx.fillRect(screenX - 10, this.door.y - 10, this.door.width + 20, this.door.height + 10);
        
        // 门主体（发光效果）
        const glowIntensity = 0.5 + Math.sin(Date.now() * 0.003) * 0.3;
        
        // 光晕
        const gradient = ctx.createRadialGradient(
            screenX + this.door.width / 2,
            this.door.y + this.door.height / 2,
            0,
            screenX + this.door.width / 2,
            this.door.y + this.door.height / 2,
            this.door.width
        );
        
        gradient.addColorStop(0, `rgba(155, 89, 182, ${glowIntensity})`);
        gradient.addColorStop(1, 'rgba(155, 89, 182, 0)');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(screenX - 30, this.door.y - 30, this.door.width + 60, this.door.height + 60);
        
        // 门
        ctx.fillStyle = GAME_CONSTANTS.LEVEL.DOOR_COLOR;
        ctx.fillRect(screenX, this.door.y, this.door.width, this.door.height);
        
        // 门内的光
        const innerGradient = ctx.createLinearGradient(
            screenX, this.door.y,
            screenX, this.door.y + this.door.height
        );
        
        innerGradient.addColorStop(0, '#9b59b6');
        innerGradient.addColorStop(0.5, '#8e44ad');
        innerGradient.addColorStop(1, '#9b59b6');
        
        ctx.fillStyle = innerGradient;
        ctx.fillRect(screenX + 5, this.door.y + 5, this.door.width - 10, this.door.height - 5);
        
        // 门把手
        ctx.fillStyle = '#f1c40f';
        ctx.beginPath();
        ctx.arc(screenX + this.door.width - 15, this.door.y + this.door.height / 2, 5, 0, Math.PI * 2);
        ctx.fill();
        
        // 门上方的提示
        ctx.fillStyle = '#f1c40f';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('按 E 进入下一关', screenX + this.door.width / 2, this.door.y - 20);
    }
}

// 关卡数据工厂
class LevelFactory {
    // 创建第一关
    static createLevel1() {
        return {
            levelNumber: 1,
            name: '森林入口',
            width: 3000,
            groundY: GAME_CONSTANTS.CANVAS_HEIGHT - 80,
            
            platforms: [
                { x: 300, y: 420, width: 150, height: 30 },
                { x: 550, y: 350, width: 120, height: 30 },
                { x: 800, y: 420, width: 200, height: 30 },
                { x: 1100, y: 350, width: 150, height: 30 },
                { x: 1350, y: 280, width: 100, height: 30 },
                { x: 1550, y: 350, width: 150, height: 30 },
                { x: 1800, y: 420, width: 200, height: 30 },
                { x: 2100, y: 350, width: 120, height: 30 },
                { x: 2350, y: 280, width: 100, height: 30 },
                { x: 2550, y: 350, width: 150, height: 30 }
            ],
            
            traps: [
                { x: 450, y: 480, width: 80, height: 20, type: 'spike', damage: 20 },
                { x: 1000, y: 480, width: 80, height: 20, type: 'spike', damage: 20 },
                { x: 1700, y: 480, width: 100, height: 20, type: 'spike', damage: 25 },
                { x: 2250, y: 480, width: 80, height: 20, type: 'spike', damage: 20 }
            ],
            
            obstacles: [
                { x: 700, y: 450, width: 50, height: 50, type: 'box' },
                { x: 1400, y: 450, width: 50, height: 50, type: 'box' },
                { x: 2000, y: 450, width: 50, height: 50, type: 'box' }
            ],
            
            door: {
                x: 2850,
                y: 420,
                width: 80,
                height: 100
            },
            
            enemies: [
                { x: 400, y: 450, type: 'MELEE' },
                { x: 700, y: 450, type: 'MELEE' },
                { x: 1000, y: 450, type: 'RANGED' },
                { x: 1300, y: 450, type: 'MELEE' },
                { x: 1600, y: 450, type: 'RANGED' },
                { x: 1900, y: 450, type: 'MELEE' },
                { x: 2200, y: 450, type: 'MELEE' },
                { x: 2500, y: 450, type: 'RANGED' }
            ]
        };
    }

    // 创建第二关
    static createLevel2() {
        return {
            levelNumber: 2,
            name: '废弃矿井',
            width: 4000,
            groundY: GAME_CONSTANTS.CANVAS_HEIGHT - 80,
            
            platforms: [
                { x: 200, y: 420, width: 150, height: 30 },
                { x: 450, y: 350, width: 120, height: 30 },
                { x: 650, y: 280, width: 100, height: 30 },
                { x: 900, y: 420, width: 200, height: 30 },
                { x: 1200, y: 350, width: 150, height: 30 },
                { x: 1450, y: 280, width: 100, height: 30 },
                { x: 1650, y: 350, width: 120, height: 30 },
                { x: 1900, y: 420, width: 200, height: 30 },
                { x: 2200, y: 350, width: 150, height: 30 },
                { x: 2450, y: 280, width: 100, height: 30 },
                { x: 2700, y: 350, width: 150, height: 30 },
                { x: 2950, y: 420, width: 200, height: 30 },
                { x: 3250, y: 350, width: 150, height: 30 },
                { x: 3500, y: 280, width: 100, height: 30 }
            ],
            
            traps: [
                { x: 350, y: 480, width: 100, height: 20, type: 'spike', damage: 25 },
                { x: 800, y: 480, width: 100, height: 20, type: 'spike', damage: 25 },
                { x: 1100, y: 480, width: 100, height: 20, type: 'spike', damage: 25 },
                { x: 1550, y: 480, width: 100, height: 20, type: 'spike', damage: 30 },
                { x: 2100, y: 480, width: 100, height: 20, type: 'spike', damage: 25 },
                { x: 2600, y: 480, width: 100, height: 20, type: 'spike', damage: 30 },
                { x: 3100, y: 480, width: 100, height: 20, type: 'spike', damage: 25 }
            ],
            
            obstacles: [
                { x: 600, y: 450, width: 50, height: 50, type: 'box' },
                { x: 1350, y: 450, width: 50, height: 50, type: 'box' },
                { x: 2350, y: 450, width: 50, height: 50, type: 'box' },
                { x: 3050, y: 450, width: 50, height: 50, type: 'box' }
            ],
            
            door: {
                x: 3750,
                y: 420,
                width: 80,
                height: 100
            },
            
            enemies: [
                { x: 300, y: 450, type: 'MELEE' },
                { x: 500, y: 450, type: 'RANGED' },
                { x: 750, y: 450, type: 'MELEE' },
                { x: 1000, y: 450, type: 'MELEE' },
                { x: 1250, y: 450, type: 'RANGED' },
                { x: 1500, y: 450, type: 'MELEE' },
                { x: 1750, y: 450, type: 'RANGED' },
                { x: 2000, y: 450, type: 'MELEE' },
                { x: 2300, y: 450, type: 'MELEE' },
                { x: 2550, y: 450, type: 'RANGED' },
                { x: 2800, y: 450, type: 'MELEE' },
                { x: 3150, y: 450, type: 'RANGED' },
                { x: 3400, y: 450, type: 'BOSS' }
            ]
        };
    }

    // 创建第三关
    static createLevel3() {
        return {
            levelNumber: 3,
            name: '暗影城堡',
            width: 5000,
            groundY: GAME_CONSTANTS.CANVAS_HEIGHT - 80,
            
            platforms: [
                { x: 200, y: 420, width: 200, height: 30 },
                { x: 500, y: 350, width: 150, height: 30 },
                { x: 750, y: 280, width: 120, height: 30 },
                { x: 1000, y: 420, width: 250, height: 30 },
                { x: 1350, y: 350, width: 200, height: 30 },
                { x: 1650, y: 280, width: 150, height: 30 },
                { x: 1900, y: 210, width: 100, height: 30 },
                { x: 2150, y: 280, width: 150, height: 30 },
                { x: 2400, y: 350, width: 200, height: 30 },
                { x: 2700, y: 420, width: 250, height: 30 },
                { x: 3050, y: 350, width: 200, height: 30 },
                { x: 3350, y: 280, width: 150, height: 30 },
                { x: 3600, y: 210, width: 100, height: 30 },
                { x: 3850, y: 280, width: 150, height: 30 },
                { x: 4100, y: 350, width: 200, height: 30 },
                { x: 4400, y: 420, width: 250, height: 30 }
            ],
            
            traps: [
                { x: 400, y: 480, width: 100, height: 20, type: 'spike', damage: 30 },
                { x: 650, y: 480, width: 100, height: 20, type: 'spike', damage: 30 },
                { x: 900, y: 480, width: 100, height: 20, type: 'spike', damage: 30 },
                { x: 1250, y: 480, width: 100, height: 20, type: 'spike', damage: 35 },
                { x: 1550, y: 480, width: 100, height: 20, type: 'spike', damage: 30 },
                { x: 1800, y: 480, width: 100, height: 20, type: 'spike', damage: 35 },
                { x: 2050, y: 480, width: 100, height: 20, type: 'spike', damage: 30 },
                { x: 2300, y: 480, width: 100, height: 20, type: 'spike', damage: 35 },
                { x: 2600, y: 480, width: 100, height: 20, type: 'spike', damage: 30 },
                { x: 2950, y: 480, width: 100, height: 20, type: 'spike', damage: 35 },
                { x: 3250, y: 480, width: 100, height: 20, type: 'spike', damage: 30 },
                { x: 3500, y: 480, width: 100, height: 20, type: 'spike', damage: 35 },
                { x: 3750, y: 480, width: 100, height: 20, type: 'spike', damage: 30 },
                { x: 4000, y: 480, width: 100, height: 20, type: 'spike', damage: 35 },
                { x: 4300, y: 480, width: 100, height: 20, type: 'spike', damage: 30 }
            ],
            
            obstacles: [
                { x: 450, y: 450, width: 50, height: 50, type: 'box' },
                { x: 850, y: 450, width: 50, height: 50, type: 'box' },
                { x: 1600, y: 450, width: 50, height: 50, type: 'box' },
                { x: 2500, y: 450, width: 50, height: 50, type: 'box' },
                { x: 3300, y: 450, width: 50, height: 50, type: 'box' },
                { x: 4200, y: 450, width: 50, height: 50, type: 'box' }
            ],
            
            door: {
                x: 4750,
                y: 420,
                width: 80,
                height: 100
            },
            
            enemies: [
                { x: 250, y: 450, type: 'MELEE' },
                { x: 400, y: 450, type: 'RANGED' },
                { x: 600, y: 450, type: 'MELEE' },
                { x: 800, y: 450, type: 'RANGED' },
                { x: 1100, y: 450, type: 'MELEE' },
                { x: 1300, y: 450, type: 'MELEE' },
                { x: 1500, y: 450, type: 'RANGED' },
                { x: 1700, y: 450, type: 'MELEE' },
                { x: 1950, y: 450, type: 'RANGED' },
                { x: 2200, y: 450, type: 'MELEE' },
                { x: 2450, y: 450, type: 'MELEE' },
                { x: 2650, y: 450, type: 'RANGED' },
                { x: 2850, y: 450, type: 'MELEE' },
                { x: 3100, y: 450, type: 'RANGED' },
                { x: 3300, y: 450, type: 'MELEE' },
                { x: 3550, y: 450, type: 'RANGED' },
                { x: 3800, y: 450, type: 'MELEE' },
                { x: 4000, y: 450, type: 'MELEE' },
                { x: 4250, y: 450, type: 'RANGED' },
                { x: 4500, y: 450, type: 'BOSS' }
            ]
        };
    }

    // 获取关卡
    static getLevel(levelNumber) {
        switch (levelNumber) {
            case 1:
                return this.createLevel1();
            case 2:
                return this.createLevel2();
            case 3:
                return this.createLevel3();
            default:
                // 超过第三关后，生成随机关卡
                return this.createRandomLevel(levelNumber);
        }
    }

    // 创建随机关卡
    static createRandomLevel(levelNumber) {
        const baseWidth = 3000 + levelNumber * 500;
        const enemyCount = 10 + levelNumber * 3;
        
        const platforms = [];
        const traps = [];
        const obstacles = [];
        const enemies = [];
        
        // 生成平台
        let lastX = 200;
        for (let i = 0; i < 15 + levelNumber * 2; i++) {
            const x = lastX + Utils.randomInt(200, 400);
            const y = Utils.randomInt(280, 420);
            const width = Utils.randomInt(100, 200);
            
            platforms.push({ x, y, width, height: 30 });
            
            // 偶尔添加陷阱
            if (Utils.chance(30)) {
                traps.push({
                    x: x - Utils.randomInt(50, 100),
                    y: 480,
                    width: Utils.randomInt(80, 120),
                    height: 20,
                    type: 'spike',
                    damage: 20 + levelNumber * 5
                });
            }
            
            // 偶尔添加障碍物
            if (Utils.chance(20)) {
                obstacles.push({
                    x: x + Utils.randomInt(0, width - 50),
                    y: 450,
                    width: 50,
                    height: 50,
                    type: 'box'
                });
            }
            
            lastX = x;
        }
        
        // 生成敌人
        for (let i = 0; i < enemyCount; i++) {
            const x = Utils.randomInt(300, baseWidth - 300);
            const type = Utils.chance(70) ? 'MELEE' : 'RANGED';
            
            enemies.push({ x, y: 450, type });
        }
        
        // 每3关添加一个BOSS
        if (levelNumber % 3 === 0) {
            enemies.push({
                x: baseWidth - 400,
                y: 410,
                type: 'BOSS'
            });
        }
        
        return {
            levelNumber: levelNumber,
            name: `第 ${levelNumber} 关`,
            width: baseWidth,
            groundY: GAME_CONSTANTS.CANVAS_HEIGHT - 80,
            platforms,
            traps,
            obstacles,
            door: {
                x: baseWidth - 150,
                y: 420,
                width: 80,
                height: 100
            },
            enemies
        };
    }
}

// 导出类
window.Level = Level;
window.LevelFactory = LevelFactory;
