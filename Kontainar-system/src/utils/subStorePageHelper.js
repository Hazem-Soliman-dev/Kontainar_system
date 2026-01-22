/**
 * Helper function to update all sub-store pages with store context
 * This provides a consistent pattern for adding store info headers
 */

export const getStoreInfoHeader = (selectedStore) => {
  if (!selectedStore) return null;
  
  return {
    component: (
      <Paper sx={{ p: 2, mb: 3, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          {selectedStore.name}
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.9 }}>
          {selectedStore.domain}
        </Typography>
      </Paper>
    )
  };
};

export const createBreadcrumb = (storeId, items) => {
  return items.map(item => ({
    ...item,
    to: item.to ? item.to.replace('/sub-stores/', `/sub-stores/${storeId}/`) : item.to
  }));
};

