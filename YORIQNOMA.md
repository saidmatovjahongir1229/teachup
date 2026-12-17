# TeachUp — o'rnatish yo'riqnomasi

Bu yo'riqnoma TeachUp saytini internetga joylash va ishga tushirish uchun. **EduNavigator saytiga hech qanday aloqasi yo'q:** TeachUp uchun alohida, yangi repo ochiladi.

## Fayllar

| Fayl | Nima uchun |
|---|---|
| `index.html` | Saytning asosiy sahifasi |
| `app.js` | Saytning butun mantig'i |
| `content.js` | Savollar, modullar, testlar, vaziyatlar, kundalik savollari. Matnlarni shu yerda o'zgartirasiz |
| `config.js` | Supabase manzili va kaliti. Bo'sh bo'lsa, sayt **demo rejimida** ishlaydi |
| `domen/CNAME` | Domen nomi (`teachup.site`). **Faqat 4-bosqichda**, domen sotib olingandan keyin yuklanadi |
| `supabase/schema.sql` | Ma'lumotlar bazasini yaratadigan SQL |
| `supabase/baholash/index.ts` | Kundalikni AI orqali baholaydigan server funksiyasi |

Ish 3 bosqichdan iborat, 4-bosqich (o'z domeningiz) ixtiyoriy. **1-bosqichdan keyinoq sayt internetda ishlaydi** (demo rejimida). Imtihonga ulgurmasangiz, shuning o'zi yetadi.

---

## 1-bosqich. Saytni GitHub Pages'ga joylash (15 daqiqa)

1. github.com'ga o'z akkauntingiz bilan kiring.
2. O'ng yuqoridagi **+** belgisini bosib, **New repository** ni tanlang.
   - Repository name: `teachup`
   - **Public** ni belgilang
   - **Create repository** ni bosing
3. Ochilgan sahifada **uploading an existing file** havolasini bosing.
4. Arxivdan chiqarilgan `teachup` papkasidagi **barcha fayl va papkalarni** (`index.html`, `app.js`, `content.js`, `config.js`, `YORIQNOMA.md`, `supabase` papkasi). **`domen` papkasini hozircha yuklamang** sudrab tashlang. So'ng **Commit changes** ni bosing.
5. Repo ichida **Settings → Pages** bo'limiga kiring:
   - Source: **Deploy from a branch**
   - Branch: **main**, papka: **/ (root)** → **Save**
6. 1–3 daqiqa kuting. Sayt quyidagi manzilda ochiladi:
   `https://SIZNING-LOGIN.github.io/teachup/`

Endi sayt **demo rejimida** ishlaydi. Tepada sariq "Demo rejimi" yozuvi turadi. Kirish sahifasidagi "Talaba", "O'qituvchi" va "Administrator" tugmalari tayyor akkauntlarni ochadi. Ma'lumotlar har bir foydalanuvchining o'z brauzerida saqlanadi.

---

## 2-bosqich. Haqiqiy ma'lumotlar bazasini ulash — Supabase (30–40 daqiqa)

### 2.1. Loyiha ochish
1. supabase.com'ga kiring va **Start your project** ni bosing. GitHub akkauntingiz bilan kirish eng oson.
2. **New project** ni bosing:
   - Name: `teachup`
   - Database Password: murakkab parol o'ylab toping va **yozib qo'ying**
   - Region: sizga eng yaqinini tanlang, masalan **Central EU (Frankfurt)**
   - Free (bepul) reja
3. Loyiha tayyor bo'lishini 1–2 daqiqa kuting.

### 2.2. Bazani yaratish
1. Chap menyuda **SQL Editor** → **New query** ni oching.
2. `supabase/schema.sql` faylini Bloknot yoki VS Code'da oching. Ichidagi **hamma matnni** nusxalab, SQL Editor'ga qo'ying.
3. **Run** ni bosing. Pastda `Success. No rows returned` chiqishi kerak.

Shu bilan jadvallar, xavfsizlik qoidalari va uchta namunaviy guruh (PB-21, PB-22 — tajriba, PB-23 — nazorat) yaratiladi.

### 2.3. Kirish sozlamalari
1. Chap menyuda **Authentication** bo'limiga kiring.
2. **Sign In / Providers** (yoki **Providers → Email**) sahifasida **Confirm email** ni **o'chiring** va saqlang. Shunda talabalar pochtasini tasdiqlamasdan darhol kira oladi.
3. **URL Configuration** sahifasida **Site URL** ga sayt manzilingizni yozing: `https://SIZNING-LOGIN.github.io/teachup/`. Bu parolni tiklash havolasi to'g'ri ishlashi uchun kerak.

### 2.4. Saytni bazaga ulash
1. Supabase'da yuqoridagi **Connect** tugmasini bosing (yoki **Project Settings → API** ga kiring).
2. Ikki qiymatni nusxalang:
   - **Project URL**, masalan `https://abcdxyz.supabase.co`
   - **anon public** (yoki **publishable**) kalit
3. GitHub'dagi `teachup` repoda `config.js` faylini oching, **qalam** belgisini (Edit) bosing va ikki qiymatni qo'shtirnoq ichiga qo'ying:
   ```js
   SUPABASE_URL: "https://abcdxyz.supabase.co",
   SUPABASE_ANON_KEY: "eyJhbGciOi...uzun kalit..."
   ```
4. **Commit changes** ni bosing, 1–2 daqiqa kutib, saytni yangilang. Sariq "Demo rejimi" yozuvi yo'qolsa, sayt bazaga ulandi.

> ⚠️ `config.js` ga **faqat anon/publishable** kalitni qo'ying. **service_role** (secret) kalit maxfiy, uni hech qachon saytga qo'ymang. anon kalitning ochiq turishi xavfsiz: ma'lumotlarni bazadagi xavfsizlik qoidalari himoya qiladi.

### 2.5. Akkauntlar va rollar
1. Saytda **Ro'yxatdan o'tish** orqali 3 ta akkaunt oching (3 xil e-pochta):
   - o'zingiz (administrator bo'lasiz)
   - o'qituvchi (masalan, ikkinchi pochtangiz)
   - sinov talabasi
