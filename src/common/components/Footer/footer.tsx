// Footer.js
import React from 'react';
import { Box, Typography } from '@mui/material';

const Footer = () => {
  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 0,
        height: 32,
        width: '100%',
        zIndex: 999,
        backgroundColor: 'surface.footer',
        display: 'flex',
        alignItems: 'center',
        pl: 2,
      }}
    >
      <Typography variant="caption" color="text.secondary">
        © {new Date().getFullYear()} My ગુજરાતી Classes. All rights reserved.
      </Typography>
    </Box>
  );
};

export default Footer;
