/**
 * Utility functions for handling Dialog aria-hidden issues
 */

/**
 * Remove aria-hidden attribute from root element
 */
export const removeAriaHidden = () => {
  const root = document.getElementById('root');
  if (root && root.hasAttribute('aria-hidden')) {
    root.removeAttribute('aria-hidden');
  }
};

/**
 * Remove aria-hidden from root and blur active element
 */
export const cleanupDialogFocus = () => {
  // Remove focus from active element
  if (document.activeElement && document.activeElement.blur) {
    document.activeElement.blur();
  }
  // Remove aria-hidden from root
  removeAriaHidden();
  // Restore focus to body
  if (document.body) {
    document.body.focus();
  }
};

/**
 * Default TransitionProps for Dialogs to handle aria-hidden
 */
export const getDialogTransitionProps = () => ({
  onEntered: () => {
    // Remove aria-hidden when dialog opens
    removeAriaHidden();
  },
  onExited: () => {
    // Cleanup when dialog closes
    cleanupDialogFocus();
  },
});

/**
 * Default props for MUI Dialog to prevent aria-hidden issues
 */
export const getDialogDefaultProps = () => ({
  disableEnforceFocus: true,
  disableAutoFocus: true,
  disableRestoreFocus: true,
  TransitionProps: getDialogTransitionProps(),
});

/**
 * Handle dialog close with cleanup
 */
export const handleDialogClose = (onClose) => (event, reason) => {
  cleanupDialogFocus();
  if (onClose) {
    onClose(event, reason);
  }
};

