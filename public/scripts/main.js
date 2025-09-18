// 主应用脚本 - 页面切换和通用功能

class MedievalApp {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
        this.init();
    }

    init() {
        this.checkAuthentication();
        this.bindGlobalEvents();
        this.initializeParticleEffects();
    }

    checkAuthentication() {
        // 检查本地存储中的认证信息
        const token = localStorage.getItem('knight_token');
        const userData = localStorage.getItem('knight_data');
        
        if (token && userData) {
            this.currentUser = JSON.parse(userData);
            this.isAuthenticated = true;
        }
    }

    bindGlobalEvents() {
        // 表单提交处理
        document.addEventListener('submit', (e) => {
            if (e.target.classList.contains('medieval-form')) {
                this.handleLogin(e);
            }
        });

        // 导航处理
        document.addEventListener('click', (e) => {
            if (e.target.closest('.nav-tower')) {
                this.handleNavigation(e);
            }
        });

        // 按钮特效
        document.addEventListener('mouseenter', (e) => {
            if (e.target.classList.contains('medieval-button')) {
                this.addButtonGlow(e.target);
            }
        });

        document.addEventListener('mouseleave', (e) => {
            if (e.target.classList.contains('medieval-button')) {
                this.removeButtonGlow(e.target);
            }
        });
    }

    handleLogin(event) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);
        
        const loginData = {
            username: formData.get('username') || form.querySelector('input[type="text"]').value,
            password: formData.get('password') || form.querySelector('input[type="password"]').value
        };

        // 显示加载状态
        this.showLoadingState(form);

        // 模拟登录请求
        setTimeout(() => {
            this.processLogin(loginData);
            this.hideLoadingState(form);
        }, 2000);
    }

    processLogin(loginData) {
        // 模拟登录验证
        if (loginData.username && loginData.password) {
            const userData = {
                id: 'knight_001',
                username: loginData.username,
                displayName: '勇者骑士',
                level: 15,
                experience: 2250,
                maxExperience: 3000,
                streak: 23,
                avatar: 'https://via.placeholder.com/50x50/D4AF37/3E2723?text=K'
            };

            // 保存到本地存储
            localStorage.setItem('knight_token', 'mock_token_' + Date.now());
            localStorage.setItem('knight_data', JSON.stringify(userData));

            this.currentUser = userData;
            this.isAuthenticated = true;

            // 显示成功消息并跳转
            this.showSuccessMessage('欢迎回来，勇者！');
            
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        } else {
            this.showErrorMessage('请检查您的骑士之名和秘密符文');
        }
    }

    handleNavigation(event) {
        const navTower = event.target.closest('.nav-tower');
        const page = navTower.dataset.page;
        
        // 移除其他active状态
        document.querySelectorAll('.nav-tower').forEach(tower => {
            tower.classList.remove('active');
        });
        
        // 添加当前active状态
        navTower.classList.add('active');
        
        // 页面跳转
        switch (page) {
            case 'dashboard':
                window.location.href = 'dashboard.html';
                break;
            case 'goals':
                window.location.href = 'goals.html';
                break;
            case 'tasks':
                window.location.href = 'tasks.html';
                break;
            case 'guild':
                window.location.href = 'guild.html';
                break;
        }
    }

    showLoadingState(form) {
        const submitBtn = form.querySelector('.medieval-button');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = `
                <div class="loading-spinner"></div>
                <span>征程启动中...</span>
            `;
            submitBtn.classList.add('loading');
        }
    }

    hideLoadingState(form) {
        const submitBtn = form.querySelector('.medieval-button');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `
                <span class="button-text">开启征程</span>
                <div class="button-glow"></div>
            `;
            submitBtn.classList.remove('loading');
        }
    }

    addButtonGlow(button) {
        const glow = button.querySelector('.button-glow');
        if (glow) {
            glow.style.animation = 'buttonPulse 0.6s ease';
        }
    }

    removeButtonGlow(button) {
        const glow = button.querySelector('.button-glow');
        if (glow) {
            glow.style.animation = 'none';
        }
    }

    showSuccessMessage(message, duration = 3000) {
        this.showMessage(message, 'success', duration);
    }

    showErrorMessage(message, duration = 4000) {
        this.showMessage(message, 'error', duration);
    }

    showInfoMessage(message, duration = 3000) {
        this.showMessage(message, 'info', duration);
    }

    showMessage(message, type = 'info', duration = 3000) {
        const messageEl = document.createElement('div');
        messageEl.className = `message-toast ${type}`;
        
        const icons = {
            success: '✅',
            error: '❌', 
            info: 'ℹ️'
        };

        messageEl.innerHTML = `
            <div class="toast-content">
                <div class="toast-icon">${icons[type]}</div>
                <span class="toast-text">${message}</span>
                <button class="toast-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;

        document.body.appendChild(messageEl);

        // 动画显示
        requestAnimationFrame(() => {
            messageEl.classList.add('show');
        });

        // 自动隐藏
        if (duration > 0) {
            setTimeout(() => {
                messageEl.classList.remove('show');
                setTimeout(() => {
                    if (messageEl.parentNode) {
                        messageEl.parentNode.removeChild(messageEl);
                    }
                }, 300);
            }, duration);
        }
    }

    initializeParticleEffects() {
        // 创建背景粒子效果
        const particleContainer = document.querySelector('.floating-particles');
        if (particleContainer) {
            this.createParticles(particleContainer, 8);
        }

        // 为某些元素添加hover粒子效果
        const hoverElements = document.querySelectorAll('.medieval-button, .goal-scroll, .action-button');
        hoverElements.forEach(element => {
            element.addEventListener('mouseenter', () => {
                this.createHoverParticles(element);
            });
        });
    }

    createParticles(container, count) {
        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.cssText = `
                position: absolute;
                width: ${2 + Math.random() * 3}px;
                height: ${2 + Math.random() * 3}px;
                background: var(--gold);
                border-radius: 50%;
                opacity: ${0.3 + Math.random() * 0.4};
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: float ${4 + Math.random() * 4}s ease-in-out infinite;
                animation-delay: ${Math.random() * 2}s;
            `;
            container.appendChild(particle);
        }
    }

    createHoverParticles(element) {
        const rect = element.getBoundingClientRect();
        const particleCount = 6;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'hover-particle';
            particle.style.cssText = `
                position: fixed;
                width: 4px;
                height: 4px;
                background: var(--gold);
                border-radius: 50%;
                pointer-events: none;
                z-index: 9999;
                left: ${rect.left + Math.random() * rect.width}px;
                top: ${rect.top + Math.random() * rect.height}px;
                animation: sparkleUp 1.5s ease-out forwards;
            `;
            
            document.body.appendChild(particle);

            // 清理粒子
            setTimeout(() => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            }, 1500);
        }
    }

    // 公用工具方法
    static formatDate(date) {
        const options = { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        return new Date(date).toLocaleDateString('zh-CN', options);
    }

    static formatTime(date) {
        return new Date(date).toLocaleTimeString('zh-CN', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    static calculateDaysRemaining(targetDate) {
        const now = new Date();
        const target = new Date(targetDate);
        const diffTime = target - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return Math.max(0, diffDays);
    }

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
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    window.medievalApp = new MedievalApp();
});

// 添加全局样式
const globalStyles = document.createElement('style');
globalStyles.textContent = `
    /* 消息提示样式 */
    .message-toast {
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, var(--deep-brown), var(--leather-brown));
        border: 2px solid var(--bronze);
        border-radius: 10px;
        padding: 1rem;
        color: var(--parchment);
        font-family: var(--font-body);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
        transform: translateX(100%);
        transition: transform 0.3s ease;
        z-index: 10000;
        max-width: 350px;
    }

    .message-toast.show {
        transform: translateX(0);
    }

    .message-toast.success {
        border-color: var(--forest-green);
        background: linear-gradient(135deg, rgba(34, 139, 34, 0.9), rgba(45, 90, 45, 0.9));
    }

    .message-toast.error {
        border-color: #ff4444;
        background: linear-gradient(135deg, rgba(139, 0, 0, 0.9), rgba(180, 0, 0, 0.9));
    }

    .message-toast.info {
        border-color: var(--royal-blue);
        background: linear-gradient(135deg, rgba(30, 58, 138, 0.9), rgba(26, 45, 107, 0.9));
    }

    .toast-content {
        display: flex;
        align-items: center;
        gap: 0.8rem;
    }

    .toast-icon {
        font-size: 1.2rem;
        flex-shrink: 0;
    }

    .toast-text {
        flex: 1;
        font-weight: 600;
    }

    .toast-close {
        background: none;
        border: none;
        color: var(--parchment);
        font-size: 1.2rem;
        cursor: pointer;
        padding: 0;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: background 0.2s ease;
    }

    .toast-close:hover {
        background: rgba(255, 255, 255, 0.1);
    }

    /* 加载状态样式 */
    .loading-spinner {
        width: 16px;
        height: 16px;
        border: 2px solid transparent;
        border-top: 2px solid currentColor;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin-right: 0.5rem;
    }

    .medieval-button.loading {
        pointer-events: none;
        opacity: 0.8;
    }

    /* 按钮动画 */
    @keyframes buttonPulse {
        0% {
            transform: scale(1);
            opacity: 0.8;
        }
        50% {
            transform: scale(1.1);
            opacity: 1;
        }
        100% {
            transform: scale(1);
            opacity: 0.8;
        }
    }

    @keyframes sparkleUp {
        0% {
            opacity: 1;
            transform: translateY(0) scale(1);
        }
        100% {
            opacity: 0;
            transform: translateY(-30px) scale(0.5);
        }
    }

    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }

    /* 通用过渡效果 */
    .fade-in {
        animation: fadeIn 0.5s ease forwards;
    }

    .fade-out {
        animation: fadeOut 0.5s ease forwards;
    }

    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }

    @keyframes fadeOut {
        from { opacity: 1; transform: translateY(0); }
        to { opacity: 0; transform: translateY(-20px); }
    }

    /* 滚动条样式 */
    ::-webkit-scrollbar {
        width: 8px;
    }

    ::-webkit-scrollbar-track {
        background: rgba(62, 39, 35, 0.3);
        border-radius: 10px;
    }

    ::-webkit-scrollbar-thumb {
        background: linear-gradient(180deg, var(--gold), var(--bronze));
        border-radius: 10px;
        transition: background 0.3s ease;
    }

    ::-webkit-scrollbar-thumb:hover {
        background: linear-gradient(180deg, var(--bronze), var(--gold));
    }

    /* 选择文本样式 */
    ::selection {
        background: rgba(212, 175, 55, 0.3);
        color: var(--deep-brown);
    }

    ::-moz-selection {
        background: rgba(212, 175, 55, 0.3);
        color: var(--deep-brown);
    }
`;

document.head.appendChild(globalStyles);