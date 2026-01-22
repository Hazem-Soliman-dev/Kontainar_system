-- سكريبت لإنشاء مستخدم قاعدة البيانات وإعطائه الصلاحيات
-- قم بتشغيل هذا السكريبت كـ root في MySQL

-- إنشاء المستخدم (استبدل 'your_password' بكلمة المرور المطلوبة)
CREATE USER IF NOT EXISTS 'kontainar'@'localhost' IDENTIFIED BY 'your_password';

-- إعطاء جميع الصلاحيات على قاعدة البيانات
GRANT ALL PRIVILEGES ON kontainar_system.* TO 'kontainar'@'localhost';

-- أو إذا كانت قاعدة البيانات اسمها مختلف
-- GRANT ALL PRIVILEGES ON KONTAINAR.* TO 'kontainar'@'localhost';

-- تطبيق التغييرات
FLUSH PRIVILEGES;

-- للتحقق من إنشاء المستخدم
SELECT User, Host FROM mysql.user WHERE User = 'kontainar';

