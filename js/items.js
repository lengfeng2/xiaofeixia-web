// 道具类
class Item {
    constructor(x, y, type) {
        this.type = type;
        const config = GAME_CONSTANTS.ITEMS.TYPES[type];
        
        // 位置和尺寸
        this.x = x - config.WIDTH / 2;
        this.y = y - config.HEIGHT / 2;
        this.width = config.WIDTH;
        this.height = config.HEIGHT;
        
        // 道具属性
        this.value = config.VALUE;
        this.color = config.COLOR;
        this.duration = config.DURATION || 0;
        
        // 动画属性
        this.floatOffset = 0;
        this.floatSpeed = 0.05;
        this.floatAmplitude = 5;
        this.rotation = 0;
        this.rotationSpeed = 0.02;
        
        // 闪烁效果
        this.pulsePhase = 0;
        this.pulseSpeed = 0.1;
        
        // 物理属性
        this.vy = 0;
        this.isGrounded = false;
    }

    // 更新道具
    update(level, dt = 1) {
        // 应用重力
        if (!this.isGrounded) {
            this.vy += GAME_CONSTANTS.GRAVITY * 0.5 * dt;
            this.y += this.vy * dt;
        }
        
        // 地面碰撞
        const groundY = level.getGroundY();
        if (this.y + this.height > groundY) {
            this.y = groundY - this.height;
            this.vy = 0;
            this.isGrounded = true;
        }
        
        // 平台碰撞
        const platforms = level.getPlatforms();
        platforms.forEach(platform => {
            if (Utils.rectCollision(this.getCollisionRect(), platform)) {
                if (this.vy > 0) {
                    if (this.y + this.height - this.vy * dt <= platform.y) {
                        this.y = platform.y - this.height;
                        this.vy = 0;
                        this.isGrounded = true;
                    }
                }
            }
        });
        
        // 更新动画
        this.updateAnimation(dt);
    }

    // 更新动画
    updateAnimation(dt) {
        // 浮动效果
        this.floatOffset = Math.sin(Date.now() * this.floatSpeed) * this.floatAmplitude;
        
        // 旋转效果
        this.rotation += this.rotationSpeed * dt;
        
        // 脉冲效果
        this.pulsePhase += this.pulseSpeed * dt;
    }

