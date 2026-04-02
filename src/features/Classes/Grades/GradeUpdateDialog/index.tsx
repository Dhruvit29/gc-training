import React, { useState, useEffect, useMemo } from 'react';
import {
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  RadioGroup,
  FormControlLabel,
  Radio,
  Select,
  MenuItem,
  Box,
  Divider,
  TextField,
  Typography,
  IconButton,
  InputLabel,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { Close as CloseIcon, Save as SaveIcon } from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { StudentGrades } from '../../../../common/types/types';
import { GcDialog } from '../../../../common/util/dialogUtil';
import {
  useGradesLogic,
  getHomeworkOptions,
  getQuizOptions,
  getMaxPoints,
  type Term,
  type GradeCategory,
  type HomeworkOption,
  type QuizOption,
  getAssignmentId,
  homeworkLabels,
} from './ModalLogic';
import { saveGrades } from '../../../../api/grades/gradesApi';
import { getUserProfile } from '../../../../redux/userSlice';
import { useSnackbar } from '../../../../common/components/SnackbarProvider';

interface UpdateGradesModalProps {
  open: boolean;
  onClose: () => void;
  studentGrades: StudentGrades[];
  onSave: () => void;
}

const UpdateGradesModal: React.FC<UpdateGradesModalProps> = ({
  open,
  onClose,
  studentGrades,
  onSave,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const userProfile = useSelector(getUserProfile);
  const canEditFallTerm = userProfile?.role === 'it-admin';

  const [term, setTerm] = useState<Term>(canEditFallTerm ? 'fall' : 'spring');
  const [category, setCategory] = useState<GradeCategory | ''>('');
  const [homeworkOption, setHomeworkOption] = useState<HomeworkOption>('hw1');
  const [quizOption, setQuizOption] = useState<QuizOption>('quiz1');
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false);
  const [pendingAction, setPendingAction] = useState<() => void>(() => {});
  const [searchText, setSearchText] = useState('');
  const { showSnackbar } = useSnackbar();

  const {
    tableData,
    hasUnsavedChanges,
    handleGradeChange,
    updateTableData,
    getChangedGrades,
  } = useGradesLogic(studentGrades, term, category, homeworkOption, quizOption);

  const filteredData = useMemo(() => {
    if (!searchText.trim()) return tableData;
    const lower = searchText.toLowerCase();
    return tableData.filter(
      (row) =>
        row.userName.toLowerCase().includes(lower) ||
        row.bkId.toLowerCase().includes(lower)
    );
  }, [tableData, searchText]);

  const confirmIfUnsavedChanges = (onConfirm: () => void) => {
    if (hasUnsavedChanges) {
      setPendingAction(() => onConfirm);
      setShowUnsavedDialog(true);
    } else {
      onConfirm();
    }
  };

  const handleTermChange = (newTerm: Term) => {
    confirmIfUnsavedChanges(() => {
      setTerm(newTerm);
    });
  };

  const handleCategoryChange = (newCategory: GradeCategory) => {
    confirmIfUnsavedChanges(() => {
      setCategory(newCategory);
    });
  };

  const handleHomeworkOptionChange = (newHw: HomeworkOption) => {
    confirmIfUnsavedChanges(() => {
      setHomeworkOption(newHw);
    });
  };

  const handleQuizOptionChange = (newQuiz: QuizOption) => {
    confirmIfUnsavedChanges(() => {
      setQuizOption(newQuiz);
    });
  };

  useEffect(() => {
    if (open) {
      setTerm(canEditFallTerm ? 'fall' : 'spring');
      setCategory('');
      setHomeworkOption('hw1');
      setQuizOption('quiz1');
      setSearchText('');
    }
  }, [open, canEditFallTerm]);

  useEffect(() => {
    if (category === 'quiz') {
      const quizOptions = getQuizOptions(term);
      if (!quizOptions.includes(quizOption)) {
        setQuizOption(quizOptions[0]);
      }
    }
  }, [term, quizOption, category]);

  useEffect(() => {
    if (category === 'homework') {
      const hwOptions = getHomeworkOptions(term);
      if (!hwOptions.includes(homeworkOption)) {
        setHomeworkOption(hwOptions[0]);
      }
    }
  }, [term, homeworkOption, category]);

  useEffect(() => {
    updateTableData();
  }, [updateTableData]);

  const saveGradesIfChanged = async () => {
    const changedGrades = getChangedGrades();
    if (changedGrades.length === 0) return;

    const classId = studentGrades[0]?.teamId;
    const assignmentId = getAssignmentId(
      term,
      category as GradeCategory,
      homeworkOption,
      quizOption
    );

    if (assignmentId) {
      await saveGrades(assignmentId, classId, changedGrades);
    }
  };

  const handleSaveAndClose = async () => {
    try {
      await saveGradesIfChanged();
      showSnackbar('Grades saved', 'success');
    } catch {
      showSnackbar('Failed to save grades', 'error');
    }
    onSave();
    onClose();
  };

  const handleSaveOnly = async () => {
    try {
      await saveGradesIfChanged();
      showSnackbar('Grades saved', 'success');
    } catch {
      showSnackbar('Failed to save grades', 'error');
    }
    onSave();
  };

  const handleCancel = () => {
    onClose();
  };

  const renderSubcategorySelection = () => {
    if (!term) return null;

    const config = {
      homework: {
        label: 'Select Homework Collection',
        value: homeworkOption,
        onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
          handleHomeworkOptionChange(e.target.value as HomeworkOption),
        options: getHomeworkOptions(term).map((hw) => ({
          value: hw,
          label: homeworkLabels[hw],
        })),
      },
      quiz: {
        label: 'Select Quiz',
        value: quizOption,
        onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
          handleQuizOptionChange(e.target.value as QuizOption),
        options: getQuizOptions(term).map((quiz) => ({
          value: quiz,
          label: `Quiz ${quiz.slice(-1)}`,
        })),
      },
    };

    const current = config[category as keyof typeof config];
    if (!current) return null;

    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          mt: 2,
          flexWrap: 'wrap',
        }}
      >
        <Typography
          fontWeight="bold"
          variant="body1"
          sx={{ whiteSpace: 'nowrap' }}
        >
          {current.label}:
        </Typography>

        <RadioGroup
          row
          value={current.value}
          onChange={current.onChange}
          sx={{
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 1,
          }}
        >
          {current.options.map((opt) => (
            <FormControlLabel
              key={opt.value}
              value={opt.value}
              control={<Radio size="small" />}
              label={opt.label}
              sx={{ marginRight: 0, marginLeft: 0 }}
            />
          ))}
        </RadioGroup>
      </Box>
    );
  };

  const isFormValid = term && category;

  return (
    <>
      <GcDialog open={open} onClose={onClose} maxWidth="lg" fullWidth fullScreen={isMobile}>
        <DialogTitle sx={{ m: 0, p: 2 }} id="customized-dialog-title">
          Update Grades
        </DialogTitle>
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={(theme) => ({
            position: 'absolute',
            right: 8,
            top: 8,
            color: theme.palette.grey[500],
          })}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent dividers>
          <Box sx={{ mb: 2, mt: 1 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 2,
                mb: 2,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                }}
              >
                <Typography
                  fontWeight="bold"
                  variant="body1"
                  sx={{ whiteSpace: 'nowrap' }}
                >
                  Select Term:
                </Typography>
                <RadioGroup
                  row
                  value={term}
                  onChange={(e) => handleTermChange(e.target.value as Term)}
                  sx={{
                    display: 'flex',
                    flexDirection: 'row',
                    flexWrap: 'nowrap',
                  }}
                >
                  <FormControlLabel
                    value="fall"
                    control={<Radio />}
                    label="Fall"
                    disabled={!canEditFallTerm}
                  />
                  <FormControlLabel
                    value="spring"
                    control={<Radio />}
                    label="Spring"
                  />
                </RadioGroup>
              </Box>

              <FormControl
                variant="outlined"
                sx={{
                  minWidth: 175,
                  whiteSpace: 'nowrap',
                }}
              >
                <InputLabel id="grade-category-label">
                  Grade Category
                </InputLabel>
                <Select
                  labelId="grade-category-label"
                  value={category}
                  onChange={(e) =>
                    handleCategoryChange(e.target.value as GradeCategory)
                  }
                  label="Grade Category"
                >
                  <MenuItem value="homework">Homework</MenuItem>
                  <MenuItem value="quiz">Quiz</MenuItem>
                  <MenuItem value="oral">Oral</MenuItem>
                  <MenuItem value="written">Written</MenuItem>
                </Select>
              </FormControl>
            </Box>
            {renderSubcategorySelection()}
          </Box>

          {isFormValid && tableData.length > 0 && (
            <Box
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                overflow: 'hidden',
                mt: 1,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 1,
                  px: 1,
                  py: 0.75,
                  bgcolor: 'grey.50',
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <TextField
                  size="small"
                  placeholder="Search by name or BK ID…"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  sx={{ flex: 1, maxWidth: 300 }}
                />
                {category && (
                  <Typography variant="body2">
                    <strong>Max: {getMaxPoints(category as GradeCategory)}</strong>
                  </Typography>
                )}
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  px: 2,
                  py: 0.75,
                  bgcolor: '#e3e3e3',
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="caption" fontWeight="bold" color="text.secondary">
                  STUDENT
                </Typography>
                <Typography variant="caption" fontWeight="bold" color="text.secondary">
                  GRADE
                </Typography>
              </Box>
              <Box sx={{ maxHeight: '50vh', overflowY: 'auto' }}>
                {filteredData.map((row, index) => (
                  <Box key={row.userId}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        py: 1.5,
                        px: 2,
                      }}
                    >
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          {row.userName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {row.bkId}
                        </Typography>
                      </Box>
                      <TextField
                        type="number"
                        value={row.grade || ''}
                        onChange={(e) =>
                          handleGradeChange(row.userId, e.target.value)
                        }
                        onFocus={(e) => e.target.select()}
                        placeholder="0"
                        variant="outlined"
                        size="small"
                        sx={{ width: 80 }}
                      />
                    </Box>
                    {index < filteredData.length - 1 && <Divider />}
                  </Box>
                ))}
              </Box>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleCancel}>
            Cancel
          </Button>
          <Button
            onClick={handleSaveAndClose}
            variant="contained"
            startIcon={<SaveIcon />}
            disabled={!isFormValid || tableData.length === 0}
          >
            Save Changes
          </Button>
        </DialogActions>
      </GcDialog>

      <GcDialog
        open={showUnsavedDialog}
        onClose={() => setShowUnsavedDialog(false)}
      >
        <DialogTitle sx={{ m: 0, p: 2 }} id="customized-dialog-title">
          Unsaved Changes
        </DialogTitle>
        <IconButton
          aria-label="close"
          onClick={() => setShowUnsavedDialog(false)}
          sx={(theme) => ({
            position: 'absolute',
            right: 8,
            top: 8,
            color: theme.palette.grey[500],
          })}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent dividers>
          <Typography>
            You have unsaved changes. Do you want to save before proceeding?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setShowUnsavedDialog(false);
              pendingAction();
            }}
          >
            Discard Changes
          </Button>
          <Button
            onClick={() => {
              handleSaveOnly();
              setShowUnsavedDialog(false);
              pendingAction();
            }}
            variant="contained"
          >
            Save and Proceed
          </Button>
        </DialogActions>
      </GcDialog>
    </>
  );
};

export default UpdateGradesModal;
