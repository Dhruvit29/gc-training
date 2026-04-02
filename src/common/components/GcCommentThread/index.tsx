import React, { useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  IconButton,
  TextField,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import dayjs from 'dayjs';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GcComment {
  id: string | number;
  authorName?: string;
  authorId?: string | number;
  text: string;
  /** When true, the comment is flagged as internal/private. */
  isInternal?: boolean;
  createdAt: string | Date;
  /** Present when the comment has been edited. */
  updatedAt?: string | Date | null;
}

export interface GcCommentThreadProps {
  comments: GcComment[];
  loading?: boolean;
  /** The ID of the currently authenticated user — used to show the edit button. */
  currentUserId?: string | number;
  /**
   * When true, shows the "Internal only" checkbox on the add-comment form
   * and renders an "Internal" badge on internal comments.
   */
  showInternalOption?: boolean;
  /** Called when the user submits a new comment. */
  onAdd?: (text: string, isInternal: boolean) => void;
  /** Whether an add-comment mutation is in flight. */
  isAdding?: boolean;
  /** Called when the user saves an inline edit. */
  onEdit?: (id: string | number, text: string) => void;
  /** Whether an edit-comment mutation is in flight. */
  isSaving?: boolean;
  /** Label for the add-comment button. */
  addLabel?: string;
  /** Message shown when there are no comments. */
  emptyMessage?: string;
  /** When true, hides the add-comment form and edit controls. */
  readOnly?: boolean;
}

// ---------------------------------------------------------------------------
// CommentItem
// ---------------------------------------------------------------------------

interface CommentItemProps {
  comment: GcComment;
  showInternalBadge: boolean;
  isOwner: boolean;
  isEditing: boolean;
  editText: string;
  isSaving: boolean;
  onStartEdit: () => void;
  onEditTextChange: (text: string) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
}

const CommentItem: React.FC<CommentItemProps> = ({
  comment,
  showInternalBadge,
  isOwner,
  isEditing,
  editText,
  isSaving,
  onStartEdit,
  onEditTextChange,
  onSaveEdit,
  onCancelEdit,
}) => (
  <Box sx={{ py: 1.5 }}>
    {/* Header row */}
    <Box
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      mb={0.5}
      flexWrap="wrap"
      gap={0.5}
    >
      <Box display="flex" alignItems="center" gap={1}>
        <Typography variant="body2" fontWeight={600} fontSize="0.875rem">
          {comment.authorName ?? 'Unknown'}
        </Typography>
        {comment.isInternal && showInternalBadge && (
          <Chip
            label="Internal"
            size="small"
            color="warning"
            variant="outlined"
            sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700 }}
          />
        )}
      </Box>
      <Box display="flex" alignItems="center" gap={0.5}>
        <Typography variant="caption" color="text.secondary">
          {dayjs(comment.createdAt).format('DD MMM YYYY, HH:mm')}
          {comment.updatedAt && ' · edited'}
        </Typography>
        {isOwner && !isEditing && (
          <IconButton size="small" onClick={onStartEdit} sx={{ p: 0.25 }}>
            <EditIcon sx={{ fontSize: '0.9rem' }} />
          </IconButton>
        )}
      </Box>
    </Box>

    {/* Body */}
    {isEditing ? (
      <Box>
        <TextField
          fullWidth
          multiline
          size="small"
          value={editText}
          onChange={(e) => onEditTextChange(e.target.value)}
          autoFocus
          disabled={isSaving}
          slotProps={{ htmlInput: { style: { fontSize: '0.875rem' } } }}
        />
        <Box display="flex" justifyContent="flex-end" gap={1} mt={0.75}>
          <IconButton size="small" onClick={onCancelEdit} disabled={isSaving}>
            <CloseIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            onClick={onSaveEdit}
            disabled={!editText.trim() || isSaving}
            color="primary"
          >
            {isSaving ? <CircularProgress size={14} /> : <CheckIcon fontSize="small" />}
          </IconButton>
        </Box>
      </Box>
    ) : (
      <Typography variant="body2" fontSize="0.875rem" sx={{ whiteSpace: 'pre-wrap' }}>
        {comment.text}
      </Typography>
    )}
  </Box>
);

