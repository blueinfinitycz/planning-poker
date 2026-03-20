import React from 'react';
import {
  AppBar,
  Container,
  Toolbar,
  Typography,
  Box,
  IconButton,
  Button,
  Tooltip,
  Avatar,
  Grid,
  Paper,
  Badge,
  Card,
  CardActions,
  CardContent,
  Chip,
  Divider,
} from '@mui/material';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import StopCircleIcon from '@mui/icons-material/StopCircle';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import HistoryIcon from '@mui/icons-material/History';
import { useDispatch } from 'react-redux';
import { ROLE, type IUser } from '../../interfaces/interfaces';
import { usePokerRoom } from '../../hooks/usePokerRoom';
import { useTimer } from '../../hooks/useTimer';
import { logout } from '../../store/slices/authSlice';
import { clearSession } from '../../utils/session';
import InviteDialog from '../InviteDialog';
import EndSessionDialog from '../EndSessionDialog';

interface IProps {
  taskName: string;
  user: IUser;
  roomId: string;
}

const FIBONACCI_CARDS = ['1', '2', '3', '5', '8', '13', '21', '?', '☕'];

const iconButtonStyle = {
  width: 42,
  height: 42,
  backgroundColor: '#fff',
  color: '#42526E',
  border: '1px solid #DFE1E6',
  boxShadow: '0px 1px 2px rgba(0,0,0,0.08)',
  '&:hover': {
    backgroundColor: '#F4F5F7',
    borderColor: '#B3BAC5',
  },
};

