import { Link } from '@tanstack/react-router';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGetFollowers, useGetFollowing } from '../hooks/useFollow';
import { useGetProfile } from '../hooks/useProfile';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import FollowButton from './FollowButton';
import type { UserId } from '../backend';

interface FollowerListModalProps {
  open: boolean;
  onClose: () => void;
  userId: string;
  type: 'followers' | 'following';
}

function UserListItem({ userId, onClose }: { userId: UserId; onClose: () => void }) {
  const { identity } = useInternetIdentity();
  const { data: profile } = useGetProfile(userId.toString());
  const myId = identity?.getPrincipal().toString();
  const isMe = userId.toString() === myId;

  if (!profile) return null;

  return (
    <div className="flex items-center justify-between py-3 px-1">
      <Link
        to="/profile/$userId"
        params={{ userId: userId.toString() }}
        onClick={onClose}
        className="flex items-center gap-3 hover:opacity-80 transition-opacity flex-1 min-w-0"
      >
        <Avatar className="w-10 h-10 border border-border flex-shrink-0">
          <AvatarImage src={profile.avatar} />
          <AvatarFallback className="bg-secondary text-terracotta text-sm font-medium">
            {profile.displayName?.charAt(0)?.toUpperCase() || '?'}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">{profile.displayName}</p>
          <p className="text-xs text-muted-foreground truncate">@{profile.username}</p>
        </div>
      </Link>
      {!isMe && (
        <FollowButton targetUserId={userId.toString()} className="ml-3 text-xs px-4 h-8" />
      )}
    </div>
  );
}

export default function FollowerListModal({ open, onClose, userId, type }: FollowerListModalProps) {
  const { data: followers } = useGetFollowers(type === 'followers' ? userId : undefined);
  const { data: following } = useGetFollowing(type === 'following' ? userId : undefined);

  const users = type === 'followers' ? followers : following;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="capitalize">{type}</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-80">
          {!users || users.length === 0 ? (
            <p className="text-center text-muted-foreground py-8 text-sm">
              {type === 'followers' ? 'No followers yet' : 'Not following anyone yet'}
            </p>
          ) : (
            <div className="divide-y divide-border">
              {users.map((uid) => (
                <UserListItem key={uid.toString()} userId={uid} onClose={onClose} />
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
