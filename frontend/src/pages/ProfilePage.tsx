import { useState } from 'react';
import { useParams } from '@tanstack/react-router';
import { useGetProfile } from '../hooks/useProfile';
import { useGetPostsByUser } from '../hooks/usePosts';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import FollowButton from '../components/FollowButton';
import FollowerListModal from '../components/FollowerListModal';
import PostDetailModal from '../components/PostDetailModal';
import { Link } from '@tanstack/react-router';
import { Settings, Grid3X3 } from 'lucide-react';

export default function ProfilePage() {
  const { userId } = useParams({ from: '/auth/profile/$userId' });
  const { identity } = useInternetIdentity();
  const { data: profile, isLoading: profileLoading } = useGetProfile(userId);
  const { data: posts, isLoading: postsLoading } = useGetPostsByUser(userId);

  const [followerModal, setFollowerModal] = useState<'followers' | 'following' | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  const myId = identity?.getPrincipal().toString();
  const isOwnProfile = myId === userId;

  if (profileLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-start gap-8 mb-8">
          <Skeleton className="w-24 h-24 rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-3">
            <Skeleton className="w-40 h-5 rounded" />
            <Skeleton className="w-24 h-4 rounded" />
            <Skeleton className="w-64 h-4 rounded" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square" />
          ))}
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="font-display text-2xl text-foreground mb-2">User not found</h2>
        <p className="text-muted-foreground">This profile doesn't exist or hasn't been set up yet.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Profile header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-8">
        <Avatar className="w-24 h-24 border-2 border-border flex-shrink-0">
          <AvatarImage src={profile.avatar} />
          <AvatarFallback className="bg-secondary text-terracotta text-3xl font-display">
            {profile.displayName?.charAt(0)?.toUpperCase() || '?'}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <h1 className="font-display text-2xl text-foreground">{profile.displayName}</h1>
            {isOwnProfile ? (
              <Link to="/settings">
                <Button variant="outline" size="sm" className="rounded-full gap-2">
                  <Settings className="w-4 h-4" />
                  Edit Profile
                </Button>
              </Link>
            ) : (
              <FollowButton targetUserId={userId} />
            )}
          </div>

          <p className="text-muted-foreground text-sm mb-3">@{profile.username}</p>

          {/* Stats */}
          <div className="flex items-center gap-6 mb-3">
            <div className="text-center">
              <p className="font-semibold text-foreground">{posts?.length ?? 0}</p>
              <p className="text-xs text-muted-foreground">posts</p>
            </div>
            <button
              onClick={() => setFollowerModal('followers')}
              className="text-center hover:opacity-70 transition-opacity"
            >
              <p className="font-semibold text-foreground">{profile.followers.toString()}</p>
              <p className="text-xs text-muted-foreground">followers</p>
            </button>
            <button
              onClick={() => setFollowerModal('following')}
              className="text-center hover:opacity-70 transition-opacity"
            >
              <p className="font-semibold text-foreground">{profile.following.toString()}</p>
              <p className="text-xs text-muted-foreground">following</p>
            </button>
          </div>

          {profile.bio && (
            <p className="text-sm text-foreground leading-relaxed max-w-sm">{profile.bio}</p>
          )}
        </div>
      </div>

      {/* Posts grid */}
      <div className="border-t border-border pt-6">
        <div className="flex items-center gap-2 mb-4">
          <Grid3X3 className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Posts</span>
        </div>

        {postsLoading ? (
          <div className="grid grid-cols-3 gap-1">
            {Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} className="aspect-square" />
            ))}
          </div>
        ) : !posts || posts.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-3">
              <Grid3X3 className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground text-sm">
              {isOwnProfile ? 'Share your first photo!' : 'No posts yet'}
            </p>
            {isOwnProfile && (
              <Link to="/create" className="mt-3 inline-block">
                <Button className="bg-terracotta hover:bg-terracotta-dark text-white rounded-full mt-3">
                  Create Post
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1 rounded-xl overflow-hidden">
            {posts
              .slice()
              .sort((a, b) => Number(b.timestamp) - Number(a.timestamp))
              .map((post) => (
                <button
                  key={post.id.toString()}
                  onClick={() => setSelectedPostId(post.id.toString())}
                  className="relative aspect-square overflow-hidden group bg-muted"
                >
                  <img
                    src={post.imageUrl}
                    alt={post.caption || 'Post'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${post.id.toString()}/400/400`;
                    }}
                  />
                  <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="flex items-center gap-3 text-white font-semibold text-xs">
                      <span>❤️ {post.likes.toString()}</span>
                      <span>💬 {post.comments.toString()}</span>
                    </div>
                  </div>
                </button>
              ))}
          </div>
        )}
      </div>

      {/* Modals */}
      {followerModal && (
        <FollowerListModal
          open={true}
          onClose={() => setFollowerModal(null)}
          userId={userId}
          type={followerModal}
        />
      )}
      <PostDetailModal postId={selectedPostId} onClose={() => setSelectedPostId(null)} />
    </div>
  );
}
