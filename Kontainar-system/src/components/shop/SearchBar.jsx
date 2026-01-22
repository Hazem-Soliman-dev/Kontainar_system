import { useState, useEffect, useRef, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  InputBase,
  Paper,
  Typography,
  CircularProgress,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  alpha,
  useTheme,
  IconButton,
  ClickAwayListener,
  Fade,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import productsAPI from '../../api/main-store/products';
import { CustomizerContext } from '../../context/CustomizerContext';

const SearchBar = ({ scrolled, fullWidth = false }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { isLanguage } = useContext(CustomizerContext);
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const searchRef = useRef(null);

  // Debounce logic
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (query.length > 1) {
        setLoading(true);
        setOpen(true);
        try {
          const response = await productsAPI.getAll({ search: query, limit: 20 });
          setResults(response.data || []);
        } catch (error) {
          console.error(error);
          setResults([]);
        } finally {
          setLoading(false);
        }
      } else {
        setResults([]);
        setOpen(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setOpen(false);
  };

  const handleProductClick = (id) => {
    navigate(`/product/${id}`);
    setOpen(false);
  };

  const handleViewAll = () => {
    navigate(`/products?search=${query}`);
    setOpen(false);
  };

  const getLoc = (obj) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[isLanguage] || obj.ar || obj.en || '';
  };

  // Determine if we need specific contrast (Light Mode + Internal Page)
  // Mirroring header logic: Home is always 'dark background' style (transparent/dark glass)
  const isHomePage = location.pathname === '/';
  const isLight = theme.palette.mode === 'light';

  // If it is NOT home page and IS light mode, use dark/contrast styles for text
  // Otherwise (Home or Dark Mode), use white text
  const useContrastStyle = !isHomePage && isLight;

  return (
    <ClickAwayListener onClickAway={() => setOpen(false)}>
      <Box
        ref={searchRef}
        sx={{
          position: 'relative',
          width: fullWidth ? '100%' : '100%',
          maxWidth: fullWidth ? '100%' : { sm: '300px', md: '400px', lg: '600px' },
          mx: fullWidth ? 0 : 2,
          zIndex: 1100,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            bgcolor: useContrastStyle
              ? alpha(theme.palette.common.black, 0.05) // Light grey for internal pages in light mode
              : alpha(theme.palette.common.white, 0.1), // Translucent white for dark mode/home
            borderRadius: '50px',
            px: 2,
            py: 0.5,
            border: '1px solid',
            borderColor: useContrastStyle ? alpha(theme.palette.common.black, 0.1) : 'transparent',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover, &:focus-within': {
              bgcolor: useContrastStyle
                ? alpha(theme.palette.common.black, 0.08)
                : alpha(theme.palette.common.white, 0.15),
              boxShadow: theme.shadows[4],
              borderColor: theme.palette.primary.main,
              transform: 'scale(1.01)',
            },
            // Force text input color based on context
            '& .MuiInputBase-root': {
              color: useContrastStyle ? theme.palette.text.primary : '#fff',
            },
            '& .MuiInputBase-input::placeholder': {
              color: useContrastStyle ? theme.palette.text.secondary : 'rgba(255,255,255,0.7)',
              opacity: 1,
            },
            '& .search-icon-root': {
              color: useContrastStyle ? theme.palette.text.secondary : 'rgba(255,255,255,0.7)',
            },
            '& .clear-icon-root': {
              color: useContrastStyle ? theme.palette.text.secondary : 'rgba(255,255,255,0.7)',
            },
          }}
        >
          <SearchIcon
            className="search-icon-root"
            sx={{
              mr: 1,
              transition: 'color 0.3s',
              '.MuiBox-root:focus-within &': { color: 'primary.main' },
            }}
          />
          <InputBase
            placeholder={t('ابحث عن المنتجات...')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              if (query.length > 1) setOpen(true);
            }}
            fullWidth
            sx={{
              ml: 1,
              fontSize: '0.95rem',
              fontWeight: 500,
            }}
          />
          {loading ? (
            <CircularProgress size={20} sx={{ color: 'text.secondary', ml: 1 }} />
          ) : query ? (
            <IconButton
              size="small"
              onClick={handleClear}
              className="clear-icon-root"
              sx={{ ml: 1 }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          ) : null}
        </Box>

        {/* Results Dropdown */}
        <Fade in={open && (results.length > 0 || loading)}>
          <Paper
            elevation={0}
            sx={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              mt: 1.5,
              borderRadius: 4,
              overflow: 'hidden',
              bgcolor: 'background.paper',
              boxShadow:
                theme.palette.mode === 'dark'
                  ? '0 10px 40px rgba(0,0,0,0.5)'
                  : '0 10px 40px rgba(0,0,0,0.1)',
              border: `1px solid ${theme.palette.divider}`,
              zIndex: 1200,
            }}
          >
            {results.length > 0 ? (
              <List
                disablePadding
                sx={{
                  maxHeight: 400, // Scrollable height
                  overflowY: 'auto',
                  '&::-webkit-scrollbar': { width: 6 },
                  '&::-webkit-scrollbar-thumb': {
                    bgcolor: alpha(theme.palette.text.disabled, 0.2),
                    borderRadius: 4,
                  },
                }}
              >
                {results.map((product) => (
                  <ListItem disablePadding key={product.id}>
                    <ListItemButton
                      onClick={() => handleProductClick(product.id)}
                      sx={{
                        py: 1.5,
                        px: 2,
                        borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                        transition: 'all 0.2s',
                        '&:hover': {
                          bgcolor: alpha(theme.palette.primary.main, 0.04),
                          pl: 3,
                        },
                      }}
                    >
                      <Box
                        component="img"
                        src={product.main_image}
                        alt={getLoc(product.name)}
                        sx={{
                          width: 60,
                          height: 60,
                          borderRadius: 2,
                          objectFit: 'cover',
                          bgcolor: 'action.hover',
                          marginInlineEnd: 2,
                          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        }}
                      />
                      <ListItemText
                        primary={
                          <Typography variant="subtitle2" fontWeight={700} noWrap>
                            {getLoc(product.name)}
                          </Typography>
                        }
                        secondary={
                          <Typography variant="caption" color="text.secondary">
                            {getLoc(product.category?.name || t('منتج'))}
                            {product.price && ` • ${product.price} ر.س`}
                          </Typography>
                        }
                      />
                    </ListItemButton>
                  </ListItem>
                ))}
                <Box
                  onClick={handleViewAll}
                  sx={{
                    p: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    bgcolor: alpha(theme.palette.primary.main, 0.05),
                    color: 'primary.main',
                    fontWeight: 700,
                    transition: 'all 0.2s',
                    '&:hover': {
                      bgcolor: 'primary.main',
                      color: 'white',
                    },
                  }}
                >
                  <Typography variant="button" sx={{ mx: 1 }}>
                    {t('تصفح جميع النتائج')}
                  </Typography>
                  <ArrowForwardIcon fontSize="small" />
                </Box>
              </List>
            ) : (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography color="text.secondary">{t('لا توجد نتائج مطابقة')}</Typography>
              </Box>
            )}
          </Paper>
        </Fade>
      </Box>
    </ClickAwayListener>
  );
};

export default SearchBar;
