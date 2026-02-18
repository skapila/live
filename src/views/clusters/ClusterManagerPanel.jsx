/**
 * @file Cluster manager panel (Master + Slaves selection)
 */

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Radio from '@mui/material/Radio';
import Checkbox from '@mui/material/Checkbox';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import React, { useMemo, useState } from 'react';
import { connect } from 'react-redux';

import { getUAVIdList, getUAVIdToStateMapping } from '~/features/uavs/selectors';
import {
  getActiveCluster,
  getClusterDraftFromState,
} from '~/features/clusters/selectors';
import {
  createOrUpdateActiveCluster,
  dissolveActiveCluster,
} from '~/features/clusters/actions';

const ClusterManagerPanel = ({
  uavIds,
  uavsById,
  activeCluster,
  draft,
  onSubmit,
  onDissolve,
}) => {
  // Pre-fill UI from stored cluster (if exists)
  const [clusterName, setClusterName] = useState(draft?.name || 'Cluster 1');
  const [masterId, setMasterId] = useState(draft?.masterId || '');
  const [slaveSet, setSlaveSet] = useState(() => new Set(draft?.slaveIds || []));

  // Keep list stable
  const items = useMemo(
    () =>
      (uavIds || []).map((id) => ({
        id,
        uav: uavsById?.[id],
      })),
    [uavIds, uavsById]
  );

  const toggleSlave = (id) => {
    setSlaveSet((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const clearSelection = () => {
    setMasterId('');
    setSlaveSet(new Set());
  };

  const handleSelectMaster = (id) => {
    setMasterId(id);
    // Ensure master is not inside slaves
    setSlaveSet((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleSubmit = () => {
    const slaveIds = Array.from(slaveSet).filter((id) => id !== masterId);
    onSubmit({
      name: clusterName?.trim() || 'Cluster 1',
      masterId,
      slaveIds,
    });
  };

  const canSubmit = masterId && slaveSet.size > 0;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: 1.5 }}>
        <Typography variant='h6'>Clusters</Typography>
        <Typography variant='body2' color='text.secondary'>
          Pick one master + multiple slaves. Submit stores initial offsets.
        </Typography>

        <Box sx={{ mt: 1.5, display: 'flex', gap: 1 }}>
          <TextField
            size='small'
            fullWidth
            label='Cluster name'
            value={clusterName}
            onChange={(e) => setClusterName(e.target.value)}
          />
        </Box>

        <Box sx={{ mt: 1.25, display: 'flex', gap: 1 }}>
          <Button
            variant='contained'
            onClick={handleSubmit}
            disabled={!canSubmit}
          >
            Create / Update
          </Button>
          <Button variant='outlined' onClick={clearSelection}>
            Clear
          </Button>
          <Button
            variant='text'
            color='error'
            onClick={onDissolve}
            disabled={!activeCluster}
          >
            Dissolve
          </Button>
        </Box>
      </Box>

      <Divider />

      <Box sx={{ flex: 1, overflow: 'auto' }}>
        <List dense disablePadding>
          {items.map(({ id, uav }) => {
            const selectedAsMaster = id === masterId;
            const selectedAsSlave = slaveSet.has(id);

            return (
              <ListItemButton
                key={id}
                onClick={() => toggleSlave(id)}
                className={
                  selectedAsMaster || selectedAsSlave
                    ? 'selected-list-item'
                    : undefined
                }
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  <Radio
                    edge='start'
                    checked={selectedAsMaster}
                    onChange={() => handleSelectMaster(id)}
                    onClick={(e) => e.stopPropagation()}
                    size='small'
                  />
                </ListItemIcon>

                <ListItemText
                  primary={id}
                  secondary={
                    uav?.active ? 'Active' : uav ? 'Inactive' : 'Unknown'
                  }
                />

                <FormControlLabel
                  control={
                    <Checkbox
                      edge='end'
                      checked={selectedAsSlave}
                      onChange={() => toggleSlave(id)}
                      onClick={(e) => e.stopPropagation()}
                      size='small'
                    />
                  }
                  label=''
                />
              </ListItemButton>
            );
          })}
        </List>
      </Box>
    </Box>
  );
};

export default connect(
  (state) => ({
    uavIds: getUAVIdList(state),
    uavsById: getUAVIdToStateMapping(state),
    activeCluster: getActiveCluster(state),
    draft: getClusterDraftFromState(state),
  }),
  {
    onSubmit: createOrUpdateActiveCluster,
    onDissolve: dissolveActiveCluster,
  }
)(ClusterManagerPanel);
