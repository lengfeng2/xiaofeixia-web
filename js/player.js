// 玩家类
class Player {
    constructor(x, y) {
        // 位置和尺寸
        this.x = x;
        this.y = y;
        this.width = GAME_CONSTANTS.PLAYER.WIDTH;
        this.height = GAME_CONSTANTS.PLAYER.HEIGHT;
        this.crouchHeight = GAME_CONSTANTS.PLAYER.CROUCH_HEIGHT;
        
        // 速度和加速度
        this.vx = 0;
        this.vy = 0;
        this.moveSpeed = GAME_CONSTANTS.PLAYER.MOVE_SPEED;
        this.jumpForce = GAME_CONSTANTS.PLAYER.JUMP_FORCE;
        
        // 状态
        this.health = GAME_CONSTANTS.PLAYER.MAX_HEALTH;
        this.maxHealth = GAME_CONSTANTS.PLAYER.MAX_HEALTH;
        this.level = 1;
        this.exp = 0;
        this.expNeeded = Utils.getExpForLevel(1);
        this.score = 0;
        
        // 攻击属性
        this.attackDamage = GAME_CONSTANTS.PLAYER.ATTACK_DAMAGE;
        this.specialDamage = GAME_CONSTANTS.PLAYER.SPECIAL_DAMAGE;
        this.attackRange = GAME_CONSTANTS.PLAYER.ATTACK_RANGE;
        this.attackCooldown = 0;
        this.specialCooldown = 0;
        this.isAttacking = false;
        this.isSpecialAttacking = false;
        this.attackFrame = 0;
        this.specialFrame = 0;
        
        // 物理状态
        this.isGrounded = false;
        this.isCrouching = false;
        this.facingRight = true;
        this.isInvincible = false;
        this.invincibleTimer = 0;
        
        // 临时状态加成
        this.powerUpActive = false;
        this.powerUpTimer = 0;
        this.speedUpActive = false;
        this.speedUpTimer = 0;
        
        // 动画帧
        this.animFrame = 0;
        this.animTimer = 0;
        
        // 方向
        this.direction = 1; // 1 = 右, -1 = 左
        
        // 交互状态
        this.interactPressed = false;
    }

    // 初始化玩家
    init(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.isGrounded = false;
        this.isCrouching = false;
        this.isAttacking = false;
        this.isSpecialAttacking = false;
        this.attackCooldown = 0;
        this.specialCooldown = 0;
        this.isInvincible = false;
        this.invincibleTimer = 0;
        this.facingRight = true;
        this.direction = 1;
        this.interactPressed = false;
    }

    // 重置玩家状态（关卡间保留等级经验）
    reset() {
        this.vx = 0;
        this.vy = 0;
        this.isGrounded = false;
        this.isCrouching = false;
        this.isAttacking = false;
        this.isSpecialAttacking = false;
        this.attackCooldown = 0;
        this.specialCooldown = 0;
        this.isInvincible = false;
        this.invincibleTimer = 0;
        this.powerUpActive = false;
        this.powerUpTimer = 0;
        this.speedUpActive = false;
        this.speedUpTimer = 0;
        this.facingRight = true;
        this.direction = 1;
        this.health = this.maxHealth;
        this.interactPressed = false;
    }

    // 更新玩家
    update(keyboard, level, enemies, items, particles, dt = 1) {
        // 更新冷却时间
        this.updateCooldowns(dt);
        
        // 处理输入
        this.handleInput(keyboard);
        
        // 应用物理
        this.applyPhysics(level, particles, dt);
        
        // 执行攻击
        if (this.isAttacking) {
            this.performAttack(enemies, particles, dt);
        }
        if (this.isSpecialAttacking) {
            this.performSpecialAttack(enemies, particles, dt);
        }
        
        // 检查与敌人的碰撞（受伤）
        this.checkEnemyCollisions(enemies, particles);
        
        // 检查道具收集
        this.checkItemCollisions(items, particles);
        
        // 检查关卡边界
        this.checkLevelBounds(level);
        
        // 更新状态计时器
        this.updateStatusTimers(dt);
        
        // 更新动画
        this.updateAnimation(dt);
    }