    // 获取碰撞矩形
    getCollisionRect() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }

    // 渲染道具
    render(ctx, camera) {
        const screenX = this.x - camera.x + this.width / 2;
        const screenY = this.y + this.height / 2 + this.floatOffset;
        
        ctx.save();
        ctx.translate(screenX, screenY);
        ctx.rotate(this.rotation);
        
        // 脉冲缩放
        const pulseScale = 1 + Math.sin(this.pulsePhase) * 0.1;
        ctx.scale(pulseScale, pulseScale);
        
        // 光晕效果
        const glowRadius = this.width * 0.8;
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, glowRadius);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = gradient;
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        
        // 根据类型绘制不同形状
        switch (this.type) {
            case 'HEALTH':
                this.renderHealthItem(ctx);
                break;
            case 'EXPERIENCE':
                this.renderExperienceItem(ctx);
                break;
            case 'POWER':
                this.renderPowerItem(ctx);
                break;
            case 'SPEED':
                this.renderSpeedItem(ctx);
                break;
        }
        
        ctx.restore();
    }

    // 绘制生命道具（心形）
    renderHealthItem(ctx) {
        const size = this.width / 2;
        
        ctx.fillStyle = this.color;
        ctx.beginPath();
        
        // 心形路径
        ctx.moveTo(0, size * 0.3);
        ctx.bezierCurveTo(0, -size * 0.3, -size * 0.8, -size * 0.3, -size * 0.8, size * 0.1);
        ctx.bezierCurveTo(-size * 0.8, size * 0.6, 0, size * 1.1, 0, size * 1.3);
        ctx.bezierCurveTo(0, size * 1.1, size * 0.8, size * 0.6, size * 0.8, size * 0.1);
        ctx.bezierCurveTo(size * 0.8, -size * 0.3, 0, -size * 0.3, 0, size * 0.3);
        
        ctx.fill();
        
        // 高光
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.beginPath();
        ctx.arc(-size * 0.3, -size * 0.1, size * 0.2, 0, Math.PI * 2);
        ctx.fill();
    }

    // 绘制经验道具（星形）
    renderExperienceItem(ctx) {
        const size = this.width / 2;
        const points = 5;
        const outerRadius = size;
        const innerRadius = size * 0.4;
        
        ctx.fillStyle = this.color;
        ctx.beginPath();
        
        for (let i = 0; i < points * 2; i++) {
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const angle = (Math.PI / points) * i - Math.PI / 2;
            
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        
        ctx.closePath();
        ctx.fill();
        
        // 中心高光
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(0, 0, innerRadius * 0.5, 0, Math.PI * 2);
        ctx.fill();
    }

    // 绘制力量道具（火焰形）
    renderPowerItem(ctx) {
        const size = this.width / 2;
        
        ctx.fillStyle = this.color;
        ctx.beginPath();
        
        // 火焰形状
        ctx.moveTo(0, -size);
        ctx.bezierCurveTo(size * 0.5, -size * 0.5, size * 0.8, 0, size * 0.6, size * 0.5);
        ctx.bezierCurveTo(size * 0.4, size * 0.8, size * 0.2, size * 0.9, 0, size);
        ctx.bezierCurveTo(-size * 0.2, size * 0.9, -size * 0.4, size * 0.8, -size * 0.6, size * 0.5);
        ctx.bezierCurveTo(-size * 0.8, 0, -size * 0.5, -size * 0.5, 0, -size);
        
        ctx.fill();
        
        // 内部火焰
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        
        ctx.moveTo(0, -size * 0.6);
        ctx.bezierCurveTo(size * 0.3, -size * 0.3, size * 0.5, 0, size * 0.35, size * 0.3);
        ctx.bezierCurveTo(size * 0.25, size * 0.5, size * 0.1, size * 0.55, 0, size * 0.6);
        ctx.bezierCurveTo(-size * 0.1, size * 0.55, -size * 0.25, size * 0.5, -size * 0.35, size * 0.3);
        ctx.bezierCurveTo(-size * 0.5, 0, -size * 0.3, -size * 0.3, 0, -size * 0.6);
        
        ctx.fill();
    }

    // 绘制速度道具（闪电形）
    renderSpeedItem(ctx) {
        const size = this.width / 2;
        
        ctx.fillStyle = this.color;
        ctx.beginPath();
        
        // 闪电形状
        ctx.moveTo(size * 0.2, -size);
        ctx.lineTo(-size * 0.4, -size * 0.1);
        ctx.lineTo(size * 0.1, -size * 0.05);
        ctx.lineTo(-size * 0.2, size);
        ctx.lineTo(size * 0.4, size * 0.1);
        ctx.lineTo(-size * 0.1, size * 0.05);
        ctx.closePath();
        
        ctx.fill();
        
        // 闪电内部
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        
        ctx.moveTo(size * 0.1, -size * 0.6);
        ctx.lineTo(-size * 0.2, -size * 0.15);
        ctx.lineTo(size * 0.05, -size * 0.1);
        ctx.lineTo(-size * 0.1, size * 0.6);
        ctx.lineTo(size * 0.2, size * 0.15);
        ctx.lineTo(-size * 0.05, size * 0.1);
        ctx.closePath();
        
        ctx.fill();
    }
}

// 道具管理器
class ItemManager {
    constructor() {
        this.items = [];
    }

    // 生成随机掉落物品
    spawnDrop(x, y) {
        const itemTypes = ['HEALTH', 'EXPERIENCE', 'POWER', 'SPEED'];
        
        // 根据掉落概率选择物品
        for (const type of itemTypes) {
            const config = GAME_CONSTANTS.ITEMS.TYPES[type];
            if (Utils.chance(config.DROP_CHANCE * 100)) {
                this.spawnItem(x, y, type);
                return;
            }
        }
        
        // 默认掉落经验
        if (Utils.chance(50)) {
            this.spawnItem(x, y, 'EXPERIENCE');
        }
    }

    // 生成指定类型的物品
    spawnItem(x, y, type) {
        this.items.push(new Item(x, y, type));
    }

    // 批量生成物品（关卡开始时）
    spawnLevelItems(level) {
        // 在关卡平台上生成一些物品
        const platforms = level.getPlatforms();
        platforms.forEach(platform => {
            if (Utils.chance(30)) { // 30% 概率
                const x = platform.x + Utils.randomInt(20, platform.width - 20);
                const y = platform.y - 30;
                const types = ['HEALTH', 'EXPERIENCE'];
                this.spawnItem(x, y, Utils.randomChoice(types));
            }
        });
    }

    // 更新所有物品
    update(level, dt = 1) {
        this.items.forEach(item => {
            item.update(level, dt);
        });
    }

    // 渲染所有物品
    render(ctx, camera) {
        this.items.forEach(item => {
            item.render(ctx, camera);
        });
    }

    // 清空所有物品
    clear() {
        this.items = [];
    }

    // 获取物品列表
    getItems() {
        return this.items;
    }
}

// 导出类
window.Item = Item;
window.ItemManager = ItemManager;
