import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useSaveCallerUserProfile } from '../hooks/useProfile';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Camera, User } from 'lucide-react';
import { toast } from 'sonner';
import type { UserProfile } from '../backend';

export default function ProfileSetupModal() {
  const { identity } = useInternetIdentity();
  const saveProfile = useSaveCallerUserProfile();

  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identity) return;

    if (!username.trim() || !displayName.trim()) {
      toast.error('Username and display name are required');
      return;
    }

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      toast.error('Username must be 3-20 characters, letters, numbers, and underscores only');
      return;
    }

    const profile: UserProfile = {
      id: identity.getPrincipal(),
      username: username.trim().toLowerCase(),
      displayName: displayName.trim(),
      bio: bio.trim(),
      avatar: avatar.trim(),
      followers: BigInt(0),
      following: BigInt(0),
      posts: new BigUint64Array(0),
    };

    try {
      await saveProfile.mutateAsync(profile);
      toast.success('Profile created! Welcome to SnapCircle 🎉');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create profile');
    }
  };

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <div className="flex justify-center mb-2">
            <img src="/assets/generated/snapcircle-logo.dim_256x256.png" alt="SnapCircle" className="w-12 h-12 rounded-full" />
          </div>
          <DialogTitle className="text-center font-display text-2xl">Welcome to SnapCircle!</DialogTitle>
          <DialogDescription className="text-center">
            Set up your profile to get started. You can always update this later.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Avatar preview */}
          <div className="flex justify-center">
            <div className="relative">
              <Avatar className="w-20 h-20 border-2 border-border">
                <AvatarImage src={avatar} />
                <AvatarFallback className="bg-secondary text-terracotta">
                  <User className="w-8 h-8" />
                </AvatarFallback>
              </Avatar>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="avatar">Avatar URL (optional)</Label>
            <Input
              id="avatar"
              placeholder="https://example.com/your-photo.jpg"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              className="rounded-lg"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="username">Username <span className="text-destructive">*</span></Label>
            <Input
              id="username"
              placeholder="your_username"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              maxLength={20}
              required
              className="rounded-lg"
            />
            <p className="text-xs text-muted-foreground">3-20 characters, letters, numbers, underscores</p>
          </div>

          <div className="space-y-1">
            <Label htmlFor="displayName">Display Name <span className="text-destructive">*</span></Label>
            <Input
              id="displayName"
              placeholder="Your Name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={50}
              required
              className="rounded-lg"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="bio">Bio (optional)</Label>
            <Textarea
              id="bio"
              placeholder="Tell us a little about yourself..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={150}
              rows={3}
              className="rounded-lg resize-none"
            />
            <p className="text-xs text-muted-foreground text-right">{bio.length}/150</p>
          </div>

          <Button
            type="submit"
            disabled={saveProfile.isPending}
            className="w-full bg-terracotta hover:bg-terracotta-dark text-white rounded-full"
          >
            {saveProfile.isPending ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating profile...
              </span>
            ) : (
              'Create Profile'
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
