import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  LinearProgress,
  MenuItem,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import Title from '../../../common/components/Title';
import GcPageContainer from '../../../common/components/GcPageContainer';

import ClassSelector from '../../../common/components/Filters/ClassSelector';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectSettingByName } from '../../../redux/appSettingsSlice';
import { HW, StudentGrades, UserTeam } from '../../../common/types/types';
import {
  downloadGradingPdfsZipArchive,
  fetchGradingDataByTeam,
  generateGradeReport,
} from '../../../api/reports/gradingApi';
import GradeAccordion from './GradeAccordion';
import {
  Close as CloseIcon,
  PictureAsPdfTwoTone as PdfIcon,
  Download as DownloadIcon,
  FolderZipOutlined as ZipIcon,
} from '@mui/icons-material';
import GcTooltip from '../../../common/components/Tooltip';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { StyledMenu } from '../../../common/util/menuUtils';
import { MIDTERM, CLASS_REPORT, FINAL } from '../../../api/reports/constants';
import { Document, Page, pdfjs } from 'react-pdf';
import UpdateGradesModal from './GradeUpdateDialog';

// pdfjs.GlobalWorkerOptions.workerSrc = new URL(
//   "pdfjs-dist/build/pdf.worker.min.mjs",
//   import.meta.url
// ).toString();

pdfjs.GlobalWorkerOptions.workerSrc =
  '//unpkg.com/pdfjs-dist@4.8.69/build/pdf.worker.min.mjs';

