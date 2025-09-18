import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface FF14CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
  title?: string;
  subtitle?: string;
  icon?: ReactNode;
}

export const FF14Card = ({
  children,
  className,
  hover = false,
  glow = false,
  title,
  subtitle,
  icon
}: FF14CardProps) => {
  const cardContent = (
    <div
      className={clsx(
        'relative bg-ff14-bgCard rounded-lg p-6 overflow-hidden',
        'border border-ff14-borderDark',
        'bg-gradient-to-br from-ff14-bgCard to-ff14-bgMedium',
        glow && 'shadow-ff14-glow',
        className
      )}
      style={{
        backgroundImage: `
          linear-gradient(145deg, #1E1E23 0%, #1A1A1D 100%),
          url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23C89B3C' fill-opacity='0.02'%3E%3Cpolygon points='50,0 61,39 100,39 68,61 79,100 50,78 21,100 32,61 0,39 39,39'/%3E%3C/g%3E%3C/svg%3E")
        `
      }}
    >
      {/* 装饰角 */}
      <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-ff14-gold opacity-50" />
      <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-ff14-gold opacity-50" />
      <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-ff14-gold opacity-50" />
      <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-ff14-gold opacity-50" />

      {/* 顶部装饰线 */}
      {(title || subtitle || icon) && (
        <div className="mb-6 pb-4 border-b border-ff14-borderDark">
          <div className="flex items-center gap-4">
            {icon && (
              <div className="text-ff14-gold text-2xl">
                {icon}
              </div>
            )}
            <div className="flex-1">
              {title && (
                <h3 className="text-xl font-ff14 text-ff14-gold font-semibold">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-sm text-ff14-textSecondary mt-1">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {children}

      {/* 背景装饰 */}
      <div 
        className="absolute -top-20 -right-20 w-40 h-40 opacity-5"
        style={{
          background: 'radial-gradient(circle, #C89B3C 0%, transparent 70%)',
        }}
      />
    </div>
  );

  if (hover) {
    return (
      <motion.div
        whileHover={{ scale: 1.02, y: -4 }}
        transition={{ duration: 0.3 }}
      >
        {cardContent}
      </motion.div>
    );
  }

  return cardContent;
};

// 特殊卡片变体：物品卡片
export const FF14ItemCard = ({
  itemName,
  itemType,
  rarity = 'common',
  description,
  stats,
  icon
}: {
  itemName: string;
  itemType: string;
  rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  description?: string;
  stats?: Array<{ label: string; value: string | number }>;
  icon?: ReactNode;
}) => {
  const rarityColors = {
    common: 'border-gray-500 bg-gray-900/50',
    uncommon: 'border-green-500 bg-green-900/20',
    rare: 'border-blue-500 bg-blue-900/20',
    epic: 'border-purple-500 bg-purple-900/20',
    legendary: 'border-ff14-gold bg-gradient-to-br from-ff14-gold/10 to-ff14-darkGold/10',
  };

  const rarityTextColors = {
    common: 'text-gray-300',
    uncommon: 'text-green-400',
    rare: 'text-blue-400',
    epic: 'text-purple-400',
    legendary: 'text-ff14-gold',
  };

  return (
    <motion.div
      className={clsx(
        'relative rounded-lg p-4 border-2 overflow-hidden',
        rarityColors[rarity]
      )}
      whileHover={{ scale: 1.02 }}
    >
      {/* 稀有度光效 */}
      {rarity === 'legendary' && (
        <div className="absolute inset-0 animate-pulse">
          <div className="absolute inset-0 bg-gradient-to-br from-ff14-gold/20 via-transparent to-ff14-gold/20" />
        </div>
      )}

      <div className="relative z-10">
        {/* 标题区 */}
        <div className="flex items-start gap-3 mb-3">
          {icon && (
            <div className={clsx(
              'w-12 h-12 rounded border-2 flex items-center justify-center text-2xl',
              rarityColors[rarity].split(' ')[0]
            )}>
              {icon}
            </div>
          )}
          <div className="flex-1">
            <h4 className={clsx('font-ff14 font-bold', rarityTextColors[rarity])}>
              {itemName}
            </h4>
            <p className="text-xs text-ff14-textMuted">{itemType}</p>
          </div>
        </div>

        {/* 描述 */}
        {description && (
          <p className="text-sm text-ff14-textSecondary mb-3 italic">
            {description}
          </p>
        )}

        {/* 属性 */}
        {stats && stats.length > 0 && (
          <div className="space-y-1 pt-3 border-t border-ff14-borderDark">
            {stats.map((stat, index) => (
              <div key={index} className="flex justify-between text-sm">
                <span className="text-ff14-textMuted">{stat.label}</span>
                <span className="text-ff14-textPrimary font-semibold">{stat.value}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};