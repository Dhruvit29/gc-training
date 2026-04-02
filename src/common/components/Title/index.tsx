import { Typography } from '@mui/material';
import React from 'react';

interface TitleProps {
  titleHeader: string;
}

const Title: React.FC<TitleProps> = ({ titleHeader }) => {
  return (
    <Typography sx={{ display: 'flex', pl: '20px', pb: 1 }} variant="h6">
      {titleHeader}
    </Typography>
  );
};

export default Title;
