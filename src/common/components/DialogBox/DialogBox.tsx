import React from 'react';
import { Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Button } from '@mui/material';

interface DialogBoxProps {
  title: string;
  message: string;
  onClose: () => void;
}

const DialogBox: React.FC<DialogBoxProps> = ({ title, message, onClose }) => {
  return (
    <Dialog
      open={true} // Always open when rendered
      onClose={onClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      disableEscapeKeyDown={true}
      BackdropProps={{ style: { pointerEvents: "none" } }}    
      >
      <DialogTitle id="alert-dialog-title">{title}</DialogTitle>
      <DialogContent>
        <DialogContentText id="alert-dialog-description">
          {message}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained" color="primary" autoFocus>
          OK
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DialogBox;