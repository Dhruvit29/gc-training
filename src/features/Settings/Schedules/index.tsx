import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  Snackbar,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EventIcon from '@mui/icons-material/Event';
import SaveIcon from '@mui/icons-material/Save';
import ClearIcon from '@mui/icons-material/Clear';
import { MRT_ColumnDef } from 'material-react-table';
import { useSelector } from 'react-redux';
import Title from '../../../common/components/Title';
import { getUserProfile } from '../../../redux/userSlice';
import { Center, ClassEffectiveSchedule } from '../../../common/types/types';
import {
  deleteCenterSchedule,
  deleteClassSchedule,
  getCenterSchedule,
  getClassesWithEffectiveSchedule,
  ScheduleUpsertRequest,
  upsertCenterSchedule,
  upsertClassSchedule,
} from '../../../api/schedules/schedulesApi';
import { formatScheduleTime } from '../../../common/util/daysUtils';
import { GcTable } from '../../../common/components/GcTable';

const DAYS_OF_WEEK = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
];

const DAY_LABELS: Record<string, string> = {
  MONDAY: 'Monday',
  TUESDAY: 'Tuesday',
  WEDNESDAY: 'Wednesday',
  THURSDAY: 'Thursday',
  FRIDAY: 'Friday',
  SATURDAY: 'Saturday',
  SUNDAY: 'Sunday',
};

interface ScheduleFormState {
  dayOfWeek: string;
  startTime: string;
  endTime: string;
}

const EMPTY_FORM: ScheduleFormState = { dayOfWeek: '', startTime: '', endTime: '' };

// ── Helpers ───────────────────────────────────────────────────────────────────

const formatScheduleLabel = (
  dayOfWeek: string | null,
  startTime: string | null,
  endTime: string | null
): string => {
  if (!dayOfWeek) return '—';
  const day = DAY_LABELS[dayOfWeek] ?? dayOfWeek;
  if (!startTime && !endTime) return day;
  return `${day}  ${formatScheduleTime(startTime)} – ${formatScheduleTime(endTime)}`;
};

// ── Component ─────────────────────────────────────────────────────────────────