    // 更新冷却时间
    updateCooldowns(dt) {
        if (this.attackCooldown > 0) {
            this.attackCooldown -= 16 * dt;
        }
        if (this.specialCooldown > 0) {
            this.specialCooldown -= 16 * dt;
        }
    }

    // 处理输入
    handleInput(keyboard) {
        // 移动输入
        let moveInput = 0;
        
        if (keyboard.isMappingDown('MOVE_LEFT')) {
            moveInput = -1;
            this.facingRight = false;
            this.direction = -1;
        }
        if (keyboard.isMappingDown('MOVE_RIGHT')) {
            moveInput = 1;
            this.facingRight = true;
            this.direction = 1;
        }
        
        // 应用移动速度（下蹲时速度减半）
        const baseSpeed = this.speedUpActive ? 
            this.moveSpeed + GAME_CONSTANTS.ITEMS.TYPES.SPEED.VALUE : 
            this.moveSpeed;
        const currentSpeed = this.isCrouching ? baseSpeed * 0.5 : baseSpeed;
        
        this.vx = moveInput * currentSpeed;
        
        // 跳跃
        if (keyboard.isMappingPressed('MOVE_UP') && this.isGrounded && !this.isCrouching) {
            this.vy = this.jumpForce;
            this.isGrounded = false;
        }
        
        // 下蹲
        this.isCrouching = keyboard.isMappingDown('MOVE_DOWN') && this.isGrounded;
        
        // 普通攻击
        if (keyboard.isMappingPressed('ATTACK') && 
            this.attackCooldown <= 0 && 
            !this.isAttacking && 
            !this.isSpecialAttacking) {
            this.startAttack();
        }
        
        // 特殊攻击
        if (keyboard.isMappingPressed('SPECIAL') && 
            this.specialCooldown <= 0 && 
            !this.isSpecialAttacking && 
            !this.isAttacking) {
            this.startSpecialAttack();
        }
        
        // 交互按键（E键）- 使用 isMappingDown 允许按住键后走到门前触发
        this.interactPressed = keyboard.isMappingDown('INTERACT');
    }

    // 开始普通攻击
    startAttack() {
        this.isAttacking = true;
        this.attackFrame = 0;
        this.attackCooldown = GAME_CONSTANTS.PLAYER.ATTACK_COOLDOWN;
    }

    // 开始特殊攻击
    startSpecialAttack() {
        this.isSpecialAttacking = true;
        this.specialFrame = 0;
        this.specialCooldown = GAME_CONSTANTS.PLAYER.SPECIAL_COOLDOWN;
    }

    // 执行普通攻击
    performAttack(enemies, particles, dt) {
        this.attackFrame += 1 * dt;
        
        // 攻击帧检测（在中间帧执行伤害）
        if (this.attackFrame >= 3 && this.attackFrame < 5) {
            // 计算攻击区域
            const attackX = this.facingRight ? 
                this.x + this.width : 
                this.x - this.attackRange;
            
            const attackRect = {
                x: attackX,
                y: this.y,
                width: this.attackRange,
                height: this.height
            };
            
            // 检查与敌人的碰撞
            enemies.forEach(enemy => {
                if (enemy.isAlive && Utils.rectCollision(attackRect, enemy.getCollisionRect())) {
                    const damage = this.powerUpActive ? 
                        this.attackDamage + GAME_CONSTANTS.ITEMS.TYPES.POWER.VALUE : 
                        this.attackDamage;
                    
                    enemy.takeDamage(damage, particles);
                    
                    // 添加攻击特效
                    particles.createExplosion(
                        enemy.x + enemy.width / 2,
                        enemy.y + enemy.height / 2,
                        GAME_CONSTANTS.EFFECTS.HIT_PARTICLE_COUNT,
                        ['#ff6b6b', '#ffd93d', '#fff'],
                        { size: 3 }
                    );
                }
            });
        }
        
        // 攻击结束
        if (this.attackFrame >= 8) {
            this.isAttacking = false;
            this.attackFrame = 0;
        }
    }

