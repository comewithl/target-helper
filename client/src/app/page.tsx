'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { FF14Button } from '@/components/ui/FF14Button';
import { FF14Card } from '@/components/ui/FF14Card';
import { FaShieldAlt, FaUser, FaLock, FaStar } from 'react-icons/fa';
import {
  GiCrystalShrine as GiCrystalShard,
  GiSwordWound,
  GiCastle,
} from 'react-icons/gi';
import toast from 'react-hot-toast';

interface LoginFormData {
  username: string;
  password: string;
  remember?: boolean;
}

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      // 模拟API调用
      await new Promise((resolve) => setTimeout(resolve, 2000));

      toast.success('欢迎回来，光之战士！', {
        icon: '⚔️',
        style: {
          background: '#1E1E23',
          color: '#C89B3C',
          border: '1px solid #C89B3C',
        },
      });

      router.push('/dashboard');
    } catch (error) {
      toast.error('登录失败，请检查您的凭证');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-ff14-gradient">
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-ff14-pattern opacity-10" />

        {/* 浮动水晶装饰 */}
        <motion.div
          className="absolute top-20 left-20 text-ff14-gold/20"
          animate={{
            y: [0, -20, 0],
            rotate: [0, 180, 360],
          }}
          transition={{ duration: 10, repeat: Infinity }}
        >
          <GiCrystalShard size={60} />
        </motion.div>

        <motion.div
          className="absolute bottom-20 right-20 text-ff14-gold/20"
          animate={{
            y: [0, 20, 0],
            rotate: [360, 180, 0],
          }}
          transition={{ duration: 12, repeat: Infinity }}
        >
          <GiCrystalShard size={80} />
        </motion.div>

        <motion.div
          className="absolute top-1/2 right-1/4 text-ff14-gold/10"
          animate={{
            y: [0, -30, 0],
            x: [0, 20, 0],
          }}
          transition={{ duration: 15, repeat: Infinity }}
        >
          <GiCastle size={100} />
        </motion.div>
      </div>

      {/* 主内容 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md px-6"
      >
        {/* Logo区域 */}
        <motion.div
          className="text-center mb-8"
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="inline-flex items-center justify-center w-24 h-24 mb-4 relative">
            <div className="absolute inset-0 bg-ff14-gold/20 rounded-full animate-pulse" />
            <FaShieldAlt className="text-ff14-gold text-5xl relative z-10" />
          </div>

          <h1 className="text-4xl font-ff14 text-ff14-gold mb-2 ff14-text-shadow">
            光之征程
          </h1>
          <p className="text-ff14-textSecondary">开启您的英雄之路</p>
        </motion.div>

        {/* 登录卡片 */}
        <FF14Card className="relative">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* 标题 */}
            <div className="text-center pb-4 border-b border-ff14-borderDark">
              <h2 className="text-2xl font-ff14 text-ff14-gold">
                {isRegister ? '创建角色' : '冒险者登录'}
              </h2>
            </div>

            {/* 用户名输入 */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-ff14-textSecondary text-sm">
                <FaUser className="text-ff14-gold" />
                <span>冒险者之名</span>
              </label>
              <input
                {...register('username', {
                  required: '请输入用户名',
                  minLength: { value: 3, message: '用户名至少3个字符' },
                })}
                type="text"
                className="ff14-input"
                placeholder="输入您的角色名"
                disabled={isLoading}
              />
              {errors.username && (
                <p className="text-red-400 text-xs mt-1">
                  {errors.username.message}
                </p>
              )}
            </div>

            {/* 密码输入 */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-ff14-textSecondary text-sm">
                <FaLock className="text-ff14-gold" />
                <span>通行密语</span>
              </label>
              <input
                {...register('password', {
                  required: '请输入密码',
                  minLength: { value: 6, message: '密码至少6个字符' },
                })}
                type="password"
                className="ff14-input"
                placeholder="输入您的密码"
                disabled={isLoading}
              />
              {errors.password && (
                <p className="text-red-400 text-xs mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* 记住我 */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  {...register('remember')}
                  type="checkbox"
                  className="w-4 h-4 rounded border-ff14-borderGold bg-ff14-bgLight checked:bg-ff14-gold"
                />
                <span className="text-sm text-ff14-textSecondary">
                  记住我的角色
                </span>
              </label>
              <a
                href="#"
                className="text-sm text-ff14-gold hover:text-ff14-lightGold transition-colors"
              >
                忘记密语？
              </a>
            </div>

            {/* 提交按钮 */}
            <FF14Button
              type="submit"
              className="w-full"
              isLoading={isLoading}
              size="lg"
            >
              {isLoading ? '连接中...' : isRegister ? '创建角色' : '进入游戏'}
            </FF14Button>

            {/* 切换注册/登录 */}
            <div className="text-center pt-4 border-t border-ff14-borderDark">
              <p className="text-ff14-textSecondary text-sm">
                {isRegister ? '已有角色？' : '还没有角色？'}
                <button
                  type="button"
                  onClick={() => setIsRegister(!isRegister)}
                  className="ml-2 text-ff14-gold hover:text-ff14-lightGold transition-colors"
                >
                  {isRegister ? '立即登录' : '创建角色'}
                </button>
              </p>
            </div>

            {/* 装饰 */}
            <div className="flex items-center justify-center gap-2 pt-4">
              <FaStar className="text-ff14-gold/50 text-xs" />
              <GiSwordWound className="text-ff14-gold/50 text-sm" />
              <FaStar className="text-ff14-gold/50 text-xs" />
            </div>
          </form>
        </FF14Card>

        {/* 底部信息 */}
        <motion.div
          className="text-center mt-8 text-ff14-textMuted text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <p>© 2024 光之征程 - AI目标达成平台</p>
          <p className="mt-2">愿水晶指引你的道路</p>
        </motion.div>
      </motion.div>
    </div>
  );
}
