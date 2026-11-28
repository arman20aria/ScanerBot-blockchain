# راه‌اندازی نسخه Cloudflare — Multi-Chain Crypto Intelligence

این بسته برای Cloudflare Workers آماده شده و مشکل نبودن پوشه فایل‌های استاتیک را برطرف می‌کند.

## محتویات
- `wrangler.jsonc`: معرفی Worker و پوشه سایت (`public`).
- `public/index.html`: داشبورد فارسی.
- `src/index.js`: API سبک Cloudflare Worker.
- `package.json`: وابستگی Wrangler و دستورهای اجرا.

## نکته‌های عملکرد
- داشبورد و API در یک Worker اجرا می‌شوند؛ نیازی به FastAPI، Docker، PostgreSQL یا Redis برای این نسخه اولیه نیست.
- داده قیمت از API عمومی Binance و اطلاعات جفت‌ارز/توکن از API عمومی DexScreener خوانده می‌شود.
- این نسخه فقط خواندنی است. معامله واقعی، امضای تراکنش و اتصال کیف پول ندارد.
- پشتیبانی بازار Solana و TON به پوشش API عمومی ارائه‌دهنده بستگی دارد؛ وضعیت و داده‌ها را همیشه بررسی کنید.
- هیچ کلید خصوصی، Seed Phrase یا رمز صرافی در GitHub یا داشبورد وارد نکنید.

## روش بارگذاری با گوشی
1. ZIP را در گوشی دانلود و با برنامه Files از حالت فشرده خارج کنید.
2. وارد مخزن GitHub شوید و مطمئن شوید شاخه `main` انتخاب شده است.
3. اگر فایل‌های قبلی آزمایشی در ریشه هستند، قبل از حذف آن‌ها از محتوایشان نسخه پشتیبان بگیرید. این بسته را روی فایل‌های نامرتبط overwrite نکنید.
4. از `Add file` سپس `Upload files` استفاده کنید و **محتویات پوشه** را طوری بارگذاری کنید که در ریشه مخزن این مسیرها دیده شوند: `wrangler.jsonc`، `package.json`، `src/index.js`، `public/index.html` و `README-FA.md`.
5. Commit را به شاخه `main` بزنید.
6. در Cloudflare Worker `scanerbot-blockchain`، تنظیمات Build را بررسی کنید:
   - Root directory: خالی یا `/`
   - Build command: خالی (یا `npm install` در صورت نیاز محیط)
   - Deploy command: `npx wrangler deploy`
   - شاخه Production: `main`
7. یک Build جدید اجرا کنید. با این تنظیمات Wrangler فایل `wrangler.jsonc` را می‌خواند و دارایی‌های سایت را از `public` پیدا می‌کند.
8. پس از Deploy موفق، آدرس Worker را باز کنید و این مسیرها را آزمایش کنید: `/health`، `/api/chains` و `/api/market/price?symbol=BTCUSDT`.

## اگر خطا باقی ماند
از Build Logs جدید، بخش اولین `[ERROR]` و چند خط قبل و بعدش را ارسال کنید. توکن API یا Secret را در تصویر نشان ندهید.
