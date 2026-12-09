# KitchenPro — Premium Kitchen Store

KitchenPro — HTML, CSS va Vanilla JavaScript asosida tayyorlangan oshxona jihozlari internet-do‘koni. Loyiha Vercel Serverless Function orqali Telegram buyurtmalarini yuboradi.

## 1. Loyiha tarkibi

- `index.html` — sayt tuzilishi
- `style.css` — premium responsive dizayn
- `script.js` — mahsulotlar, qidiruv, filtr, til, tema, savatcha va buyurtma interfeysi
- `products.json` — 32 mahsulot katalogi (ma'lumotnoma)
- `assets/images/` — yuborilgan arxivdan olingan 32 ta original mahsulot rasmi
- `api/order.js` — server tomonda narx va ma'lumotlarni tekshiradi, Telegram'ga yuboradi
- `vercel.json` — Vercel sozlamalari
- `.env.example` — kerakli muhit o‘zgaruvchilari namunasi

## 2. Mahalliy ishga tushirish

1. ZIP arxivni kompyuteringizga yuklab oling.
2. Arxivni oching.
3. Oddiy HTML ko‘rish uchun `index.html` faylini brauzerda oching.
4. Buyurtma API'si Telegram bilan ishlashi uchun loyihani Vercel'ga deploy qiling. Statik `file://` rejimida `/api/order` server funksiyasi ishlamaydi.

Vercel CLI bilan lokal serverda tekshirish uchun Node.js va Vercel CLI o‘rnating, loyiha papkasida `vercel dev` buyrug‘ini bajaring.

## 3. GitHub repository yaratish va yuklash

1. https://github.com saytiga kiring.
2. **New repository** tugmasini bosing.
3. Repository nomini `kitchenpro` deb kiriting.
4. **Create repository** tugmasini bosing.
5. ZIP ichidagi fayllarni ochilgan loyiha papkasidan repository'ga yuklang. Yoki terminalda:
   ```bash
   git init
   git add .
   git commit -m "KitchenPro initial project"
   git branch -M main
   git remote add origin https://github.com/USERNAME/kitchenpro.git
   git push -u origin main
   ```
6. `USERNAME` o‘rniga GitHub foydalanuvchi nomingizni yozing.

## 4. Vercel'ga ulash

1. https://vercel.com saytiga GitHub orqali kiring.
2. **Add New → Project** ni tanlang.
3. `kitchenpro` repository yonidagi **Import** tugmasini bosing.
4. Framework Preset: **Other** bo‘lsin.
5. Build Command va Output Directory uchun maxsus build talab qilinmaydi; bo‘sh qoldiring.
6. **Deploy** tugmasini bosing.

## 5. Telegram bot yaratish

1. Telegram'da `@BotFather` botini oching.
2. `/newbot` yuboring.
3. Bot nomi va username tanlang.
4. BotFather bergan tokenni maxfiy saqlang. Uni hech qachon `script.js`, GitHub yoki ommaviy joyga yozmang.
5. O‘zingiz yaratgan botni ochib `/start` yuboring.
6. Shaxsiy chat ID olish uchun Telegram bot API `getUpdates` javobidagi `message.chat.id` qiymatini ko‘rish mumkin. Botga `/start` yuborilgandan keyin `https://api.telegram.org/bot<TOKEN>/getUpdates` manzilini brauzerda oching. `<TOKEN>` o‘rniga tokeningizni kiriting; bu URL'ni hech kimga yubormang. Guruhga yuborish uchun botni guruhga qo‘shing va guruh chat ID'sidan foydalaning.

## 6. Vercel Environment Variables

1. Vercel Dashboard → KitchenPro Project → **Settings → Environment Variables** bo‘limiga kiring.
2. Quyidagilarni qo‘shing:
   - Name: `TELEGRAM_BOT_TOKEN` — Value: BotFather bergan token
   - Name: `TELEGRAM_CHAT_ID` — Value: Telegram chat ID
3. Environment sifatida Production (xohlasangiz Preview va Development ham) ni tanlang.
4. **Save** bosing.
5. **Deployments** bo‘limiga o‘ting va oxirgi deployment uchun **Redeploy** qiling.

`.env.example` faqat namuna. Haqiqiy `.env` faylini GitHub'ga yuklamang. `.gitignore` `.env` fayllarini chiqarib tashlaydi.

## 7. Buyurtmani tekshirish

1. Saytga kiring va bir yoki bir nechta mahsulotni savatchaga qo‘shing.
2. Buyurtma formasini to‘ldiring.
3. **Buyurtmani yuborish** tugmasini bosing.
4. Telegram botingizga KitchenPro buyurtmasi kelishini tekshiring.

Telegram sozlanmagan bo‘lsa, API aniq xato qaytaradi. Botga avval `/start` yuborilganini, token va chat ID to‘g‘ri ekanini tekshiring.

## 8. Muhim texnik izohlar

- Narxlar namunaviy. `script.js` ichidagi `PRODUCTS` massivida mahsulot nomi, tavsifi, narxi, material va o‘lchamlarini o‘zgartirishingiz mumkin. Buyurtma xavfsizligi uchun `api/order.js` ichidagi `CATALOG` narxlari ham mos ravishda yangilanishi kerak.
- 32 ta rasm arxivdagi fayllardan olinib `assets/images/product-01...product-32` nomlari bilan joylandi. Mahsulot turlari rasmlarning ko‘rinishiga qarab nomlandi; ayrim to‘plamlarning aniq tarkibi yoki materiali rasmning o‘zidan tasdiqlanmasligi mumkin.
- Savatcha, sevimlilar, til va rang rejimi LocalStorage'da saqlanadi.
- Registratsiya oynasi hozircha demo interfeys. Haqiqiy login/registratsiya uchun Firebase Authentication, Supabase Auth yoki o‘zingizning xavfsiz backend autentifikatsiya xizmatingizni ulash lozim. Parol LocalStorage'ga yozilmaydi. Bu loyiha ataylab parolni frontendda saqlamaydi.
- API'dagi oddiy rate limit serverless instance doirasida ishlaydi; katta trafikda Redis/Upstash kabi umumiy rate-limit omboridan foydalaning.
- Buyurtma endpointi faqat Vercel yoki `vercel dev` muhitida ishlaydi. Telegram token faqat Vercel Environment Variables ichida turadi.
- Narxlar server tomonda qayta tekshiriladi; brauzerdan kelgan summa ishonchli deb qabul qilinmaydi.

## 9. Xavfsizlik

Bot tokenini hech qachon chatga, screenshotga yoki GitHub'ga joylamang. Token oshkor bo‘lsa, BotFather orqali yangilang. Buyurtma API'sida mijoz ma'lumotlari validatsiya qilinadi, mahsulot ID va miqdor tekshiriladi, honeypot va oddiy so‘rov limiti mavjud.
