import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type UserId = Principal;
export type CommentId = bigint;
export interface Comment {
    id: CommentId;
    text: string;
    author: UserId;
    timestamp: bigint;
    postId: PostId;
}
export interface Post {
    id: PostId;
    likedBy: Array<UserId>;
    author: UserId;
    likes: bigint;
    imageUrl: string;
    timestamp: bigint;
    caption?: string;
    comments: bigint;
}
export type NotificationId = bigint;
export type PostId = bigint;
export interface Notification {
    id: NotificationId;
    content: string;
    read: boolean;
    type: NotificationType;
    user: UserId;
    timestamp: bigint;
}
export interface UserProfile {
    id: UserId;
    bio: string;
    username: string;
    displayName: string;
    posts: BigUint64Array;
    followers: bigint;
    following: bigint;
    avatar: string;
}
export enum NotificationType {
    like = "like",
    comment = "comment",
    follow = "follow"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComment(postId: PostId, text: string): Promise<CommentId>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createPost(imageUrl: string, caption: string | null): Promise<PostId>;
    createProfile(username: string, displayName: string, bio: string, avatar: string): Promise<void>;
    deleteComment(commentId: CommentId): Promise<void>;
    deletePost(postId: PostId): Promise<void>;
    followUser(target: UserId): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getComments(postId: PostId): Promise<Array<Comment>>;
    getExplore(page: bigint): Promise<Array<Post>>;
    getFollowers(userId: UserId): Promise<Array<UserId>>;
    getFollowing(userId: UserId): Promise<Array<UserId>>;
    getHomeFeed(page: bigint): Promise<Array<Post>>;
    getNotifications(): Promise<Array<Notification>>;
    getPost(postId: PostId): Promise<Post | null>;
    getPostsByUser(userId: UserId): Promise<Array<Post>>;
    getProfile(userId: UserId): Promise<UserProfile | null>;
    getUserProfile(userId: UserId): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isFollowing(follower: UserId, target: UserId): Promise<boolean>;
    likePost(postId: PostId): Promise<void>;
    markAllRead(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    unfollowUser(target: UserId): Promise<void>;
    unlikePost(postId: PostId): Promise<void>;
    updateProfile(displayName: string, bio: string, avatar: string): Promise<void>;
}
