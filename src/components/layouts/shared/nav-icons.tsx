'use client';

import {
  Award,
  BarChart3,
  Bell,
  Briefcase,
  ClipboardCheck,
  FileWarning,
  Hammer,
  Home,
  KeyRound,
  Landmark,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  MapPin,
  Megaphone,
  ScrollText,
  Settings,
  Shield,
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
    case 'attendance':
      return <ClipboardCheck {...props} />;
    case 'business':
      return <Briefcase {...props} />;
    case 'reports':
      return <BarChart3 {...props} />;
    case 'users':
      return <Users {...props} />;
    case 'roles':
      return <Shield {...props} />;
    case 'settings':
      return <Settings {...props} />;
    case 'modules':
      return <Layers {...props} />;
    case 'tickets':
      return <LifeBuoy {...props} />;
    case 'audit':
      return <ScrollText {...props} />;
    case 'accessReview':
      return <KeyRound {...props} />;
    default:
      return <Landmark {...props} />;
  }
}
