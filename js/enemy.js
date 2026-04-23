// 敌人类
class Enemy {
    constructor(x, y, type = 'MELEE') {
        this.type = type;
        const config = GAME_CONSTANTS.ENEMY.TYPES[type];
        
        // 位置和尺寸
        this.x = x;
        this.y = y;
        this.width = config.WIDTH;
        this.height = config.HEIGHT;
        
        // 速度
        this.vx = 0;
        this.vy = 0;
        this.moveSpeed = config.MOVE_SPEED;
        
        // 生命值
        this.maxHealth = config.MAX_HEALTH;
        this.health = this.maxHealth;
        
        // 攻击属性
        this.attackDamage = config.ATTACK_DAMAGE;
        this.attackRange = config.ATTACK_RANGE;
        this.attackCooldown = 0;
        this.attackCooldownTime = config.ATTACK_COOLDOWN;
        this.isAttacking = false;
        this.attackFrame = 0;
        
        // AI行为
        this.patrolRange = config.PATROL_RANGE;
        this.chaseRange = config.CHASE_RANGE;
        this.startX = x;
        this.patrolDirection = 1; // 1 = 右, -1 = 左
        this.isChasing = false;
        this.facingRight = true;
        this.direction = 1;
        
        // 状态
        this.isAlive = true;
        this.isGrounded = false;
        this.isHurt = false;
        this.hurtTimer = 0;
        
        // 奖励
        this.expValue = config.EXP_VALUE;
        this.scoreValue = config.SCORE_VALUE;
        
        // 颜色
        this.color = config.COLOR;
        
        // 远程敌人特殊属性
        if (type === 'RANGED') {
            this.projectileSpeed = config.PROJECTILE_SPEED;
            this.projectiles = [];
        }
        
        // 动画帧
        this.animFrame = 0;
        this.animTimer = 0;
    }

    // 更新敌人
    update(player, level, particles, dt = 1) {
        if (!this.isAlive) return;
        
        // 更新冷却时间
        this.updateCooldowns(dt);
        
        // AI行为
        this.updateAI(player, level, dt);
        
        // 应用物理
        this.applyPhysics(level, dt);
        
        // 执行攻击
        if (this.isAttacking) {
            this.performAttack(player, particles, dt);
        }
        
        // 检查与玩家的碰撞（攻击中）
        this.checkPlayerCollision(player, particles);
        
        // 更新状态计时器
        this.updateStatusTimers(dt);
        
        // 更新动画
        this.updateAnimation(dt);
        
        // 更新远程敌人的弹幕
        if (this.type === 'RANGED') {
            this.updateProjectiles(player, level, particles, dt);
        }
    }

    // 更新冷却时间
    updateCooldowns(dt) {
        if (this.attackCooldown > 0) {
            this.attackCooldown -= 16 * dt;
        }
    }

    // 更新AI行为
    updateAI(player, level, dt) {
        const distanceToPlayer = Utils.distance(
            this.x + this.width / 2,
            this.y + this.height / 2,
            player.x + player.width / 2,
            player.y + player.height / 2
        );
        
        // 决定行为模式
        if (distanceToPlayer <= this.chaseRange) {
            // 追击模式
            this.isChasing = true;
            this.chasePlayer(player, dt);
        } else {
            // 巡逻模式
            this.isChasing = false;
            this.patrol(dt);
        }
    }

    // 巡逻行为
    patrol(dt) {
        // 在巡逻范围内左右移动
        this.vx = this.patrolDirection * this.moveSpeed * 0.5 * dt;
        this.x += this.vx;
        
        // 检查是否到达巡逻边界
        if (this.x > this.startX + this.patrolRange) {
            this.patrolDirection = -1;
            this.facingRight = false;
            this.direction = -1;
        } else if (this.x < this.startX - this.patrolRange) {
            this.patrolDirection = 1;
            this.facingRight = true;
            this.direction = 1;
        }
    }

