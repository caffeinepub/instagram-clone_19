import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useEffect } from 'react';
import { Camera, Heart, Users, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  const { login, loginStatus, identity, isInitializing } = useInternetIdentity();

  useEffect(() => {
    if (identity) {
      window.location.href = '/home';
    }
  }, [identity]);

  const isLoggingIn = loginStatus === 'logging-in';

  const features = [
    { icon: Camera, title: 'Share Moments', desc: 'Post your favorite photos and tell your story' },
    { icon: Heart, title: 'Connect & Like', desc: 'Engage with posts from people you follow' },
    { icon: Users, title: 'Build Community', desc: 'Follow friends and discover new creators' },
    { icon: Compass, title: 'Explore', desc: 'Discover beautiful content from around the world' },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div className="flex items-center gap-3">
          <img
            src="/assets/generated/snapcircle-logo.dim_256x256.png"
            alt="SnapCircle"
            className="w-10 h-10 rounded-full object-cover"
          />
          <span className="font-display text-xl text-foreground">SnapCircle</span>
        </div>
        <Button
          onClick={login}
          disabled={isLoggingIn || isInitializing}
          className="bg-terracotta hover:bg-terracotta-dark text-white rounded-full px-6"
        >
          {isLoggingIn ? 'Signing in...' : 'Sign In'}
        </Button>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8 flex justify-center">
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-secondary flex items-center justify-center shadow-card">
                <img
                  src="/assets/generated/snapcircle-logo.dim_256x256.png"
                  alt="SnapCircle"
                  className="w-28 h-28 rounded-full object-cover"
                />
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-terracotta rounded-full flex items-center justify-center shadow-md">
                <Camera className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>

          <h1 className="font-display text-5xl md:text-6xl text-foreground mb-4 leading-tight">
            Share your world<br />
            <span className="text-terracotta italic">beautifully.</span>
          </h1>

          <p className="text-muted-foreground text-lg mb-10 max-w-md mx-auto leading-relaxed">
            SnapCircle is a warm, intimate space to share photos, connect with friends, and discover inspiring content.
          </p>

          <Button
            onClick={login}
            disabled={isLoggingIn || isInitializing}
            size="lg"
            className="bg-terracotta hover:bg-terracotta-dark text-white rounded-full px-10 py-6 text-base font-medium shadow-card transition-all hover:shadow-card-hover"
          >
            {isLoggingIn ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Signing in...
              </span>
            ) : (
              'Get Started — It\'s Free'
            )}
          </Button>

          <p className="text-muted-foreground text-sm mt-4">
            Powered by Internet Identity — secure, private, no passwords
          </p>
        </div>

        {/* Features */}
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl w-full">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex flex-col items-center text-center gap-3 p-4">
              <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center">
                <Icon className="w-6 h-6 text-terracotta" />
              </div>
              <h3 className="font-medium text-foreground text-sm">{title}</h3>
              <p className="text-muted-foreground text-xs leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6 px-6 text-center">
        <p className="text-muted-foreground text-sm">
          © {new Date().getFullYear()} SnapCircle. Built with{' '}
          <Heart className="inline w-3.5 h-3.5 text-terracotta fill-terracotta" />{' '}
          using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-terracotta hover:underline font-medium"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
