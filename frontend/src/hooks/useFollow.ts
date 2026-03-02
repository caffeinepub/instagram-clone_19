import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserId } from '../backend';
import { Principal } from '@dfinity/principal';

export function useFollowUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (targetId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.followUser(Principal.fromText(targetId));
    },
    onSuccess: (_, targetId) => {
      queryClient.invalidateQueries({ queryKey: ['isFollowing'] });
      queryClient.invalidateQueries({ queryKey: ['followers', targetId] });
      queryClient.invalidateQueries({ queryKey: ['following'] });
      queryClient.invalidateQueries({ queryKey: ['profile', targetId] });
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useUnfollowUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (targetId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.unfollowUser(Principal.fromText(targetId));
    },
    onSuccess: (_, targetId) => {
      queryClient.invalidateQueries({ queryKey: ['isFollowing'] });
      queryClient.invalidateQueries({ queryKey: ['followers', targetId] });
      queryClient.invalidateQueries({ queryKey: ['following'] });
      queryClient.invalidateQueries({ queryKey: ['profile', targetId] });
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useGetFollowers(userId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserId[]>({
    queryKey: ['followers', userId],
    queryFn: async () => {
      if (!actor || !userId) return [];
      return actor.getFollowers(Principal.fromText(userId));
    },
    enabled: !!actor && !actorFetching && !!userId,
  });
}

export function useGetFollowing(userId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserId[]>({
    queryKey: ['following', userId],
    queryFn: async () => {
      if (!actor || !userId) return [];
      return actor.getFollowing(Principal.fromText(userId));
    },
    enabled: !!actor && !actorFetching && !!userId,
  });
}

export function useIsFollowing(followerId: string | undefined, targetId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isFollowing', followerId, targetId],
    queryFn: async () => {
      if (!actor || !followerId || !targetId) return false;
      return actor.isFollowing(Principal.fromText(followerId), Principal.fromText(targetId));
    },
    enabled: !!actor && !actorFetching && !!followerId && !!targetId,
  });
}
