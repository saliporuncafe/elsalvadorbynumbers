"""Convierte el diccionario oficial (xlsx) del CPV 2024 en un JSON {hoja: {variable: {etiqueta, categorias}}}."""
import json, re, sys
import openpyxl

def parse(path):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    out = {}
    for ws in wb.worksheets:
        vars_ = {}
        cur = None
        for row in ws.iter_rows(values_only=True):
            cells = list(row) + [None] * 10
            mnem = cells[1]
            if isinstance(mnem, str) and re.fullmatch(r"[A-Z0-9_]+", mnem.strip()) and mnem.strip() not in ("Mnemónico",):
                cur = mnem.strip()
                vars_[cur] = {"etiqueta": str(cells[2] or "").strip(), "pregunta": str(cells[3] or "").strip(), "categorias": {}}
                code, cat = cells[4], cells[5]
            elif cur:
                # filas de continuación: el código y la categoría están en las mismas columnas
                code, cat = cells[4], cells[5]
            else:
                continue
            if code is not None and cat is not None and str(code).strip().lstrip("-").isdigit():
                label = re.sub(r"^\d+\.\s*", "", str(cat).strip())
                vars_[cur]["categorias"][str(int(str(code).strip()))] = label
        out[ws.title] = vars_
    return out

if __name__ == "__main__":
    d = parse(sys.argv[1])
    json.dump(d, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for k, v in d.items():
        print(k, len(v))
