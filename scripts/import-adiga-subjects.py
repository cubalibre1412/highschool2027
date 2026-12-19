"""Extract the two supplied 2028 Adiga workbooks without changing their cells."""
import json
import re
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
NS = {"s": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
SOURCE = "https://www.adiga.kr/uct/ces/archiveView.do?menuId=PCUCTCES1000&prtlBbsId=26634"


def read_sheet(path, number):
    with zipfile.ZipFile(path) as archive:
        strings = ET.fromstring(archive.read("xl/sharedStrings.xml"))
        shared = ["".join(item.itertext()) for item in strings]
        sheet = ET.fromstring(archive.read(f"xl/worksheets/sheet{number}.xml"))
        cells = {}
        for cell in sheet.findall(".//s:sheetData/s:row/s:c", NS):
            value = cell.find("s:v", NS)
            if value is None:
                continue
            text = shared[int(value.text)] if cell.get("t") == "s" else value.text
            cells[cell.get("r")] = text.strip()
        merges = [item.get("ref") for item in sheet.findall(".//s:mergeCell", NS)]
        for span in merges:
            start_col, start_row, end_col, end_row = re.fullmatch(r"([A-Z]+)(\d+):([A-Z]+)(\d+)", span).groups()
            if start_col == end_col:
                for row in range(int(start_row) + 1, int(end_row) + 1):
                    cells[f"{start_col}{row}"] = cells.get(f"{start_col}{start_row}", "")
    return cells, merges


def value(cells, address):
    text = cells.get(address, "")
    return "" if text in ("-", "–", "—") else text


def main():
    folder = ROOT / "public/pathway/sources/2028"
    region, region_merges = read_sheet(folder / "adiga-university-subjects.xlsx", 1)
    field, field_merges = read_sheet(folder / "adiga-field-subjects.xlsx", 2)
    universities = []
    for row in range(5, 1363):
        university = value(region, f"C{row}")
        if not university:
            continue
        merged = f"F{row}:G{row}" in region_merges
        universities.append({
            "row": row,
            "region": value(region, f"A{row}"),
            "location": value(region, f"B{row}"),
            "university": university,
            "group": value(region, f"D{row}"),
            "unit": value(region, f"E{row}") or value(region, f"D{row}"),
            "core": "" if merged else value(region, f"F{row}"),
            "recommended": "" if merged else value(region, f"G{row}"),
            "guidance": value(region, f"F{row}") if merged else "",
            "notes": value(region, f"H{row}"),
        })
    labels = {
        "C": "국어 교과", "D": "대수", "E": "확률과 통계",
        "F": "미적분Ⅰ", "G": "미적분Ⅱ", "H": "기하", "I": "영어 교과",
        "J": "일반사회", "K": "역사", "L": "지리", "M": "윤리",
        "N": "물리학", "O": "화학", "P": "생명과학", "Q": "지구과학", "R": "기타",
    }
    merged_labels = {"D": "수학 교과", "J": "사회 교과", "N": "과학 교과"}
    fields = []
    for row in range(5, 246):
        entries = []
        for column, label in labels.items():
            text = value(field, f"{column}{row}")
            if not text:
                continue
            horizontal = any(re.fullmatch(f"{column}{row}:[A-R]{row}", span) for span in field_merges)
            entries.append({"label": merged_labels.get(column, label) if horizontal else label, "text": text})
        if entries:
            fields.append({"row": row, "field": value(field, f"A{row}"), "unit": value(field, f"B{row}"), "entries": entries})
    result = {
        "year": "2028", "source": SOURCE,
        "fieldNote": value(field, "A2"),
        "definitions": value(region, "A2"),
        "universities": universities, "fields": fields,
    }
    destination = ROOT / "public/pathway/recommendations.json"
    destination.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"University rows: {len(universities)}, representative-field rows: {len(fields)}")


if __name__ == "__main__":
    main()
