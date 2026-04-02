import React, { useState } from 'react';
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useTheme } from '@mui/material/styles';
import { SvgIconComponent } from '@mui/icons-material';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GcTab {
  /** Unique tab identifier. */
  value: string;
  /** Tab label text. */
  label: string;
  /** Optional MUI icon component rendered before the label. */
  icon?: SvgIconComponent;
  /** Content rendered when this tab is active. */
  content: React.ReactNode;
}

export interface GcTabbedDialogProps {
  /** Whether the dialog is open. */
  open: boolean;
  /** Called when the dialog should close. */
  onClose: () => void;
  /** Dialog title text or node. */
  title: React.ReactNode;
  /** Optional nodes rendered as icon buttons on the right of the title bar. */
  headerActions?: React.ReactNode;
  /** Content rendered above the tab bar (e.g. metadata / detail section). */
  content?: React.ReactNode;
  /** Tab definitions. */
  tabs: GcTab[];
  /** Controlled active tab value. If omitted, the first tab is active by default. */
  activeTab?: string;
  /** Called when the active tab changes (controlled mode). */
  onTabChange?: (value: string) => void;
  /** Maximum width of the dialog. Defaults to 'md'. */
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

// ---------------------------------------------------------------------------
// GcTabbedDialog
// ---------------------------------------------------------------------------

/**
 * Generic dialog with a tab navigation bar.
 *
 * Renders a full-screen dialog on mobile (sm breakpoint and below),
 * a configurable-width dialog on desktop. Tabs are resolved via
 * the `tabs: GcTab[]` prop. Supports both controlled and uncontrolled
 * active-tab state.
 *
 * Based on the Tickets `TicketDetails` modal shell.
 */
const GcTabbedDialog: React.FC<GcTabbedDialogProps> = ({
  open,
  onClose,
  title,
  headerActions,
  content,
  tabs,
  activeTab: activeTabProp,
  onTabChange,
  maxWidth = 'md',
}) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  // Uncontrolled internal state — used when activeTab prop is not provided
  const [internalTab, setInternalTab] = useState<string>(tabs[0]?.value ?? '');

  const isControlled = activeTabProp !== undefined;
  const activeTab = isControlled ? activeTabProp : internalTab;

  const handleTabChange = (_: React.SyntheticEvent, newValue: string) => {
    if (!isControlled) setInternalTab(newValue);
    if (onTabChange) onTabChange(newValue);
  };

  const activeTabDef = tabs.find((t) => t.value === activeTab);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      maxWidth={maxWidth}
      fullWidth
      PaperProps={{ sx: { display: 'flex', flexDirection: 'column', maxHeight: '90vh' } }}
    >
      {/* Title bar */}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          py: 1.5,
          px: 2,
          flexShrink: 0,
        }}
      >
        <Typography variant="subtitle1" fontWeight={700} noWrap sx={{ flex: 1 }}>
          {title}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
          {headerActions}
          <IconButton size="small" onClick={onClose} aria-label="Close dialog">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </DialogTitle>

      <Divider />

      <DialogContent
        sx={{
          p: 0,
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          overflow: 'hidden',
        }}
      >
        {/* Optional main body content above tabs */}
        {content && (
          <>
            <Box sx={{ px: 2, py: 1.5 }}>{content}</Box>
            <Divider />
          </>
        )}

        {/* Tab bar */}
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            flexShrink: 0,
            borderBottom: 1,
            borderColor: 'divider',
            px: 1,
            minHeight: 40,
            '& .MuiTab-root': { minHeight: 40, fontSize: '0.75rem', textTransform: 'none' },
          }}
        >
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <Tab
                key={tab.value}
                value={tab.value}
                label={tab.label}
                icon={IconComponent ? <IconComponent sx={{ fontSize: 16 }} /> : undefined}
                iconPosition="start"
              />
            );
          })}
        </Tabs>

        {/* Active tab content */}
        <Box sx={{ flex: 1, overflow: 'auto', px: 2, py: 1.5 }}>
          {activeTabDef?.content ?? null}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default GcTabbedDialog;
