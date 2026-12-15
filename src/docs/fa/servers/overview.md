---
title: سرورها
description: گزینه‌های مختلف سرور برای دلتاچت را کشف کنید — از رله‌های ساده تا سرورهای ایمیل کامل.
category: servers
---

<script>
  import CmrelayLinks from '$lib/components/CmrelayLinks.svelte';
  import ToolCard from '$lib/components/ToolCard.svelte';
  import ToolGrid from '$lib/components/ToolGrid.svelte';
</script>

# سرورهای دلتاچت

دلتاچت با سرورهای استاندارد ایمیل کار می‌کند، اما ما نرم‌افزارهای سرور تخصصی را نیز ارائه می‌دهیم که به‌طور خاص برای عملکرد پیام‌رسانی، حریم خصوصی و سهولت استفاده طراحی شده‌اند.

## گزینه‌های اصلی سرور

<ToolGrid cols={2}>
  <ToolCard
    title="رله Chatmail"
    description="یک رله ایمیل سبک و فوق‌سریع که به‌طور خاص برای دلتاچت طراحی شده است. عالی برای جوامع و گروه‌های کوچک."
    logo="/servers/chatmail.svg"
    href="servers/chatmail/overview"
  />
  <ToolCard
    title="Madmail"
    description="یک سرور ایمیل کامل با پیکربندی صفر و تمرکز بر سادگی، حریم خصوصی و عملکرد."
    logo="/servers/madmail.png"
    href="servers/madmail/overview"
  />
</ToolGrid>

<CmrelayLinks />

<ToolGrid cols={1}>
  <ToolCard
    title="سرویس‌دهنده‌های ایمیل"
    description="دلتاچت تقریباً با هر سرویس‌دهنده ایمیل موجود کار می‌کند. یاد بگیرید چطور بهترین گزینه را انتخاب کنید."
    icon="Globe"
    href="servers/providers"
  />
</ToolGrid>

## چرا یک سرور تخصصی؟

اگرچه دلتاچت می‌تواند از هر سرور ایمیلی استفاده کند، راهکارهای تخصصی مانند Chatmail و Madmail مزایای زیر را ارائه می‌دهند:

- **عملکرد پیام‌رسانی فوری** — بهینه‌سازی شده برای پیام‌های کوچک و مکرر.
- **حریم خصوصی** — بدون لاگ، بدون ردیابی و با حداقل ذخیره‌سازی متادیتا.
- **راه‌اندازی آسان** — سرور پیام‌رسان خود را در چند دقیقه راه‌اندازی کنید.
- **پیکربندی خودکار** — کلاینت‌های دلتاچت اغلب می‌توانند خود را به‌طور خودکار با این سرورها پیکربندی کنند.
