import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { nanoid } from 'nanoid';

import type { Cluster } from './types';

export type ClustersState = {
  clusters: Record<string, Cluster>;
  uavToCluster: Record<string, string>;
  activeClusterId: string | null;
};

const initialState: ClustersState = {
  clusters: {},
  uavToCluster: {},
  activeClusterId: null,
};

type UpsertClusterPayload = Omit<Cluster, 'id'> & { id?: string };

function rebuildUavToCluster(clusters: Record<string, Cluster>) {
  const map: Record<string, string> = {};
  for (const [clusterId, c] of Object.entries(clusters)) {
    if (c.masterId) map[c.masterId] = clusterId;
    for (const sid of c.slaveIds) map[sid] = clusterId;
  }
  return map;
}

const slice = createSlice({
  name: 'clusters',
  initialState,
  reducers: {
    upsertCluster: (state, action: PayloadAction<UpsertClusterPayload>) => {
      const id = action.payload.id ?? nanoid();
      const cluster: Cluster = {
        id,
        name: action.payload.name,
        masterId: action.payload.masterId,
        slaveIds: action.payload.slaveIds,
        offsets: action.payload.offsets,
      };

      state.clusters[id] = cluster;
      state.uavToCluster = rebuildUavToCluster(state.clusters);
      state.activeClusterId = id;
    },

    dissolveActiveCluster: (state) => {
      const id = state.activeClusterId;
      if (!id) return;
      delete state.clusters[id];
      state.uavToCluster = rebuildUavToCluster(state.clusters);
      state.activeClusterId = null;
    },

    setActiveClusterId: (state, action: PayloadAction<string | null>) => {
      state.activeClusterId = action.payload;
    },
  },
});

export const { upsertCluster, dissolveActiveCluster, setActiveClusterId } =
  slice.actions;

export default slice.reducer;