    // 执行特殊攻击
    performSpecialAttack(enemies, particles, dt) {
        this.specialFrame += 1 * dt;
        
        // 特殊攻击帧检测
        if (this.specialFrame >= 5 && this.specialFrame < 8) {
            // 计算更大范围的攻击区域
            const attackX = this.facingRight ? 
                this.x + this.width : 
                this.x - this.attackRange * 1.5;
            
            const attackRect = {
                x: attackX,
                y: this.y - 20,
                width: this.attackRange * 1.5,
                height: this.height + 40
            };
            
            // 检查与敌人的碰撞
            enemies.forEach(enemy => {
                if (enemy.isAlive && Utils.rectCollision(attackRect, enemy.getCollisionRect())) {
                    const damage = this.powerUpActive ? 
                        this.specialDamage + GAME_CONSTANTS.ITEMS.TYPES.POWER.VALUE * 2 : 
                        this.specialDamage;
                    
                    enemy.takeDamage(damage, particles);
                    
                    // 添加更华丽的攻击特效
                    particles.createExplosion(
                        enemy.x + enemy.width / 2,
                        enemy.y + enemy.height / 2,
                        GAME_CONSTANTS.EFFECTS.HIT_PARTICLE_COUNT * 2,
                        ['#e94560', '#ff6b6b', '#ffd93d', '#fff'],
                        { size: 4 }
                    );
                }
            });
        }
        
        // 特殊攻击结束
        if (this.specialFrame >= 12) {
            this.isSpecialAttacking = false;
            this.specialFrame = 0;
        }
    }

    // 应用物理
    applyPhysics(level, particles, dt) {
        // 应用重力
        if (!this.isGrounded) {
            this.vy += GAME_CONSTANTS.GRAVITY * dt;
            this.vy = Math.min(this.vy, GAME_CONSTANTS.MAX_FALL_SPEED);
        }
        
        // 应用摩擦力
        if (this.isGrounded) {
            this.vx *= GAME_CONSTANTS.FRICTION;
        }
        
        // 计算实际高度
        const currentHeight = this.isCrouching ? this.crouchHeight : this.height;
        
        // 水平移动和碰撞检测
        this.x += this.vx * dt;
        
        // 检查水平碰撞
        const platforms = level.getPlatforms();
        platforms.forEach(platform => {
            if (Utils.rectCollision(this.getCollisionRect(currentHeight), platform)) {
                // 根据移动方向处理碰撞
                if (this.vx > 0) {
                    this.x = platform.x - this.width;
                } else if (this.vx < 0) {
                    this.x = platform.x + platform.width;
                }
                this.vx = 0;
            }
        });
        
        // 检查障碍物水平碰撞
        const obstacles = level.getObstacles();
        obstacles.forEach(obstacle => {
            if (Utils.rectCollision(this.getCollisionRect(currentHeight), obstacle)) {
                // 根据移动方向处理碰撞
                if (this.vx > 0) {
                    this.x = obstacle.x - this.width;
                } else if (this.vx < 0) {
                    this.x = obstacle.x + obstacle.width;
                }
                this.vx = 0;
            }
        });
        
        // 垂直移动和碰撞检测
        this.y += this.vy * dt;
        this.isGrounded = false;
        
        // 检查垂直碰撞
        const groundY = level.getGroundY();
        
        // 地面碰撞
        if (this.y + currentHeight > groundY) {
            this.y = groundY - currentHeight;
            this.vy = 0;
            this.isGrounded = true;
        }
        
        // 平台碰撞
        platforms.forEach(platform => {
            if (Utils.rectCollision(this.getCollisionRect(currentHeight), platform)) {
                // 从上方落下
                if (this.vy > 0) {
                    if (this.y + currentHeight - this.vy * dt <= platform.y) {
                        this.y = platform.y - currentHeight;
                        this.vy = 0;
                        this.isGrounded = true;
                    }
                }
                // 从下方撞击
                else if (this.vy < 0) {
                    if (this.y - this.vy * dt >= platform.y + platform.height) {
                        this.y = platform.y + platform.height;
                        this.vy = 0;
                    }
                }
            }
        });
        
        // 障碍物垂直碰撞
        obstacles.forEach(obstacle => {
            if (Utils.rectCollision(this.getCollisionRect(currentHeight), obstacle)) {
                // 从上方落下（站在障碍物上）
                if (this.vy > 0) {
                    if (this.y + currentHeight - this.vy * dt <= obstacle.y) {
                        this.y = obstacle.y - currentHeight;
                        this.vy = 0;
                        this.isGrounded = true;
                    }
                }
                // 从下方撞击
                else if (this.vy < 0) {
                    if (this.y - this.vy * dt >= obstacle.y + obstacle.height) {
                        this.y = obstacle.y + obstacle.height;
                        this.vy = 0;
                    }
                }
            }
        });
        
        // 陷阱碰撞
        const traps = level.getTraps();
        traps.forEach(trap => {
            if (Utils.rectCollision(this.getCollisionRect(currentHeight), trap) && !this.isInvincible) {
                this.takeDamage(trap.damage, particles);
            }
        });
    }

