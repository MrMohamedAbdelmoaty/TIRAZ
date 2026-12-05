# ============================================================
# طِراز | TIRAZ — دليل النشر الكامل
# الاسم: محمد عبدالمعطى (الأدمن)
# الـStack: كله مجاني — GitHub + Render أو Vercel + Supabase
# ============================================================

## 🗂️ هيكل الـrepo (اللي هترفعه على GitHub)

```
your-repo/
├── render.yaml          ← إعداد Render (اختياري لو هتنشر عليه)
└── store/               ← كل المتجر جوّاه
    ├── index.html
    ├── about.html
    ├── faq.html
    ├── en/index.html
    ├── admin/index.html         ← لوحة التحكم (محمد عبدالمعطى)
    ├── assets/
    │   ├── config.js            ⭐️ الإعدادات الأساسية (عدّل هنا)
    │   ├── db.js                ← ربط Supabase
    │   ├── site.js              ← تطبيق إعدادات المتجر تلقائيًا
    │   ├── cart.js              ← السلة
    │   ├── analytics.js         ← GA4 + Meta Pixel (لكل اختياري)
    │   ├── styles.css
    │   └── marketing-copy.md    ← نصوص إعلانات جاهزة
    ├── supabase/schema.sql      ← نفّذه في Supabase
    └── vercel.json
```

---

## 1️⃣ إنشاء الحسابات (كلها مجانية — 10 دقايق)

