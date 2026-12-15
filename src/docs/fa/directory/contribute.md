---
title: "راهنمای مشارکت در فهرست کلاینت‌ها"
description: "می‌توانید در گیت‌هاب یک مورد را اصلاح کنید یا کلاینت تازه‌ای اضافه کنید. برای بررسی تغییرات، پیوند مستندات پروژه یا یادداشت‌های انتشار را هم بفرستید."
---

# راهنمای مشارکت در فهرست کلاینت‌ها

می‌توانید در گیت‌هاب یک مورد را اصلاح کنید یا کلاینت تازه‌ای اضافه کنید. برای بررسی تغییرات، پیوند مستندات پروژه یا یادداشت‌های انتشار را هم بفرستید.

## 1. از مخزن ویکی یک فورک بسازید

[GitHub → Fork](https://github.com/themadorg/deltachat-wiki/fork)

در فورک خود از روی `main` شاخه‌ای مثل `add-my-client` بسازید و تغییرات را در همان شاخه انجام دهید.

## 2. مشخصات کلاینت را ویرایش کنید

برای اصلاح اطلاعات، فایل JSON موجود را ویرایش کنید. برای کلاینت جدید، نمونه را در `src/lib/clients/my-client.json` کپی کنید. مقدار `slug` باید برابر نام فایل بدون پسوند، یعنی `my-client` باشد. فهرست و صفحهٔ کلاینت هر دو از همین فایل ساخته می‌شوند.

[`src/lib/clients/`](https://github.com/themadorg/deltachat-wiki/tree/main/src/lib/clients) · [`aerogram.json`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/clients/aerogram.json)

نام، ناشر، سکوها، نشانی کد منبع و مشخصات فنی را جایگزین کنید. از کلیدهای موجود برای قابلیت‌ها و هسته استفاده کنید. فیلدهای اختیاری نامشخص را حذف کنید. تعداد ستاره‌ها و تاریخ آخرین تغییر خودکار به‌روز می‌شوند.

[`Client`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/clients.ts) · [`clientCores.ts`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/clientCores.ts) · [`client_*`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/i18n/en.json)

## 3. تصاویر را اضافه و نتیجه را بررسی کنید

لوگو را در `static/clients/logos/` و تصاویر را در `static/clients/gallery/` بگذارید. در JSON مسیری مثل `/clients/gallery/my-client.png` بنویسید. تصویر اول جلد است. اگر تصویری ندارید، `[]` بگذارید. اطلاعات خصوصی را از تصاویر پاک کنید.

برای بررسی محلی، به‌ترتیب `bun install`، `bun run check` و `bun run dev` را اجرا کنید. فهرست و صفحهٔ کلاینت را ببینید.

## 4. درخواست ادغام بفرستید

تغییرات را در شاخهٔ خود ثبت کنید. در گیت‌هاب **Compare & pull request** را بزنید. شاخهٔ `main` از مخزن `themadorg/deltachat-wiki` را مقصد قرار دهید، تغییرات و منابع را بنویسید و **Create pull request** را بزنید.

[GitHub → Compare & pull request](https://github.com/themadorg/deltachat-wiki/compare)
