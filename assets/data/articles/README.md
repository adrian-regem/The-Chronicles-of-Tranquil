# Статьи

Сюда помещаются документы Word в формате DOCX. Имя файла совпадает с последним сегментом URL: enslavement.docx, artifact.docx, golden-wings.docx, 1.docx … 6.docx.

Каждая строка маркера должна быть отдельным абзацем Word. Маркеры вводятся обычным текстом.

Одиночное изображение:

[IMAGE]
file: enslavement_1.png
width: 65%
align: right
wrap: true
caption: Герб Картрада
[/IMAGE]

Параметры: file — имя файла в папке assets/images/articles/; width — ширина 10–100%; align — left, center или right; wrap — true или false; caption — подпись.

Карусель:

[GALLERY]
width: 100%
file: enslavement_1.png
caption: Герб Картрада
file: enslavement_2.png
caption: Столица державы
[/GALLERY]

В карусели указываются повторяющиеся пары file/caption. Подпись необязательна, ширина задаётся один раз. Не вставляйте изображения непосредственно в Word: храните их отдельно. Поддерживаются PNG, JPG/JPEG, WEBP и GIF.

Обычный текст, заголовки, выделение, списки, цитаты, таблицы и гиперссылки преобразуются автоматически.