    // 追击玩家
    chasePlayer(player, dt) {
        // 计算玩家方向
        const playerCenterX = player.x + player.width / 2;
        const enemyCenterX = this.x + this.width / 2;
        
        if (playerCenterX > enemyCenterX) {
            this.facingRight = true;
            this.direction = 1;
        } else {
            this.facingRight = false;
            this.direction = -1;
        }
        
        // 根据类型决定追击方式
        if (this.type === 'MELEE' || this.type === 'BOSS') {
            // 近战敌人直接靠近玩家
            const distanceX = Math.abs(playerCenterX - enemyCenterX);
            
            if (distanceX > this.attackRange * 0.8) {
                this.vx = this.direction * this.moveSpeed * dt;
                this.x += this.vx;
            }
            
            // 检查是否可以攻击
            if (distanceX <= this.attackRange && this.attackCooldown <= 0) {
                this.startAttack();
            }
        } else if (this.type === 'RANGED') {
            // 远程敌人保持距离
            const distanceX = Math.abs(playerCenterX - enemyCenterX);
            
            // 保持在攻击范围内但不要太近
            if (distanceX > this.attackRange * 0.8) {
                this.vx = this.direction * this.moveSpeed * dt;
                this.x += this.vx;
            } else if (distanceX < this.attackRange * 0.3) {
                this.vx = -this.direction * this.moveSpeed * dt;
                this.x += this.vx;
            }
            
            // 检查是否可以攻击
            if (distanceX <= this.attackRange && this.attackCooldown <= 0) {
                this.startAttack();
            }
        }
    }

    // 开始攻击
    startAttack() {
        this.isAttacking = true;
        this.attackFrame = 0;
        this.attackCooldown = this.attackCooldownTime;
    }

    // 执行攻击
    performAttack(player, particles, dt) {
        this.attackFrame += 1 * dt;
        
        if (this.type === 'RANGED') {
            // 远程敌人在特定帧发射弹幕
            if (this.attackFrame >= 5 && this.attackFrame < 6) {
                this.fireProjectile(player);
            }
        } else {
            // 近战敌人在特定帧造成伤害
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
                
                // 检查与玩家的碰撞
                if (Utils.rectCollision(attackRect, player.getCollisionRect()) && 
                    !player.isInvincible) {
                    player.takeDamage(this.attackDamage, particles);
                    
                    // 添加攻击特效
                    particles.createExplosion(
                        player.x + player.width / 2,
                        player.y + player.height / 2,
                        GAME_CONSTANTS.EFFECTS.HIT_PARTICLE_COUNT,
                        [this.color, '#fff'],
                        { size: 3 }
                    );
                }
            }
        }
        
