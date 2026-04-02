import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import SearchIcon from '@mui/icons-material/Search';
import ViewListIcon from '@mui/icons-material/ViewList';
import GcTooltip from '../../../../common/components/Tooltip';
import { Cluster, Karyakar } from '../../../../common/types/types';
import KaryakarCard from './KaryakarCard';

interface KaryakarCardViewProps {
  filteredCards: Karyakar[];
  cardSearch: string;
  setCardSearch: (s: string) => void;
  onSwitchToTable: () => void;
  onAdd: () => void;
  onExport: () => void;
  canAdd: boolean;
  canEdit: boolean;
  canDelete: boolean;
  clusters: Cluster[];
  onEdit: (k: Karyakar) => void;
  onDelete: (k: Karyakar) => void;
}

const KaryakarCardView = ({
  filteredCards,
  cardSearch,
  setCardSearch,
  onSwitchToTable,
  onAdd,
  onExport,
  canAdd,
  canEdit,
  canDelete,
  clusters,
  onEdit,
  onDelete,
}: KaryakarCardViewProps) => (
  <Box>
    {/* Toolbar */}
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1,
        py: 0.75,
        flexWrap: 'wrap',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {canAdd && (
          <Button variant="contained" size="small" onClick={onAdd}>
            + Add
          </Button>
        )}
        <GcTooltip title="Table View">
          <IconButton size="small" onClick={onSwitchToTable}>
            <ViewListIcon />
          </IconButton>
        </GcTooltip>
      </Box>

      <TextField
        size="small"
        placeholder="Search karyakars…"
        value={cardSearch}
        onChange={(e) => setCardSearch(e.target.value)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
        sx={{ flex: 1, maxWidth: 360 }}
      />

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, ml: 'auto' }}>
        <Typography variant="body2" color="text.secondary">
          {filteredCards.length} karyakars
        </Typography>
        <GcTooltip title="Export">
          <IconButton onClick={onExport}>
            <FileDownloadIcon />
          </IconButton>
        </GcTooltip>
      </Box>
    </Box>

    {/* Card grid */}
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: 2,
        p: 2,
        overflowY: 'auto',
        maxHeight: 'calc(100vh - 280px)',
        minHeight: 200,
      }}
    >
      {filteredCards.map((k) => (
        <KaryakarCard
          key={k.userId}
          karyakar={k}
          clusters={clusters}
          canEdit={canEdit}
          canDelete={canDelete}
          onEdit={() => onEdit(k)}
          onDelete={() => onDelete(k)}
        />
      ))}
    </Box>
  </Box>
);

export default KaryakarCardView;
