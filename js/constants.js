// 游戏常量定义
const GAME_CONSTANTS = {
    // 画布尺寸
    CANVAS_WIDTH: 1200,
    CANVAS_HEIGHT: 600,

    // 物理常量
    GRAVITY: 0.8,
    FRICTION: 0.85,
    MAX_FALL_SPEED: 15,

    // 玩家属性
    PLAYER: {
        WIDTH: 40,
        HEIGHT: 80,
        CROUCH_HEIGHT: 40,
        MOVE_SPEED: 5,
        JUMP_FORCE: -15,
        MAX_HEALTH: 100,
        ATTACK_DAMAGE: 20,
        SPECIAL_DAMAGE: 40,
        ATTACK_RANGE: 80,
        ATTACK_COOLDOWN: 300,
        SPECIAL_COOLDOWN: 1000,
        INVINCIBLE_TIME: 1000,
        COLOR: '#fff'
    },

    // 敌人属性
    ENEMY: {
        TYPES: {
            MELEE: {
                WIDTH: 40,
                HEIGHT: 70,
                MOVE_SPEED: 2,
                MAX_HEALTH: 50,
                ATTACK_DAMAGE: 10,
                ATTACK_RANGE: 60,
                ATTACK_COOLDOWN: 1000,
                PATROL_RANGE: 200,
                CHASE_RANGE: 300,
                COLOR: '#e94560',
                EXP_VALUE: 20,
                SCORE_VALUE: 100
            },
            RANGED: {
                WIDTH: 35,
                HEIGHT: 65,
                MOVE_SPEED: 1.5,
                MAX_HEALTH: 40,
                ATTACK_DAMAGE: 15,
                ATTACK_RANGE: 400,
                ATTACK_COOLDOWN: 2000,
                PATROL_RANGE: 150,
                CHASE_RANGE: 500,
                COLOR: '#ff6b6b',
                EXP_VALUE: 30,
                SCORE_VALUE: 150,
                PROJECTILE_SPEED: 8
            },
            BOSS: {
                WIDTH: 80,
                HEIGHT: 120,
                MOVE_SPEED: 3,
                MAX_HEALTH: 300,
                ATTACK_DAMAGE: 25,
                ATTACK_RANGE: 100,
                ATTACK_COOLDOWN: 800,
                PATROL_RANGE: 300,
                CHASE_RANGE: 600,
                COLOR: '#9d0208',
                EXP_VALUE: 100,
                SCORE_VALUE: 500
            }
        }
    },

    // 道具属性
    ITEMS: {
        TYPES: {
            HEALTH: {
                WIDTH: 30,
                HEIGHT: 30,
                COLOR: '#4ecdc4',
                VALUE: 30,
                DROP_CHANCE: 0.3
            },
            EXPERIENCE: {
                WIDTH: 25,
                HEIGHT: 25,
                COLOR: '#44a08d',
                VALUE: 15,
                DROP_CHANCE: 0.4
            },
            POWER: {
                WIDTH: 28,
                HEIGHT: 28,
                COLOR: '#ffd93d',
                VALUE: 5,
                DROP_CHANCE: 0.15,
                DURATION: 10000
            },
            SPEED: {
                WIDTH: 28,
                HEIGHT: 28,
                COLOR: '#6c5ce7',
                VALUE: 2,
                DROP_CHANCE: 0.15,
                DURATION: 8000
            }
        }
    },

    // 关卡属性
    LEVEL: {
        TILE_SIZE: 50,
        GROUND_COLOR: '#2c3e50',
        PLATFORM_COLOR: '#34495e',
        SPIKE_COLOR: '#e74c3c',
        DOOR_COLOR: '#9b59b6',
        BACKGROUND_COLORS: [
            '#1a1a2e',
            '#16213e',
            '#0f3460'
        ]
    },

    // 摄像机属性
    CAMERA: {
        SMOOTHING: 0.1,
        LEADING: 0.2
    },

    // 游戏状态
    GAME_STATES: {
        MENU: 'menu',
        PLAYING: 'playing',
        PAUSED: 'paused',
        LEVEL_COMPLETE: 'level_complete',
        GAME_OVER: 'game_over'
    },

    // 键盘映射
    KEY_MAPPINGS: {
        MOVE_LEFT: ['KeyA', 'ArrowLeft'],
        MOVE_RIGHT: ['KeyD', 'ArrowRight'],
        MOVE_UP: ['KeyW', 'ArrowUp', 'Space'],
        MOVE_DOWN: ['KeyS', 'ArrowDown'],
        ATTACK: ['KeyJ', 'KeyZ'],
        SPECIAL: ['KeyK', 'KeyX'],
        INTERACT: ['KeyE'],
        PAUSE: ['Escape']
    },

    // 升级系统
    LEVELING: {
        BASE_EXP: 100,
        EXP_MULTIPLIER: 1.5,
        HEALTH_BONUS: 20,
        ATTACK_BONUS: 5,
        SPEED_BONUS: 0.5
    },

    // 特效
    EFFECTS: {
        ATTACK_FLASH_DURATION: 100,
        HIT_PARTICLE_COUNT: 10,
        DEATH_PARTICLE_COUNT: 20
    }
};

// 导出常量
window.GAME_CONSTANTS = GAME_CONSTANTS;
