// 键盘输入处理
class Keyboard {
    constructor() {
        this.keys = {};
        this.keyPressed = {};
        this.keyReleased = {};
        
        // 绑定键盘事件
        this.bindEvents();
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            // 防止默认行为（如页面滚动）
            if (this.shouldPreventDefault(e.code)) {
                e.preventDefault();
            }
            
            if (!this.keys[e.code]) {
                this.keyPressed[e.code] = true;
            }
            this.keys[e.code] = true;
        });

        window.addEventListener('keyup', (e) => {
            if (this.keys[e.code]) {
                this.keyReleased[e.code] = true;
            }
            this.keys[e.code] = false;
        });

        // 页面失去焦点时重置所有按键
        window.addEventListener('blur', () => {
            this.keys = {};
            this.keyPressed = {};
            this.keyReleased = {};
        });
    }

    shouldPreventDefault(code) {
        // 防止这些按键触发默认行为
        const preventKeys = [
            'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
            'KeyW', 'KeyA', 'KeyS', 'KeyD',
            'KeyJ', 'KeyK', 'KeyE', 'KeyZ', 'KeyX',
            'Escape'
        ];
        return preventKeys.includes(code);
    }

    // 检查按键是否按住
    isDown(code) {
        return this.keys[code] === true;
    }

    // 检查按键是否刚刚按下
    isPressed(code) {
        return this.keyPressed[code] === true;
    }

    // 检查按键是否刚刚释放
    isReleased(code) {
        return this.keyReleased[code] === true;
    }

    // 检查是否有任何按键按下
    anyKeyPressed() {
        return Object.values(this.keyPressed).some(v => v === true);
    }

    // 检查映射的按键是否按住
    isMappingDown(mapping) {
        const keyCodes = GAME_CONSTANTS.KEY_MAPPINGS[mapping];
        if (!keyCodes) return false;
        return keyCodes.some(code => this.isDown(code));
    }

    // 检查映射的按键是否刚刚按下
    isMappingPressed(mapping) {
        const keyCodes = GAME_CONSTANTS.KEY_MAPPINGS[mapping];
        if (!keyCodes) return false;
        return keyCodes.some(code => this.isPressed(code));
    }

    // 检查映射的按键是否刚刚释放
    isMappingReleased(mapping) {
        const keyCodes = GAME_CONSTANTS.KEY_MAPPINGS[mapping];
        if (!keyCodes) return false;
        return keyCodes.some(code => this.isReleased(code));
    }

    // 每帧结束时调用，重置按下/释放状态
    update() {
        this.keyPressed = {};
        this.keyReleased = {};
    }

    // 重置所有按键状态
    reset() {
        this.keys = {};
        this.keyPressed = {};
        this.keyReleased = {};
    }
}

// 导出键盘类
window.Keyboard = Keyboard;
