import React, { useRef } from 'react';
import Suppliers from '../../../components/platform/suppliers/Suppliers.jsx';
import { useNavigate } from 'react-router-dom';

// Route constants
const ROUTES = {
  SUPPLIERS_BASE: '/suppliers',
  NEW_SUPPLIER: '/suppliers/new',
  DASHBOARD: (supplierId) => `/suppliers/${supplierId}/dashboard`,
  PROFILE: (supplierId) => `/suppliers/${supplierId}/profile`,
  PRODUCTS: (supplierId) => `/suppliers/${supplierId}/products/list`,
  EDIT: (supplierId) => `/suppliers/${supplierId}/edit`,
};

const SuppliersSelector = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const handleEnterDashboard = (supplier) => {
    // Navigate to the selected supplier's dashboard
    // Store the selected supplier ID in localStorage or context for the full layout to use
    localStorage.setItem('selectedSupplier', JSON.stringify(supplier));
    navigate(ROUTES.DASHBOARD(supplier.id));
  };

  const handleContact = (supplier) => {
    // Open contact options (phone or email)
    const choice = window.confirm(
      `الاتصال بـ ${supplier.contactPerson}\n\nموافق: اتصال هاتفي\nإلغاء: إرسال بريد إلكتروني`,
    );
    if (choice) {
      window.location.href = `tel:${supplier.phone}`;
    } else {
      window.location.href = `mailto:${supplier.email}`;
    }
  };

  const handleSettings = (supplier) => {
    // Navigate to supplier profile/settings page
    localStorage.setItem('selectedSupplier', JSON.stringify(supplier));
    navigate(ROUTES.PROFILE(supplier.id));
  };

  const handleMore = (supplier, action) => {
    switch (action) {
      case 'edit':
        localStorage.setItem('selectedSupplier', JSON.stringify(supplier));
        navigate(ROUTES.EDIT(supplier.id));
        break;
      case 'duplicate':
        // Duplicate supplier logic
        const duplicatedSupplier = {
          ...supplier,
          id: Date.now(),
          name: `${supplier.name} (نسخة)`,
          companyName: `${supplier.companyName} (Copy)`,
          status: 'pending',
        };
        console.log('Duplicating supplier:', duplicatedSupplier);
        // Here you would typically make an API call to create the duplicated supplier
        alert(`تم نسخ المورد: ${supplier.name}`);
        break;
      case 'suspend':
        // Suspend supplier logic
        console.log('Suspending supplier:', supplier.name);
        alert(`تم تعليق المورد: ${supplier.name}`);
        // Here you would typically make an API call to update supplier status
        break;
      case 'activate':
        // Activate supplier logic
        console.log('Activating supplier:', supplier.name);
        alert(`تم تفعيل المورد: ${supplier.name}`);
        // Here you would typically make an API call to update supplier status
        break;
      case 'delete':
        // Delete supplier logic
        if (window.confirm(`هل أنت متأكد من حذف المورد "${supplier.name}"؟`)) {
          console.log('Deleting supplier:', supplier.name);
          alert(`تم حذف المورد: ${supplier.name}`);
          // Here you would typically make an API call to delete the supplier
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
          // Parse CSV and import suppliers
          console.log('Importing CSV file:', file.name);
          console.log('CSV content:', text);
          alert(`تم استيراد الملف: ${file.name}`);
          // Here you would typically parse the CSV and make API calls to import suppliers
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
    // Export suppliers data as CSV - This would need to fetch data from API
    // For now, show a message that export functionality requires API data
    alert('سيتم تصدير البيانات من الخادم قريباً');
    console.log('Export requested - would fetch from API');
  };

  const handleNewSupplier = () => {
    // Navigate to create new supplier page
    navigate(ROUTES.NEW_SUPPLIER);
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
      <Suppliers
        onEnterDashboard={handleEnterDashboard}
        onContact={handleContact}
        onSettings={handleSettings}
        onMore={handleMore}
        onImport={handleImport}
        onExport={handleExport}
        onNewSupplier={handleNewSupplier}
      />
    </>
  );
};

export default SuppliersSelector;