// ---------------------------------------------------------------------------
// GcCommentThread
// ---------------------------------------------------------------------------

/**
 * Generic comment thread with inline add and edit support.
 *
 * Data-agnostic — accepts `comments` as a prop and delegates mutations
 * to `onAdd` / `onEdit` callbacks. Based on the Tickets `TicketComments` pattern.
 */
const GcCommentThread: React.FC<GcCommentThreadProps> = ({
  comments,
  loading = false,
  currentUserId,
  showInternalOption = false,
  onAdd,
  isAdding = false,
  onEdit,
  isSaving = false,
  addLabel = 'Add Comment',
  emptyMessage = 'No comments yet.',
  readOnly = false,
}) => {
  const [commentText, setCommentText] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [editText, setEditText] = useState('');

  const sorted = [...comments].sort(
    (a, b) => new Date(a.createdAt as string).getTime() - new Date(b.createdAt as string).getTime(),
  );

  const handleStartEdit = (comment: GcComment) => {
    setEditingId(comment.id);
    setEditText(comment.text);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  const handleSaveEdit = (comment: GcComment) => {
    const trimmed = editText.trim();
    if (!trimmed || !onEdit) return;
    onEdit(comment.id, trimmed);
    setEditingId(null);
    setEditText('');
  };

  const handleSubmit = () => {
    const trimmed = commentText.trim();
    if (!trimmed || !onAdd) return;
    onAdd(trimmed, isInternal);
    setCommentText('');
    setIsInternal(false);
  };

  return (
    <Box mt={2}>
      {/* Section header */}
      <Divider sx={{ mb: 1.5 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          Comments ({loading ? '…' : sorted.length})
        </Typography>
      </Divider>

      {/* Loading */}
      {loading && (
        <Box display="flex" justifyContent="center" py={2}>
          <CircularProgress size={20} />
        </Box>
      )}

      {/* Empty state */}
      {!loading && sorted.length === 0 && (
        <Typography
          variant="body2"
          color="text.secondary"
          textAlign="center"
          py={2}
          fontSize="0.875rem"
        >
          {emptyMessage}
        </Typography>
      )}

      {/* Comment list */}
      {sorted.map((comment, index) => (
        <React.Fragment key={comment.id}>
          <CommentItem
            comment={comment}
            showInternalBadge={showInternalOption}
            isOwner={!readOnly && currentUserId != null && comment.authorId === currentUserId}
            isEditing={editingId === comment.id}
            editText={editText}
            isSaving={isSaving}
            onStartEdit={() => handleStartEdit(comment)}
            onEditTextChange={setEditText}
            onSaveEdit={() => handleSaveEdit(comment)}
            onCancelEdit={handleCancelEdit}
          />
          {index < sorted.length - 1 && <Divider />}
        </React.Fragment>
      ))}

      {/* Add-comment form */}
      {!readOnly && onAdd && (
        <Box mt={sorted.length > 0 ? 1.5 : 0}>
          <Divider sx={{ mb: 1.5 }} />
          <TextField
            fullWidth
            multiline
            rows={3}
            size="small"
            placeholder="Add a comment…"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            disabled={isAdding}
            slotProps={{ htmlInput: { style: { fontSize: '0.875rem' } } }}
          />
          <Box display="flex" justifyContent="space-between" alignItems="center" mt={1}>
            {showInternalOption ? (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={isInternal}
                    onChange={(e) => setIsInternal(e.target.checked)}
                    size="small"
                    disabled={isAdding}
                  />
                }
                label={
                  <Typography fontSize="0.8rem" color="text.secondary">
                    Internal only
                  </Typography>
                }
              />
            ) : (
              <Box />
            )}
            <Button
              variant="contained"
              size="small"
              onClick={handleSubmit}
              disabled={!commentText.trim() || isAdding}
              sx={{ fontSize: '0.8rem' }}
            >
              {isAdding ? 'Posting…' : addLabel}
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default GcCommentThread;
