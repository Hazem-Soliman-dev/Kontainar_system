---
description: # تحليل شامل لمشروع نظام Kontainar (Kontainar System Project Analysis)
---

هذا المستند يقدم تحليلاً تفصيلياً وكاملاً لمشروع **Kontainar System**، وهو منصة متقدمة للتجارة الإلكترونية وإدارة المخزون متعددة الأدوار (Multi-Role E-commerce & Inventory Management).

---

## 1. نظرة عامة على النظام (System Overview)

نظام **Kontainar** هو حل برمجي متكامل يربط بين عدة أطراف في سلسلة التوريد والتجارة:

1.  **System (Admin):** الإدارة العليا للنظام بالكامل.
2.  **Main Store:** المخزن الرئيسي أو الموزع.
3.  **Supplier:** الموردون الخارجيون الذين يمدون النظام بالمنتجات.
4.  **Sub-Store (Trader):** التجار الفرعيون الذين يديرون متاجرهم الخاصة ويبيعون للمستخدم النهائي.
5.  **Customer:** المتسوق العادي (المستخدم النهائي).

---

## 2. المكدس التقني (Technology Stack)

المشروع مبني باستخدام أحدث التقنيات البرمجية المتاحة حالياً، مما يضمن الأداء العالي وقابلية التوسع.

### الواجهة الأمامية (Frontend - `Kontainar-system`)

- **الإطار العمل (Framework):** React 19
- **أداة البناء (Build Tool):** Vite 6
- **اللغة (Language):** JavaScript (ES Modules)
- **مكتبة الواجهة (UI Library):** Material UI (MUI) v7
- **إدارة الحالة (State Management):** SWR, Context API
- **النماذج (Forms):** Formik + Yup
- **التوجيه (Routing):** React Router v7
- **المخططات البيانية (Charts):** ApexCharts, MUI X-Charts
- **المحررات (Editors):** Tiptap, Quill
- **التدويل (Internationalization):** i18next (دعم لغات متعددة)

### الواجهة الخلفية (Backend - `Kontainar-system_Backend`)

- **الإطار العمل (Framework):** Laravel 12 (أحدث نسخة)
- **اللغة (Language):** PHP 8.2+
- **نوع الـ API:** RESTful API with Sanctum Authentication
- **قاعدة البيانات (Database):** MySQL 8.0 (أساسي)، Redis (للكاش والـ Sessions)
- **المكتبات الرئيسية:**
  - `laravel/sanctum`: للمصادقة وحماية الـ API.
  - `stripe/stripe-php`: لمعالجة المدفوعات.
  - `firebase/php-jwt`: للتعامل مع رموز JWT.

### البنية التحتية (Infrastructure & DevOps)

- **الحاويات (Containerization):** Docker & Docker Compose
- **خادم الويب (Web Server):** Nginx (يعمل كـ Reverse Proxy)
- **الكاش (Caching):** Redis

---

## 3. تحليل هيكلية الملفات (Directory Structure Analysis)

### المجلد الرئيسي (`/`)

يحتوي على ملفات التكوين الخاصة بـ Docker والوثائق العامة.

- `docker-compose.yml`: ملف تعريف الخدمات (Backend, Frontend, MySQL, Redis, Nginx, Mailpit).
- `PROJECT_OVERVIEW.md`: وثيقة باللغة الإنجليزية تشرح المشروع.
- `SUBSTORE_DEPLOYMENT_GUIDE.md`: دليل باللغة العربية لنشر المتاجر الفرعية.

### الواجهة الأمامية (`Kontainar-system/src/`)

هيكلية منظمة تعتمد على الوحدات (Modular Architecture):

- **`routes/`**: تحتوي على ملفات التوجيه لكل دور في النظام:
  - `MainRouter.jsx`: الموجه الرئيسي.
  - `SystemRouter.jsx`: مسارات لوحة تحكم الإدارة (Admin).
  - `SuppliersRouter.jsx`: مسارات لوحة الموردين.
  - `MainStoreRouter.jsx`: مسارات المتجر الرئيسي.
  - `SubStoresRouter.jsx`: مسارات التجار الفرعيين.
  - `ShopRouter.jsx`: مسارات المتجر العام للعملاء.
