# Specification

## Summary
**Goal:** Build SnapCircle, an Instagram-like social photo sharing app with Internet Identity authentication, full social features (posts, likes, comments, follows, feed, explore, notifications), and a warm editorial UI theme.

**Planned changes:**
- Internet Identity authentication with first-login profile creation (username, display name, bio, avatar URL)
- Backend Motoko actor with stable variables storing: user profiles, posts (image URL + caption), follow relationships, likes, comments, and notifications
- Home feed endpoint returning paginated posts (newest first, page size 12) from followed users
- Explore endpoint returning paginated recent posts from all users
- Follow/unfollow system with follower and following counts
- Likes and comments on posts with per-user like tracking and comment authorship
- Notifications for new likes, comments, and followers (max 50 per user, with markAllRead)
- Frontend pages: Landing/Login, Home Feed, Explore, Profile, Single Post modal, Create Post modal, Notifications, Edit Profile
- Post Card component with like toggle, comment icon, author info, and timestamp
- Profile page with 3-column post grid, Follow/Unfollow or Edit Profile button, follower/following count modals
- Responsive layout: bottom navigation bar on mobile, left sidebar on desktop
- Warm editorial theme: cream/off-white backgrounds, charcoal typography, terracotta/amber accents, clean sans-serif fonts, subtle card shadows
- SnapCircle logo displayed in sidebar header (desktop), top bar (mobile), and landing page

**User-visible outcome:** Users can sign up via Internet Identity, create a profile, share photo posts by URL, follow other users, like and comment on posts, browse a personalized home feed and an explore grid, receive notifications for social activity, and view/edit their profile — all within a warm, modern UI.
