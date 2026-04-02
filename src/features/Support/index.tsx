import React, { useState } from "react";
import Title from "../../common/components/Title";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  InputBase,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { supportAPI } from '../../api/supportAPI';

const optionsForTopic = [
  { topic: 'Password Reset', subTopicLevel1: ['Student Password Reset', 'Karyakar Password Reset'] },
  { topic: 'Resources Access Issues', subTopicLevel1: ['Teachers Guide Access Issue', 'Share Point Files Access Issue'] },
  { topic: 'Student Transfer', subTopicLevel1: ['Level Transfer', 'Center Transfer', 'Region Transfer'] },
  { topic: 'Technical/ IT/ App Issues', subTopicLevel1: ['MS Teams Platform Issue', 'Gujarati Web App Issue', 'Azure Profile Issue'] },
  { topic: 'Others', subTopicLevel1: ['Book Distribution', 'Registration', 'Grading', 'Attendance', 'None of the Above'] },
];

const BootstrapInput = styled(InputBase)(({ theme }) => ({
  'label + &': {
    marginTop: theme.spacing(4),
  },
  '& .MuiInputBase-input': {
    borderRadius: 4,
    position: 'relative',
    backgroundColor: theme.palette.background.paper,
    border: '1px solid #ced4da',
    fontSize: 16,
    padding: '10px 26px 10px 12px',
    transition: theme.transitions.create(['border-color', 'box-shadow']),
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
      '"Apple Color Emoji"',
      '"Segoe UI Emoji"',
      '"Segoe UI Symbol"',
    ].join(','),
    '&:focus': {
      borderRadius: 4,
      borderColor: '#80bdff',
      boxShadow: '0 0 0 0.2rem rgba(0,123,255,.25)',
    },
  },
}));


const SupportPage = () => {
  const [topic, setTopic] = useState("");
  const [subTopics, setSubTopics] = useState<string[]>([]);
  const [subTopic, setSubTopic] = useState("");
  const [comment, setComment] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogContent, setDialogContent] = useState("");
  const [isTopicSelected, setIsTopicSelected] = useState(false);

  const handleTopicChange = (event: SelectChangeEvent) => {
    if (event.target.value === "") {
      setTopic(event.target.value);
      setSubTopic(event.target.value);
      setIsTopicSelected(false);
    } else {
      setTopic(event.target.value);
      const foundTopic = optionsForTopic.find(
          (option) => option.topic === event.target.value
      );
      if (foundTopic) {
        setSubTopics(foundTopic.subTopicLevel1);
      } else {
        setSubTopics([]);
      }
      setIsTopicSelected(true);
    }
  };
  const handleSubTopicChange = (event: SelectChangeEvent) => {
    setSubTopic(event.target.value);
  };
  const handleCommentChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setComment(event.target.value);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setTopic("");
    setComment("");
    setSubTopic("");
    setIsTopicSelected(false);
  };

  // Handle form submission
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault(); // Prevent default form submission
    try {
      const response = await supportAPI(topic, subTopic, comment);
      // console.log('API call successful:', response);
      setDialogContent(
          "Thanks for reporting the issue, we will take a look into it shortly! Jay Swaminarayan."
      );
    } catch (error) {
      console.error("API call failed:", error);
      setDialogContent(
          'Unfortunately, we are experiencing some issue. \
            Please use this \
            <a href="https://forms.office.com/Pages/ResponsePage.aspx?id=lWBhbOck90qAJ9Uq85pFsLENKWS1N1NOgcCGgnm_DKFUNDNaSEpaSktZUDlUTldUNlFGUE5YRzU3NiQlQCN0PWcu" target="_blank" rel="noopener noreferrer">link</a> \
            to report any issue! Jay Swaminarayan.'
      );
    }
    setDialogOpen(true);
  };

  return (
      <>
        <Title titleHeader="Support Form" />
        <Box component="form" sx={{ width: '100%', height: '73vh', p: '10px', overflow: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', m: 1 }} onSubmit={handleSubmit}>
          <FormControl sx={{ m: 1, width: '100%', maxWidth: 480, gap: 1 }} size="small">
            <InputLabel id="topic" >Select Topic</InputLabel>
            <Select
                labelId="demo-select-small-label"
                id="demo-select-small"
                value={topic}
                label="Age"
                onChange={handleTopicChange}
                input={<BootstrapInput/>}
                required
            >
              <MenuItem value="">
                <em>None</em>
              </MenuItem>
              {optionsForTopic.map((option) => (
                  <MenuItem value={option.topic}>{option.topic}</MenuItem>
              ))}
            </Select>
          </FormControl>
          {isTopicSelected && (
              <FormControl sx={{ m: 1, width: '100%', maxWidth: 480, gap: 1 }} size="small">
                <InputLabel id="subTopic">Select Sub Topic</InputLabel>
                <Select
                    labelId="demo-select-small-label"
                    id="demo-select-small"
                    value={subTopic}
                    label="Age"
                    onChange={handleSubTopicChange}
                    input={<BootstrapInput/>}
                    required
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  {subTopics.map((option) => (
                      <MenuItem value={option}>{option}</MenuItem>
                  ))}
                </Select>
              </FormControl>
          )}
          <FormControl sx={{ m: 1, width: '100%', maxWidth: 480, gap: 1 }} size="small">
            <TextField
                id="comment"
                label="Message"
                multiline
                rows={4}
                value={comment}
                onChange={handleCommentChange}
                required
            />
          </FormControl>
          <FormControl sx={{ m: 1, width: '100%', maxWidth: 480, gap: 1 }} size="small">
            <Button
                variant="outlined"
                color="secondary"
                type="submit"
                disabled={!topic || !comment}
            >
              Submit
            </Button>
          </FormControl>
        </Box>

        <Dialog
            open={dialogOpen}
            onClose={handleDialogClose}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description"
        >
          <DialogTitle id="alert-dialog-title">{"Submission Status"}</DialogTitle>
          <DialogContent>
            <DialogContentText
                id="alert-dialog-description"
                dangerouslySetInnerHTML={{ __html: dialogContent }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleDialogClose} color="primary" autoFocus>
              OK
            </Button>
          </DialogActions>
        </Dialog>
      </>
  );
};

export default SupportPage;
