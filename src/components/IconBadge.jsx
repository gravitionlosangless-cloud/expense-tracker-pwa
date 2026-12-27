import { memo } from 'react';
import {
  ArrowLeftRight,
  Briefcase,
  Car,
  Coffee,
  Coins,
  Croissant,
  Fuel,
  Gamepad2,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Plane,
  Shirt,
  ShoppingBag,
  Smartphone,
  Tag,
  TrendingUp,
  Utensils,
  Wallet,
  Wrench,
  Zap
} from 'lucide-react';

const ICON_MAP = {
  Utensils,
  Coffee,
  Car,
  ShoppingBag,
  Zap,
  Home,
  HeartPulse,
  Shirt,
  Gamepad2,
  GraduationCap,
  Gift,
  Wallet,
  Briefcase,
  TrendingUp,
  ArrowLeftRight,
  Tag,
  Smartphone,
  Plane,
  Wrench,
  Croissant,
  Fuel,
  Coins
};

export const DynamicIcon = memo(function DynamicIcon({ name, className = 'w-5 h-5', style }) {
  const Icon = ICON_MAP[name] || Tag;
  return <Icon className={className} style={style} strokeWidth={2} />;
});

export const IconBadge = memo(function IconBadge({
  icon = 'Tag',
  color = '#64748b',
  size = 'md',
  className = ''
}) {
  const sizes = {
    sm: { box: 'w-8 h-8 rounded-xl', icon: 'w-4 h-4' },
    md: { box: 'w-11 h-11 rounded-2xl', icon: 'w-5 h-5' },
    lg: { box: 'w-12 h-12 rounded-2xl', icon: 'w-6 h-6' }
  };
  const s = sizes[size] || sizes.md;
  return (
    <div
      className={`shrink-0 flex items-center justify-center ${s.box} ${className}`}
      style={{
        backgroundColor: `${color}1f`,
        color
      }}
    >
      <DynamicIcon name={icon} className={s.icon} />
    </div>
  );
});
