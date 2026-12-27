# Аптека 24 — Windows

Исходный проект игры и автоматическая сборка установщика Windows x64.

## Сборка

После добавления исходников проекта в корень репозитория (в частности, `package.json`, `package-lock.json`, `src/`, `public/`, `vite.config.ts` и `electron-main.cjs`) GitHub Actions автоматически соберёт установщик.

Результат: `Apteka-24-Setup-1.0.0.exe`, доступный в разделе **Actions → Artifacts**.

Требования сборки: Windows x64 runner, Node.js 22.
