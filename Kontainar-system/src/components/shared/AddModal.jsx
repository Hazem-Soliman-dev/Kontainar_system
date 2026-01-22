import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Typography,
} from '@mui/material';
import { Save as SaveIcon } from '@mui/icons-material';
import PropTypes from 'prop-types';
import {
  handleDialogClose,
  getDialogTransitionProps,
  removeAriaHidden,
} from '../../utils/dialogUtils';

const AddModal = ({
  open,
  onClose,
  onSave,
  loading = false,
  titleAr,
  titleEn,
  maxWidth = 'md',
  fullWidth = true,
  cancelLabelAr = 'إلغاء',
  saveLabelAr = 'حفظ',
  children,
}) => {
  const handleClose = handleDialogClose(onClose);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      hideBackdrop={false}
      disableScrollLock={false}
      TransitionProps={{
        ...getDialogTransitionProps(),
        onEntered: () => {
          // إزالة aria-hidden لحل مشكلة Focus
          removeAriaHidden();

          // ضمان أن Focus في مكانه الصحيح داخل Dialog
          const firstInput = document.querySelector(
            '[role="dialog"] input:not([disabled]), [role="dialog"] textarea:not([disabled]), [role="dialog"] select:not([disabled])',
          );
          if (firstInput && typeof firstInput.focus === 'function') {
            firstInput.focus();
          }
        },
      }}
    >
      <DialogTitle>
        <Stack direction="column" spacing={0.5}>
          <Typography variant="h6">{titleAr}</Typography>
          {titleEn ? (
            <Typography variant="caption" color="text.secondary">
              {titleEn}
            </Typography>
          ) : null}
        </Stack>
      </DialogTitle>
      <DialogContent>{children}</DialogContent>
      <DialogActions>
        <Button onClick={(e) => handleClose(e, 'buttonClick')}>{cancelLabelAr}</Button>
        <Button
          variant="contained"
          onClick={(e) => {
            if (onSave) {
              onSave(e);
            }
          }}
          disabled={loading}
          startIcon={<SaveIcon />}
        >
          {loading ? 'جاري الحفظ...' : saveLabelAr}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

AddModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func,
  onSave: PropTypes.func,
  loading: PropTypes.bool,
  titleAr: PropTypes.string.isRequired,
  titleEn: PropTypes.string,
  maxWidth: PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl', false]),
  fullWidth: PropTypes.bool,
  cancelLabelAr: PropTypes.string,
  saveLabelAr: PropTypes.string,
  children: PropTypes.node,
};

export default AddModal;
