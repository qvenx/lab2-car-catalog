[Открыть веб-каталог](https://qvenx.github.io/lab2-car-catalog/)

[Скачать версию для Windows](https://github.com/qvenx/lab2-car-catalog/releases/latest/download/CarCatalog-Setup.exe)

## Сервер каталога

Node.js API использует PostgreSQL и те же SQL-операции, что и настольная версия. Чтение открыто. Чтобы изменять автомобили или справочники, откройте «Войти для редактирования» и введите ключ сервера. Ключ действует до закрытия страницы или приложения.

### Локальная проверка

Запустите PostgreSQL и создайте отдельную пустую базу. Укажите на сервере `DATABASE_URL`, `CATALOG_EDIT_KEY` и `CATALOG_INIT_DB=true`. Последняя настройка подключает схему и учебные данные при первом запуске пустой базы. Удобно задать эти переменные в локальном `.env`. Для уже заполненной базы используйте её строку подключения и пропустите `CATALOG_INIT_DB`.

Выполните `npm ci`, затем соберите веб-версию с переменной окружения `CATALOG_API_URL=same-origin` и запустите API.

```powershell
$env:CATALOG_API_URL = 'same-origin'
npm run build:server
npm run start:api
```

По умолчанию сайт открывается по адресу `http://localhost:3000/`, а состояние базы проверяется на `/api/health`. Для проверки Electron в другом терминале задайте `$env:CATALOG_API_URL = 'http://localhost:3000'` и выполните `npm start`.

### Публикация

В Render создайте Blueprint из файла `render.yaml`. Он создаст сервис и отдельную учебную базу, передаст её адрес API и сгенерирует ключ редактирования `CATALOG_EDIT_KEY`. Бесплатная база Render подходит для демонстрации и истекает через 30 дней.

У сервиса есть собственная веб-страница. Чтобы существующий GitHub Pages и установщик Windows использовали тот же API, добавьте его публичный адрес в переменную репозитория GitHub Actions `CATALOG_API_URL` и пересоберите оба клиента. Строка подключения к PostgreSQL и ключ редактирования хранятся на сервере. База на компьютере пользователя в этом режиме не нужна.

Основные маршруты API: `GET /api/health`, `GET /api/cars`, `GET /api/options` и `GET /api/lookups/:table`. Запись через `POST`, `PUT` и `DELETE` требует заголовок `Authorization: Bearer <ключ>`.