| الخطوة | المنصة | ماذا تفعل |
|---|---|---|
| GitHub | [github.com/signup](https://github.com/signup) | اعمل حساب |
| Supabase | [supabase.com](https://supabase.com) | اعمل مشروع مجاني |
| Render **أو** Vercel | [render.com](https://render.com) / [vercel.com](https://vercel.com) | اربط GitHub |

---

## 2️⃣ Supabase (5 دقايق)

1. **New Project** → اسم: `tiraz` → كلمة سر قوية → Create
2. **SQL Editor** → New query → الصق كل محتوى `store/supabase/schema.sql` → **Run**
3. **Settings → API** → انسخ:
   - **Project URL** → حطه في `assets/config.js` → `SUPABASE_URL`
   - **anon public key** → حطه في `assets/config.js` → `SUPABASE_ANON_KEY`
4. **غيّر كلمة سر لوحة التحكم** (في SQL Editor):
   ```sql
   update public.admin_settings set read_token = 'كلمة-سر-قوية-بتاعتك' where id = 1;
   ```

---

## 3️⃣ ارفع على GitHub

**طريقة 1 — الموقع:**
1. GitHub → **New repository** → اسمه `tiraz-store` → Public → Create
2. **uploading an existing file** → اسحب مجلد `store/` + ملف `render.yaml` → Commit

**طريقة 2 — Command Line:**
```bash
cd /path/to/your-project
git init
git add .
git commit -m "Tiraz store — initial"
git branch -M main
git remote add origin https://github.com/USERNAME/tiraz-store.git
git push -u origin main
```

---

## 4️⃣ النشر — اختر واحد

### 🟣 Render (اللي طلبته)
1. [dashboard.render.com](https://dashboard.render.com) → **New** → **Blueprint**
2. اربط GitHub → اختر الـrepo → Render هيقرأ `render.yaml` تلقائيًا → **Apply**
3. خلال دقيقة: `https://tiraz-store.onrender.com`
4. أي push على GitHub = نشر تلقائي

### ⚫️ Vercel (بديل أسرع)
1. [vercel.com/new](https://vercel.com/new) → اختر الـrepo
2. **Root Directory** = `store`
3. Framework: **Other** → Deploy
4. `https://tiraz-store.vercel.app`

---

## 5️⃣ جرّب لوحة التحكم

1. افتح `https://your-site.onrender.com/admin`
2. اكتب كلمة السر اللي حطتها في `admin_settings.read_token`
3. **هتلاقي 5 تابات كاملة:**

| التاب | اللي تقدر تعمله |
|---|---|
| 📦 **الطلبات** | تغيير حالة أي طلب (جديد ← مؤكد ← تنفيذ ← شحن ← تسليم) + واتساب مباشر للعميل + حذف |
| 🧵 **المنتجات** | إضافة/تعديل/حذف/إخفاء منتج، تغيير السعر، ترتيب، تفعيل B2B |
| 🏢 **عروض الأسعار** | متابعة طلبات الشركات وتغيير حالتها |
| ⚙️ **إعدادات المتجر** | **تعديل كل نصوص الموقع**: اسم البراند، عنوان الصفحة الرئيسية، شريط الإعلان، رقم الواتساب، الإيميل، السجل التجاري، الرقم الضريبي، أسعار الشحن… |
| ✉️ **المشتركون** | قائمة الإيميلات |

**كل ما تعدله في الإعدادات أو المنتجات → يظهر على المتجر فورًا** بمجرد Refresh.

---

## 6️⃣ التعديلات اللي محتاجة منك

### في `assets/config.js`:
```js
SUPABASE_URL: "https://xxxx.supabase.co"   ← من Supabase
SUPABASE_ANON_KEY: "eyJhbGci..."           ← من Supabase
ADMIN_NAME: "محمد عبدالمعطى"               ← ثابت
WHATSAPP_NUMBER: "9665XXXXXXXX"            ← رقمك الحقيقي
```

### في Supabase بعد النشر (من لوحة التحكم ⚙️):
- اسم البراند الحقيقي (لو هتغير "طِراز")
- رقم الواتساب
- السجل التجاري / الضريبي
- أسعار الشحن
- نصوص الصفحة الرئيسية

---

## 7️⃣ بعد النشر — SEO و سيو مجاني

1. **Google Search Console** — [search.google.com/search-console](https://search.google.com/search-console)
   - أضف الموقع → تحقق بحسابك على DNS → Submit sitemap
2. **Google Business Profile** — [business.google.com](https://business.google.com) ⭐️ **مهم جدًا لمكة**
   - أضف المشغل: "تطريز بالأسماء — مكة المكرمة"
   - هيظهر في خرائط جوجل لزوار الحرم
3. **Meta Business Suite** — اربط صفحة إنستجرام/فيسبوك + كتالوج المنتجات (مجاني)

---

## 🔒 الأمان

| الطبقة | آلية الحماية |
|---|---|
| قراءة عامة | `products` و `site_settings` قراءة عامة (زي أي متجر) |
| كتابة الطلبات | `anon` يقدر يعمل INSERT بس — مش يقرأ |
| قراءة الطلبات | تحتاج `x-admin-token` = `admin_settings.read_token` |
| لوحة التحكم | كلمة سر → localStorage → header في كل طلب |

⚠️ **النقطة الوحيدة**: مفتاح `anon` موجود في الموقع (طبيعي — هو مصمم كده). الأمان الحقيقي في RLS + كلمة السر.

---

## 🆘 لو حصلت مشكلة

| المشكلة | الحل |
|---|---|
| اللوحة بتقول "تعذر القراءة" | تأكد من كلمة السر ومن تنفيذ `schema.sql` كاملًا |
| المنتجات مش ظاهرة في المتجر | جرّب القائمة من اللوحة → "المنتجات" → تأكد أنها "نشطة" |
| صفحة بيضاء بعد النشر | تأكد أن Root Directory = `store` (في Render و Vercel) |
| واتساب مش بيشتغل | تأكد من الرقم في `config.js` بدون + ولا مسافات |

---

## 📈 خطة الإطلاق في 7 أيام

- **يوم 1**: نشر المتجر + Supabase + اختبار الدفع عند الاستلام
- **يوم 2**: تصوير 3 منتجات (سجادة/مناشف/عباية) — صور حقيقية
- **يوم 3**: Google Business Profile + صفحة إنستجرام
- **يوم 4**: أول 3 منشورات (نسخ جاهزة في `marketing-copy.md`)
- **يوم 5**: كلم 5 فنادق/حملات عمرة بالـعرض الجاهز (B2B)
- **يوم 6**: Meta Ads مستهدفة (مكة + العزيزية + 30 كم) بميزانية 100 ر.س/يوم
- **يوم 7**: تابع الطلبات وعدّل الأسعار من لوحة التحكم

**بالتوفيق يا محمد 🚀 — المشروع جاهز، والمكنات عندك.**