const TeamGrades = () => {

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const location = useLocation();
  const initialClassId = (location.state as { classId?: number } | null)?.classId;
  const [userTeam, setUserTeam] = useState<UserTeam>();
  const [studentGrades, setStudentGrades] = useState<StudentGrades[]>();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [pdfData, setPdfData] = useState<Uint8Array | null>(null);
  const [pdfDialogOpen, setPdfDialogOpen] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [term, setTerm] = useState('');
  const [updateGradesModalOpen, setUpdateGradesModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const enableMidtermPdf = useSelector(selectSettingByName('enable-midterm-pdf'));
  const hasVisibleActions = !!userTeam && enableMidtermPdf?.settingsValue === 'Y';

  const actionsMenuOpen = Boolean(anchorEl);
  const handleActionsClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleActionsClose = () => {
    setAnchorEl(null);
  };

  const setUserTeamOption = useCallback(
    (value) => {
      const ut: UserTeam = {
        teamId: value.id,
        displayName: value.displayName,
        description: value.description,
        bkId: value.bkId,
        mail: value.mail,
        role: value.role,
      };
      setUserTeam(ut);
      //console.log(value);
    },
    [setUserTeam],
  );

  useEffect(() => {
    if (userTeam) {
      getGradingDataForTeam(userTeam);
    }
  }, [userTeam]);

  const handleClassReportClick = async (reportType: string, term: string) => {
    if (userTeam) {
      const response = await generateGradeReport(
        userTeam.teamId,
        reportType,
        term,
        0,
      );
      const data = new Uint8Array(response.data);
      setPdfData(data);
      setPdfDialogOpen(true);
    }
  };

  const handleDownloadReportsClick = async () => {
    if (userTeam) {
      await downloadGradingPdfsZipArchive(
        userTeam.teamId,
        userTeam.displayName,
      );
    }
  };

  const memorizedPdfData = useMemo(() => {
    return pdfData ? { data: pdfData } : null;
  }, [pdfData]);

  const onLoadSuccess = ({ numPages }) => {
    setTotalPages(numPages);
    console.log('Loaded PDF with', numPages, 'pages');
  };

  const handleClose = () => {
    setPdfDialogOpen(false);
  };

  const handleDownload = async () => {
    if (userTeam) {
      const response = await generateGradeReport(
        userTeam.teamId,
        CLASS_REPORT,
        term,
        0,
      );
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Class_Report_${userTeam?.displayName || 'report'}_${term}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } else {
      console.error('No data available for download.');
    }
  };

  const getGradingDataForTeam = async (userTeam: UserTeam) => {
    setLoading(true);
    const response = await fetchGradingDataByTeam(userTeam.teamId).finally(() => setLoading(false));

    setStudentGrades(
      response.map(
        (gr: any): StudentGrades => ({
          center: {
            centerId: gr.center.centerId,
            code: gr.center.code,
            centerName: gr.center.centerName,
            regionId: gr.center.regionId,
          },
          department: gr.deprtment,
          grades: {
            fallAttendance: gr.grades.fallAttendance,
            springAttendance: gr.grades.springAttendance,
            fallHw: gr.grades.fallHw?.map(
              (h: any): HW => ({
                hw: h.hw,
                points: h.points,
              }),
            ),
            springHw: gr.grades.springHw?.map(
              (h: any): HW => ({
                hw: h.hw,
                points: h.points,
              }),
            ),
            fallHwTotal: gr.grades.fallHwTotal,
            springHwTotal: gr.grades.springHwTotal,
            quiz1: gr.grades.quiz1,
            quiz2: gr.grades.quiz2,
            quiz3: gr.grades.quiz3,
            quiz4: gr.grades.quiz4,
            fallOral: gr.grades.fallOral,
            fallWritten: gr.grades.fallWritten,
            springOral: gr.grades.springOral,
            springWritten: gr.grades.springWritten,
            fallTotal: gr.grades.fallTotal,
            springTotal: gr.grades.springTotal,
            total: gr.grades.total,
          },
          level: gr.level,
          region: {
            regionId: gr.region.regionId,
            code: gr.region.code,
            regionName: gr.region.regionName,
          },
          team: gr.team,
          teamId: gr.teamId,
          user: {
            userId: gr.user.userId,
            bkId: gr.user.bkId,
            displayName: gr.user.userName,
            mail: '',
            jobTitle: '',
          },
        }),
      ),
    );
  };
  const handleGradeUpdate = async () => {
    if (userTeam) {
      await getGradingDataForTeam(userTeam);
    }
  };

  return (
    <>
      <Title titleHeader="Grades" />
      <GcPageContainer>
        {/* ---------------------------------------------------------------- */}
        {/* Toolbar — wraps naturally on mobile                               */}
        {/* ---------------------------------------------------------------- */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 1 }}>
          <Box sx={{ minWidth: 220 }}>
            <ClassSelector onClassChange={setUserTeamOption} initialClassId={initialClassId} />
          </Box>

          {userTeam && (
            <Button
              size="small"
              variant="contained"
              onClick={() => setUpdateGradesModalOpen(true)}
            >
              Update grades
            </Button>
          )}

          {hasVisibleActions && (
            <>
              <Button
                id="team-grade-actions"
                size="small"
                variant="outlined"
                aria-controls={actionsMenuOpen ? 'grade-actions-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={actionsMenuOpen ? 'true' : undefined}
                disableElevation
                onClick={handleActionsClick}
                endIcon={<KeyboardArrowDownIcon />}
              >
                Actions
              </Button>
              <StyledMenu
                id="grade-actions-menu"
                anchorEl={anchorEl}
                open={actionsMenuOpen}
                onClose={handleActionsClose}
              >
                <MenuItem
                  onClick={() => {
                    handleActionsClose();
                    setTerm(MIDTERM);
                    handleClassReportClick(CLASS_REPORT, MIDTERM);
                  }}
                >
                  <PdfIcon sx={{ mr: 1, fontSize: 18 }} /> Class report - Fall
                </MenuItem>
              </StyledMenu>
            </>
          )}
        </Box>
        {loading && <LinearProgress />}
        {!userTeam && (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
            Select a class above to view grades.
          </Typography>
        )}
        {studentGrades && (
          <>
            <Typography variant="caption" color="text.secondary" sx={{ px: 1, pb: 0.5, display: 'block' }}>
              {studentGrades.length} student{studentGrades.length !== 1 ? 's' : ''}
            </Typography>
            {studentGrades.map((sg) => (
              <GradeAccordion key={sg.user.userId + '-grades'} gr={sg} />
            ))}
          </>
        )}
      </GcPageContainer>
      <UpdateGradesModal
        open={updateGradesModalOpen}
        onClose={() => setUpdateGradesModalOpen(false)}
        studentGrades={studentGrades || []}
        onSave={handleGradeUpdate}
      />
      <Dialog
        open={pdfDialogOpen}
        maxWidth="lg"
        fullWidth
        fullScreen={isMobile}
        sx={{ '& .MuiDialog-paper': { minHeight: '80vh', width: '100%', display: 'flex', flexDirection: 'column' } }}
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Class Report</span>
            <div>
              <GcTooltip title="Download PDF">
                <IconButton onClick={handleDownload}>
                  <DownloadIcon />
                </IconButton>
              </GcTooltip>

              <GcTooltip title="Close">
                <IconButton onClick={handleClose}>
                  <CloseIcon />
                </IconButton>
              </GcTooltip>
            </div>
          </Box>
        </DialogTitle>
        <DialogContent>
          {memorizedPdfData ? (
            <Document
              file={memorizedPdfData}
              onLoadSuccess={onLoadSuccess}
              onLoadError={(error) => console.error('PDF load error', error)}
            >
              <div>
                {totalPages > 0 ? (
                  [...Array(totalPages)].map((_, index) => (
                    <Page
                      key={index}
                      pageNumber={index + 1}
                      renderAnnotationLayer={false}
                      renderTextLayer={false}
                    />
                  ))
                ) : (
                  <Typography sx={{ textAlign: 'center', fontSize: '1.2rem' }}>
                    No pages available to display.
                  </Typography>
                )}
              </div>
            </Document>
          ) : (
            <Typography sx={{ textAlign: 'center', fontSize: '1.2rem' }}>
              Loading PDF...
            </Typography>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TeamGrades;