const Schedules = () => {
  const userProfile = useSelector(getUserProfile) || {};
  const centers: Center[] = userProfile.userCenters ?? [];

  const [selectedCenter, setSelectedCenter] = useState<Center | null>(null);
  const [centerForm, setCenterForm] = useState<ScheduleFormState>(EMPTY_FORM);
  const [hasExistingCenterSchedule, setHasExistingCenterSchedule] = useState(false);
  const [classRows, setClassRows] = useState<ClassEffectiveSchedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Override dialog
  const [overrideOpen, setOverrideOpen] = useState(false);
  const [overrideTeam, setOverrideTeam] = useState<ClassEffectiveSchedule | null>(null);
  const [overrideForm, setOverrideForm] = useState<ScheduleFormState & { notes: string }>(
    { ...EMPTY_FORM, notes: '' }
  );
  const [overrideSaving, setOverrideSaving] = useState(false);

  // Snackbar
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({ open: false, message: '', severity: 'success' });

  const showMsg = (message: string, severity: 'success' | 'error' = 'success') =>
    setSnackbar({ open: true, message, severity });

  // ── Data loading ────────────────────────────────────────────────────────────

  const loadCenterData = useCallback(async (centerId: number) => {
    setLoading(true);
    try {
      const [schedule, classes] = await Promise.all([
        getCenterSchedule(centerId),
        getClassesWithEffectiveSchedule(centerId),
      ]);
      if (schedule) {
        setCenterForm({ dayOfWeek: schedule.dayOfWeek, startTime: schedule.startTime, endTime: schedule.endTime });
        setHasExistingCenterSchedule(true);
      } else {
        setCenterForm(EMPTY_FORM);
        setHasExistingCenterSchedule(false);
      }
      setClassRows(classes);
    } catch {
      showMsg('Failed to load schedule data.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedCenter?.centerId != null) {
      loadCenterData(selectedCenter.centerId);
    } else {
      setCenterForm(EMPTY_FORM);
      setHasExistingCenterSchedule(false);
      setClassRows([]);
    }
  }, [selectedCenter, loadCenterData]);

  // ── Center schedule actions ─────────────────────────────────────────────────

  const handleSaveCenterSchedule = async () => {
    if (!selectedCenter?.centerId) return;
    if (!centerForm.dayOfWeek || !centerForm.startTime || !centerForm.endTime) {
      showMsg('Please fill in all schedule fields.', 'error');
      return;
    }
    setSaving(true);
    try {
      await upsertCenterSchedule(selectedCenter.centerId, centerForm as ScheduleUpsertRequest);
      setHasExistingCenterSchedule(true);
      showMsg('Center schedule saved.');
      // Reload classes to reflect updated center schedule in rows without overrides
      const classes = await getClassesWithEffectiveSchedule(selectedCenter.centerId);
      setClassRows(classes);
    } catch (e: unknown) {
      showMsg(e instanceof Error ? e.message : 'Failed to save center schedule.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleClearCenterSchedule = async () => {
    if (!selectedCenter?.centerId) return;
    setSaving(true);
    try {
      await deleteCenterSchedule(selectedCenter.centerId);
      setCenterForm(EMPTY_FORM);
      setHasExistingCenterSchedule(false);
      showMsg('Center schedule removed.');
      const classes = await getClassesWithEffectiveSchedule(selectedCenter.centerId);
      setClassRows(classes);
    } catch (e: unknown) {
      showMsg(e instanceof Error ? e.message : 'Failed to remove center schedule.', 'error');
    } finally {
      setSaving(false);
    }
  };

  // ── Override dialog actions ─────────────────────────────────────────────────

  const openOverrideDialog = (row: ClassEffectiveSchedule) => {
    setOverrideTeam(row);
    setOverrideForm({
      dayOfWeek: row.hasOverride ? (row.dayOfWeek ?? '') : (centerForm.dayOfWeek ?? ''),
      startTime: row.hasOverride ? (row.startTime ?? '') : (centerForm.startTime ?? ''),
      endTime: row.hasOverride ? (row.endTime ?? '') : (centerForm.endTime ?? ''),
      notes: row.notes ?? '',
    });
    setOverrideOpen(true);
  };

  const handleSaveOverride = async () => {
    if (!overrideTeam) return;
    if (!overrideForm.dayOfWeek || !overrideForm.startTime || !overrideForm.endTime) {
      showMsg('Please fill in all schedule fields.', 'error');
      return;
    }
    setOverrideSaving(true);
    try {
      await upsertClassSchedule(overrideTeam.teamId, overrideForm as ScheduleUpsertRequest & { notes: string });
      setOverrideOpen(false);
      showMsg(`Override saved for ${overrideTeam.displayName}.`);
      if (selectedCenter?.centerId != null) {
        const classes = await getClassesWithEffectiveSchedule(selectedCenter.centerId);
        setClassRows(classes);
      }
    } catch (e: unknown) {
      showMsg(e instanceof Error ? e.message : 'Failed to save override.', 'error');
    } finally {
      setOverrideSaving(false);
    }
  };

  const handleRemoveOverride = async (row: ClassEffectiveSchedule) => {
    try {
      await deleteClassSchedule(row.teamId);
      showMsg(`Override removed for ${row.displayName}.`);
      if (selectedCenter?.centerId != null) {
        const classes = await getClassesWithEffectiveSchedule(selectedCenter.centerId);
        setClassRows(classes);
      }
    } catch (e: unknown) {
      showMsg(e instanceof Error ? e.message : 'Failed to remove override.', 'error');
    }
  };

  // ── Table columns ───────────────────────────────────────────────────────────

  const columns = useMemo<MRT_ColumnDef<ClassEffectiveSchedule>[]>(
    () => [
      {
        accessorKey: 'displayName',
        header: 'Class',
        size: 200,
      },
      {
        id: 'schedule',
        header: 'Effective Schedule',
        Cell: ({ row }) => (
          <Typography variant="body2">
            {formatScheduleLabel(row.original.dayOfWeek, row.original.startTime, row.original.endTime)}
          </Typography>
        ),
      },
      {
        id: 'source',
        header: 'Source',
        size: 120,
        Cell: ({ row }) =>
          row.original.dayOfWeek ? (
            row.original.hasOverride ? (
              <Chip label="Override" size="small" color="warning" variant="outlined" />
            ) : (
              <Chip label="Center" size="small" color="primary" variant="outlined" />
            )
          ) : (
            <Chip label="No schedule" size="small" variant="outlined" />
          ),
      },
    ],
    []
  );


  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <>
      <Title titleHeader="Class Schedules" />

      <Paper
        elevation={6}
        sx={{ m: 1, p: { xs: 2, sm: 3 }, borderRadius: 2, overflow: 'auto' }}
      >
        {/* Center selector */}
        <Box sx={{ mb: 3, maxWidth: 400 }}>
          <Autocomplete<Center>
            options={centers}
            value={selectedCenter}
            getOptionLabel={(c) => c.centerName}
            isOptionEqualToValue={(a, b) => a.centerId === b.centerId}
            onChange={(_e, val) => setSelectedCenter(val)}
            renderInput={(params) => (
              <TextField {...params} label="Select Center" size="small" />
            )}
          />
        </Box>

        {selectedCenter && (
          <>
            {/* ── Center schedule card ── */}
            <Card variant="outlined" sx={{ mb: 3 }}>
              <CardHeader
                avatar={<EventIcon color="primary" />}
                title={
                  <Typography variant="subtitle1" fontWeight={600}>
                    Center Schedule
                  </Typography>
                }
                subheader={
                  hasExistingCenterSchedule
                    ? `Current: ${formatScheduleLabel(centerForm.dayOfWeek, centerForm.startTime, centerForm.endTime)}`
                    : 'No schedule set — all classes will show "No schedule" until one is saved.'
                }
                sx={{ pb: 0 }}
              />
              <CardContent>
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 2,
                    alignItems: 'center',
                  }}
                >
                  {/* Day selector */}
                  <FormControl size="small" sx={{ minWidth: 150 }}>
                    <InputLabel id="day-label">Day of Week</InputLabel>
                    <Select
                      labelId="day-label"
                      value={centerForm.dayOfWeek}
                      label="Day of Week"
                      onChange={(e: SelectChangeEvent) =>
                        setCenterForm((prev) => ({ ...prev, dayOfWeek: e.target.value }))
                      }
                    >
                      {DAYS_OF_WEEK.map((d) => (
                        <MenuItem key={d} value={d}>
                          {DAY_LABELS[d]}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  {/* Start time */}
                  <TextField
                    label="Start Time"
                    type="time"
                    size="small"
                    value={centerForm.startTime}
                    onChange={(e) =>
                      setCenterForm((prev) => ({ ...prev, startTime: e.target.value }))
                    }
                    InputLabelProps={{ shrink: true }}
                    sx={{ width: 140 }}
                  />

                  {/* End time */}
                  <TextField
                    label="End Time"
                    type="time"
                    size="small"
                    value={centerForm.endTime}
                    onChange={(e) =>
                      setCenterForm((prev) => ({ ...prev, endTime: e.target.value }))
                    }
                    InputLabelProps={{ shrink: true }}
                    sx={{ width: 140 }}
                  />

                  {/* Actions */}
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
                      onClick={handleSaveCenterSchedule}
                      disabled={saving}
                    >
                      Save
                    </Button>
                    {hasExistingCenterSchedule && (
                      <Button
                        variant="outlined"
                        size="small"
                        color="error"
                        startIcon={<ClearIcon />}
                        onClick={handleClearCenterSchedule}
                        disabled={saving}
                      >
                        Clear
                      </Button>
                    )}
                  </Box>
                </Box>
              </CardContent>
            </Card>

            <Divider sx={{ mb: 2 }} />

            {/* ── Classes panel ── */}
            <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
              Classes &amp; Overrides
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Classes inherit the center schedule unless a per-class override is set. Use the edit
              action to add or change an override; the remove action reverts a class to the center
              schedule.
            </Typography>

            <GcTable
              columns={columns}
              data={classRows}
              loading={loading}
              enablePagination={classRows.length > 10}
              tableOptions={{
                enableColumnFilters: false,
                enableSorting: true,
                enableRowActions: true,
                enableFullScreenToggle: false,
                positionActionsColumn: 'last',
                muiTableContainerProps: { sx: { maxHeight: 400 } },
                renderRowActions: ({ row }) => (
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Tooltip title={row.original.hasOverride ? 'Edit override' : 'Add override'}>
                      <IconButton size="small" onClick={() => openOverrideDialog(row.original)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {row.original.hasOverride && (
                      <Tooltip title="Remove override (revert to center schedule)">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleRemoveOverride(row.original)}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>
                ),
                renderEmptyRowsFallback: () => (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="body2" color="text.secondary">
                      {selectedCenter
                        ? 'No classes found for this center. Assign center_id to classes first.'
                        : 'Select a center to view classes.'}
                    </Typography>
                  </Box>
                ),
              }}
            />
          </>
        )}

        {!selectedCenter && (
          <Box sx={{ py: 8, textAlign: 'center' }}>
            <EventIcon sx={{ fontSize: 56, color: 'text.disabled', mb: 1 }} />
            <Typography variant="body1" color="text.secondary">
              Select a center to view and manage its class schedule.
            </Typography>
          </Box>
        )}
      </Paper>

      {/* ── Override dialog ── */}
      <Dialog
        open={overrideOpen}
        onClose={() => setOverrideOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          {overrideTeam?.hasOverride ? 'Edit Override' : 'Add Override'}&nbsp;—&nbsp;
          <Typography component="span" variant="body2" color="text.secondary">
            {overrideTeam?.displayName}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <FormControl size="small" fullWidth>
              <InputLabel id="override-day-label">Day of Week</InputLabel>
              <Select
                labelId="override-day-label"
                value={overrideForm.dayOfWeek}
                label="Day of Week"
                onChange={(e: SelectChangeEvent) =>
                  setOverrideForm((prev) => ({ ...prev, dayOfWeek: e.target.value }))
                }
              >
                {DAYS_OF_WEEK.map((d) => (
                  <MenuItem key={d} value={d}>
                    {DAY_LABELS[d]}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Start Time"
              type="time"
              size="small"
              fullWidth
              value={overrideForm.startTime}
              onChange={(e) => setOverrideForm((prev) => ({ ...prev, startTime: e.target.value }))}
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              label="End Time"
              type="time"
              size="small"
              fullWidth
              value={overrideForm.endTime}
              onChange={(e) => setOverrideForm((prev) => ({ ...prev, endTime: e.target.value }))}
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              label="Notes (optional)"
              size="small"
              fullWidth
              multiline
              rows={2}
              value={overrideForm.notes}
              onChange={(e) => setOverrideForm((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Reason for override…"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOverrideOpen(false)} disabled={overrideSaving}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveOverride}
            disabled={overrideSaving}
            startIcon={overrideSaving ? <CircularProgress size={14} color="inherit" /> : undefined}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default Schedules;