2. Supabase → **SQL Editor** → **New query** da quyidagini yozing (e-pochtalarni o'zingiznikiga almashtiring) va **Run** ni bosing:
   ```sql
   update public.profiles set role = 'admin'
     where id = (select id from auth.users where email = 'SIZNING@pochta.uz');
   update public.profiles set role = 'oqituvchi'
     where id = (select id from auth.users where email = 'USTOZ@pochta.uz');
   ```
3. Saytdan chiqib, qayta kiring. Admin akkauntida **Sozlamalar**, **Foydalanuvchilar** va **Kontent** bo'limlari paydo bo'ladi. Bundan keyin boshqa o'qituvchilarga rolni saytning o'zidan, **Foydalanuvchilar** bo'limida berasiz.

---

## 3-bosqich. AI baholashni ulash — Gemini (15 daqiqa)

### 3.1. Gemini API kaliti
1. aistudio.google.com'ga Google akkauntingiz bilan kiring.
2. **Get API key** → **Create API key** ni bosing va kalitni nusxalang.

Bepul darajada so'rovlar soni cheklangan va yuborilgan matnlar Google tomonidan mahsulotni yaxshilashga ishlatilishi mumkin. Shuning uchun AI'ga ism-familiya **yuborilmaydi**, faqat javob matnlari ketadi. Ro'yxatdan o'tishdagi rozilik matnida ham bu yozilgan.

### 3.2. Funksiyani joylash
1. Supabase → chap menyuda **Edge Functions** → **Deploy a new function** → **Via Editor** ni tanlang.
2. Funksiya nomi: **`baholash`** (aynan shunday, kichik harflar bilan).
3. Muharrirdagi namunaviy kodni o'chiring. O'rniga `supabase/baholash/index.ts` faylining **hamma matnini** qo'ying.
4. **Deploy function** ni bosing.

### 3.3. Kalitni saqlash
1. **Edge Functions → Secrets** (yoki **Project Settings → Edge Functions → Secrets**) bo'limiga kiring.
2. **Add new secret** ni bosing:
   - Name: `GEMINI_API_KEY`
   - Value: Google AI Studio'dan olgan kalitingiz
3. Saqlang.

Funksiya avval **Gemini 3.5 Flash** modelini ishlatadi, u javob bermasa **Gemini 3.5 Flash-Lite** ga o'tadi. Boshqa model kerak bo'lsa, `GEMINI_MODEL` nomli secret qo'shib, model nomini yozing (masalan `gemini-3.5-flash-lite`).

### 3.4. Tekshirish
Talaba akkaunti bilan kiring → **Kundaligim** → **Yangi yozuv**. Har bir javobga kamida 50 belgi yozing va **Yuborish va baholash** ni bosing. 10–30 soniyada AI bahosi chiqishi kerak.

Agar "Baholash vaqtincha ishlamayapti" chiqsa:
- `GEMINI_API_KEY` to'g'ri kiritilganini tekshiring.
- Edge Functions → `baholash` → **Logs** bo'limida xato matnini ko'ring.
- Yozuv saqlanib qoladi, keyin "Qayta baholash" tugmasi bilan yana urinib ko'rish mumkin.

---

## 4-bosqich. O'z domeningizni ulash (masalan, teachup.site)

Bu bosqich ixtiyoriy. Domensiz ham sayt `github.io` manzilida ishlaydi.

### 4.1. Domenni sotib olish
1. Namecheap (yoki boshqa registrator) saytida `teachup.site` ni qidirib, sotib oling.
2. To'lov sahifasida **yangilash (renewal) narxiga** qarang: birinchi yil arzon, keyingi yillar qimmatroq bo'ladi.
3. Qo'shimcha xizmatlar (hosting, pochta, "premium DNS") **kerak emas**, ularni olib tashlang.

### 4.2. CNAME faylini yuklash
Domen sotib olingandan **keyin** `domen` papkasidagi `CNAME` faylini repoga yuklang: **Add file → Upload files**. U papkaning ichiga emas, `index.html` bilan yonma-yon, repo ildiziga tushishi kerak.
Faylda bitta qator bor: `teachup.site`. Boshqa domen olgan bo'lsangiz, yuklashdan oldin uni Bloknotda ochib, o'z domeningizni yozing (`https://` va `/` belgilarisiz).

> ⚠️ Domen sotib olinmasdan oldin `CNAME` ni yuklamang: aks holda `github.io` manzili hali mavjud bo'lmagan domenga yo'naltirib, sayt ochilmay qoladi.

### 4.3. DNS sozlamalari (Namecheap misolida)
**Domain List → Manage → Advanced DNS** bo'limiga kiring. U yerdagi eski `A`, `CNAME` va "URL Redirect" yozuvlarini o'chiring va quyidagilarni qo'shing:

| Type | Host | Value |
|---|---|---|
| A Record | `@` | `185.199.108.153` |
| A Record | `@` | `185.199.109.153` |
| A Record | `@` | `185.199.110.153` |
| A Record | `@` | `185.199.111.153` |
| CNAME Record | `www` | `SIZNING-LOGIN.github.io` |

TTL: **Automatic**. Har bir yozuvdan keyin yashil ✓ belgisini bosib saqlang.

### 4.4. GitHub'da domenni yoqish
1. `teachup` repo → **Settings → Pages** bo'limiga kiring.
2. **Custom domain** maydoniga `teachup.site` ni yozib, **Save** ni bosing.
3. "DNS check successful" chiqishini kuting. Bu 10 daqiqadan bir necha soatgacha cho'zilishi mumkin.
4. Shundan keyin **Enforce HTTPS** ni belgilang. Agar bu tugma kulrang bo'lsa, sertifikat tayyorlanyapti: 15–60 daqiqadan keyin qayta kiring.

### 4.5. Supabase'da manzilni yangilash
Supabase → **Authentication → URL Configuration**:
- **Site URL**: `https://teachup.site`
- **Redirect URLs**: `https://teachup.site` va eski `https://SIZNING-LOGIN.github.io/teachup/` manzilini qo'shing

Bu parolni tiklash xatlari yangi manzilga olib borishi uchun kerak.

### 4.6. Tekshirish
`https://teachup.site` ni oching. Sayt qulf belgisi (HTTPS) bilan ochilishi kerak. Eski `github.io` manzili avtomatik yangi domenga yo'naltiriladi.

> Domen ulangan kunning o'zida DNS hali tarqalmagan bo'lishi mumkin. Shuning uchun imtihonda ko'rsatishdan **kamida bir kun oldin** ulang. Domen ishlamay qolsa ham, sayt baribir ishlayveradi: GitHub Pages sozlamalarida Custom domain'ni o'chirsangiz, `github.io` manzili darhol qaytadi.

---

## Imtihonda ko'rsatish tartibi (taklif)

1. **Talaba** sifatida ro'yxatdan o'tish (guruh va rozilik).
2. **O'zimni bilaman**: 32 savol → natija, radar diagramma va tavsiyalar.
3. **Bosh sahifa**: diagnostika asosida tuzilgan **individual yo'l** (zaif komponentga mos modul birinchi turadi).
4. **O'rganaman**: mavzu sahifasi → mini-test (70% chegara, savollar aralashtiriladi).
5. **Sinfda sinab ko'raman**: tarmoqlanuvchi vaziyat ("Norozi ota-ona").
6. **Kundaligim**: yozuv → **AI bahosi** 5 mezon bo'yicha.
7. **O'qituvchi** sifatida kirish: guruh statistikasi, talaba kartasi, AI bahosini tasdiqlash, **Excel'ga eksport**.
8. **Administrator**: daraja chegaralari, AI ko'rsatmasi, tajriba va nazorat guruhlari.

**Ehtiyot chorasi:** imtihondan bir kun oldin hammasini bir marta o'tib chiqing. Agar imtihon kuni Supabase ishlamay qolsa, `config.js` dagi ikki qiymatni bo'shatib qo'ying. Sayt darhol demo rejimiga qaytadi va ko'rsatish uchun tayyor bo'ladi.

---

## Kontentni o'zgartirish

Savollar, modullar, test savollari, vaziyatlar va kundalik savollari `content.js` faylida turadi. GitHub'da faylni ochib, qalam belgisi bilan tahrirlaysiz va **Commit** ni bosasiz. Sayt 1–2 daqiqada yangilanadi.

- `Q`: diagnostika savollari. Oxirida `,1` turgan savol **teskari** hisoblanadi.
- `MODS`: modullar va mavzular nomlari.
- `TEST`: mini-test savollari. Har savolda **birinchi variant to'g'ri javob**, saytda variantlar aralashtiriladi.
- `SCN`: simulyator vaziyatlari. `p` — ball (0, 1, 2), `next:1` — vaziyat keyingi bosqichga davom etadi.
- `DQ`: kundalik savollari.

## Bepul rejadagi cheklovlar
- Supabase bepul loyihasi **7 kun hech kim kirmasa** to'xtatib qo'yiladi. Ma'lumotlar saqlanib qoladi, Supabase'ga kirib **Resume project** bosilsa, qayta ishga tushadi.
- Ma'lumotlar bazasi hajmi 500 MB, bu yuzlab talaba uchun yetarli.
- Gemini bepul darajasida daqiqasiga cheklangan miqdorda so'rov yuborish mumkin. Ko'p talaba bir vaqtda yozsa, ba'zilarida "Qayta baholash" kerak bo'ladi.
