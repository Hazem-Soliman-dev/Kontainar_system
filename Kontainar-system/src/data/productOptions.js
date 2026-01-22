// بيانات خيارات المنتج المشتركة

// البيانات الأولية
const initialOptions = [
  {
    id: 1,
    nameAr: 'اللون',
    nameEn: 'Color',
    code: 'COLOR',
    type: 'color',
    required: true,
    multiSelect: false,
    status: 'active',
    usage: 1240,
    lastModified: '2024-01-15',
    position: 1,
    values: [
      {
        id: 'c1',
        valueAr: 'أسود',
        valueEn: 'Black',
        code: 'BLACK',
        quantity: 0,
        priceModifier: 0,
        rewardPoints: 0,
        required: false,
        barcode: '',
        serialNumber: '',
        // قيم فرعية للون الأسود
        subValues: [
          {
            id: 'c1_s1',
            valueAr: 'أسود مطفي',
            valueEn: 'Matte Black',
            code: 'MBLACK',
            quantity: 0,
            priceModifier: 5,
            rewardPoints: 2,
            required: false,
            image: null,
            barcode: '',
            serialNumber: '',
          },
          {
            id: 'c1_s2',
            valueAr: 'أسود لامع',
            valueEn: 'Glossy Black',
            code: 'GBLACK',
            quantity: 0,
            priceModifier: 7,
            rewardPoints: 3,
            required: false,
            image: null,
            barcode: '',
            serialNumber: '',
          },
        ],
      },
      {
        id: 'c2',
        valueAr: 'أبيض',
        valueEn: 'White',
        code: 'WHITE',
        quantity: 0,
        priceModifier: 0,
        rewardPoints: 0,
        required: false,
        barcode: '',
        serialNumber: '',
        subValues: [
          {
            id: 'c2_s1',
            valueAr: 'أوف وايت',
            valueEn: 'Off White',
            code: 'OFFWHITE',
            quantity: 0,
            priceModifier: 0,
            rewardPoints: 0,
            required: false,
            image: null,
            barcode: '',
            serialNumber: '',
          },
        ],
      },
      {
        id: 'c3',
        valueAr: 'أزرق',
        valueEn: 'Blue',
        code: 'BLUE',
        quantity: 0,
        priceModifier: 10,
        rewardPoints: 5,
        required: false,
        barcode: '',
        serialNumber: '',
        // بدون قيم فرعية لعرض حالة عدم وجود قيم فرعية
        subValues: [],
      },
    ],
  },
  {
    id: 2,
    nameAr: 'المقاس',
    nameEn: 'Size',
    code: 'SIZE',
    type: 'size',
    required: true,
    multiSelect: false,
    status: 'active',
    usage: 980,
    lastModified: '2024-01-14',
    position: 2,
    values: [
      {
        id: 's1',
        valueAr: 'صغير',
        valueEn: 'Small',
        code: 'S',
        quantity: 0,
        priceModifier: 0,
        rewardPoints: 0,
        required: false,
        barcode: '',
        serialNumber: '',
        subValues: [],
      },
      {
        id: 's2',
        valueAr: 'متوسط',
        valueEn: 'Medium',
        code: 'M',
        quantity: 0,
        priceModifier: 0,
        rewardPoints: 0,
        required: false,
        barcode: '',
        serialNumber: '',
        subValues: [],
      },
      {
        id: 's3',
        valueAr: 'كبير',
        valueEn: 'Large',
        code: 'L',
        quantity: 0,
        priceModifier: 15,
        rewardPoints: 10,
        required: false,
        barcode: '',
        serialNumber: '',
        subValues: [],
      },
    ],
  },
  // خيار إضافي من نوع اختيار بدون قيم فرعية لإظهار التنوع
  {
    id: 3,
    nameAr: 'الخامة',
    nameEn: 'Material',
    code: 'MATERIAL',
    type: 'select',
    required: false,
    multiSelect: false,
    status: 'active',
    usage: 310,
    lastModified: '2024-01-12',
    position: 3,
    values: [
      {
        id: 'm1',
        valueAr: 'قطن',
        valueEn: 'Cotton',
        code: 'COTTON',
        quantity: 0,
        priceModifier: 0,
        rewardPoints: 0,
        required: false,
        barcode: '',
        serialNumber: '',
        subValues: [],
      },
      {
        id: 'm2',
        valueAr: 'جلد',
        valueEn: 'Leather',
        code: 'LEATHER',
        quantity: 0,
        priceModifier: 20,
        rewardPoints: 10,
        required: false,
        barcode: '',
        serialNumber: '',
        // مثال بقيم فرعية للجلد
        subValues: [
          {
            id: 'm2_s1',
            valueAr: 'جلد طبيعي',
            valueEn: 'Genuine Leather',
            code: 'GLEATH',
            quantity: 0,
            priceModifier: 35,
            rewardPoints: 15,
            required: false,
            image: null,
            barcode: '',
            serialNumber: '',
          },
          {
            id: 'm2_s2',
            valueAr: 'جلد صناعي',
            valueEn: 'PU Leather',
            code: 'PULEATH',
            quantity: 0,
            priceModifier: 10,
            rewardPoints: 5,
            required: false,
            image: null,
            barcode: '',
            serialNumber: '',
          },
        ],
      },
    ],
  },
];

