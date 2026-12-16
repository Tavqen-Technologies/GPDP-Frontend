'use client';

import {
  Award,
  Bell,
  FileWarning,
  Hammer,
  Home,
  Landmark,
  LayoutDashboard,
  MapPin,
  Megaphone,
  Store,
  User,
  UserCheck,
  Users,
} from 'lucide-react';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { RoleNavigationItem } from '@/types';

export function NavIcon({
  icon,
  size = ICON_SIZES.sm,
}: {
  icon?: RoleNavigationItem['icon'];
  size?: number;
}) {
  const props = {
    size,
    strokeWidth: ICON_STROKE_WIDTH,
    'aria-hidden': true as const,
  };

  switch (icon) {
    case 'home':
      return <Home {...props} />;
    case 'dashboard':
      return <LayoutDashboard {...props} />;
    case 'complaints':
      return <FileWarning {...props} />;
    case 'notices':
      return <Megaphone {...props} />;
    case 'gramSabha':
      return <Users {...props} />;
    case 'schemes':
      return <Award {...props} />;
    case 'projects':
      return <Hammer {...props} />;
    case 'localServices':
      return <Store {...props} />;
    case 'members':
      return <UserCheck {...props} />;
    case 'villageProfile':
      return <MapPin {...props} />;
    case 'notifications':
      return <Bell {...props} />;
    case 'profile':
      return <User {...props} />;
    default:
      return <Landmark {...props} />;
  }
}
