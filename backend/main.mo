import Map "mo:core/Map";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Nat32 "mo:core/Nat32";
import Nat64 "mo:core/Nat64";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Int "mo:core/Int";

actor {
  type UserId = Principal;
  type PostId = Nat64;
  type CommentId = Nat64;
  type NotificationId = Nat64;

  public type UserProfile = {
    id : UserId;
    username : Text;
    displayName : Text;
    bio : Text;
    avatar : Text;
    followers : Nat;
    following : Nat;
    posts : [PostId];
  };

  public type Post = {
    id : PostId;
    author : UserId;
    imageUrl : Text;
    caption : ?Text;
    timestamp : Int;
    likes : Nat;
    comments : Nat;
    likedBy : [UserId];
  };

  public type Comment = {
    id : CommentId;
    author : UserId;
    postId : PostId;
    text : Text;
    timestamp : Int;
  };

  public type Notification = {
    id : NotificationId;
    user : UserId;
    type_ : NotificationType;
    content : Text;
    timestamp : Int;
    read : Bool;
  };

  public type NotificationType = {
    #like;
    #comment;
    #follow;
  };

  module Notification {
    public func compare(a : Notification, b : Notification) : Order.Order {
      Int.compare(b.timestamp, a.timestamp);
    };
  };

  module Post {
    public func compare(a : Post, b : Post) : Order.Order {
      Int.compare(b.timestamp, a.timestamp);
    };
  };

  // Storage
  let userProfiles = Map.empty<UserId, UserProfile>();
  let posts = Map.empty<PostId, Post>();
  let comments = Map.empty<CommentId, Comment>();
  let followers = Map.empty<UserId, List.List<UserId>>();
  let notifications = Map.empty<UserId, List.List<Notification>>();

  var nextPostId : PostId = 1;
  var nextCommentId : CommentId = 1;
  var nextNotificationId : NotificationId = 1;

  // Authentication
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ── Required profile interface (frontend contract) ──────────────────────────

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get their profile");
    };
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    if (profile.bio.size() > 150) { Runtime.trap("Bio must be 150 characters or less") };
    userProfiles.add(caller, { profile with id = caller });
  };

  public query ({ caller }) func getUserProfile(userId : UserId) : async ?UserProfile {
    // Public: anyone can view a user profile
    userProfiles.get(userId);
  };

  // ── Profile CRUD ─────────────────────────────────────────────────────────────

  public shared ({ caller }) func createProfile(username : Text, displayName : Text, bio : Text, avatar : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create profiles");
    };
    if (bio.size() > 150) { Runtime.trap("Bio must be 150 characters or less") };
    let profile : UserProfile = {
      id = caller;
      username;
      displayName;
      bio;
      avatar;
      followers = 0;
      following = 0;
      posts = [];
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getProfile(userId : UserId) : async ?UserProfile {
    // Public: anyone can view a user profile
    userProfiles.get(userId);
  };

  public shared ({ caller }) func updateProfile(displayName : Text, bio : Text, avatar : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };
    if (bio.size() > 150) { Runtime.trap("Bio must be 150 characters or less") };
    let existing = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("Profile does not exist") };
      case (?profile) { profile };
    };
    let updated : UserProfile = {
      existing with
      displayName;
      bio;
      avatar;
    };
    userProfiles.add(caller, updated);
  };

  // ── Posts ────────────────────────────────────────────────────────────────────

  public shared ({ caller }) func createPost(imageUrl : Text, caption : ?Text) : async PostId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };
    if (caption.isSome() and caption.unwrap().size() > 2200) {
      Runtime.trap("Caption must be 2200 characters or less");
    };
    let postId = nextPostId;
    nextPostId += 1;
    let post : Post = {
      id = postId;
      author = caller;
      imageUrl;
      caption;
      timestamp = Time.now();
      likes = 0;
      comments = 0;
      likedBy = [];
    };
    posts.add(postId, post);
    postId;
  };

  public shared ({ caller }) func deletePost(postId : PostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete posts");
    };
    let post = switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post does not exist") };
      case (?p) { p };
    };
    if (post.author != caller) { Runtime.trap("Unauthorized: You can only delete your own posts") };
    posts.remove(postId);
  };

  public query ({ caller }) func getPost(postId : PostId) : async ?Post {
    // Public: anyone can view a post
    posts.get(postId);
  };

  public query ({ caller }) func getPostsByUser(userId : UserId) : async [Post] {
    // Public: anyone can view posts by a user
    posts.values().toArray().filter(func(p) { p.author == userId });
  };

  // ── Follow System ────────────────────────────────────────────────────────────

  public shared ({ caller }) func followUser(target : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can follow others");
    };
    if (caller == target) { Runtime.trap("Cannot follow yourself") };
    let existingFollowers = switch (followers.get(target)) {
      case (null) { List.empty<UserId>() };
      case (?list) { list };
    };
    if (existingFollowers.any(func(id) { id == caller })) {
      Runtime.trap("Already following");
    };
    existingFollowers.add(caller);
    followers.add(target, existingFollowers);
    updateFollowerCounts(caller, target, true);
    addNotification(target, #follow, "You have a new follower");
  };

  public shared ({ caller }) func unfollowUser(target : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unfollow others");
    };
    let existingFollowers = switch (followers.get(target)) {
      case (null) { Runtime.trap("Not following") };
      case (?list) { list };
    };
    if (not existingFollowers.any(func(id) { id == caller })) {
      Runtime.trap("Not following");
    };
    let filtered = existingFollowers.filter(func(id) { id != caller });
    followers.add(target, filtered);
    updateFollowerCounts(caller, target, false);
  };

  func updateFollowerCounts(follower : UserId, following : UserId, inc : Bool) {
    let followerProfile = switch (userProfiles.get(follower)) {
      case (null) { return };
      case (?p) { p };
    };
    let followingProfile = switch (userProfiles.get(following)) {
      case (null) { return };
      case (?p) { p };
    };
    userProfiles.add(follower, {
      followerProfile with
      following = if (inc) { followerProfile.following + 1 } else {
        if (followerProfile.following > 0) { followerProfile.following - 1 } else { 0 };
      };
    });
    userProfiles.add(following, {
      followingProfile with
      followers = if (inc) { followingProfile.followers + 1 } else {
        if (followingProfile.followers > 0) { followingProfile.followers - 1 } else { 0 };
      };
    });
  };

  public query ({ caller }) func getFollowers(userId : UserId) : async [UserId] {
    // Public: anyone can view followers
    switch (followers.get(userId)) {
      case (null) { [] };
      case (?list) { list.toArray() };
    };
  };

  public query ({ caller }) func getFollowing(userId : UserId) : async [UserId] {
    // Public: anyone can view following list
    // Collect all users that userId appears in their followers list
    var result = List.empty<UserId>();
    for ((targetId, followerList) in followers.entries()) {
      if (followerList.any(func(id) { id == userId })) {
        result.add(targetId);
      };
    };
    result.toArray();
  };

  public query ({ caller }) func isFollowing(follower : UserId, target : UserId) : async Bool {
    // Public: anyone can check follow status
    switch (followers.get(target)) {
      case (null) { false };
      case (?list) { list.any(func(id) { id == follower }) };
    };
  };

  // ── Likes & Comments ─────────────────────────────────────────────────────────

  public shared ({ caller }) func likePost(postId : PostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like posts");
    };
    let post = switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post does not exist") };
      case (?p) { p };
    };
    if (post.likedBy.any(func(id) { id == caller })) {
      Runtime.trap("Already liked");
    };
    posts.add(postId, {
      post with
      likes = post.likes + 1;
      likedBy = post.likedBy.concat([caller]);
    });
    if (post.author != caller) {
      addNotification(post.author, #like, "Someone liked your post");
    };
  };

  public shared ({ caller }) func unlikePost(postId : PostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unlike posts");
    };
    let post = switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post does not exist") };
      case (?p) { p };
    };
    if (not post.likedBy.any(func(id) { id == caller })) {
      Runtime.trap("Not liked");
    };
    let newLikedBy = post.likedBy.filter(func(id) { id != caller });
    posts.add(postId, {
      post with
      likes = if (post.likes > 0) { post.likes - 1 } else { 0 };
      likedBy = newLikedBy;
    });
  };

  public shared ({ caller }) func addComment(postId : PostId, text : Text) : async CommentId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add comments");
    };
    if (text.size() > 300) {
      Runtime.trap("Comment must be 300 characters or less");
    };
    let post = switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post does not exist") };
      case (?p) { p };
    };
    let commentId = nextCommentId;
    nextCommentId += 1;
    let comment : Comment = {
      id = commentId;
      author = caller;
      postId;
      text;
      timestamp = Time.now();
    };
    comments.add(commentId, comment);
    posts.add(postId, { post with comments = post.comments + 1 });
    if (post.author != caller) {
      addNotification(post.author, #comment, "Someone commented on your post");
    };
    commentId;
  };

  public shared ({ caller }) func deleteComment(commentId : CommentId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete comments");
    };
    let comment = switch (comments.get(commentId)) {
      case (null) { Runtime.trap("Comment does not exist") };
      case (?c) { c };
    };
    if (comment.author != caller) {
      Runtime.trap("Unauthorized: You can only delete your own comments");
    };
    comments.remove(commentId);
    let post = switch (posts.get(comment.postId)) {
      case (null) { return };
      case (?p) { p };
    };
    posts.add(comment.postId, {
      post with
      comments = if (post.comments > 0) { post.comments - 1 } else { 0 };
    });
  };

  public query ({ caller }) func getComments(postId : PostId) : async [Comment] {
    // Public: anyone can view comments
    comments.values().toArray().filter(func(c) { c.postId == postId });
  };

  // ── Feed & Explore ───────────────────────────────────────────────────────────

  public query ({ caller }) func getHomeFeed(page : Nat) : async [Post] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their home feed");
    };
    // Collect principals that caller follows
    var followingList = List.empty<UserId>();
    for ((targetId, followerList) in followers.entries()) {
      if (followerList.any(func(id) { id == caller })) {
        followingList.add(targetId);
      };
    };
    let followingArr = followingList.toArray();
    // Filter posts by followed users
    let feedPosts = posts.values().toArray().filter(func(p) {
      followingArr.any(func(uid) { uid == p.author });
    });
    let sorted = feedPosts.sort();
    let pageSize = 12;
    let start = page * pageSize;
    let end = if (start + pageSize > sorted.size()) { sorted.size() } else { start + pageSize };
    if (start >= sorted.size()) { return [] };
    sorted.sliceToArray(start, end);
  };

  public query ({ caller }) func getExplore(page : Nat) : async [Post] {
    // Public: anyone can browse explore
    let allPosts = posts.values().toArray();
    let sorted = allPosts.sort();
    let pageSize = 12;
    let start = page * pageSize;
    let end = if (start + pageSize > sorted.size()) { sorted.size() } else { start + pageSize };
    if (start >= sorted.size()) { return [] };
    sorted.sliceToArray(start, end);
  };

  // ── Notifications ────────────────────────────────────────────────────────────

  func addNotification(user : UserId, type_ : NotificationType, content : Text) {
    let notifId = nextNotificationId;
    nextNotificationId += 1;
    let notif : Notification = {
      id = notifId;
      user;
      type_;
      content;
      timestamp = Time.now();
      read = false;
    };
    let existing = switch (notifications.get(user)) {
      case (null) { List.empty<Notification>() };
      case (?list) { list };
    };
    existing.add(notif);
    // Keep only the 50 most recent
    let arr = existing.toArray();
    let sorted = arr.sort();
    let trimmed = if (sorted.size() > 50) { sorted.sliceToArray(0, 50) } else { sorted };
    let newList = List.empty<Notification>();
    for (n in trimmed.vals()) { newList.add(n) };
    notifications.add(user, newList);
  };

  public query ({ caller }) func getNotifications() : async [Notification] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view notifications");
    };
    switch (notifications.get(caller)) {
      case (null) { [] };
      case (?list) { list.toArray() };
    };
  };

  public shared ({ caller }) func markAllRead() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark notifications as read");
    };
    let userNotifications = switch (notifications.get(caller)) {
      case (null) { return };
      case (?list) { list };
    };
    let mapped = userNotifications.map<Notification, Notification>(
      func(n) { { n with read = true } }
    );
    notifications.add(caller, mapped);
  };
};
