import { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  InputAdornment,
  Avatar,
  Badge,
  List,
  ListItem,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  useTheme,
  alpha,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  Alert,
  Skeleton,
} from '@mui/material';
import {
  Search as SearchIcon,
  MoreVert as MoreVertIcon,
  AttachFile as AttachFileIcon,
  EmojiEmotions as EmojiEmotionsIcon,
  Send as SendIcon,
  Phone as PhoneIcon,
  VideoCall as VideoCallIcon,
  Info as InfoIcon,
  Check as CheckIcon,
  DoneAll as DoneAllIcon,
  Security as SecurityIcon,
  Lock as LockIcon,
  Circle as CircleIcon,
} from '@mui/icons-material';

import chatAPI from '../../../../api/system/chat';

const SystemChat = () => {
  const theme = useTheme();
  const messagesEndRef = useRef(null);

  // Data State
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [contactsLoading, setContactsLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);

  // Auth State
  const [isVerified, setIsVerified] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(true);
  const [authStep, setAuthStep] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // UI State
  const [anchorEl, setAnchorEl] = useState(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (messages.length) scrollToBottom();
  }, [messages]);

  // Initial Load
  useEffect(() => {
    if (isVerified) {
      loadContacts();
    }
  }, [isVerified]);

  const loadContacts = async () => {
    setContactsLoading(true);
    try {
      const res = await chatAPI.getContacts();
      setContacts(res.data || []);
      if (res.data && res.data.length > 0) {
        setSelectedContact(res.data[0]);
      }
    } catch (err) {
      console.error('Error loading contacts:', err);
    } finally {
      setContactsLoading(false);
    }
  };

  // Load Messages
  useEffect(() => {
    if (selectedContact) {
      const loadMessages = async () => {
        setMessagesLoading(true);
        try {
          const res = await chatAPI.getMessages(selectedContact.id);
          setMessages(res.data || []);
        } catch (err) {
          console.error('Error loading messages:', err);
        } finally {
          setMessagesLoading(false);
        }
      };
      loadMessages();
    }
  }, [selectedContact]);

  // Auth Handlers
  const handleSendOtp = async () => {
    if (!phoneNumber || phoneNumber.length < 5) {
      setAuthError('يرجى إدخال رقم هاتف صحيح');
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    try {
      await chatAPI.sendOtp(phoneNumber);
      setAuthStep(2);
    } catch (err) {
      setAuthError(err.message || 'فشل إرسال رمز التحقق');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpCode || otpCode.length < 4) {
      setAuthError('يرجى إدخال رمز التحقق');
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    try {
      await chatAPI.verifyOtp(phoneNumber, otpCode);
      setIsVerified(true);
      setShowOtpModal(false);
    } catch (err) {
      setAuthError(err.message || 'رمز التحقق غير صحيح');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedContact) return;

    const tempId = Date.now();
    const newMessage = {
      id: tempId,
      sender: 'me',
      text: messageInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sending',
    };

    setMessages((prev) => [...prev, newMessage]);
    setMessageInput('');

    try {
      await chatAPI.sendMessage(selectedContact.id, newMessage.text);
      setMessages((prev) =>
        prev.map((msg) => (msg.id === tempId ? { ...msg, status: 'sent' } : msg)),
      );
    } catch (err) {
      console.error('Send failed:', err);
      // Optionally mark as failed
    }
  };

  return (
    <Box
      sx={{
        p: 2,
        height: 'calc(100vh - 80px)', // Full height minus header
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Premium Security Banner */}
      {isVerified && (
        <Paper
          elevation={0}
          sx={{
            mb: 2,
            p: 1.5,
            borderRadius: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            background: `linear-gradient(90deg, ${alpha(theme.palette.info.dark, 0.8)}, ${alpha(
              theme.palette.info.main,
              0.8,
            )})`,
            color: '#fff',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          }}
        >
          <SecurityIcon fontSize="small" />
          <Typography variant="body2" fontWeight={600}>
            تنبيه: هذه المحادثة مشفرة ومسجلة لضمان جودة الخدمة والأمان.
          </Typography>
        </Paper>
      )}

      <Paper
        elevation={6}
        sx={{
          flex: 1,
          display: 'flex',
          overflow: 'hidden',
          borderRadius: 4,
          bgcolor: alpha(theme.palette.background.paper, 0.6),
          backdropFilter: 'blur(20px)',
          border: `1px solid ${alpha('#fff', 0.2)}`,
        }}
      >
        {/* Sidebar */}
        <Box
          sx={{
            width: 380,
            display: 'flex',
            flexDirection: 'column',
            borderRight: theme.direction === 'rtl' ? 'none' : `1px solid ${theme.palette.divider}`,
            borderLeft: theme.direction === 'rtl' ? `1px solid ${theme.palette.divider}` : 'none',
            bgcolor: alpha(theme.palette.background.default, 0.4),
          }}
        >
          {/* Sidebar Header */}
          <Box p={3}>
            <Typography variant="h5" fontWeight={800} sx={{ mb: 2, letterSpacing: '-0.5px' }}>
              المحادثات
            </Typography>
            <TextField
              fullWidth
              placeholder="بحث في الرسائل..."
              variant="outlined"
              size="small"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 4,
                  bgcolor: alpha(theme.palette.common.white, 0.1),
                  transition: 'all 0.3s',
                  '&:hover': { bgcolor: alpha(theme.palette.common.white, 0.2) },
                  '& fieldset': { borderColor: 'transparent' },
                  '&.Mui-focused fieldset': { borderColor: theme.palette.primary.main },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          {/* Stories / Active Users */}
          <Box
            sx={{
              px: 3,
              pb: 2,
              display: 'flex',
              gap: 2,
              overflowX: 'auto',
              '::-webkit-scrollbar': { display: 'none' },
            }}
          >
            {[1, 2, 3].map((_, i) => (
              <Stack key={i} alignItems="center" spacing={0.5} sx={{ cursor: 'pointer' }}>
                <Box
                  sx={{
                    p: 0.3,
                    borderRadius: '50%',
                    background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  }}
                >
                  <Avatar sx={{ width: 56, height: 56, border: '2px solid #fff' }} />
                </Box>
                <Typography variant="caption" fontWeight={600}>
                  User
                </Typography>
              </Stack>
            ))}
          </Box>

          <Divider sx={{ opacity: 0.6 }} />

          {/* Contact List */}
          <List sx={{ flex: 1, overflowY: 'auto', p: 1.5 }}>
            {contactsLoading && (
              <Stack spacing={2} p={2}>
                <Skeleton variant="rectangular" height={60} sx={{ borderRadius: 3 }} />
                <Skeleton variant="rectangular" height={60} sx={{ borderRadius: 3 }} />
              </Stack>
            )}

            {!contactsLoading &&
              contacts.map((contact) => (
                <ListItem key={contact.id} disablePadding sx={{ mb: 1 }}>
                  <ListItemButton
                    selected={selectedContact?.id === contact.id}
                    onClick={() => setSelectedContact(contact)}
                    sx={{
                      borderRadius: 3,
                      transition: 'all 0.2s',
                      border: '1px solid transparent',
                      '&.Mui-selected': {
                        bgcolor: alpha(theme.palette.primary.main, 0.08),
                        borderColor: alpha(theme.palette.primary.main, 0.2),
                        '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.12) },
                      },
                      '&:hover': {
                        bgcolor: alpha(theme.palette.action.hover, 0.5),
                        transform: 'translateY(-2px)',
                      },
                    }}
                  >
                    <ListItemAvatar>
                      <Badge
                        overlap="circular"
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                        variant="dot"
                        color={contact.status === 'online' ? 'success' : 'default'}
                      >
                        <Avatar
                          src={contact.avatar}
                          alt={contact.name}
                          sx={{ width: 50, height: 50 }}
                        />
                      </Badge>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Typography variant="subtitle1" fontWeight={700}>
                          {contact.name}
                        </Typography>
                      }
                      secondary={
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {contact.lastMessage}
                        </Typography>
                      }
                    />
                    <Stack alignItems="flex-end" spacing={0.5}>
                      <Typography variant="caption" color="text.secondary" fontWeight={500}>
                        {contact.time}
                      </Typography>
                      {contact.unread > 0 && (
                        <Badge
                          badgeContent={contact.unread}
                          color="error"
                          sx={{ '& .MuiBadge-badge': { fontWeight: 'bold' } }}
                        />
                      )}
                    </Stack>
                  </ListItemButton>
                </ListItem>
              ))}
          </List>
        </Box>

        {/* Messaging Area */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
          {selectedContact ? (
            <>
              {/* Header */}
              <Box
                sx={{
                  p: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: `1px solid ${theme.palette.divider}`,
                  bgcolor: alpha(theme.palette.background.paper, 0.8),
                  backdropFilter: 'blur(10px)',
                  zIndex: 10,
                }}
              >
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar src={selectedContact.avatar} sx={{ width: 45, height: 45 }} />
                  <Box>
                    <Typography variant="h6" fontWeight={700}>
                      {selectedContact.name}
                    </Typography>
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <CircleIcon
                        sx={{
                          fontSize: 10,
                          color: selectedContact.status === 'online' ? 'success.main' : 'grey.400',
                        }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {selectedContact.status === 'online' ? 'متصل الآن' : 'غير متصل'}
                      </Typography>
                    </Stack>
                  </Box>
                </Stack>
                <Stack direction="row" spacing={1}>
                  <IconButton color="primary">
                    <PhoneIcon />
                  </IconButton>
                  <IconButton color="primary">
                    <VideoCallIcon />
                  </IconButton>
                  <IconButton>
                    <InfoIcon />
                  </IconButton>
                </Stack>
              </Box>

              {/* Messages Feed */}
              <Box
                sx={{
                  flex: 1,
                  p: 3,
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2.5,
                  backgroundImage:
                    theme.palette.mode === 'dark'
                      ? 'radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)'
                      : 'radial-gradient(circle, rgba(0,0,0,0.05) 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }}
              >
                {messagesLoading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}>
                    <CircularProgress />
                  </Box>
                ) : (
                  messages.map((msg) => (
                    <Box
                      key={msg.id}
                      sx={{
                        alignSelf: msg.sender === 'me' ? 'flex-end' : 'flex-start',
                        maxWidth: '70%',
                        position: 'relative',
                      }}
                    >
                      <Paper
                        elevation={msg.sender === 'me' ? 4 : 1}
                        sx={{
                          p: 2,
                          px: 3,
                          borderRadius: 3,
                          borderTopLeftRadius: msg.sender !== 'me' ? 0 : 3,
                          borderTopRightRadius: msg.sender === 'me' ? 0 : 3,
                          bgcolor: 'transparent',
                          background:
                            msg.sender === 'me'
                              ? `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`
                              : theme.palette.background.paper,
                          color: msg.sender === 'me' ? '#fff' : 'text.primary',
                        }}
                      >
                        <Typography variant="body1" sx={{ lineHeight: 1.6 }}>
                          {msg.text}
                        </Typography>
                      </Paper>
                      <Stack
                        direction="row"
                        spacing={0.5}
                        alignItems="center"
                        justifyContent={msg.sender === 'me' ? 'flex-end' : 'flex-start'}
                        sx={{ mt: 0.5, px: 0.5 }}
                      >
                        <Typography variant="caption" color="text.secondary" fontSize="0.7rem">
                          {msg.time}
                        </Typography>
                        {msg.sender === 'me' && (
                          <DoneAllIcon
                            sx={{
                              fontSize: 14,
                              color: msg.status === 'read' ? 'primary.main' : 'text.disabled',
                            }}
                          />
                        )}
                      </Stack>
                    </Box>
                  ))
                )}
                <div ref={messagesEndRef} />
              </Box>

              {/* Input Area */}
              <Box
                sx={{
                  p: 2,
                  bgcolor: theme.palette.background.paper,
                  borderTop: `1px solid ${theme.palette.divider}`,
                }}
              >
                <Stack direction="row" spacing={2} alignItems="center">
                  <IconButton color="secondary">
                    <AttachFileIcon />
                  </IconButton>
                  <TextField
                    fullWidth
                    placeholder="اكتب رسالتك..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 5,
                        bgcolor: theme.palette.action.hover,
                        '& fieldset': { border: 'none' },
                        transition: '0.2s',
                        '&:hover': { bgcolor: alpha(theme.palette.action.hover, 0.8) },
                      },
                    }}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton size="small">
                            <EmojiEmotionsIcon color="action" />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                  <Fab
                    color="primary"
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim()}
                    sx={{ boxShadow: theme.shadows[4] }}
                  >
                    <SendIcon />
                  </Fab>
                </Stack>
              </Box>
            </>
          ) : (
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 2,
                opacity: 0.6,
              }}
            >
              <Box
                sx={{ p: 4, borderRadius: '50%', bgcolor: alpha(theme.palette.primary.main, 0.1) }}
              >
                <SendIcon sx={{ fontSize: 60, color: theme.palette.primary.main }} />
              </Box>
              <Typography variant="h5" color="text.secondary" fontWeight={700}>
                اختر محادثة للبدء
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>

      {/* OTP Dialog with Premium Look */}
      <Dialog
        open={showOtpModal}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 5,
            p: 1,
            background: `linear-gradient(135deg, ${theme.palette.background.paper}, ${alpha(
              theme.palette.primary.light,
              0.1,
            )})`,
          },
        }}
        disableEscapeKeyDown
      >
        <DialogTitle sx={{ textAlign: 'center', mt: 2 }}>
          <Avatar
            sx={{
              width: 70,
              height: 70,
              margin: '0 auto',
              bgcolor: theme.palette.primary.main,
              boxShadow: theme.shadows[4],
            }}
          >
            <LockIcon sx={{ fontSize: 35 }} />
          </Avatar>
        </DialogTitle>
        <DialogContent sx={{ textAlign: 'center', mt: 1 }}>
          <Typography variant="h5" fontWeight={800} gutterBottom>
            {authStep === 1 ? 'تسجيل الدخول' : 'التحقق من الرمز'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4, px: 2 }}>
            {authStep === 1
              ? 'أدخل رقم هاتفك للوصول الآمن إلى المحادثات المباشرة'
              : `أدخل الرمز المرسل إلى ${phoneNumber}`}
          </Typography>

          {authError && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>
              {authError}
            </Alert>
          )}

          {authStep === 1 ? (
            <TextField
              fullWidth
              variant="filled"
              label="رقم الهاتف"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              InputProps={{ disableUnderline: true, sx: { borderRadius: 3 } }}
              sx={{
                '& .MuiFilledInput-root': { bgcolor: alpha(theme.palette.primary.main, 0.05) },
              }}
            />
          ) : (
            <Stack direction="row" spacing={2} justifyContent="center" mb={2}>
              <TextField
                fullWidth
                autoFocus
                variant="outlined"
                placeholder="0000"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                inputProps={{ style: { textAlign: 'center', letterSpacing: 10, fontSize: 24 } }}
                sx={{
                  '& .MuiOutlinedInput-root': { borderRadius: 3 },
                }}
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ flexDirection: 'column', gap: 1.5, px: 3, pb: 4 }}>
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={authStep === 1 ? handleSendOtp : handleVerifyOtp}
            disabled={authLoading}
            sx={{
              borderRadius: 3,
              py: 1.5,
              fontSize: '1rem',
              fontWeight: 700,
              boxShadow: theme.shadows[4],
            }}
          >
            {authLoading ? <CircularProgress size={24} color="inherit" /> : 'متابعة'}
          </Button>
          {authStep === 2 && (
            <Button size="small" onClick={() => setAuthStep(1)}>
              تغيير الرقم
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SystemChat;
