import { ButtonHTMLAttributes, ReactNode } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface FF14ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
  isLoading?: boolean;
}

export const FF14Button = ({
  variant = 'primary',
  size = 'md',
  children,
  isLoading,
  className,
  disabled,
  ...props
}: FF14ButtonProps) => {
  const baseClasses = 'relative font-ff14 font-semibold tracking-wide transition-all duration-300 overflow-hidden';
  
  const variantClasses = {
    primary: 'bg-gradient-to-br from-ff14-gold to-ff14-darkGold text-ff14-bgDark border-ff14-gold hover:shadow-ff14-glow',
    secondary: 'bg-ff14-bgCard text-ff14-gold border-ff14-borderGold hover:bg-ff14-bgLight',
    danger: 'bg-gradient-to-br from-red-600 to-red-800 text-white border-red-600 hover:shadow-red-500/30',
    ghost: 'bg-transparent text-ff14-textSecondary border-transparent hover:text-ff14-gold hover:border-ff14-borderDark',
  };

  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={clsx(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        'border rounded-md',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {isLoading && (
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </span>

      {/* 闪光效果 */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-t from-transparent via-white/20 to-transparent"
        initial={{ y: '100%' }}
        whileHover={{ y: '-100%' }}
        transition={{ duration: 0.5 }}
      />

      {/* 装饰角 */}
      <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-current opacity-60" />
      <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-current opacity-60" />
      <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-current opacity-60" />
      <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-current opacity-60" />
    </motion.button>
  );
};