    // 获取碰撞矩形
    getCollisionRect(height = null) {
        const h = height || (this.isCrouching ? this.crouchHeight : this.height);
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: h
        };
    }

    // 检查与敌人的碰撞
    checkEnemyCollisions(enemies, particles) {
        if (this.isInvincible) return;
        
        const currentHeight = this.isCrouching ? this.crouchHeight : this.height;
        
        enemies.forEach(enemy => {
            if (enemy.isAlive) {
                // 检查玩家是否踩到敌人（可击杀）
                const playerRect = this.getCollisionRect(currentHeight);
                const enemyRect = enemy.getCollisionRect();
                
                if (Utils.rectCollision(playerRect, enemyRect)) {
                    // 从上方落下且速度向下
                    if (this.vy > 0 && 
                        this.y + currentHeight - 10 <= enemy.y) {
                        // 踩踏攻击
                        const damage = Math.floor(this.attackDamage / 2);
                        enemy.takeDamage(damage, particles);
                        this.vy = this.jumpForce * 0.6; // 弹跳
                        
                        particles.createExplosion(
                            enemy.x + enemy.width / 2,
                            enemy.y,
                            8,
                            ['#fff', '#ffd93d'],
                            { size: 2 }
                        );
                    } else if (!enemy.isAttacking) {
                        // 被敌人碰到，受伤
                        this.takeDamage(enemy.attackDamage, particles);
                    }
                }
            }
        });
    }

    // 受伤
    takeDamage(damage, particles) {
        if (this.isInvincible) return;
        
        this.health -= damage;
        this.isInvincible = true;
        this.invincibleTimer = GAME_CONSTANTS.PLAYER.INVINCIBLE_TIME;
        
        // 受伤特效
        particles.createExplosion(
            this.x + this.width / 2,
            this.y + this.height / 2,
            8,
            ['#e94560', '#ff6b6b'],
            { size: 3 }
        );
        
        // 检查是否死亡
        if (this.health <= 0) {
            this.health = 0;
            // 死亡处理将在游戏逻辑中进行
        }
    }

    // 检查道具收集
    checkItemCollisions(items, particles) {
        const currentHeight = this.isCrouching ? this.crouchHeight : this.height;
        const playerRect = this.getCollisionRect(currentHeight);
        
        for (let i = items.length - 1; i >= 0; i--) {
            const item = items[i];
            if (Utils.rectCollision(playerRect, item.getCollisionRect())) {
                this.collectItem(item, particles);
                items.splice(i, 1);
            }
        }
    }

    // 收集道具
    collectItem(item, particles) {
        switch (item.type) {
            case 'HEALTH':
                this.health = Math.min(this.health + item.value, this.maxHealth);
                break;
            case 'EXPERIENCE':
                this.addExperience(item.value);
                break;
            case 'POWER':
                this.powerUpActive = true;
                this.powerUpTimer = GAME_CONSTANTS.ITEMS.TYPES.POWER.DURATION;
                break;
            case 'SPEED':
                this.speedUpActive = true;
                this.speedUpTimer = GAME_CONSTANTS.ITEMS.TYPES.SPEED.DURATION;
                break;
        }
        
        // 收集特效
        particles.createExplosion(
            item.x + item.width / 2,
            item.y + item.height / 2,
            12,
            [item.color, '#fff'],
            { size: 3 }
        );
    }

    // 添加经验
    addExperience(amount) {
        this.exp += amount;
        
        // 检查是否升级
        while (this.exp >= this.expNeeded) {
            this.exp -= this.expNeeded;
            this.level++;
            this.expNeeded = Utils.getExpForLevel(this.level);
            this.levelUp();
        }
    }

    // 升级
    levelUp() {
        // 更新属性
        const stats = Utils.getPlayerStats(this.level);
        this.maxHealth = stats.maxHealth;
        this.attackDamage = stats.attackDamage;
        this.specialDamage = stats.specialDamage;
        this.moveSpeed = stats.moveSpeed;
        
        // 恢复生命值
        this.health = this.maxHealth;
        
        // 触发升级事件（由UI处理）
        const event = new CustomEvent('playerLevelUp', {
            detail: {
                level: this.level,
                stats: stats
            }
        });
        window.dispatchEvent(event);
    }

    // 检查关卡边界
    checkLevelBounds(level) {
        // 左边界
        if (this.x < 0) {
            this.x = 0;
        }
        
        // 右边界
        if (this.x + this.width > level.width) {
            this.x = level.width - this.width;
        }
        
        // 下落出地图（死亡）
        if (this.y > GAME_CONSTANTS.CANVAS_HEIGHT + 100) {
            this.health = 0;
        }
    }

    // 更新状态计时器
    updateStatusTimers(dt) {
        // 无敌时间
        if (this.isInvincible) {
            this.invincibleTimer -= 16 * dt;
            if (this.invincibleTimer <= 0) {
                this.isInvincible = false;
            }
        }
        
        // 力量加成
        if (this.powerUpActive) {
            this.powerUpTimer -= 16 * dt;
            if (this.powerUpTimer <= 0) {
                this.powerUpActive = false;
            }
        }
        
        // 速度加成
        if (this.speedUpActive) {
            this.speedUpTimer -= 16 * dt;
            if (this.speedUpTimer <= 0) {
                this.speedUpActive = false;
            }
        }
    }

    // 更新动画
    updateAnimation(dt) {
        this.animTimer += 1 * dt;
        if (this.animTimer >= 8) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 4;
        }
    }

    // 检查是否到达终点门
    checkDoorCollision(level) {
        const door = level.getDoor();
        if (door) {
            const currentHeight = this.isCrouching ? this.crouchHeight : this.height;
            return Utils.rectCollision(this.getCollisionRect(currentHeight), door);
        }
        return false;
    }

    // 渲染玩家
    render(ctx, camera) {
        const screenX = this.x - camera.x;
        const currentHeight = this.isCrouching ? this.crouchHeight : this.height;
        
        // 无敌闪烁效果
        if (this.isInvincible && Math.floor(Date.now() / 100) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }
        
        ctx.save();
        ctx.translate(screenX + this.width / 2, this.y + currentHeight / 2);
        
        // 翻转绘制方向
        if (!this.facingRight) {
            ctx.scale(-1, 1);
        }
        
        // 绘制火柴人角色
        this.renderStickman(ctx, currentHeight);
        
        // 绘制攻击特效
        if (this.isAttacking) {
            this.renderAttackEffect(ctx);
        }
        if (this.isSpecialAttacking) {
            this.renderSpecialAttackEffect(ctx);
        }
        
        // 绘制状态光环
        this.renderStatusAura(ctx, currentHeight);
        
        ctx.restore();
        ctx.globalAlpha = 1;
    }

    // 绘制火柴人
    renderStickman(ctx, currentHeight) {
        const headRadius = 10;
        const bodyHeight = currentHeight - headRadius * 2 - 10;
        const armLength = 20;
        const legLength = 20;
        
        ctx.strokeStyle = GAME_CONSTANTS.PLAYER.COLOR;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        
        // 头部
        ctx.beginPath();
        ctx.arc(0, -currentHeight / 2 + headRadius, headRadius, 0, Math.PI * 2);
        ctx.stroke();
        
        // 眼睛
        ctx.fillStyle = GAME_CONSTANTS.PLAYER.COLOR;
        ctx.beginPath();
        ctx.arc(3, -currentHeight / 2 + headRadius, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 身体
        const bodyStartY = -currentHeight / 2 + headRadius * 2;
        ctx.beginPath();
        ctx.moveTo(0, bodyStartY);
        ctx.lineTo(0, bodyStartY + bodyHeight);
        ctx.stroke();
        
        // 手臂动画
        const armSwing = this.isAttacking || this.isSpecialAttacking ? 
            Math.sin(this.attackFrame * 0.5) * 45 : 
            Math.sin(this.animFrame * Math.PI / 2) * 15;
        
        // 左臂
        ctx.beginPath();
        ctx.moveTo(0, bodyStartY + 10);
        ctx.lineTo(-armLength, bodyStartY + 10 + armSwing);
        ctx.stroke();
        
        // 右臂（攻击时向前伸展）
        const rightArmX = this.isAttacking || this.isSpecialAttacking ? 
            armLength + 15 : armLength;
        const rightArmY = this.isAttacking || this.isSpecialAttacking ? 
            bodyStartY + 10 : bodyStartY + 10 - armSwing;
        
        ctx.beginPath();
        ctx.moveTo(0, bodyStartY + 10);
        ctx.lineTo(rightArmX, rightArmY);
        ctx.stroke();
        
        // 绘制剑（攻击时）
        if (this.isAttacking || this.isSpecialAttacking) {
            const swordLength = this.isSpecialAttacking ? 50 : 35;
            const swordWidth = 4;
            
            ctx.strokeStyle = '#4ecdc4';
            ctx.lineWidth = swordWidth;
            ctx.beginPath();
            ctx.moveTo(rightArmX, rightArmY);
            ctx.lineTo(rightArmX + swordLength, rightArmY - 5);
            ctx.stroke();
            
            // 剑光效果
            ctx.strokeStyle = 'rgba(78, 205, 196, 0.5)';
            ctx.lineWidth = swordWidth + 4;
            ctx.beginPath();
            ctx.moveTo(rightArmX, rightArmY);
            ctx.lineTo(rightArmX + swordLength, rightArmY - 5);
            ctx.stroke();
        }
        
        // 腿部动画
        const legSwing = Math.abs(this.vx) > 0.5 ? 
            Math.sin(this.animFrame * Math.PI / 2) * 20 : 0;
        
        // 左腿
        ctx.beginPath();
        ctx.moveTo(0, bodyStartY + bodyHeight);
        ctx.lineTo(-10, bodyStartY + bodyHeight + legLength + legSwing);
        ctx.stroke();
        
        // 右腿
        ctx.beginPath();
        ctx.moveTo(0, bodyStartY + bodyHeight);
        ctx.lineTo(10, bodyStartY + bodyHeight + legLength - legSwing);
        ctx.stroke();
    }

    // 绘制普通攻击特效
    renderAttackEffect(ctx) {
        const progress = this.attackFrame / 8;
        const effectX = 40;
        const effectRadius = 30 + progress * 20;
        
        ctx.save();
        ctx.globalAlpha = 1 - progress;
        ctx.strokeStyle = '#4ecdc4';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(effectX, 0, effectRadius, -0.5, 0.5);
        ctx.stroke();
        ctx.restore();
    }

    // 绘制特殊攻击特效
    renderSpecialAttackEffect(ctx) {
        const progress = this.specialFrame / 12;
        const effectX = 50;
        const effectRadius = 40 + progress * 30;
        
        ctx.save();
        ctx.globalAlpha = 1 - progress;
        
        // 多层特效
        for (let i = 0; i < 3; i++) {
            const alpha = (1 - progress) * (1 - i * 0.3);
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = i % 2 === 0 ? '#e94560' : '#ff6b6b';
            ctx.lineWidth = 4 - i;
            ctx.beginPath();
            ctx.arc(effectX, 0, effectRadius - i * 10, -0.8, 0.8);
            ctx.stroke();
        }
        
        ctx.restore();
    }

    // 绘制状态光环
    renderStatusAura(ctx, currentHeight) {
        // 力量加成光环
        if (this.powerUpActive) {
            const pulse = Math.sin(Date.now() / 200) * 0.3 + 0.7;
            ctx.save();
            ctx.globalAlpha = 0.3 * pulse;
            ctx.strokeStyle = GAME_CONSTANTS.ITEMS.TYPES.POWER.COLOR;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, currentHeight / 2 + 15, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
        
        // 速度加成光环
        if (this.speedUpActive) {
            const pulse = Math.cos(Date.now() / 150) * 0.3 + 0.7;
            ctx.save();
            ctx.globalAlpha = 0.3 * pulse;
            ctx.strokeStyle = GAME_CONSTANTS.ITEMS.TYPES.SPEED.COLOR;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, currentHeight / 2 + 10, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
    }
}

// 导出玩家类
window.Player = Player;
