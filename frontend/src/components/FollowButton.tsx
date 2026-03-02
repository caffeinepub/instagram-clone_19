import { Button } from '@/components/ui/button';
import { useFollowUser, useUnfollowUser, useIsFollowing } from '../hooks/useFollow';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface FollowButtonProps {
  targetUserId: string;
  className?: string;
}

export default function FollowButton({ targetUserId, className }: FollowButtonProps) {
  const { identity } = useInternetIdentity();
  const myId = identity?.getPrincipal().toString();
  const { data: isFollowing, isLoading } = useIsFollowing(myId, targetUserId);
  const followUser = useFollowUser();
  const unfollowUser = useUnfollowUser();

  const handleToggle = async () => {
    try {
      if (isFollowing) {
        await unfollowUser.mutateAsync(targetUserId);
        toast.success('Unfollowed');
      } else {
        await followUser.mutateAsync(targetUserId);
        toast.success('Following!');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Action failed');
    }
  };

  const isPending = followUser.isPending || unfollowUser.isPending;

  return (
    <Button
      onClick={handleToggle}
      disabled={isPending || isLoading}
      variant={isFollowing ? 'outline' : 'default'}
      className={cn(
        'rounded-full px-6 font-medium transition-all',
        !isFollowing && 'bg-terracotta hover:bg-terracotta-dark text-white border-0',
        className
      )}
    >
      {isPending ? (
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 border-2 border-current/30 border-t-current rounded-full animate-spin" />
          {isFollowing ? 'Unfollowing...' : 'Following...'}
        </span>
      ) : isFollowing ? 'Unfollow' : 'Follow'}
    </Button>
  );
}
