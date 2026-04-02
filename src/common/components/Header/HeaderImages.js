import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid2';
import aksharLearnerImg from '../../../content/akshar_learner_gujarati.png';
import gajendraClipArt from '../../../content/gajendra_clipart.png';

const HeaderImages = () => {
  return (
    <Box sx={{ flexGrow: 1, marginLeft: 2, marginRight: 2, padding: 2 }}>
      <Grid sx={{ marginLeft: 2, marginRight: 2 }} container>
        <Grid sx={{ textAlign: 'left', paddingTop: 2 }} item xs={6}>
          <img
            src={aksharLearnerImg}
            alt="Akshar Gujarati Learner Attendance App"
            loading="lazy"
            style={{ width: '30%', height: 'auto' }}
          />
        </Grid>
        <Grid sx={{ textAlign: 'right' }} item xs={6}>
          <img
            src={gajendraClipArt}
            alt="Akshar Gujarati Learner Attendance App"
            loading="lazy"
            style={{ width: '30%', height: 'auto' }}
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default HeaderImages;
