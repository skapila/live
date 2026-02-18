export type ClusterOffset = { east: number; north: number };

export type Cluster = {
  id: string;
  name: string;
  masterId: string;
  slaveIds: string[];
  offsets: Record<string, ClusterOffset>; // slaveId -> offset from master at creation time
};
