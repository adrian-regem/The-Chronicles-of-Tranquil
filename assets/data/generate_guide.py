from __future__ import annotations

import json
from pathlib import Path
from openpyxl import load_workbook

SOURCE = Path("assets/data/guide/entries.xlsx")
TARGET = Path("assets/data/guide/entries.json")
HEADERS = ["ID объекта", "ID записи", "Имя/Название", "Портрет", "Версия", "Описание", "Теги"]
HEADER_ALIASES = {"Имя/Название": {"Имя/Название", "Имя"}}
ALLOWED_TAGS = {"Биология", "Власть", "История", "Культура", "Магия", "Место", "Объект", "Персонаж", "Религия", "Фракция"}


def main() -> None:
    workbook = load_workbook(SOURCE, read_only=True, data_only=True)
    sheet = workbook.active
    headers = [sheet.cell(1, column).value for column in range(1, len(HEADERS) + 1)]
    normalized_headers = [
        expected if actual in HEADER_ALIASES.get(expected, {expected}) else actual
        for actual, expected in zip(headers, HEADERS)
    ]
    if normalized_headers != HEADERS:
        raise ValueError(
            f"Неверные заголовки таблицы: {headers!r}. "
            f"Ожидаются: {HEADERS!r}"
        )

    entries = []
    seen_ids = set()
    for row_number, values in enumerate(sheet.iter_rows(min_row=2, max_col=len(HEADERS), values_only=True), start=2):
        if not any(value is not None for value in values):
            continue
        object_id, record_id, name, portrait, version, description, raw_tags = values
        if not isinstance(object_id, int) or object_id <= 0:
            raise ValueError(f"Строка {row_number}: ID объекта должен быть положительным целым числом")
        if not isinstance(record_id, int) or record_id <= 0:
            raise ValueError(f"Строка {row_number}: ID записи должен быть положительным целым числом")
        if record_id in seen_ids:
            raise ValueError(f"Строка {row_number}: ID записи {record_id} уже используется")
        if not isinstance(name, str) or not name.strip():
            raise ValueError(f"Строка {row_number}: не указано имя")
        if not isinstance(version, int) or version not in range(1, 9):
            raise ValueError(f"Строка {row_number}: версия должна быть числом от 1 до 8")
        if not isinstance(description, str) or not description.strip():
            raise ValueError(f"Строка {row_number}: не указано описание")
        portrait = portrait.strip() if isinstance(portrait, str) and portrait.strip() else None
        if not isinstance(raw_tags, str) or not raw_tags.strip():
            raise ValueError(f"Строка {row_number}: не указаны теги")
        tags = [tag.strip() for tag in raw_tags.split(",") if tag.strip()]
        unknown = set(tags) - ALLOWED_TAGS
        if unknown:
            raise ValueError(f"Строка {row_number}: неизвестные теги {sorted(unknown)!r}")
        if len(tags) != len(set(tags)):
            raise ValueError(f"Строка {row_number}: повторяющиеся теги")
        seen_ids.add(record_id)
        entry = {"objectId": object_id, "recordId": record_id, "name": name.strip(), "version": version}
        if portrait:
            entry["portrait"] = portrait
        entry["description"] = description.strip()
        entry["tags"] = tags
        entries.append(entry)

    workbook.close()
    if not entries:
        raise ValueError("Таблица не содержит записей")
    entries.sort(key=lambda item: item["recordId"])
    TARGET.write_text(json.dumps({"schemaVersion": 1, "entries": entries}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    object_count = len({entry["objectId"] for entry in entries})
    print(f"Создан {TARGET}: {len(entries)} записей, {object_count} объектов")


if __name__ == "__main__":
    main()
