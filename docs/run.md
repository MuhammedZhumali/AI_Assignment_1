# Запуск в PowerShell

**Текущее состояние.** Финальная версия Б интегрирована в main. Для демонстрации используйте [команды защиты](defence.md); для первоначального сравнения — зафиксированный стенд 1f7a32f. Ниже сохранена процедура подготовки и публикации эксперимента.

Требуется Node.js 22 или новее. Все команды начинаются из AI_Soft/project. Зависимостей npm нет.

## Базовый прототип

~~~powershell
node --test tests/prototype.test.mjs
node src/cli.mjs examples/contact.json
~~~

Базовый отбор расходует 14 байт на thermal со score 6. Режим priority становится доступна после добавления экспериментальной реализации.

## Подготовка эксперимента

Авторские критерии записаны в docs/requirements.md. Проверьте соответствие интерфейса, промпта и обоих наборов тестов. Зафиксируйте базовую версию. При изменениях обновите копии prompt.txt у A и Б и открытые файлы у Б. Оценочные тесты автор хранит отдельно. Файл содержит массив объектов с полями id, records, budget и expected по образцу tests/dev/cases.json. Предварительный draft.json создан координатором и служит для репетиции.

~~~powershell
git status --short
git rev-parse HEAD exp-a exp-b
~~~

Запишите хеш, фактическую модель и настройки. Откройте два новых чата Codex с одинаковыми настройками. Корневая папка первого — ИИ_A, второго — ИИ_Б. В каждом отправьте содержимое prompt.txt. Для Б явно приложите src/*.mjs, examples/schema.json, examples/satellites.json и tests/dev/cases.json из папки Б. Отключите перенос истории между чатами. Засекайте время реализации, проверки и исправления отдельно. Промпт поручает агенту сохранить response.md, select.mjs и timing.md. Сверьте файл ответа с первым сообщением чата и перенесите измеренное время реализации из timing.md в журнал. Вторая попытка генерации меняет протокол.

## Сохранение и сравнение

Для оценки используйте независимые копии одного базового проекта. Так относительные импорты в ответе работают в окружении исходного прототипа. Команды ниже выполняются после создания веток и получения первых ответов.

~~~powershell
git clone --local --branch exp-a . ../run-a
git clone --local --branch exp-b . ../run-b
Copy-Item ../ИИ_A/select.mjs ../run-a/src/select.mjs
Copy-Item ../ИИ_Б/select.mjs ../run-b/src/select.mjs
Copy-Item ../ИИ_A/prompt.txt,../ИИ_A/response.md,../ИИ_A/timing.md ../run-a/experiments/A/
Copy-Item ../ИИ_Б/prompt.txt,../ИИ_Б/response.md,../ИИ_Б/timing.md ../run-b/experiments/B/
git -C ../run-a add src/select.mjs experiments/A
git -C ../run-a commit -m "Record first response A"
git -C ../run-b add src/select.mjs experiments/B
git -C ../run-b commit -m "Record first response B"
git fetch ../run-a exp-a:exp-a
git fetch ../run-b exp-b:exp-b
node tools/compare.mjs ../eval-tests/final.json ../run-a/src/select.mjs ../run-b/src/select.mjs experiments/first-run.md
~~~

Создайте final.json с собственными оценочными случаями до начала сессий. Для репетиции можно указать draft.json и другое имя отчёта. Код завершения 1 при наличии FAIL ожидаем. Таблица и диаграмма сохраняются даже в этом случае. Существующий отчёт защищён от перезаписи. Проверьте сообщения об ошибках запуска, прежде чем классифицировать сбой как дефект решения. Для проверки открытых тестов используйте ту же команду с tests/dev/cases.json.

В experiments/results.md внесите хеши, перечни вложений, время по фазам и число различных причин отказов. Исправьте обе версии вручную в run-a и run-b, повторите проверку под новым именем отчёта. Перед исправлениями запишите исходные хеши командами git rev-parse exp-a и git rev-parse exp-b. В каждой копии с исправлениями выполните git add src и git commit -m "Correct defects after first evaluation". Затем повторите две команды git fetch. Укажите выбранную версию и обоснование.

## Интеграция и публикация

В примере выбран вариант Б. Если победил A, укажите exp-a. Отчёты и журналы должны быть сохранены перед слиянием.

~~~powershell
git add experiments docs dev-log.md
git commit -m "Record comparison results"
git merge --no-ff exp-b -m "Integrate selected implementation"
node --test tests/prototype.test.mjs
node src/cli.mjs examples/contact.json priority
node tools/compare.mjs ../eval-tests/final.json src/select.mjs
git remote -v
~~~

После проверки последней команды оценивания добавьте URL своего пустого удалённого репозитория, если origin ещё не настроен. Проверьте состав коммитов и отправьте три ветки.

~~~powershell
git remote add origin "URL_ВАШЕГО_РЕПОЗИТОРИЯ"
git log --all --oneline --decorate
git push -u origin main exp-a exp-b
~~~

В Moodle сдайте ссылку или архив репозитория, английский отчёт (5–8 страниц основного текста), журналы и результаты. Для защиты на 5–7 минут подготовьте запуск прототипа и оценочных тестов.
