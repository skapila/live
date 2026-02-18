import type { AppThunk } from "~/store/reducers";
import { getCurrentGPSPositionByUavId } from "~/features/uavs/selectors";
import { isGPSPositionValid } from "~/model/geography";

import { metersOffsetBetween } from "./geo";
import {
  dissolveActiveCluster as dissolve,
  upsertCluster,
} from "./slice";

import {
  sendClusterUpsert,
  sendClusterDissolve,
} from "~/utils/messaging";

type ClusterUpsertArgs = {
  name: string;
  masterId: string;
  slaveIds: string[];
};

export const createOrUpdateActiveCluster =
  ({ name, masterId, slaveIds }: ClusterUpsertArgs): AppThunk =>
  async (dispatch, getState) => {
    const state = getState();

    const masterPos = getCurrentGPSPositionByUavId(state, masterId);
    if (!isGPSPositionValid(masterPos)) {
      return;
    }

    const offsets: Record<string, { east: number; north: number }> = {};

    for (const sid of slaveIds) {
      if (sid === masterId) continue;

      const pos = getCurrentGPSPositionByUavId(state, sid);
      if (!isGPSPositionValid(pos)) continue;

      offsets[sid] = metersOffsetBetween(masterPos, pos);
    }

    const cluster = {
      name,
      masterId,
      slaveIds: slaveIds.filter((x) => x !== masterId),
      offsets,
    };

    // Optimistic local update
    dispatch(upsertCluster(cluster));

    try {
      await sendClusterUpsert(cluster);
    } catch (error) {
      // Rollback local state if server sync fails
      dispatch(dissolve());
      console.error("Cluster upsert failed:", error);
    }
  };

export const dissolveActiveCluster =
  (): AppThunk =>
  async (dispatch, getState) => {
    const state = getState();
    const activeName: string | undefined =
      (state as any)?.clusters?.active?.name;

    // Optimistic local removal
    dispatch(dissolve());

    try {
      if (activeName) {
        await sendClusterDissolve(activeName);
      }
    } catch (error) {
      console.error("Cluster dissolve failed:", error);
    }
  };
