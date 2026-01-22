import React, { useRef } from 'react';
import SupStores from '../../../components/platform/sub-stores/SupStores.jsx';
import { useNavigate } from 'react-router-dom';

// Route constants
const ROUTES = {
  SUB_STORES_BASE: '/sub-stores',
  NEW_STORE: '/sub-stores/new',
  DASHBOARD: (storeId) => `/sub-stores/${storeId}/dashboard`,
  SETTINGS: (storeId) => `/sub-stores/${storeId}/settings`,
  MESSAGES: (storeId) => `/sub-stores/${storeId}/messages`,
  EDIT: (storeId) => `/sub-stores/${storeId}/edit`,
};

const SubStoresSelector = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const handleEnterDashboard = (store) => {
    // Navigate to the selected sub-store's dashboard
    // Store the selected store ID in localStorage or context for the full layout to use
    localStorage.setItem('selectedSubStore', JSON.stringify(store));
    navigate(ROUTES.DASHBOARD(store.id));
  };

  const handleExternalLink = (store) => {
    window.open(`https://${store.domain}`, '_blank');
  };

  const handleSettings = (store) => {
    // Navigate to store settings page
    localStorage.setItem('selectedSubStore', JSON.stringify(store));
    navigate(ROUTES.SETTINGS(store.id));
  };

  const handleChat = (store) => {
    // Navigate to chat/messages page for this store
    localStorage.setItem('selectedSubStore', JSON.stringify(store));
    navigate(ROUTES.MESSAGES(store.id));
  };

  const handleMore = (store, action) => {
    switch (action) {
      case 'edit':
        localStorage.setItem('selectedSubStore', JSON.stringify(store));
        navigate(ROUTES.EDIT(store.id));
        break;
      case 'duplicate':
        // Duplicate store logic
        const duplicatedStore = {
          ...store,
          id: Date.now(),
          name: `${store.name} (نسخة)`,
          domain: `copy-${store.domain}`,
          status: 'draft',
        };
        console.log('Duplicating store:', duplicatedStore);
        // Here you would typically make an API call to create the duplicated store
        alert(`تم نسخ المتجر: ${store.name}`);
        break;
      case 'pause':
        // Pause store logic
        console.log('Pausing store:', store.name);
        alert(`تم إيقاف المتجر: ${store.name}`);
        // Here you would typically make an API call to update store status
        break;
      case 'activate':
        // Activate store logic
        console.log('Activating store:', store.name);
        alert(`تم تفعيل المتجر: ${store.name}`);
        // Here you would typically make an API call to update store status
        break;
      case 'delete':
        // Delete store logic
        if (window.confirm(`هل أنت متأكد من حذف المتجر "${store.name}"؟`)) {
          console.log('Deleting store:', store.name);
          alert(`تم حذف المتجر: ${store.name}`);
          // Here you would typically make an API call to delete the store
        }
        break;
      default:
        console.log('Unknown action:', action);
    }
  };

  const handleImport = () => {
    // Trigger file input click
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = e.target.result;
          // Parse CSV and import stores
          console.log('Importing CSV file:', file.name);
          console.log('CSV content:', text);
          alert(`تم استيراد الملف: ${file.name}`);
          // Here you would typically parse the CSV and make API calls to import stores
        } catch (error) {
          console.error('Error importing CSV:', error);
          alert('حدث خطأ أثناء استيراد الملف');
        }
      };
      reader.readAsText(file);
    }
    // Reset file input
    event.target.value = '';
  };

  const handleExport = () => {
    // Export stores data as CSV - This would need to fetch data from API
    // For now, show a message that export functionality requires API data
    alert('سيتم تصدير البيانات من الخادم قريباً');
    console.log('Export requested - would fetch from API');
  };

  const handleNewStore = () => {
    // Navigate to create new store page
    navigate(ROUTES.NEW_STORE);
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
      <SupStores
        onEnterDashboard={handleEnterDashboard}
        onExternalLink={handleExternalLink}
        onSettings={handleSettings}
        onChat={handleChat}
        onMore={handleMore}
        onImport={handleImport}
        onExport={handleExport}
        onNewStore={handleNewStore}
      />
    </>
  );
};

export default SubStoresSelector;
