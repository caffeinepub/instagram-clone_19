import { useNavigate } from '@tanstack/react-router';

export default function MobileHeader() {
  return (
    <header className="lg:hidden sticky top-0 z-40 bg-card border-b border-border px-4 py-3 flex items-center justify-center">
      <button
        onClick={() => window.location.href = '/home'}
        className="flex items-center gap-2"
      >
        <img
          src="/assets/generated/snapcircle-logo.dim_256x256.png"
          alt="SnapCircle"
          className="w-8 h-8 rounded-full object-cover"
        />
        <span className="font-display text-lg text-foreground">SnapCircle</span>
      </button>
    </header>
  );
}
