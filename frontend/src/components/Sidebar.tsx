import { Link, useRouterState } from '@tanstack/react-router';
import { Home, Compass, PlusSquare, Bell, User, Settings, LogOut } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { useGetCallerUserProfile } from '../hooks/useProfile';
import { useGetNotifications } from '../hooks/useNotifications';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

export default function Sidebar() {
  const { clear, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: profile } = useGetCallerUserProfile();
  const { data: notifications } = useGetNotifications();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const unreadCount = notifications?.filter(n => !n.read).length ?? 0;
  const myUserId = identity?.getPrincipal().toString();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    window.location.href = '/';
  };

  type NavItem = {
    path: string;
    icon: React.ElementType;
    label: string;
    badge?: number;
    to: string;
    params?: Record<string, string>;
  };

  const navItems: NavItem[] = [
    { path: '/home', to: '/home', icon: Home, label: 'Home' },
    { path: '/explore', to: '/explore', icon: Compass, label: 'Explore' },
    { path: '/create', to: '/create', icon: PlusSquare, label: 'Create' },
    { path: '/notifications', to: '/notifications', icon: Bell, label: 'Notifications', badge: unreadCount },
    ...(myUserId
      ? [{ path: `/profile/${myUserId}`, to: '/profile/$userId', params: { userId: myUserId }, icon: User, label: 'Profile' }]
      : []),
  ];

  return (
    <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-full w-64 bg-card border-r border-border z-50">
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <Link to="/home" className="flex items-center gap-3 group">
          <img
            src="/assets/generated/snapcircle-logo.dim_256x256.png"
            alt="SnapCircle"
            className="w-10 h-10 rounded-full object-cover"
          />
          <span className="font-display text-xl text-foreground group-hover:text-terracotta transition-colors">
            SnapCircle
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ path, to, params, icon: Icon, label, badge }) => {
          const isActive = currentPath === path || (path !== '/home' && currentPath.startsWith(path.split('$')[0]));
          return (
            <Link
              key={path}
              to={to as '/home'}
              params={params}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl transition-all group',
                isActive
                  ? 'bg-terracotta text-white font-medium'
                  : 'text-foreground hover:bg-secondary hover:text-terracotta'
              )}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {badge !== undefined && badge > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-destructive text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {badge > 9 ? '9+' : badge}
                  </span>
                )}
              </div>
              <span className="text-sm">{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User profile & settings */}
      <div className="p-4 border-t border-border space-y-1">
        <Link
          to="/settings"
          className={cn(
            'flex items-center gap-3 px-4 py-3 rounded-xl transition-all',
            currentPath === '/settings'
              ? 'bg-terracotta text-white'
              : 'text-foreground hover:bg-secondary hover:text-terracotta'
          )}
        >
          <Settings className="w-5 h-5" />
          <span className="text-sm">Edit Profile</span>
        </Link>

        {profile && myUserId && (
          <Link
            to="/profile/$userId"
            params={{ userId: myUserId }}
            className="flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-secondary transition-all"
          >
            <Avatar className="w-8 h-8">
              <AvatarImage src={profile.avatar} />
              <AvatarFallback className="bg-secondary text-terracotta text-xs font-medium">
                {profile.displayName?.charAt(0)?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{profile.displayName}</p>
              <p className="text-xs text-muted-foreground truncate">@{profile.username}</p>
            </div>
          </Link>
        )}

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:bg-secondary hover:text-destructive transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
