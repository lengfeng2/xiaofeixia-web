// 工具函数
class Utils {
    // 矩形碰撞检测
    static rectCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    // 圆形碰撞检测
    static circleCollision(circle1, circle2) {
        const dx = circle1.x - circle2.x;
        const dy = circle1.y - circle2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < circle1.radius + circle2.radius;
    }

    // 矩形与圆形碰撞检测
    static rectCircleCollision(rect, circle) {
        // 找到矩形中距离圆心最近的点
        const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
        const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
        
        // 计算距离
        const dx = circle.x - closestX;
        const dy = circle.y - closestY;
        
        return (dx * dx + dy * dy) < (circle.radius * circle.radius);
    }

    // 两点之间的距离
    static distance(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    }

    // 两点之间的角度（弧度）
    static angle(x1, y1, x2, y2) {
        return Math.atan2(y2 - y1, x2 - x1);
    }

    // 角度转弧度
    static degToRad(degrees) {
        return degrees * Math.PI / 180;
    }

    // 弧度转角度
    static radToDeg(radians) {
        return radians * 180 / Math.PI;
    }

    // 限制数值在范围内
    static clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    // 线性插值
    static lerp(start, end, t) {
        return start + (end - start) * t;
    }

    // 缓动函数 - 平滑开始
    static easeIn(t) {
        return t * t;
    }

    // 缓动函数 - 平滑结束
    static easeOut(t) {
        return 1 - (1 - t) * (1 - t);
    }

    // 缓动函数 - 平滑开始和结束
    static easeInOut(t) {
        return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    }

    // 随机整数（包含min和max）
    static randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // 随机浮点数
    static randomFloat(min, max) {
        return Math.random() * (max - min) + min;
    }

    // 随机数组元素
    static randomChoice(array) {
        return array[Math.floor(Math.random() * array.length)];
    }

    // 概率测试
    static chance(percent) {
        return Math.random() * 100 < percent;
    }

    // 格式化时间（毫秒 -> 分:秒）
    static formatTime(ms) {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    // 格式化数字（添加千位分隔符）
    static formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    // 检查值是否在范围内
    static inRange(value, min, max) {
        return value >= min && value <= max;
    }

    // 符号函数
    static sign(value) {
        return value > 0 ? 1 : value < 0 ? -1 : 0;
    }

    // 计算升级所需经验
    static getExpForLevel(level) {
        const { BASE_EXP, EXP_MULTIPLIER } = GAME_CONSTANTS.LEVELING;
        return Math.floor(BASE_EXP * Math.pow(EXP_MULTIPLIER, level - 1));
    }

    // 计算玩家属性加成
    static getPlayerStats(level) {
        const { HEALTH_BONUS, ATTACK_BONUS, SPEED_BONUS } = GAME_CONSTANTS.LEVELING;
        const { PLAYER } = GAME_CONSTANTS;
        
        return {
            maxHealth: PLAYER.MAX_HEALTH + (level - 1) * HEALTH_BONUS,
            attackDamage: PLAYER.ATTACK_DAMAGE + (level - 1) * ATTACK_BONUS,
            specialDamage: PLAYER.SPECIAL_DAMAGE + (level - 1) * ATTACK_BONUS * 2,
            moveSpeed: PLAYER.MOVE_SPEED + (level - 1) * SPEED_BONUS
        };
    }

    // 深拷贝对象
    static deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    // 合并对象
    static mergeObjects(target, source) {
        return Object.assign({}, target, source);
    }

    // 防抖函数
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // 节流函数
    static throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // 颜色操作 - 亮度调整
    static adjustBrightness(color, factor) {
        // 支持 hex 和 rgb 格式
        if (color.startsWith('#')) {
            return this.adjustHexBrightness(color, factor);
        }
        return this.adjustRgbBrightness(color, factor);
    }

    // 调整十六进制颜色亮度
    static adjustHexBrightness(hex, factor) {
        hex = hex.replace('#', '');
        const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) * factor));
        const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) * factor));
        const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) * factor));
        return `rgb(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)})`;
    }

    // 调整RGB颜色亮度
    static adjustRgbBrightness(rgb, factor) {
        const match = rgb.match(/\d+/g);
        if (!match) return rgb;
        const r = Math.max(0, Math.min(255, parseInt(match[0]) * factor));
        const g = Math.max(0, Math.min(255, parseInt(match[1]) * factor));
        const b = Math.max(0, Math.min(255, parseInt(match[2]) * factor));
        return `rgb(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)})`;
    }
}

// 导出工具类
window.Utils = Utils;

// 粒子系统
class Particle {
    constructor(x, y, options = {}) {
        this.x = x;
        this.y = y;
        this.vx = options.vx || 0;
        this.vy = options.vy || 0;
        this.life = options.life || 1;
        this.maxLife = this.life;
        this.color = options.color || '#fff';
        this.size = options.size || 3;
        this.gravity = options.gravity || 0;
        this.friction = options.friction || 1;
    }

    update(dt = 1) {
        this.vy += this.gravity * dt;
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.life -= 0.02 * dt;
    }

    render(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    isDead() {
        return this.life <= 0;
    }
}

// 粒子管理器
class ParticleManager {
    constructor() {
        this.particles = [];
    }

    create(x, y, options = {}) {
        this.particles.push(new Particle(x, y, options));
    }

    createExplosion(x, y, count, colors, options = {}) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 / count) * i + Utils.randomFloat(-0.5, 0.5);
            const speed = Utils.randomFloat(2, 8);
            this.create(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color: Utils.randomChoice(colors),
                size: Utils.randomFloat(2, 5),
                gravity: Utils.randomFloat(0.1, 0.3),
                ...options
            });
        }
    }

    update(dt = 1) {
        this.particles = this.particles.filter(p => {
            p.update(dt);
            return !p.isDead();
        });
    }

    render(ctx) {
        this.particles.forEach(p => p.render(ctx));
    }

    clear() {
        this.particles = [];
    }
}

// 导出粒子系统
window.Particle = Particle;
window.ParticleManager = ParticleManager;
