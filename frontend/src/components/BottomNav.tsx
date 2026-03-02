import { Link, useRouterState } from '@tanstack/react-router';
import { Home, Compass, PlusSquare, Bell, User } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetNotifications } from '../hooks/useNotifications';
import { cn } from '@/lib/utils';

export default function BottomNav() {
  const { identity } = useInternetIdentity();
  const { data: notifications } = useGetNotifications();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const unreadCount = notifications?.filter(n => !n.read).length ?? 0;
  const myUserId = identity?.getPrincipal().toString();

  const navItems = [
    { path: '/home', icon: Home, label: 'Home' },
    { path: '/explore', icon: Compass, label: 'Explore' },
    { path: '/create', icon: PlusSquare, label: 'Create' },
    { path: '/notifications', icon: Bell, label: 'Alerts', badge: unreadCount },
    ...(myUserId ? [{ path: `/profile/${myUserId}`, icon: User, label: 'Profile' }] : []),
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map(({ path, icon: Icon, label, badge }) => {
          const isActive = currentPath === path || (path !== '/home' && currentPath.startsWith(path));
          return (
            <Link
              key={path}
              to={path}
              className={cn(
                'flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all',
                isActive ? 'text-terracotta' : 'text-muted-foreground'
              )}
            >
              <div className="relative">
                <Icon className={cn('w-6 h-6', isActive && 'fill-terracotta/20')} />
                {badge && badge > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-destructive text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {badge > 9 ? '9+' : badge}
                  </span>
                )}
              </div>
              <span className="text-xs font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
