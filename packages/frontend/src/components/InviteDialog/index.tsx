import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  IconButton,
  Snackbar,
  Alert,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CloseIcon from '@mui/icons-material/Close';

interface IProps {
  open: boolean;
  onClose: () => void;
  roomId: string;
}

const InviteDialog = ({ open, onClose, roomId }: IProps) => {
  const [copied, setCopied] = React.useState(false);

  const inviteUrl = `${window.location.origin}?room=${roomId}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
    } catch {
      const input = document.createElement('input');
      input.value = inviteUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '16px', p: 1 } }}>
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontWeight: 800,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>🎯 Invite Players</Box>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent>
          <Typography sx={{ color: '#6B778C', fontSize: '0.9rem', mb: 2 }}>
            Share this link with your team members. They will join room <strong>{roomId}</strong> automatically.
          </Typography>

          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <TextField
              fullWidth
              value={inviteUrl}
              slotProps={{
                input: {
                  readOnly: true,
                  sx: {
                    borderRadius: '12px',
                    fontFamily: 'monospace',
                    fontSize: '0.85rem',
                    bgcolor: '#F4F5F7',
                  },
                },
              }}
            />
            <IconButton
              onClick={handleCopy}
              sx={{
                bgcolor: '#0052CC',
                color: '#fff',
                borderRadius: '12px',
                width: 48,
                height: 48,
                '&:hover': { bgcolor: '#0747A6' },
              }}
            >
              <ContentCopyIcon />
            </IconButton>
          </Box>

          <Box sx={{ mt: 3, p: 2, bgcolor: '#F4F5F7', borderRadius: '12px' }}>
            <Typography sx={{ fontWeight: 700, fontSize: '0.8rem', color: '#172B4D', mb: 1 }}>
              📋 Room Details
            </Typography>
            <Typography sx={{ fontSize: '0.75rem', color: '#6B778C' }}>
              Room ID: <strong>{roomId}</strong>
            </Typography>
            <Typography sx={{ fontSize: '0.75rem', color: '#6B778C' }}>
              Direct URL: <strong>{inviteUrl}</strong>
            </Typography>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '10px' }}>
            Close
          </Button>
          <Button
            variant="contained"
            onClick={handleCopy}
            sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '10px', bgcolor: '#0052CC' }}
          >
            Copy Link 📋
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={copied}
        autoHideDuration={2000}
        onClose={() => setCopied(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled" sx={{ borderRadius: '12px', fontWeight: 700 }}>
          ✅ Invite link copied to clipboard!
        </Alert>
      </Snackbar>
    </>
  );
};

export default InviteDialog;
