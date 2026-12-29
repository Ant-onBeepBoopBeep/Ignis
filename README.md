# Игнис

Приложение для Windows собирает главы из публикаций Telegram в одну книгу EPUB с оглавлением. Можно начать со ссылки на публичный пост или передать список глав из Telegram Web.

**[Скачать для Windows](https://github.com/Ant-onBeepBoopBeep/Ignis/releases/latest/download/Ignis.exe)** · [Расширение Chrome](https://github.com/Ant-onBeepBoopBeep/Ignis/releases/latest/download/Ignis-Chrome.zip)

## По ссылке

Запустите Ignis.exe, вставьте ссылку на начальную публикацию вида `https://t.me/channel/123`, введите хештег и нажмите «Собрать EPUB…». Выберите, куда сохранить книгу. Для этого способа история канала должна быть доступна через публичную веб-версию Telegram.

## Через Chrome

1. Распакуйте Ignis-Chrome.zip. На странице `chrome://extensions` включите режим разработчика, нажмите «Загрузить распакованное расширение» и выберите папку extension.
2. В [Telegram Web](https://web.telegram.org/) откройте начальный пост. Нажмите значок «Игнис», введите хештег и нажмите «Найти главы».
3. Оставьте вкладку открытой. Расширение прокручивает чат к новым сообщениям. Проверьте число найденных глав и нажмите «Сохранить для Игниса».
4. В приложении нажмите «Открыть .ignis из браузера…», выберите сохранённый файл и укажите путь для EPUB.

Поддерживаются ссылки на Telegraph и Teletype, в том числе формат «1 ГЛАВА — ЧИТАТЬ». Публикации без нужного хештега пропускаются. Для загрузки статей нужен интернет. Используйте материалы, которые вам разрешено сохранять.

Расширение запускается по нажатию на активной вкладке Telegram Web. Файл .ignis может содержать текст сообщений и ссылки. Проверяйте его содержимое перед передачей другим людям.

## Запуск и сборка из исходников

Проверено на Windows с Python 3.14 и Tkinter.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe ignis.py
.\.venv\Scripts\python.exe -m pip install pyinstaller==6.22.3
.\.venv\Scripts\python.exe -m PyInstaller --onefile --windowed --name Ignis ignis.py
```
