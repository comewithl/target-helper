// 目标管理页面交互逻辑

class GoalsManager {
    constructor() {
        this.currentTab = 'active';
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadGoals();
    }

    bindEvents() {
        // 标签切换
        const navTabs = document.querySelectorAll('.nav-tab');
        navTabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                this.switchTab(tabName);
            });
        });

        // 创建目标按钮
        const createBtn = document.querySelector('.create-goal-btn');
        if (createBtn) {
            createBtn.addEventListener('click', () => {
                this.showCreatePanel();
            });
        }

        // 表单提交
        const goalForm = document.querySelector('.goal-form');
        if (goalForm) {
            goalForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createGoal(e.target);
            });
        }

        // 关闭创建面板（点击背景）
        const createPanel = document.getElementById('create-panel');
        if (createPanel) {
            createPanel.addEventListener('click', (e) => {
                if (e.target === createPanel) {
                    this.closeCreatePanel();
                }
            });
        }

        // ESC键关闭面板
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeCreatePanel();
            }
        });

        // 目标操作按钮
        document.addEventListener('click', (e) => {
            if (e.target.closest('.action-btn')) {
                this.handleGoalAction(e);
            }
        });
    }

    switchTab(tabName) {
        // 更新导航状态
        const navTabs = document.querySelectorAll('.nav-tab');
        navTabs.forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.tab === tabName) {
                tab.classList.add('active');
            }
        });

        // 更新内容显示
        const tabContents = document.querySelectorAll('.tab-content');
        tabContents.forEach(content => {
            content.classList.remove('active');
        });

        const activeContent = document.getElementById(`${tabName}-goals`);
        if (activeContent) {
            activeContent.classList.add('active');
        }

        this.currentTab = tabName;
        
        // 加载对应数据
        this.loadGoals(tabName);
    }

    showCreatePanel() {
        const panel = document.getElementById('create-panel');
        if (panel) {
            panel.classList.remove('hidden');
            // 聚焦到第一个输入框
            const firstInput = panel.querySelector('input[type="text"]');
            if (firstInput) {
                setTimeout(() => firstInput.focus(), 300);
            }
        }
    }

    closeCreatePanel() {
        const panel = document.getElementById('create-panel');
        if (panel) {
            panel.classList.add('hidden');
        }
    }

    createGoal(form) {
        const formData = new FormData(form);
        const goalData = {
            title: formData.get('title'),
            description: formData.get('description'),
            category: formData.get('category'),
            difficulty: formData.get('difficulty'),
            startDate: formData.get('startDate'),
            targetDate: formData.get('targetDate')
        };

        // 这里应该发送到后端API
        console.log('创建新目标:', goalData);
        
        // 模拟创建成功
        this.showSuccessMessage('征程已开启！');
        this.closeCreatePanel();
        form.reset();
        
        // 刷新目标列表
        this.loadGoals();
    }

    handleGoalAction(event) {
        const btn = event.target.closest('.action-btn');
        const goalElement = btn.closest('.goal-scroll');
        const goalId = goalElement.dataset.goalId;
        
        if (btn.classList.contains('primary')) {
            // 查看任务
            this.viewGoalTasks(goalId);
        } else if (btn.classList.contains('secondary')) {
            // 编辑目标
            this.editGoal(goalId);
        } else if (btn.classList.contains('ai')) {
            // AI助手
            this.showAIAssistant(goalId);
        }
    }

    viewGoalTasks(goalId) {
        console.log('查看目标任务:', goalId);
        // 跳转到任务页面或打开任务面板
        // window.location.href = `/tasks?goalId=${goalId}`;
    }

    editGoal(goalId) {
        console.log('编辑目标:', goalId);
        // 打开编辑面板
    }

    showAIAssistant(goalId) {
        console.log('打开AI助手:', goalId);
        // 打开AI助手对话
    }

    loadGoals(tab = this.currentTab) {
        // 这里应该从API加载数据
        console.log(`加载 ${tab} 目标数据`);
        
        // 模拟加载过程
        this.showLoadingState(tab);
        
        setTimeout(() => {
            this.hideLoadingState(tab);
            this.updateGoalProgress();
        }, 1000);
    }

    showLoadingState(tab) {
        const content = document.getElementById(`${tab}-goals`);
        if (content) {
            content.style.opacity = '0.6';
        }
    }

    hideLoadingState(tab) {
        const content = document.getElementById(`${tab}-goals`);
        if (content) {
            content.style.opacity = '1';
        }
    }

    updateGoalProgress() {
        // 更新所有进度条动画
        const progressBars = document.querySelectorAll('.progress-fill');
        progressBars.forEach(bar => {
            const width = bar.style.width;
            bar.style.width = '0';
            setTimeout(() => {
                bar.style.width = width;
            }, 100);
        });

        // 更新进度环
        const progressRings = document.querySelectorAll('.ring-progress');
        progressRings.forEach(ring => {
            const progress = ring.dataset.progress || 0;
            ring.style.setProperty('--progress', progress);
        });
    }

    showSuccessMessage(message) {
        // 创建成功消息提示
        const messageEl = document.createElement('div');
        messageEl.className = 'success-message';
        messageEl.innerHTML = `
            <div class="message-content">
                <div class="message-icon">✅</div>
                <span>${message}</span>
            </div>
        `;
        
        // 添加样式
        Object.assign(messageEl.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: 'linear-gradient(135deg, var(--forest-green), #2d5a2d)',
            color: 'white',
            padding: '1rem 1.5rem',
            borderRadius: '10px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
            zIndex: '3000',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease'
        });
        
        document.body.appendChild(messageEl);
        
        // 动画显示
        setTimeout(() => {
            messageEl.style.transform = 'translateX(0)';
        }, 100);
        
        // 自动隐藏
        setTimeout(() => {
            messageEl.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(messageEl);
            }, 300);
        }, 3000);
    }
}

// 全局函数供HTML调用
function closeCreatePanel() {
    if (window.goalsManager) {
        window.goalsManager.closeCreatePanel();
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    window.goalsManager = new GoalsManager();
    
    // 添加一些动画效果
    const scrolls = document.querySelectorAll('.goal-scroll');
    
    // 观察器：目标卷轴进入视口时添加动画
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'slideInFromBottom 0.6s ease forwards';
            }
        });
    }, {
        threshold: 0.1
    });
    
    scrolls.forEach(scroll => {
        observer.observe(scroll);
    });
});

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInFromBottom {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .success-message .message-content {
        display: flex;
        align-items: center;
        gap: 0.8rem;
        font-family: var(--font-body);
        font-weight: 600;
    }
    
    .message-icon {
        font-size: 1.2rem;
    }
    
    /* 加载状态样式 */
    .loading {
        position: relative;
    }
    
    .loading::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 40px;
        height: 40px;
        margin: -20px 0 0 -20px;
        border: 3px solid var(--bronze);
        border-top: 3px solid var(--gold);
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
`;

document.head.appendChild(style);