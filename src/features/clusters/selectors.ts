import type { RootState } from '~/store/reducers';

export const getClustersState = (state: RootState) => state.clusters;

export const getActiveCluster = (state: RootState) => {
  const { clusters, activeClusterId } = getClustersState(state);
  return activeClusterId ? clusters[activeClusterId] : null;
};

export const getClusterDraftFromState = (state: RootState) => {
  const active = getActiveCluster(state);
  if (!active) return null;
  return {
    name: active.name,
    masterId: active.masterId,
    slaveIds: active.slaveIds,
  };
};