// تحميل البيانات من localStorage أو استخدام البيانات الأولية
export const getProductOptions = () => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('productOptionsData');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (error) {
        console.error('Error parsing product options data:', error);
      }
    }
  }
  return initialOptions;
};

// الحصول على خيار حسب ID
export const getProductOptionById = (id) => {
  const options = getProductOptions();
  return options.find((opt) => opt.id === parseInt(id));
};

// إضافة خيار جديد
export const addProductOption = (option) => {
  const options = getProductOptions();
  const newId = options.length > 0 ? Math.max(...options.map((o) => o.id)) + 1 : 1;
  const newOption = {
    ...option,
    id: newId,
    usage: 0,
    lastModified: new Date().toISOString().split('T')[0],
  };
  const updatedOptions = [...options, newOption];
  if (typeof window !== 'undefined') {
    localStorage.setItem('productOptionsData', JSON.stringify(updatedOptions));
  }
  // إرسال حدث لتحديث المكونات
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('productOptionsUpdated'));
  }
  return newOption;
};

// تحديث خيار موجود
export const updateProductOption = (id, updatedOption) => {
  const options = getProductOptions();
  const updatedOptions = options.map((opt) =>
    opt.id === parseInt(id)
      ? { ...opt, ...updatedOption, lastModified: new Date().toISOString().split('T')[0] }
      : opt,
  );
  if (typeof window !== 'undefined') {
    localStorage.setItem('productOptionsData', JSON.stringify(updatedOptions));
  }
  // إرسال حدث لتحديث المكونات
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('productOptionsUpdated'));
  }
  return updatedOptions.find((opt) => opt.id === parseInt(id));
};

// إعادة تحميل البيانات
export const reloadProductOptionsData = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('productOptionsUpdated'));
  }
};

// الحصول على الخيارات النشطة فقط
export const getActiveProductOptions = () => {
  return getProductOptions().filter((opt) => opt.status === 'active');
};

// الحصول على الخيارات حسب النوع
export const getProductOptionsByType = (type) => {
  return getProductOptions().filter((opt) => opt.type === type);
};

// إضافة قيمة لخيار موجود
export const addValueToOption = (optionId, value) => {
  const options = getProductOptions();
  const optionIndex = options.findIndex((opt) => opt.id === parseInt(optionId));

  if (optionIndex === -1) {
    console.error(`Option with id ${optionId} not found`);
    return null;
  }

  const option = options[optionIndex];
  const newValueId = `val_${Date.now()}`;
  const newValue = {
    ...value,
    id: value.id || newValueId,
  };

  const updatedOption = {
    ...option,
    values: [...(option.values || []), newValue],
    lastModified: new Date().toISOString().split('T')[0],
  };

  const updatedOptions = [...options];
  updatedOptions[optionIndex] = updatedOption;

  if (typeof window !== 'undefined') {
    localStorage.setItem('productOptionsData', JSON.stringify(updatedOptions));
  }

  // إرسال حدث لتحديث المكونات
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('productOptionsUpdated'));
  }

  return newValue;
};

// البيانات للتصدير
export const productOptionsData = getProductOptions();
