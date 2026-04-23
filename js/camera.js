// 摄像机类
class Camera {
    constructor(width, height) {
        this.x = 0;
        this.y = 0;
        this.width = width;
        this.height = height;
        
        // 摄像机边界
        this.minX = 0;
        this.maxX = 0;
        this.minY = 0;
        this.maxY = 0;
        
        // 目标位置（用于平滑移动）
        this.targetX = 0;
        this.targetY = 0;
        
        // 平滑参数
        this.smoothing = GAME_CONSTANTS.CAMERA.SMOOTHING;
        this.leading = GAME_CONSTANTS.CAMERA.LEADING;
        
        // 跟随目标
        this.followTarget = null;
        
        // 摄像机状态
        this.isShaking = false;
        this.shakeIntensity = 0;
        this.shakeDuration = 0;
        this.shakeTimer = 0;
        
        // 摄像机偏移
        this.offsetX = 0;
        this.offsetY = 0;
    }

    // 设置边界
    setBounds(minX, maxX, minY, maxY) {
        this.minX = minX;
        this.maxX = Math.max(0, maxX - this.width);
        this.minY = minY;
        this.maxY = Math.max(0, maxY - this.height);
    }

    // 设置跟随目标
    setFollowTarget(target) {
        this.followTarget = target;
    }

    // 更新摄像机
    update(dt = 1) {
        if (this.followTarget) {
            // 计算目标位置（带有前瞻效果）
            const targetCenterX = this.followTarget.x + this.followTarget.width / 2;
            const targetCenterY = this.followTarget.y + this.followTarget.height / 2;
            
            // 前瞻效果：根据玩家移动方向提前移动摄像机
            let leadingX = 0;
            if (this.followTarget.vx) {
                leadingX = this.followTarget.vx * this.leading * 50;
            }
            
            this.targetX = targetCenterX - this.width / 2 + leadingX;
            this.targetY = targetCenterY - this.height / 2;
        }
        
        // 平滑移动
        this.x = Utils.lerp(this.x, this.targetX, this.smoothing * dt);
        this.y = Utils.lerp(this.y, this.targetY, this.smoothing * dt);
        
        // 应用边界
        this.x = Utils.clamp(this.x, this.minX, this.maxX);
        this.y = Utils.clamp(this.y, this.minY, this.maxY);
        
        // 应用摄像机抖动
        this.updateShake(dt);
        
        // 应用偏移
        this.x += this.offsetX;
        this.y += this.offsetY;
    }

    // 更新抖动效果
    updateShake(dt) {
        if (this.isShaking && this.shakeTimer > 0) {
            this.shakeTimer -= 16 * dt;
            
            // 生成随机偏移
            const shakeX = (Math.random() - 0.5) * this.shakeIntensity * 2;
            const shakeY = (Math.random() - 0.5) * this.shakeIntensity * 2;
            
            this.offsetX = shakeX;
            this.offsetY = shakeY;
            
            // 抖动结束
            if (this.shakeTimer <= 0) {
                this.isShaking = false;
                this.shakeIntensity = 0;
                this.shakeDuration = 0;
                this.offsetX = 0;
                this.offsetY = 0;
            }
        }
    }

    // 开始抖动
    shake(intensity = 5, duration = 200) {
        this.isShaking = true;
        this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
        this.shakeDuration = duration;
        this.shakeTimer = Math.max(this.shakeTimer, duration);
    }

    // 立即移动到指定位置
    moveTo(x, y, immediate = false) {
        this.targetX = x;
        this.targetY = y;
        
        if (immediate) {
            this.x = x;
            this.y = y;
        }
    }

    // 聚焦到指定位置
    focusOn(x, y, duration = 1000) {
        // 这里可以实现平滑聚焦动画
        this.targetX = x - this.width / 2;
        this.targetY = y - this.height / 2;
    }

    // 聚焦到目标
    focusOnTarget(target, immediate = false) {
        const targetX = target.x + target.width / 2 - this.width / 2;
        const targetY = target.y + target.height / 2 - this.height / 2;
        
        this.targetX = targetX;
        this.targetY = targetY;
        
        if (immediate) {
            this.x = targetX;
            this.y = targetY;
        }
    }

    // 重置摄像机
    reset() {
        this.x = 0;
        this.y = 0;
        this.targetX = 0;
        this.targetY = 0;
        this.followTarget = null;
        this.isShaking = false;
        this.shakeIntensity = 0;
        this.shakeDuration = 0;
        this.shakeTimer = 0;
        this.offsetX = 0;
        this.offsetY = 0;
    }

    // 获取视野矩形（用于碰撞检测优化）
    getViewRect() {
        return {
            x: this.x - 100, // 留出一些余量
            y: this.y - 100,
            width: this.width + 200,
            height: this.height + 200
        };
    }

    // 检查点是否在视野内
    isPointInView(x, y, margin = 0) {
        return x >= this.x - margin && 
               x <= this.x + this.width + margin &&
               y >= this.y - margin && 
               y <= this.y + this.height + margin;
    }

    // 检查矩形是否在视野内
    isRectInView(rect, margin = 0) {
        return rect.x + rect.width >= this.x - margin &&
               rect.x <= this.x + this.width + margin &&
               rect.y + rect.height >= this.y - margin &&
               rect.y <= this.y + this.height + margin;
    }
}

// 导出摄像机类
window.Camera = Camera;