- **`api/`**: ملفات الاتصال بالـ Backend مقسمة حسب الوظيفة.
- **`views/`**: صفحات الموقع، منظمة غالباً حسب الأقسام (مثل `views/system`, `views/shop`).
- **`context/`**: مزودات الحالة العامة (Authentication, Theme).

### الواجهة الخلفية (`Kontainar-system_Backend/`)

هيكلية Laravel القياسية مع تنظيم متقدم للـ API:

- **`routes/api.php`**: ملف ضخم يحتوي على تعريف جميع نقاط النهاية (Endpoints)، مقسمة بوضوح باستخدام `Route::prefix` و `middleware` لعزل الأدوار.
- **`app/Http/Controllers/Api/`**: المتحكمات (Controllers) مقسمة بمجلدات فرعية لتعكس أدوار النظام:
  - `System/`: للمتحكمات الخاصة بالإدارة (المنتجات، المخازن، المالية...).
  - `Supplier/`: للموردين.
  - `MainStore/`: للمتجر الرئيسي.
  - `SubStore/`: للمتاجر الفرعية.
  - `Customer/`: للعملاء (السلة، الدفع، العناوين).

---

## 4. الوحدات الوظيفية والتفصيلية (Functional Modules Detail)

بناءً على تحليل الكود والـ Routes، يحتوي النظام على الوحدات التالية:

### أ. وحدة النظام والإدارة (System & Admin)

هي العقل المدبر للنظام، وتحتوي على:

- **إدارة المنتجات (PIM):** إضافة وتعديل المنتجات، العلامات التجارية (Brands)، المواصفات، والخيارات.
- **إدارة المخزون (Inventory & WMS):**
  - تعريف المخازن (Warehouses).
  - عمليات الجرد (Stocktakes).
  - التحويلات المخزنية (Transfers).
  - التسويات (Adjustments).
  - تجديد المخزون (Replenishment).
- **النظام المالي والمحاسبي (Finance):**
  - دليل الحسابات (Chart of Accounts).
  - قيود اليومية (Journals).
  - التقارير المالية (ميزان المراجعة، الميزانية العمومية).
- **نظام إدارة المحتوى (CMS):** إدارة صفحات المتجر.

### ب. منصة الموردين (Supplier Platform)

تسمح للموردين الخارجيين بـ:

- إدارة كتالوج منتجاتهم الخاص.
- متابعة الطلبات الخاصة بمنتجاتهم.
- مشاهدة إحصائيات المبيعات والأداء.

### ج. المتجر الرئيسي (Main Store)

- الإشراف على المتاجر الفرعية والموافقة عليها.
- نشر المنتجات للمتاجر الفرعية (Published Products).
- استيراد منتجات من الموردين لإتاحتها في النظام.

### د. المتاجر الفرعية (Sub-Stores / Traders)

- لوحة تحكم خاصة لكل تاجر.
- اختيار منتجات من المتجر الرئيسي لبيعها.
- متابعة طلبات العملاء الخاصة بمتجرهم.

### هـ. تجربة العميل (Customer Experience)

- **التسوق:** تصفح المنتجات، البحث، الفلترة.
- **السلة والدفع:** إدارة سلة التسوق، استخدام الكوبونات، إتمام الطلب (Checkout).
- **الحساب الشخصي:** تتبع الطلبات، إدارة العناوين، قائمة الرغبات (Wishlist).

---

## 5. الحماية والأمان (Security)

- **المصادقة (Authentication):** تعتمد على `Laravel Sanctum`.
- **التحكم في الوصول (RBAC):** يتم استخدام Middleware (`role:admin`, `role:supplier`, `role:trader`, `role:super_admin`) لضمان أن كل مستخدم يصل فقط للبيانات المسموح له بها.
- **تسجيل الدخول الموحد (SSO):** دعم Google OAuth.

## 6. ملاحظات التشغيل (Deployment Notes)

- النظام مصمم ليعمل داخل بيئة **Docker** مما يسهل نشره على أي خادم.
- يتم استخدام **Nginx** كبوابة (Gateway) لتوجيه الطلبات بين الـ Frontend والـ Backend.
- هناك دليل مخصص لنشر المتاجر الفرعية (`SUBSTORE_DEPLOYMENT_GUIDE.md`) يشرح كيفية إعداد الـ Subdomains و SSL لكل متجر فرعي بشكل مستقل.
