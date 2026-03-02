import { useGetNotifications, useMarkAllRead } from '../hooks/useNotifications';
import { useGetProfile } from '../hooks/useProfile';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Bell, Heart, MessageCircle, UserPlus, CheckCheck } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { NotificationType } from '../backend';
import { cn } from '@/lib/utils';
import type { Notification } from '../backend';

function NotificationIcon({ type }: { type: NotificationType }) {
  if (type === NotificationType.like) return <Heart className="w-4 h-4 text-destructive fill-destructive" />;
  if (type === NotificationType.comment) return <MessageCircle className="w-4 h-4 text-terracotta" />;
  return <UserPlus className="w-4 h-4 text-amber" />;
}

function NotificationItem({ notification }: { notification: Notification }) {
  const timeAgo = formatDistanceToNow(new Date(Number(notification.timestamp) / 1_000_000), { addSuffix: true });

  return (
    <div className={cn(
      'flex items-start gap-4 p-4 rounded-xl transition-colors',
      !notification.read ? 'bg-secondary/60' : 'hover:bg-secondary/30'
    )}>
      <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
        <NotificationIcon type={notification.type} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground leading-relaxed">{notification.content}</p>
        <p className="text-xs text-muted-foreground mt-1">{timeAgo}</p>
      </div>
      {!notification.read && (
        <div className="w-2 h-2 rounded-full bg-terracotta flex-shrink-0 mt-2" />
      )}
    </div>
  );
}

export default function NotificationsPage() {
  const { data: notifications, isLoading } = useGetNotifications();
  const markAllRead = useMarkAllRead();

  const unreadCount = notifications?.filter(n => !n.read).length ?? 0;

  const handleMarkAllRead = async () => {
    await markAllRead.mutateAsync();
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Bell className="w-6 h-6 text-terracotta" />
          <h1 className="font-display text-2xl text-foreground">Notifications</h1>
          {unreadCount > 0 && (
            <span className="bg-terracotta text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleMarkAllRead}
            disabled={markAllRead.isPending}
            className="text-muted-foreground hover:text-foreground gap-2 rounded-full"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all read
          </Button>
        )}
      </div>

      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-start gap-4 p-4">
              <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="w-3/4 h-3 rounded" />
                <Skeleton className="w-1/4 h-2 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && (!notifications || notifications.length === 0) && (
        <div className="text-center py-20">
          <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
            <Bell className="w-10 h-10 text-muted-foreground" />
          </div>
          <h2 className="font-display text-xl text-foreground mb-2">All caught up!</h2>
          <p className="text-muted-foreground text-sm">You have no notifications yet.</p>
        </div>
      )}

      {!isLoading && notifications && notifications.length > 0 && (
        <div className="space-y-1">
          {notifications
            .slice()
            .sort((a, b) => Number(b.timestamp) - Number(a.timestamp))
            .map((notification) => (
              <NotificationItem key={notification.id.toString()} notification={notification} />
            ))}
        </div>
      )}
    </div>
  );
}
