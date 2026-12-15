# Демонстрация А2 и Б2

Откройте [результаты](../experiments/results.md) и [команды](run.md). Сначала покажите одинаковую сигнатуру и разные поля объекта. Затем сравните результаты без исправлений, покажите, как обновлённый AC8 различает NOMINAL и BUDGET и запустите финальную программу.

~~~powershell
node src/cli.mjs examples/test_set_1.json latest
node src/cli.mjs examples/test_set_1.json priority
~~~

При 14 байтах latest даёт 6 баллов, priority — 7. Покажите input.mjs, select.mjs и budget.mjs. Два дополнительных теста AC6/AC7 находятся в tests/priority.test.mjs.
