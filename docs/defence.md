# Демонстрация на защите

Выполнить из корня репозитория:

~~~powershell
node src/cli.mjs examples/test_set_1.json latest
node src/cli.mjs examples/test_set_1.json priority
node --test tests/prototype.test.mjs
node tools/compare.mjs tests/dev/cases.json src/select.mjs
node tools/compare.mjs ../eval-tests/final-ac8.json src/select.mjs
~~~

Бюджет 14 байт. latest отдаёт одну запись со score 6, priority выбирает две с суммой 7. Финальная команда использует отдельный оценочный набор. Для истории эксперимента открыть experiments/results.md.
