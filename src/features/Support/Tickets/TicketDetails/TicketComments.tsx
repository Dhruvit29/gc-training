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
import { TicketComment } from '../../../../common/types/ticket';
import { useComments, useAddComment, useEditComment } from '../hooks/useTickets';
import { useSnackbar } from '../../../../common/components/SnackbarProvider';
import useUserRole from '../../../../common/hooks/useUserRole';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface TicketCommentsProps {
  ticketId: number;
  /** Admin users see internal comments, their badge, and the "Internal" checkbox. */
  isAdmin: boolean;
}

// ---------------------------------------------------------------------------
// Single comment row — supports both view and inline-edit modes
// ---------------------------------------------------------------------------

interface CommentItemProps {
  comment: TicketComment;
  isAdmin: boolean;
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
  isAdmin,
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
    {/* Header row: name · badge · timestamp · edit icon */}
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
          {comment.createdByName ?? 'Unknown'}
        </Typography>
        {comment.isInternal && isAdmin && (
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
          {dayjs(comment.createdDate).format('DD MMM YYYY, HH:mm')}
          {comment.updatedDate && ' · edited'}
        </Typography>
        {isOwner && !isEditing && (
          <IconButton size="small" onClick={onStartEdit} sx={{ p: 0.25 }}>
            <EditIcon sx={{ fontSize: '0.9rem' }} />
          </IconButton>
        )}
      </Box>
    </Box>

    {/* Body: text in view mode, TextField + actions in edit mode */}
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
        {comment.commentText}
      </Typography>
    )}
  </Box>
);

// ---------------------------------------------------------------------------
// Comments list + add-comment form
// ---------------------------------------------------------------------------

const TicketComments: React.FC<TicketCommentsProps> = ({ ticketId, isAdmin }) => {
  const { showSnackbar } = useSnackbar();
  const { userId } = useUserRole();
  const { data: allComments = [], isLoading } = useComments(ticketId);
  const addCommentMutation = useAddComment(ticketId);
  const editCommentMutation = useEditComment(ticketId);

  // Add-comment form state
  const [commentText, setCommentText] = useState('');
  const [isInternal, setIsInternal] = useState(false);

  // Inline-edit state — only one comment editable at a time
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editText, setEditText] = useState('');

  // Non-admins only see public comments; admins see all.
  const visibleComments = isAdmin
    ? allComments
    : allComments.filter((c) => !c.isInternal);

  // Render in chronological order (oldest first).
  const sortedComments = [...visibleComments].sort(
    (a, b) => new Date(a.createdDate).getTime() - new Date(b.createdDate).getTime()
  );

  const handleStartEdit = (comment: TicketComment) => {
    setEditingCommentId(comment.commentId);
    setEditText(comment.commentText);
  };

  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setEditText('');
  };

  const handleSaveEdit = (comment: TicketComment) => {
    const trimmed = editText.trim();
    if (!trimmed) return;
    editCommentMutation.mutate(
      { commentId: comment.commentId, req: { commentText: trimmed, isInternal: comment.isInternal } },
      {
        onSuccess: () => {
          setEditingCommentId(null);
          setEditText('');
          showSnackbar('Comment updated', 'success');
        },
        onError: () => {
          showSnackbar('Failed to update comment. Please try again.', 'error');
        },
      }
    );
  };

  const handleSubmit = () => {
    const trimmed = commentText.trim();
    if (!trimmed) return;
    addCommentMutation.mutate(
      { commentText: trimmed, isInternal: isAdmin ? isInternal : false },
      {
        onSuccess: () => {
          setCommentText('');
          setIsInternal(false);
          showSnackbar('Comment added', 'success');
        },
        onError: () => {
          showSnackbar('Failed to add comment. Please try again.', 'error');
        },
      }
    );
  };

  return (
    <Box mt={2}>
      {/* Section header */}
      <Divider sx={{ mb: 1.5 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          Comments ({isLoading ? '…' : sortedComments.length})
        </Typography>
      </Divider>

      {/* Loading */}
      {isLoading && (
        <Box display="flex" justifyContent="center" py={2}>
          <CircularProgress size={20} />
        </Box>
      )}

      {/* Empty state */}
      {!isLoading && sortedComments.length === 0 && (
        <Typography
          variant="body2"
          color="text.secondary"
          textAlign="center"
          py={2}
          fontSize="0.875rem"
        >
          No comments yet.
        </Typography>
      )}

      {/* Comment list */}
      {sortedComments.map((comment, index) => (
        <React.Fragment key={comment.commentId}>
          <CommentItem
            comment={comment}
            isAdmin={isAdmin}
            isOwner={comment.createdByUserId === userId}
            isEditing={editingCommentId === comment.commentId}
            editText={editText}
            isSaving={editCommentMutation.isPending}
            onStartEdit={() => handleStartEdit(comment)}
            onEditTextChange={setEditText}
            onSaveEdit={() => handleSaveEdit(comment)}
            onCancelEdit={handleCancelEdit}
          />
          {index < sortedComments.length - 1 && <Divider />}
        </React.Fragment>
      ))}

      {/* Add comment form */}
      <Box mt={sortedComments.length > 0 ? 1.5 : 0}>
        <Divider sx={{ mb: 1.5 }} />
        <TextField
          fullWidth
          multiline
          rows={3}
          size="small"
          placeholder="Add a comment…"
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          slotProps={{ htmlInput: { style: { fontSize: '0.875rem' } } }}
          disabled={addCommentMutation.isPending}
        />
        <Box display="flex" justifyContent="space-between" alignItems="center" mt={1}>
          {isAdmin ? (
            <FormControlLabel
              control={
                <Checkbox
                  checked={isInternal}
                  onChange={(e) => setIsInternal(e.target.checked)}
                  size="small"
                  disabled={addCommentMutation.isPending}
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
            disabled={!commentText.trim() || addCommentMutation.isPending}
            sx={{ fontSize: '0.8rem' }}
          >
            {addCommentMutation.isPending ? 'Posting…' : 'Add Comment'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default TicketComments;