const getInitials = (name?: string): string => {
  if (!name) return '?';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const getAvatarColor = (name?: string): string => {
  const colors = ['#0052CC', '#00875A', '#FF5630', '#6554C0', '#00B8D9', '#FF991F', '#403294', '#008DA6'];
  if (!name) return colors[0];
  const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
  return colors[index];
};

const PokerStage = ({ taskName, user, roomId }: IProps) => {
  const dispatch = useDispatch();
  const { formatted: elapsedTime, stop: stopTimer } = useTimer();
  const [selectedCard, setSelectedCard] = React.useState<string | null>(null);
  const [showHistory, setShowHistory] = React.useState(false);
  const [showInvite, setShowInvite] = React.useState(false);
  const [showEndSession, setShowEndSession] = React.useState(false);

  const {
    participants,
    votes,
    revealedVotes,
    isRevealed,
    roundNumber,
    currentTaskName,
    roundHistory,
    isConnected,
    joinRoom,
    leaveRoom,
    castVote,
    revealCards,
    newRound,
  } = usePokerRoom(user);

  // Připoj se do místnosti při mountu
  React.useEffect(() => {
    joinRoom(roomId);
    return () => {
      leaveRoom();
    };
  }, [roomId, joinRoom, leaveRoom]);

  // Ostatní členové (bez aktuálního uživatele)
  const otherMembers = React.useMemo(
    () => Object.values(participants).filter((member) => member.id !== user.id),
    [participants, user.id],
  );

  const getEllipsePosition = (index: number, total: number) => {
    const startAngle = -Math.PI;
    const endAngle = 0;
    const angle = startAngle + ((endAngle - startAngle) / (total + 1)) * (index + 1);
    const radiusX = 420;
    const radiusY = 220;
    const x = Math.cos(angle) * radiusX;
    const y = Math.sin(angle) * radiusY;
    return {
      left: `calc(50% + ${x}px)`,
      top: `calc(50% + ${y}px)`,
      transform: 'translate(-50%, -50%) rotateX(2deg) translateZ(400px)',
    };
  };

  const isScrumMaster = user.role === ROLE.SCRUM_MASTER;

  const handleCardSelect = (card: string) => {
    if (isRevealed) return;
    const newCard = selectedCard === card ? null : card;
    setSelectedCard(newCard);
    castVote(newCard);
  };

  const handleReveal = () => {
    revealCards();
  };

  const handleNewRound = () => {
    setSelectedCard(null);
    newRound(`Task ${roundNumber + 1} - New task`);
  };

  const handleLeaveRoom = () => {
    leaveRoom();
    clearSession();
    dispatch(logout());
  };

  const handleEndSession = () => {
    stopTimer();
    leaveRoom();
    clearSession();
    dispatch(logout());
  };

  const getVoteCount = () => {
    return Object.values(votes).filter((v) => v === true).length;
  };

  const getAverage = () => {
    if (!isRevealed) return '-';
    const numericVotes = Object.values(revealedVotes)
      .filter((v): v is string => v !== null && !isNaN(Number(v)))
      .map(Number);
    return numericVotes.length > 0 ? (numericVotes.reduce((a, b) => a + b, 0) / numericVotes.length).toFixed(1) : '-';
  };

  const getMemberName = (memberId: number): string => {
    if (memberId === user.id) return user.name || '?';
    const member = otherMembers.find((m) => m.id === memberId);
    return member?.name || '?';
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ flexGrow: 1 }}>
        <Grid container spacing={2}>
          {/* APP BAR */}
          <Grid size={12}>
            <AppBar position="static" color="info" sx={{ borderRadius: '5px' }}>
              <Container maxWidth="xl">
                <Toolbar
                  disableGutters
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    width: '100%',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography
                      variant="h6"
                      noWrap
                      component="span"
                      sx={{
                        display: { xs: 'none', md: 'flex' },
                        fontFamily: 'arial',
                        fontSize: '15px',
                        fontWeight: 700,
                        color: 'inherit',
                        textDecoration: 'none',
                      }}
                    >
                      Round {roundNumber}: {currentTaskName || taskName}
                    </Typography>
                    <Chip
                      label={isConnected ? '🟢 Connected' : '🔴 Disconnected'}
                      size="small"
                      sx={{
                        bgcolor: isConnected ? '#00875A' : '#DE350B',
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: '0.6rem',
                        height: '22px',
                      }}
                    />
                  </Box>
                  <Box>
                    <Typography
                      variant="h6"
                      noWrap
                      component="span"
                      sx={{
                        mr: 2,
                        display: { xs: 'none', md: 'flex' },
                        fontFamily: 'arial',
                        fontSize: '15px',
                        fontWeight: 700,
                        color: 'inherit',
                        textDecoration: 'none',
                      }}
                    >
                      {getVoteCount()}/{otherMembers.length} voted
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    {/* HISTORIE */}
                    <Tooltip title="Round History">
                      <Badge badgeContent={roundHistory.length} color="error">
                        <IconButton sx={iconButtonStyle} onClick={() => setShowHistory(!showHistory)}>
                          <HistoryIcon fontSize="small" />
                        </IconButton>
                      </Badge>
                    </Tooltip>
                    {/* INVITE */}
                    <Tooltip title="Invite Players">
                      <IconButton sx={iconButtonStyle} onClick={() => setShowInvite(true)}>
                        <PersonAddIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {/* LEAVE */}
                    <Tooltip title="Leave Room">
                      <IconButton sx={iconButtonStyle} onClick={handleLeaveRoom}>
                        <ExitToAppIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {/* END SESSION */}
                    <Tooltip title="End Session">
                      <Badge
                        badgeContent={elapsedTime}
                        overlap="circular"
                        sx={{
                          '& .MuiBadge-badge': {
                            fontSize: '0.65rem',
                            height: '18px',
                            minWidth: '35px',
                            top: 4,
                            right: 4,
                            backgroundColor: '#42526E',
                            color: '#fff',
                            border: '2px solid #fff',
                            padding: '0 4px',
                            fontWeight: 'bold',
                          },
                        }}
                      >
                        <IconButton
                          onClick={() => setShowEndSession(true)}
                          sx={{
                            width: 48,
                            height: 48,
                            backgroundColor: '#fff',
                            color: '#DE350B',
                            border: '1px solid #DE350B',
                            boxShadow: '0px 2px 4px rgba(0,0,0,0.1)',
                            '&:hover': {
                              backgroundColor: '#FFEBE6',
                              borderColor: '#BF2600',
                            },
                          }}
                        >
                          <StopCircleIcon fontSize="medium" />
                        </IconButton>
                      </Badge>
                    </Tooltip>
                  </Box>
                </Toolbar>
              </Container>
            </AppBar>
          </Grid>

          {/* HERNÍ PLOCHA */}
          <Grid size={12} spacing={2} sx={{ margin: 'auto', borderRadius: '5px', overflow: 'hidden' }}>
            <Box
              sx={{
                perspective: '2500px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                height: '650px',
                background: 'radial-gradient(circle, #aed5fcff 0%, #f8f8f8ff 100%, #f4f5f7ff 40%)',
                position: 'relative',
              }}
            >
              {/* AKTUÁLNÍ UŽIVATEL - karta vlevo nahoře */}
              <Box
                sx={{
                  position: 'absolute',
                  left: '20px',
                  top: '20px',
                  zIndex: 10,
                }}
              >
                <Card
                  sx={{
                    width: 150,
                    borderRadius: '16px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                    border: `2px solid ${isScrumMaster ? '#0052CC' : getAvatarColor(user.name)}`,
                    overflow: 'visible',
                  }}
                >
                  <CardContent
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      pt: 3,
                      pb: 1,
                    }}
                  >
                    <Avatar
                      src={user.avatarUrl}
                      sx={{
                        width: 55,
                        height: 55,
                        border: `4px solid ${isScrumMaster ? '#0052CC' : getAvatarColor(user.name)}`,
                        boxShadow: '0 6px 16px rgba(0,0,0,0.2)',
                        bgcolor: isScrumMaster ? '#0052CC' : getAvatarColor(user.name),
                        color: '#fff',
                        fontWeight: 'bold',
                        fontSize: '1.3rem',
                        mb: 1.5,
                      }}
                    >
                      {!user.avatarUrl && getInitials(user.name)}
                    </Avatar>
                    <Typography
                      sx={{
                        fontWeight: 800,
                        fontSize: '0.95rem',
                        color: '#172B4D',
                        textAlign: 'center',
                      }}
                    >
                      {user.name}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: '0.65rem',
                        color: '#fff',
                        fontWeight: 700,
                        bgcolor: isScrumMaster ? '#0052CC' : getAvatarColor(user.name),
                        px: 1.5,
                        py: 0.3,
                        borderRadius: '8px',
                        mt: 0.5,
                        letterSpacing: '0.5px',
                        textTransform: 'uppercase',
                      }}
                    >
                      {user.role}
                    </Typography>
                  </CardContent>
                  <CardActions
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1,
                      px: 2,
                      pb: 2,
                    }}
                  >
                    {isScrumMaster && !isRevealed && (
                      <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        onClick={handleReveal}
                        fullWidth
                        sx={{
                          textTransform: 'none',
                          fontWeight: 700,
                          fontSize: '0.7rem',
                          borderRadius: '8px',
                        }}
                      >
                        Reveal Cards
                      </Button>
                    )}
                    {isScrumMaster && isRevealed && (
                      <Button
                        size="small"
                        variant="contained"
                        color="success"
                        onClick={handleNewRound}
                        fullWidth
                        sx={{
                          textTransform: 'none',
                          fontWeight: 700,
                          fontSize: '0.7rem',
                          borderRadius: '8px',
                        }}
                      >
                        Next Round →
                      </Button>
                    )}
                  </CardActions>
                </Card>
              </Box>

              {/* PANEL HISTORIE KOL */}
              {showHistory && roundHistory.length > 0 && (
                <Box
                  sx={{
                    position: 'absolute',
                    right: '20px',
                    top: '20px',
                    zIndex: 20,
                    width: 280,
                    maxHeight: 400,
                    overflowY: 'auto',
                    bgcolor: '#fff',
                    borderRadius: '16px',
                    boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
                    border: '2px solid #DFE1E6',
                  }}
                >
                  <Box sx={{ p: 2, borderBottom: '1px solid #DFE1E6' }}>
                    <Typography sx={{ fontWeight: 800, fontSize: '0.9rem', color: '#172B4D' }}>
                      📋 Round History ({roundHistory.length})
                    </Typography>
                  </Box>
                  {roundHistory.map((round) => (
                    <Box key={round.roundNumber} sx={{ p: 2, borderBottom: '1px solid #F4F5F7' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.75rem', color: '#172B4D' }}>
                          Round {round.roundNumber}
                        </Typography>
                        <Chip
                          label={`${round.average} SP`}
                          size="small"
                          sx={{
                            bgcolor: '#0052CC',
                            color: '#fff',
                            fontWeight: 800,
                            fontSize: '0.7rem',
                            height: '22px',
                          }}
                        />
                      </Box>
                      <Typography
                        sx={{
                          fontSize: '0.65rem',
                          color: '#6B778C',
                          mb: 1,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {round.taskName}
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {Object.entries(round.votes).map(([memberId, vote]) => (
                          <Chip
                            key={memberId}
                            label={`${getMemberName(Number(memberId))}: ${vote ?? '-'}`}
                            size="small"
                            variant="outlined"
                            sx={{
                              fontSize: '0.6rem',
                              height: '20px',
                              borderColor: '#DFE1E6',
                            }}
                          />
                        ))}
                      </Box>
                    </Box>
                  ))}
                  <Divider />
                  <Box sx={{ p: 1.5, display: 'flex', justifyContent: 'center' }}>
                    <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: '#0052CC' }}>
                      Total: {roundHistory.length} rounds | Avg:{' '}
                      {(
                        roundHistory.filter((r) => r.average !== '-').reduce((sum, r) => sum + Number(r.average), 0) /
                        (roundHistory.filter((r) => r.average !== '-').length || 1)
                      ).toFixed(1)}{' '}
                      SP
                    </Typography>
                  </Box>
                </Box>
              )}

              {/* 3D STŮL */}
              <Box
                sx={{
                  position: 'relative',
                  width: '700px',
                  height: '300px',
                  transformStyle: 'preserve-3d',
                  transform: 'rotateX(45deg)',
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '150px',
                    bgcolor: '#8bb8d9',
                    transform: 'translateZ(-20px)',
                    boxShadow: '0 40px 100px rgba(0,0,0,0.15)',
                  }}
                />

                <Paper
                  elevation={0}
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '150px',
                    background: 'linear-gradient(180deg, #b9e0fcff 0%, #a2cbe8ff 100%)',
                    border: '3px solid #fff',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  {/* OSTATNÍ HRÁČI */}
                  {otherMembers.map((member, i) => {
                    const pos = getEllipsePosition(i, otherMembers.length);
                    const hasVoted = votes[member.id!] === true;

                    return (
                      <Box
                        key={member.id ?? i}
                        sx={{
                          position: 'absolute',
                          left: pos.left,
                          top: pos.top,
                          transform: pos.transform,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                        }}
                      >
                        {/* KARTA NA STOLE */}
                        <Box
                          sx={{
                            width: 40,
                            height: 56,
                            borderRadius: '6px',
                            bgcolor: hasVoted ? (isRevealed ? '#fff' : '#0052CC') : 'transparent',
                            border: hasVoted ? '2px solid #0052CC' : '2px dashed rgba(0,0,0,0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            mb: 0.5,
                            boxShadow: hasVoted ? '0 4px 12px rgba(0,0,0,0.15)' : 'none',
                            transition: 'all 0.5s ease',
                            transform: isRevealed && hasVoted ? 'rotateY(360deg)' : 'rotateY(0deg)',
                          }}
                        >
                          {isRevealed && hasVoted && (
                            <Typography sx={{ fontWeight: 900, fontSize: '1rem', color: '#0052CC' }}>
                              {revealedVotes[member.id!]}
                            </Typography>
                          )}
                          {!isRevealed && hasVoted && (
                            <Typography sx={{ fontWeight: 900, fontSize: '1.2rem', color: '#fff' }}>✓</Typography>
                          )}
                        </Box>

                        <Avatar
                          src={member.avatarUrl}
                          sx={{
                            width: 65,
                            height: 65,
                            border: hasVoted ? '4px solid #36B37E' : '4px solid #fff',
                            boxShadow: '0 10px 20px rgba(0,0,0,0.15)',
                            bgcolor: getAvatarColor(member.name),
                            color: '#fff',
                            fontWeight: 'bold',
                            fontSize: '1.1rem',
                            transition: 'border-color 0.3s ease',
                          }}
                        >
                          {!member.avatarUrl && getInitials(member.name)}
                        </Avatar>
                        <Typography sx={{ fontWeight: 800, fontSize: '0.8rem', mt: 0.5, color: '#42526E' }}>
                          {member.name}
                        </Typography>
                        <Typography sx={{ fontSize: '0.55rem', color: '#6B778C', fontWeight: 600 }}>
                          {member.role}
                        </Typography>
                      </Box>
                    );
                  })}

                  {/* STŘEDOVÁ ZÓNA */}
                  <Box
                    sx={{
                      width: '250px',
                      height: '120px',
                      borderRadius: '60px',
                      border: '2px dashed rgba(255,255,255,0.7)',
                      bgcolor: 'rgba(255,255,255,0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexDirection: 'column',
                    }}
                  >
                    {!isRevealed ? (
                      <>
                        <Typography sx={{ color: '#42526E', fontSize: '0.65rem', fontWeight: 900, opacity: 0.5 }}>
                          PICK YOUR CARDS
                        </Typography>
                        {selectedCard && (
                          <Typography sx={{ color: '#0052CC', fontSize: '1.5rem', fontWeight: 900, mt: 0.5 }}>
                            You: {selectedCard}
                          </Typography>
                        )}
                      </>
                    ) : (
                      <>
                        <Typography sx={{ color: '#42526E', fontSize: '0.65rem', fontWeight: 900, opacity: 0.5 }}>
                          AVERAGE
                        </Typography>
                        <Typography sx={{ color: '#0052CC', fontSize: '2rem', fontWeight: 900 }}>
                          {getAverage()}
                        </Typography>
                        <Typography sx={{ color: '#42526E', fontSize: '0.6rem', fontWeight: 700, opacity: 0.6 }}>
                          story points
                        </Typography>
                      </>
                    )}
                  </Box>
                </Paper>
              </Box>

              {/* FIBONACCI DECK — jen pro hlasující (ne SM) */}
              {!isScrumMaster && (
                <Box sx={{ display: 'flex', gap: 1.5, mt: 4, zIndex: 10 }}>
                  {FIBONACCI_CARDS.map((card) => (
                    <Box
                      key={card}
                      onClick={() => handleCardSelect(card)}
                      sx={{
                        width: 60,
                        height: 84,
                        borderRadius: '10px',
                        bgcolor: selectedCard === card ? '#0052CC' : '#fff',
                        color: selectedCard === card ? '#fff' : '#42526E',
                        border: selectedCard === card ? '3px solid #0052CC' : '2px solid #DFE1E6',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: isRevealed ? 'not-allowed' : 'pointer',
                        fontSize: '1.3rem',
                        fontWeight: 900,
                        opacity: isRevealed ? 0.5 : 1,
                        boxShadow:
                          selectedCard === card ? '0 8px 24px rgba(0,82,204,0.3)' : '0 2px 8px rgba(0,0,0,0.08)',
                        transform: selectedCard === card ? 'translateY(-12px) scale(1.1)' : 'translateY(0)',
                        transition: 'all 0.2s ease',
                        userSelect: 'none',
                        '&:hover': {
                          transform: isRevealed
                            ? 'none'
                            : selectedCard === card
                              ? 'translateY(-12px) scale(1.1)'
                              : 'translateY(-8px)',
                          boxShadow: isRevealed ? undefined : '0 8px 20px rgba(0,0,0,0.15)',
                          borderColor: isRevealed ? undefined : '#0052CC',
                        },
                      }}
                    >
                      {card}
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          </Grid>
        </Grid>
      </Box>

      {/* DIALOGY */}
      <InviteDialog open={showInvite} onClose={() => setShowInvite(false)} roomId={roomId} />

      <EndSessionDialog
        open={showEndSession}
        onClose={() => setShowEndSession(false)}
        onConfirm={handleEndSession}
        elapsedTime={elapsedTime}
        roundHistory={roundHistory}
        roundNumber={roundNumber}
      />
    </Container>
  );
};

export default PokerStage;
