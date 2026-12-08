# -*- coding: utf-8 -*-
from pypdf import PdfReader
import io, sys, os
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

D = r"C:\Users\user\Downloads"
OUT = r"C:\Users\user\AppData\Local\Temp\claude\C--Users-user-OneDrive-------------------------\7700903d-002c-43ed-823f-919cc1749efc\scratchpad"
FILES = {
    'mid':  "(중)2022+개정+교육과정에+따른+성취수준(과학).pdf",
    'high': "(고)+2022+개정+교육과정에+따른+성취수준(과학).pdf",
    'sel':  "7.+과학과+선택과목+성취수준+현장+보급본.pdf",
    'sci':  "14-2.+과학+계열(과학)+선택과목+성취수준+현장+보급본.pdf",
}
for key, fn in FILES.items():
    p = os.path.join(D, fn)
    r = PdfReader(p)
    dst = os.path.join(OUT, f'std_{key}.txt')
    with open(dst, 'w', encoding='utf-8') as f:
        for i, pg in enumerate(r.pages):
            f.write(f"\n===== PAGE {i+1} =====\n")
            f.write(pg.extract_text() or "")
    print(f"{key}: {len(r.pages)}p -> {os.path.getsize(dst)//1024}KB  ({fn})")
