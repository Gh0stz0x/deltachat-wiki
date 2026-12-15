---
title: "Как дополнить каталог клиентов"
description: "Исправить ошибку или добавить клиент можно прямо на GitHub. Приложите ссылки на документацию проекта или описание выпуска, чтобы мы могли проверить изменения."
---

# Как дополнить каталог клиентов

Исправить ошибку или добавить клиент можно прямо на GitHub. Приложите ссылки на документацию проекта или описание выпуска, чтобы мы могли проверить изменения.

## 1. Создайте форк вики

[GitHub → Fork](https://github.com/themadorg/deltachat-wiki/fork)

В своём форке создайте ветку от `main`, например `add-my-client`. Вносите все изменения в эту ветку.

## 2. Измените описание клиента

Для исправления откройте существующий файл JSON. Для нового клиента скопируйте пример в `src/lib/clients/my-client.json`. Значение `slug` должно совпадать с именем файла без расширения, то есть `my-client`. Каталог и страница клиента используют один файл.

[`src/lib/clients/`](https://github.com/themadorg/deltachat-wiki/tree/main/src/lib/clients) · [`aerogram.json`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/clients/aerogram.json)

Укажите название, издателя, платформы, ссылку на код и технические данные. Используйте существующие ключи функций и ядра. Неизвестные необязательные поля удалите. Звёзды и даты обновляются автоматически.

[`Client`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/clients.ts) · [`clientCores.ts`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/clientCores.ts) · [`client_*`](https://github.com/themadorg/deltachat-wiki/blob/main/src/lib/i18n/en.json)

## 3. Добавьте изображения и проверьте результат

Поместите логотип в `static/clients/logos/`, а снимки экрана в `static/clients/gallery/`. В JSON укажите путь вида `/clients/gallery/my-client.png`. Первый снимок станет обложкой. Если снимков нет, укажите `[]`. Удалите личные данные со снимков.

Для локальной проверки выполните `bun install`, `bun run check` и `bun run dev`. Проверьте каталог и страницу клиента.

## 4. Отправьте запрос на слияние

Сохраните изменения в своей ветке. На GitHub нажмите **Compare & pull request**. Выберите целевую ветку `main` в `themadorg/deltachat-wiki`, опишите изменения, добавьте ссылки на источники и нажмите **Create pull request**.

[GitHub → Compare & pull request](https://github.com/themadorg/deltachat-wiki/compare)
