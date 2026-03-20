import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  IconButton,
  Divider,
  Chip,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

interface IRoundResult {
  roundNumber: number;
  taskName: string;
  average: string;
}

interface IProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  elapsedTime: string;
  roundHistory: IRoundResult[];
  roundNumber: number;
}

const EndSessionDialog = ({ open, onClose, onConfirm, elapsedTime, roundHistory, roundNumber }: IProps) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '16px', p: 1 } }}>
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontWeight: 800,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#DE350B' }}>
          <WarningAmberIcon /> End Session
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <Typography sx={{ color: '#6B778C', fontSize: '0.9rem', mb: 2 }}>
          Are you sure you want to end this planning poker session? This action cannot be undone.
        </Typography>

        <Box sx={{ p: 2, bgcolor: '#F4F5F7', borderRadius: '12px', mb: 2 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: '#172B4D', mb: 1.5 }}>
            📊 Session Summary
          </Typography>
          <Box sx={{ display: 'flex', gap: 3, mb: 1 }}>
            <Box>
              <Typography sx={{ fontSize: '0.65rem', color: '#6B778C', fontWeight: 600 }}>Duration</Typography>
              <Typography sx={{ fontSize: '1.1rem', fontWeight: 800, color: '#172B4D' }}>{elapsedTime}</Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: '0.65rem', color: '#6B778C', fontWeight: 600 }}>Rounds</Typography>
              <Typography sx={{ fontSize: '1.1rem', fontWeight: 800, color: '#172B4D' }}>{roundNumber}</Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: '0.65rem', color: '#6B778C', fontWeight: 600 }}>Avg SP</Typography>
              <Typography sx={{ fontSize: '1.1rem', fontWeight: 800, color: '#0052CC' }}>
                {roundHistory.length > 0
                  ? (
                      roundHistory.filter((r) => r.average !== '-').reduce((sum, r) => sum + Number(r.average), 0) /
                      (roundHistory.filter((r) => r.average !== '-').length || 1)
                    ).toFixed(1)
                  : '-'}
              </Typography>
            </Box>
          </Box>
        </Box>

        {roundHistory.length > 0 && (
          <Box sx={{ p: 2, bgcolor: '#fff', borderRadius: '12px', border: '1px solid #DFE1E6' }}>
            <Typography sx={{ fontWeight: 700, fontSize: '0.8rem', color: '#172B4D', mb: 1 }}>
              🗂️ Completed Rounds
            </Typography>
            <Divider sx={{ mb: 1 }} />
            {roundHistory.map((round) => (
              <Box
                key={round.roundNumber}
                sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}
              >
                <Typography
                  sx={{
                    fontSize: '0.75rem',
                    color: '#42526E',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: '70%',
                  }}
                >
                  R{round.roundNumber}: {round.taskName}
                </Typography>
                <Chip
                  label={`${round.average} SP`}
                  size="small"
                  sx={{ bgcolor: '#0052CC', color: '#fff', fontWeight: 800, fontSize: '0.65rem', height: '20px' }}
                />
              </Box>
            ))}
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '10px' }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={onConfirm}
          sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '10px' }}
        >
          End Session 🛑
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EndSessionDialog;
