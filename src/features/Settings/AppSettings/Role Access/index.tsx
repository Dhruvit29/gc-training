import React, { useEffect, useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  Paper,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import {
  getFeatureRoles,
  saveFeatureRoles,
} from '../../../../api/settings/featureRolesApi';
import { Feature, FeatureRole } from '../../types';
import { GcDialog } from '../../../../common/util/dialogUtil';

// ---------------------------------------------------------------------------
// RoleItem
// ---------------------------------------------------------------------------

interface RoleItemProps {
  roleName: string;
  featureCount: number;
  selected: boolean;
  onClick: () => void;
}

const RoleItem: React.FC<RoleItemProps> = ({ roleName, featureCount, selected, onClick }) => {
  const theme = useTheme();
  return (
    <ListItemButton
      selected={selected}
      onClick={onClick}
      sx={{
        borderRadius: 1,
        mb: 0.25,
        py: 0.75,
        px: 1.25,
        borderLeft: `3px solid ${selected ? theme.palette.secondary.main : 'transparent'}`,
        '&.Mui-selected': { bgcolor: alpha(theme.palette.secondary.main, 0.07) },
        '&.Mui-selected:hover': { bgcolor: alpha(theme.palette.secondary.main, 0.12) },
        '&:hover:not(.Mui-selected)': { bgcolor: alpha(theme.palette.secondary.main, 0.04) },
      }}
    >
      <Avatar
        sx={{
          width: 28,
          height: 28,
          fontSize: '0.65rem',
          fontWeight: 700,
          mr: 1.25,
          flexShrink: 0,
          bgcolor: selected ? 'secondary.main' : 'text.disabled',
          transition: 'background-color 0.15s',
        }}
      >
        {roleName.slice(0, 2).toUpperCase()}
      </Avatar>
      <Typography
        flex={1}
        variant="body2"
        fontSize="0.8125rem"
        fontWeight={selected ? 600 : 400}
        noWrap
        color={selected ? 'secondary.main' : 'text.primary'}
      >
        {roleName}
      </Typography>
      <Chip
        label={featureCount}
        size="small"
        sx={{ height: 18, fontSize: '0.65rem', ml: 0.5, flexShrink: 0 }}
      />
    </ListItemButton>
  );
};

// ---------------------------------------------------------------------------
// FeatureRow
// ---------------------------------------------------------------------------

interface FeatureRowProps {
  feature: Feature;
  checked: boolean;
  disabled: boolean;
  indented: boolean;
  onChange: () => void;
}

const FeatureRow: React.FC<FeatureRowProps> = ({
  feature,
  checked,
  disabled,
  indented,
  onChange,
}) => (
  <Box
    display="flex"
    alignItems="flex-start"
    sx={{ ml: indented ? 3 : 0, opacity: disabled ? 0.5 : 1, py: 0.375 }}
  >
    <Checkbox
      size="small"
      checked={checked}
      disabled={disabled}
      onChange={onChange}
      sx={{ p: 0.5, mr: 0.75, flexShrink: 0, mt: 0.125 }}
    />
    <Box>
      <Typography variant="body2" fontSize="0.8125rem" fontWeight={500} lineHeight={1.4}>
        {feature.featureName}
      </Typography>
      {feature.featureDescription && (
        <Typography variant="caption" color="text.secondary" lineHeight={1.4} display="block">
          {feature.featureDescription}
        </Typography>
      )}
    </Box>
  </Box>
);

// ---------------------------------------------------------------------------
// AccessRole
// ---------------------------------------------------------------------------

const AccessRole: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [search, setSearch] = useState('');
  const [featureRoles, setFeatureRoles] = useState<FeatureRole[]>([]);
  const [editedFeatures, setEditedFeatures] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeRole, setActiveRole] = useState<string | null>(null);
  const [pendingRole, setPendingRole] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getFeatureRoles();
        setFeatureRoles(data);
      } catch (error) {
        console.error('Error fetching feature roles:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    setEditedFeatures({});
  }, [activeRole]);

  const handleRoleClick = (roleName: string) => {
    const hasUnsavedChanges = Object.keys(editedFeatures).length > 0;
    if (hasUnsavedChanges) {
      setPendingRole(roleName);
      setConfirmOpen(true);
    } else {
      setActiveRole(roleName);
    }
  };

  const filteredRoles = featureRoles.filter(
    (role) =>
      role.roleName.toLowerCase().includes(search.toLowerCase()) ||
      role.roleDescription.toLowerCase().includes(search.toLowerCase())
  );

  const handleToggleFeature = (featureId: number, currentValue: number) => {
    setEditedFeatures((prev) => ({
      ...prev,
      [featureId]: !(prev[featureId] ?? !!currentValue),
    }));
  };

  const handleSave = async () => {
    if (!activeFeatureRole) return;
    setIsSaving(true);
    const changedFeatures = activeFeatureRole.features
      .filter((f) => editedFeatures[f.featureId] !== undefined)
      .map((f) => ({
        featureId: f.featureId,
        enabled: editedFeatures[f.featureId] ? 1 : 0,
      }));
    try {
      await saveFeatureRoles(activeFeatureRole.roleId, changedFeatures);
      setEditedFeatures({});
      const data = await getFeatureRoles();
      setFeatureRoles(data);
    } catch (err) {
      console.error('Error saving feature roles:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setActiveRole(null);
    setEditedFeatures({});
  };

  const activeFeatureRole = featureRoles.find((r) => r.roleName === activeRole);
  const pendingCount = Object.keys(editedFeatures).length;

  const groupedFeatures = activeFeatureRole
    ? Object.entries(
        activeFeatureRole.features.reduce(
          (acc, f) => {
            if (!acc[f.featureType]) acc[f.featureType] = [];
            acc[f.featureType].push(f);
            return acc;
          },
          {} as Record<string, typeof activeFeatureRole.features>
        )
      )
    : [];

  // On mobile: show only the active pane (master/detail pattern)
  const showRolesList = !isMobile || !activeFeatureRole;
  const showFeaturePanel = !isMobile || !!activeFeatureRole;

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 2,
          height: { xs: 'auto', md: '75vh' },
          overflow: { xs: 'visible', md: 'hidden' },
          p: 1,
        }}
      >
        {/* ── Roles Panel ──────────────────────────────────────────────────── */}
        {showRolesList && (
          <Paper
            elevation={2}
            sx={{
              width: { xs: '100%', md: 260 },
              minWidth: { md: 220 },
              display: 'flex',
              flexDirection: 'column',
              height: { xs: '75vh', md: '100%' },
              overflow: 'hidden',
            }}
          >
            <Box sx={{ px: 1.5, pt: 1.5, pb: 1, flexShrink: 0 }}>
              <Box display="flex" alignItems="center" mb={1}>
                <Typography
                  variant="caption"
                  fontWeight={700}
                  color="text.secondary"
                  sx={{ textTransform: 'uppercase', letterSpacing: 0.8, flex: 1 }}
                >
                  Roles
                </Typography>
                {!loading && (
                  <Typography variant="caption" color="text.disabled">
                    {filteredRoles.length}
                  </Typography>
                )}
              </Box>
              <TextField
                fullWidth
                size="small"
                placeholder="Search roles…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ fontSize: '1rem' }} color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Box>

            <Box sx={{ flex: 1, overflowY: 'auto', px: 1, pb: 1 }}>
              {loading ? (
                <Box display="flex" justifyContent="center" py={4}>
                  <CircularProgress size={22} />
                </Box>
              ) : (
                <List disablePadding dense>
                  {filteredRoles.map((role) => (
                    <RoleItem
                      key={role.roleId}
                      roleName={role.roleName}
                      featureCount={role.features.length}
                      selected={activeRole === role.roleName}
                      onClick={() => handleRoleClick(role.roleName)}
                    />
                  ))}
                  {filteredRoles.length === 0 && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      textAlign="center"
                      py={3}
                      fontSize="0.8rem"
                    >
                      No roles found
                    </Typography>
                  )}
                </List>
              )}
            </Box>
          </Paper>
        )}

        {/* ── Feature Panel ─────────────────────────────────────────────────── */}
        {showFeaturePanel && (
          <Paper
            elevation={2}
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              height: { xs: '85vh', md: '100%' },
            }}
          >
            {!activeFeatureRole ? (
              <Box display="flex" alignItems="center" justifyContent="center" flex={1}>
                <Typography variant="body2" color="text.secondary" fontSize="0.875rem">
                  Select a role to manage its feature access
                </Typography>
              </Box>
            ) : (
              <>
                {/* Header */}
                <Box
                  sx={{
                    px: 2,
                    py: 1.5,
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    flexShrink: 0,
                  }}
                >
                  {isMobile && (
                    <IconButton size="small" onClick={handleCancel} sx={{ mr: 0.5, flexShrink: 0 }}>
                      <ArrowBackIcon fontSize="small" />
                    </IconButton>
                  )}
                  <Box flex={1} minWidth={0}>
                    <Typography
                      variant="subtitle1"
                      fontWeight={700}
                      fontSize="0.9375rem"
                      noWrap
                      color="secondary.main"
                    >
                      {activeFeatureRole.roleName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap display="block">
                      {activeFeatureRole.roleDescription}
                    </Typography>
                  </Box>
                  <Box display="flex" alignItems="center" gap={1} flexShrink={0}>
                    {!isMobile && (
                      <Button size="small" onClick={handleCancel} disabled={isSaving}>
                        Cancel
                      </Button>
                    )}
                    <Button
                      size="small"
                      variant="contained"
                      color="secondary"
                      onClick={handleSave}
                      disabled={pendingCount === 0 || isSaving}
                      startIcon={
                        isSaving
                          ? <CircularProgress size={12} color="inherit" />
                          : <SaveIcon />
                      }
                    >
                      {isSaving ? 'Saving…' : pendingCount > 0 ? `Save (${pendingCount})` : 'Save'}
                    </Button>
                  </Box>
                </Box>

                {/* Feature groups */}
                <Box sx={{ flex: 1, overflowY: 'auto', px: 2, py: 1.5 }}>
                  {groupedFeatures.map(([featureType, features]) => {
                    const readFeature =
                      featureType === 'Karyakar'
                        ? features.find((f) => f.featureName.includes('Read'))
                        : null;
                    const isReadChecked = readFeature
                      ? (editedFeatures[readFeature.featureId] ?? !!readFeature.enabled)
                      : true;

                    return (
                      <Box key={featureType} mb={2}>
                        {/* Group header */}
                        <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                          <Typography
                            variant="caption"
                            fontWeight={700}
                            fontSize="0.7rem"
                            color="text.secondary"
                            sx={{ textTransform: 'uppercase', letterSpacing: 0.8, whiteSpace: 'nowrap' }}
                          >
                            {featureType}
                          </Typography>
                          <Divider sx={{ flex: 1 }} />
                        </Box>

                        {features.map((feature) => {
                          const checked = editedFeatures[feature.featureId] ?? !!feature.enabled;
                          const isReadFeature = feature.featureName.includes('Read');
                          const isIndented = featureType === 'Karyakar' && !isReadFeature;
                          const isDisabled = isIndented && !isReadChecked;

                          return (
                            <FeatureRow
                              key={feature.featureId}
                              feature={feature}
                              checked={checked}
                              disabled={isDisabled}
                              indented={isIndented}
                              onChange={() => {
                                if (isDisabled) return;
                                if (isReadFeature && checked) {
                                  features
                                    .filter((f) => f.featureName !== feature.featureName)
                                    .forEach((f) =>
                                      setEditedFeatures((prev) => ({
                                        ...prev,
                                        [f.featureId]: false,
                                      }))
                                    );
                                }
                                handleToggleFeature(feature.featureId, feature.enabled);
                              }}
                            />
                          );
                        })}
                      </Box>
                    );
                  })}
                </Box>

                {/* Mobile sticky footer — shown only when there are pending changes */}
                {isMobile && pendingCount > 0 && (
                  <Box
                    sx={{
                      px: 2,
                      py: 1.5,
                      borderTop: `1px solid ${theme.palette.divider}`,
                      display: 'flex',
                      justifyContent: 'flex-end',
                      gap: 1,
                      flexShrink: 0,
                    }}
                  >
                    <Button
                      size="small"
                      onClick={() => setEditedFeatures({})}
                      disabled={isSaving}
                    >
                      Discard
                    </Button>
                    <Button
                      size="small"
                      variant="contained"
                      color="secondary"
                      onClick={handleSave}
                      disabled={isSaving}
                      startIcon={
                        isSaving
                          ? <CircularProgress size={12} color="inherit" />
                          : <SaveIcon />
                      }
                    >
                      {isSaving ? 'Saving…' : `Save (${pendingCount})`}
                    </Button>
                  </Box>
                )}
              </>
            )}
          </Paper>
        )}
      </Box>

      {/* ── Unsaved changes confirmation dialog ─────────────────────────────── */}
      <GcDialog open={confirmOpen}>
        <DialogTitle>Unsaved Changes</DialogTitle>
        <DialogContent dividers>
          <Typography>You have unsaved changes. Save before switching role?</Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setConfirmOpen(false);
              setEditedFeatures({});
              if (pendingRole) setActiveRole(pendingRole);
            }}
          >
            Discard
          </Button>
          <Button
            onClick={async () => {
              setConfirmOpen(false);
              await handleSave();
              if (pendingRole) setActiveRole(pendingRole);
            }}
            variant="contained"
            color="secondary"
            startIcon={<SaveIcon />}
          >
            Save
          </Button>
        </DialogActions>
      </GcDialog>
    </>
  );
};

export default AccessRole;
