'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FF14Card, FF14ItemCard } from '@/components/ui/FF14Card';
import { FF14Button } from '@/components/ui/FF14Button';
import { 
  FaUser, FaStar, FaTrophy, FaChartLine, FaBolt,
  FaShieldAlt, FaSword, FaGem, FaScroll
} from 'react-icons/fa';
import { 
  GiCrystalGrowth, GiSwordman, GiTargeted, GiAchievement,
  GiScrollQuill, GiPartyPopper, GiDragonShield
} from 'react-icons/gi';
import { BiSolidCrown } from 'react-icons/bi';

// 进度条组件
const FF14Progress = ({ value, max, label, color = 'gold' }: any) => {
  const percentage = (value / max) * 100;
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-ff14-textSecondary">{label}</span>
        <span className="text-ff14-gold font-semibold">{value}/{max}</span>
      </div>
      <div className="ff14-progress">
        <motion.div 
          className="ff14-progress-bar"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>
    </div>
  );
};

export default function DashboardPage() {
  const [selectedTab, setSelectedTab] = useState('overview');

  // 模拟用户数据
  const userData = {
    name: '光之战士',
    title: '目标征服者',
    level: 15,
    exp: 2250,
    maxExp: 3000,
    gil: 12500,
    streak: 23,
    completedQuests: 42,
    activeQuests: 3,
  };

  const achievements = [
    { icon: <FaTrophy />, name: '初心者', rarity: 'common', unlocked: true },
    { icon: <GiAchievement />, name: '坚持者', rarity: 'uncommon', unlocked: true },
    { icon: <BiSolidCrown />, name: '征服者', rarity: 'rare', unlocked: true },
    { icon: <GiDragonShield />, name: '传奇', rarity: 'legendary', unlocked: false },
  ];

  const activeGoals = [
    {
      id: 1,
      name: '30天健身挑战',
      type: '每日任务',
      progress: 18,
      total: 30,
      reward: '+500 经验',
      icon: '💪',
    },
    {
      id: 2,
      name: '掌握TypeScript',
      type: '主线任务',
      progress: 12,
      total: 16,
      reward: '+1000 经验',
      icon: '📚',
    },
    {
      id: 3,
      name: '晋升高级工程师',
      type: '史诗任务',
      progress: 2,
      total: 5,
      reward: '+2000 经验',
      icon: '⚔️',
    },
  ];

  return (
    <div className="min-h-screen bg-ff14-gradient">
      {/* 顶部导航栏 */}
      <nav className="bg-ff14-bgMedium border-b border-ff14-borderDark sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-4">
              <FaShieldAlt className="text-ff14-gold text-2xl" />
              <span className="font-ff14 text-xl text-ff14-gold">光之征程</span>
            </div>

            {/* 导航标签 */}
            <div className="flex gap-6">
              {['overview', 'quests', 'achievements', 'guild'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setSelectedTab(tab)}
                  className={`px-4 py-2 font-semibold transition-colors ${
                    selectedTab === tab
                      ? 'text-ff14-gold border-b-2 border-ff14-gold'
                      : 'text-ff14-textSecondary hover:text-ff14-gold'
                  }`}
                >
                  {tab === 'overview' && '总览'}
                  {tab === 'quests' && '任务'}
                  {tab === 'achievements' && '成就'}
                  {tab === 'guild' && '公会'}
                </button>
              ))}
            </div>

            {/* 用户信息 */}
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-ff14-gold font-semibold">{userData.name}</p>
                <p className="text-ff14-textMuted text-sm">{userData.title}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-ff14-gold/20 border-2 border-ff14-gold flex items-center justify-center">
                <FaUser className="text-ff14-gold" />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* 主内容 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* 左侧栏 - 角色状态 */}
          <div className="lg:col-span-1 space-y-6">
            {/* 角色卡片 */}
            <FF14Card
              title="角色状态"
              icon={<GiSwordman />}
            >
              <div className="space-y-4">
                {/* 等级进度 */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl font-ff14 text-ff14-gold">Lv. {userData.level}</span>
                  <span className="text-ff14-textSecondary">光之战士</span>
                </div>
                
                <FF14Progress
                  value={userData.exp}
                  max={userData.maxExp}
                  label="经验值"
                />

                {/* 统计数据 */}
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-ff14-borderDark">
                  <div>
                    <p className="text-ff14-textMuted text-sm">连续天数</p>
                    <p className="text-2xl font-bold text-ff14-gold flex items-center gap-2">
                      {userData.streak} <FaBolt className="text-orange-400" />
                    </p>
                  </div>
                  <div>
                    <p className="text-ff14-textMuted text-sm">完成任务</p>
                    <p className="text-2xl font-bold text-ff14-gold">
                      {userData.completedQuests}
                    </p>
                  </div>
                </div>

                {/* 金币 */}
                <div className="flex items-center justify-between pt-4 border-t border-ff14-borderDark">
                  <span className="text-ff14-textSecondary">Gil</span>
                  <span className="text-ff14-gold font-semibold flex items-center gap-2">
                    <FaGem className="text-yellow-400" />
                    {userData.gil.toLocaleString()}
                  </span>
                </div>
              </div>
            </FF14Card>

            {/* 成就展示 */}
            <FF14Card
              title="最近成就"
              icon={<FaTrophy />}
            >
              <div className="grid grid-cols-4 gap-3">
                {achievements.map((ach, index) => (
                  <motion.div
                    key={index}
                    whileHover={ach.unlocked ? { scale: 1.1 } : {}}
                    className={`
                      w-full aspect-square rounded-lg border-2 
                      flex items-center justify-center text-2xl
                      ${ach.unlocked 
                        ? 'border-ff14-gold bg-ff14-gold/10' 
                        : 'border-ff14-borderDark bg-ff14-bgLight opacity-50'}
                    `}
                  >
                    <div className={ach.unlocked ? 'text-ff14-gold' : 'text-ff14-textMuted'}>
                      {ach.icon}
                    </div>
                  </motion.div>
                ))}
              </div>
            </FF14Card>
          </div>

          {/* 中间栏 - 活跃任务 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 每日任务提示 */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-gradient-to-r from-ff14-gold/20 to-ff14-darkGold/20 
                         border border-ff14-gold rounded-lg p-4 flex items-center gap-4"
            >
              <GiPartyPopper className="text-ff14-gold text-3xl" />
              <div className="flex-1">
                <h3 className="font-ff14 text-ff14-gold">每日登录奖励</h3>
                <p className="text-ff14-textSecondary text-sm">
                  连续登录 {userData.streak} 天！继续保持获得额外奖励
                </p>
              </div>
              <FF14Button size="sm">领取奖励</FF14Button>
            </motion.div>

            {/* 活跃任务列表 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-ff14 text-ff14-gold flex items-center gap-2">
                  <GiTargeted /> 活跃任务
                </h2>
                <FF14Button size="sm" variant="secondary">
                  查看全部
                </FF14Button>
              </div>

              {activeGoals.map((goal, index) => (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <FF14Card hover className="transition-all duration-300">
                    <div className="flex items-center gap-4">
                      <div className="text-3xl">{goal.icon}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-ff14-textPrimary">
                            {goal.name}
                          </h3>
                          <span className="text-sm px-2 py-1 rounded bg-ff14-gold/20 text-ff14-gold">
                            {goal.type}
                          </span>
                        </div>
                        <FF14Progress
                          value={goal.progress}
                          max={goal.total}
                          label="进度"
                        />
                        <div className="flex items-center justify-between mt-3">
                          <span className="text-sm text-ff14-textMuted">
                            奖励: {goal.reward}
                          </span>
                          <FF14Button size="sm" variant="ghost">
                            查看详情
                          </FF14Button>
                        </div>
                      </div>
                    </div>
                  </FF14Card>
                </motion.div>
              ))}
            </div>

            {/* 推荐任务 */}
            <FF14Card
              title="推荐任务"
              subtitle="基于您的进度推荐"
              icon={<GiScrollQuill />}
            >
              <div className="grid grid-cols-2 gap-4">
                <FF14ItemCard
                  itemName="每日冥想"
                  itemType="每日任务"
                  rarity="uncommon"
                  description="完成10分钟冥想练习"
                  stats={[
                    { label: '经验奖励', value: '+100' },
                    { label: '难度', value: '简单' },
                  ]}
                  icon="🧘"
                />
                <FF14ItemCard
                  itemName="算法挑战"
                  itemType="支线任务"
                  rarity="rare"
                  description="解决一道中等难度算法题"
                  stats={[
                    { label: '经验奖励', value: '+300' },
                    { label: '难度', value: '中等' },
                  ]}
                  icon="🧩"
                />
              </div>
            </FF14Card>
          </div>
        </motion.div>
      </div>
    </div>
  );
}