        // 攻击结束
        if (this.attackFrame >= 10) {
            this.isAttacking = false;
            this.attackFrame = 0;
        }
    }

    // 远程敌人发射弹幕
    fireProjectile(player) {
        const angle = Utils.angle(
            this.x + this.width / 2,
            this.y + this.height / 2,
            player.x + player.width / 2,
            player.y + player.height / 2
        );
        
        this.projectiles.push({
            x: this.x + this.width / 2,
            y: this.y + this.height / 2,
            vx: Math.cos(angle) * this.projectileSpeed,
            vy: Math.sin(angle) * this.projectileSpeed,
            width: 15,
            height: 15,
            damage: this.attackDamage
        });
    }

    // 更新弹幕
    updateProjectiles(player, level, particles, dt) {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const proj = this.projectiles[i];
            
            // 移动弹幕
            proj.x += proj.vx * dt;
            proj.y += proj.vy * dt;
            
            // 检查与玩家的碰撞
            const projRect = {
                x: proj.x - proj.width / 2,
                y: proj.y - proj.height / 2,
                width: proj.width,
                height: proj.height
            };
            
            if (Utils.rectCollision(projRect, player.getCollisionRect()) && 
                !player.isInvincible) {
                player.takeDamage(proj.damage, particles);
                this.projectiles.splice(i, 1);
                continue;
            }
            
            // 检查与平台的碰撞
            const platforms = level.getPlatforms();
            let hitPlatform = false;
            platforms.forEach(platform => {
                if (Utils.rectCollision(projRect, platform)) {
                    hitPlatform = true;
                }
            });
            
            // 检查是否出界
            const outOfBounds = 
                proj.x < -50 || 
                proj.x > level.width + 50 || 
                proj.y < -50 || 
                proj.y > GAME_CONSTANTS.CANVAS_HEIGHT + 50;
            
            if (hitPlatform || outOfBounds) {
                // 添加碰撞特效
                particles.createExplosion(
                    proj.x,
                    proj.y,
                    5,
                    [this.color, '#fff'],
                    { size: 2 }
                );
                this.projectiles.splice(i, 1);
            }
        }
    }

    // 应用物理
    applyPhysics(level, dt) {
        // 应用重力
        if (!this.isGrounded) {
            this.vy += GAME_CONSTANTS.GRAVITY * dt;
            this.vy = Math.min(this.vy, GAME_CONSTANTS.MAX_FALL_SPEED);
        }
        
        // 垂直移动和碰撞检测
        this.y += this.vy * dt;
        this.isGrounded = false;
        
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
                // 从上方落下
                if (this.vy > 0) {
                    if (this.y + this.height - this.vy * dt <= platform.y) {
                        this.y = platform.y - this.height;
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

    // 检查与玩家的碰撞
    checkPlayerCollision(player, particles) {
        // 这在玩家类中处理，但敌人也可以检测
    }

    // 受伤
    takeDamage(damage, particles) {
        if (!this.isAlive) return;
        
        this.health -= damage;
        this.isHurt = true;
        this.hurtTimer = 200;
        
        // 受伤特效
        particles.createExplosion(
            this.x + this.width / 2,
            this.y + this.height / 2,
            GAME_CONSTANTS.EFFECTS.HIT_PARTICLE_COUNT,
            ['#fff', this.color],
            { size: 3 }
        );
        
        // 显示伤害数字
        this.showDamageNumber(damage);
        
        // 检查是否死亡
        if (this.health <= 0) {
            this.health = 0;
            this.die(particles);
        }
    }

    // 显示伤害数字
    showDamageNumber(damage) {
        // 触发自定义事件来显示伤害数字
        const event = new CustomEvent('showDamage', {
            detail: {
                x: this.x + this.width / 2,
                y: this.y,
                damage: damage,
                color: '#e94560'
            }
        });
        window.dispatchEvent(event);
    }

    // 死亡
    die(particles) {
        this.isAlive = false;
        
        // 死亡特效
        particles.createExplosion(
            this.x + this.width / 2,
            this.y + this.height / 2,
            GAME_CONSTANTS.EFFECTS.DEATH_PARTICLE_COUNT,
            ['#fff', this.color, '#ff6b6b'],
            { size: 4 }
        );
        
        // 触发死亡事件（掉落物品等）
        const event = new CustomEvent('enemyDeath', {
            detail: {
                x: this.x + this.width / 2,
                y: this.y + this.height / 2,
                expValue: this.expValue,
                scoreValue: this.scoreValue
            }
        });
        window.dispatchEvent(event);
    }

    // 更新状态计时器
    updateStatusTimers(dt) {
        if (this.isHurt) {
            this.hurtTimer -= 16 * dt;
            if (this.hurtTimer <= 0) {
                this.isHurt = false;
            }
        }
    }

    // 更新动画
    updateAnimation(dt) {
        this.animTimer += 1 * dt;
        if (this.animTimer >= 10) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 4;
        }
    }

    // 渲染敌人
    render(ctx, camera) {
        if (!this.isAlive) return;
        
        const screenX = this.x - camera.x;
        
        // 受伤闪烁效果
        if (this.isHurt && Math.floor(Date.now() / 50) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }
        
        ctx.save();
        ctx.translate(screenX + this.width / 2, this.y + this.height / 2);
        
        // 翻转绘制方向
        if (!this.facingRight) {
            ctx.scale(-1, 1);
        }
        
        // 绘制敌人
        if (this.type === 'BOSS') {
            this.renderBoss(ctx);
        } else {
            this.renderStickman(ctx);
        }
        
        // 绘制攻击特效
        if (this.isAttacking && this.type !== 'RANGED') {
            this.renderAttackEffect(ctx);
        }
        
        ctx.restore();
        ctx.globalAlpha = 1;
        
        // 绘制血条
        this.renderHealthBar(ctx, screenX);
        
        // 渲染远程敌人的弹幕
        if (this.type === 'RANGED') {
            this.renderProjectiles(ctx, camera);
        }
    }

    // 绘制普通敌人（火柴人）
    renderStickman(ctx) {
        const headRadius = this.type === 'RANGED' ? 8 : 10;
        const bodyHeight = this.height - headRadius * 2 - 10;
        const armLength = 15;
        const legLength = 15;
        
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        
        // 头部
        ctx.beginPath();
        ctx.arc(0, -this.height / 2 + headRadius, headRadius, 0, Math.PI * 2);
        ctx.stroke();
        
        // 眼睛（邪恶的红色）
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(3, -this.height / 2 + headRadius, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 身体
        const bodyStartY = -this.height / 2 + headRadius * 2;
        ctx.beginPath();
        ctx.moveTo(0, bodyStartY);
        ctx.lineTo(0, bodyStartY + bodyHeight);
        ctx.stroke();
        
        // 手臂动画
        const armSwing = this.isAttacking ? 
            Math.sin(this.attackFrame * 0.8) * 30 : 
            Math.sin(this.animFrame * Math.PI / 2) * 10;
        
        // 左臂
        ctx.beginPath();
        ctx.moveTo(0, bodyStartY + 10);
        ctx.lineTo(-armLength, bodyStartY + 10 + armSwing);
        ctx.stroke();
        
        // 右臂（攻击时向前）
        const rightArmX = this.isAttacking ? armLength + 10 : armLength;
        const rightArmY = this.isAttacking ? bodyStartY + 10 : bodyStartY + 10 - armSwing;
        
        ctx.beginPath();
        ctx.moveTo(0, bodyStartY + 10);
        ctx.lineTo(rightArmX, rightArmY);
        ctx.stroke();
        
        // 远程敌人持有武器
        if (this.type === 'RANGED') {
            ctx.strokeStyle = '#ff6b6b';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(rightArmX, rightArmY);
            ctx.lineTo(rightArmX + 15, rightArmY);
            ctx.stroke();
        }
        
        // 腿部动画
        const legSwing = Math.abs(this.vx) > 0.1 ? 
            Math.sin(this.animFrame * Math.PI / 2) * 15 : 0;
        
        // 左腿
        ctx.beginPath();
        ctx.moveTo(0, bodyStartY + bodyHeight);
        ctx.lineTo(-8, bodyStartY + bodyHeight + legLength + legSwing);
        ctx.stroke();
        
        // 右腿
        ctx.beginPath();
        ctx.moveTo(0, bodyStartY + bodyHeight);
        ctx.lineTo(8, bodyStartY + bodyHeight + legLength - legSwing);
        ctx.stroke();
    }

    // 绘制BOSS
    renderBoss(ctx) {
        const headRadius = 20;
        const bodyHeight = this.height - headRadius * 2 - 20;
        const armLength = 30;
        const legLength = 25;
        
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        
        // 头部
        ctx.beginPath();
        ctx.arc(0, -this.height / 2 + headRadius, headRadius, 0, Math.PI * 2);
        ctx.stroke();
        
        // 角
        ctx.strokeStyle = '#ff0000';
        ctx.beginPath();
        ctx.moveTo(-10, -this.height / 2);
        ctx.lineTo(-15, -this.height / 2 - 15);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(10, -this.height / 2);
        ctx.lineTo(15, -this.height / 2 - 15);
        ctx.stroke();
        
        // 眼睛（邪恶的红色）
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(6, -this.height / 2 + headRadius, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // 身体
        ctx.strokeStyle = this.color;
        const bodyStartY = -this.height / 2 + headRadius * 2;
        ctx.beginPath();
        ctx.moveTo(0, bodyStartY);
        ctx.lineTo(0, bodyStartY + bodyHeight);
        ctx.stroke();
        
        // 手臂动画
        const armSwing = this.isAttacking ? 
            Math.sin(this.attackFrame * 0.6) * 40 : 
            Math.sin(this.animFrame * Math.PI / 2) * 15;
        
        // 左臂
        ctx.beginPath();
        ctx.moveTo(0, bodyStartY + 15);
        ctx.lineTo(-armLength, bodyStartY + 15 + armSwing);
        ctx.stroke();
        
        // 右臂
        const rightArmX = this.isAttacking ? armLength + 20 : armLength;
        const rightArmY = this.isAttacking ? bodyStartY + 15 : bodyStartY + 15 - armSwing;
        
        ctx.beginPath();
        ctx.moveTo(0, bodyStartY + 15);
        ctx.lineTo(rightArmX, rightArmY);
        ctx.stroke();
        
        // BOSS的巨刃
        if (this.isAttacking) {
            ctx.strokeStyle = '#ff0000';
            ctx.lineWidth = 8;
            ctx.beginPath();
            ctx.moveTo(rightArmX, rightArmY);
            ctx.lineTo(rightArmX + 50, rightArmY - 20);
            ctx.stroke();
            
            // 剑光
            ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
            ctx.lineWidth = 12;
            ctx.beginPath();
            ctx.moveTo(rightArmX, rightArmY);
            ctx.lineTo(rightArmX + 50, rightArmY - 20);
            ctx.stroke();
        }
        
        // 腿部动画
        const legSwing = Math.abs(this.vx) > 0.1 ? 
            Math.sin(this.animFrame * Math.PI / 2) * 20 : 0;
        
        // 左腿
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(0, bodyStartY + bodyHeight);
        ctx.lineTo(-15, bodyStartY + bodyHeight + legLength + legSwing);
        ctx.stroke();
        
        // 右腿
        ctx.beginPath();
        ctx.moveTo(0, bodyStartY + bodyHeight);
        ctx.lineTo(15, bodyStartY + bodyHeight + legLength - legSwing);
        ctx.stroke();
    }

    // 绘制攻击特效
    renderAttackEffect(ctx) {
        const progress = this.attackFrame / 10;
        const effectX = this.type === 'BOSS' ? 60 : 40;
        const effectRadius = this.type === 'BOSS' ? 40 + progress * 20 : 25 + progress * 15;
        
        ctx.save();
        ctx.globalAlpha = 1 - progress;
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(effectX, 0, effectRadius, -0.5, 0.5);
        ctx.stroke();
        ctx.restore();
    }

    // 绘制血条
    renderHealthBar(ctx, screenX) {
        const barWidth = this.width + 10;
        const barHeight = 6;
        const barY = this.y - 15;
        
        // 背景
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(screenX - 5, barY, barWidth, barHeight);
        
        // 血条
        const healthPercent = this.health / this.maxHealth;
        const healthColor = healthPercent > 0.5 ? '#4ecdc4' : 
                           healthPercent > 0.25 ? '#ffd93d' : '#e94560';
        
        ctx.fillStyle = healthColor;
        ctx.fillRect(screenX - 5, barY, barWidth * healthPercent, barHeight);
        
        // 边框
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.strokeRect(screenX - 5, barY, barWidth, barHeight);
    }

    // 渲染弹幕
    renderProjectiles(ctx, camera) {
        this.projectiles.forEach(proj => {
            const screenX = proj.x - camera.x;
            
            // 弹幕光晕
            ctx.save();
            ctx.globalAlpha = 0.3;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(screenX, proj.y, proj.width, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            
            // 弹幕核心
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(screenX, proj.y, proj.width / 3, 0, Math.PI * 2);
            ctx.fill();
            
            // 弹幕主体
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(screenX, proj.y, proj.width / 2, 0, Math.PI * 2);
            ctx.fill();
        });
    }
}

// 导出敌人类
window.Enemy = Enemy;
