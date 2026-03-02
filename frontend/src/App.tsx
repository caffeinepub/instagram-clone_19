import { RouterProvider, createRouter, createRoute, createRootRoute, Outlet, redirect } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import ProfilePage from './pages/ProfilePage';
import PostDetailPage from './pages/PostDetailPage';
import CreatePostPage from './pages/CreatePostPage';
import NotificationsPage from './pages/NotificationsPage';
import EditProfilePage from './pages/EditProfilePage';
import ProfileSetupModal from './components/ProfileSetupModal';
import { useGetCallerUserProfile } from './hooks/useProfile';
import { Toaster } from '@/components/ui/sonner';

// Root route
const rootRoute = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  return (
    <>
      <Outlet />
      <Toaster richColors position="top-right" />
    </>
  );
}

// Landing route
const landingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LandingPage,
});

// Auth layout route
const authLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'auth',
  component: AuthLayout,
});

function AuthLayout() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const isAuthenticated = !!identity;

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <img src="/assets/generated/snapcircle-logo.dim_256x256.png" alt="SnapCircle" className="w-16 h-16 animate-pulse" />
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    window.location.href = '/';
    return null;
  }

  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  return (
    <>
      <Layout>
        <Outlet />
      </Layout>
      {showProfileSetup && <ProfileSetupModal />}
    </>
  );
}

// Authenticated routes
const homeRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: '/home',
  component: HomePage,
});

const exploreRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: '/explore',
  component: ExplorePage,
});

const profileRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: '/profile/$userId',
  component: ProfilePage,
});

const postDetailRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: '/post/$postId',
  component: PostDetailPage,
});

const createPostRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: '/create',
  component: CreatePostPage,
});

const notificationsRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: '/notifications',
  component: NotificationsPage,
});

const editProfileRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: '/settings',
  component: EditProfilePage,
});

const routeTree = rootRoute.addChildren([
  landingRoute,
  authLayoutRoute.addChildren([
    homeRoute,
    exploreRoute,
    profileRoute,
    postDetailRoute,
    createPostRoute,
    notificationsRoute,
    editProfileRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
