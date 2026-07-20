import PyPDF2
import re

pdf_path = 'd:/Doctor_Saas/ABDM_ABHA_V3_AP_Is_V1_31_07_2025_869ab8cda9.pdf'
reader = PyPDF2.PdfReader(pdf_path)

found_lines = set()

terms = ['v3 URL', 'Method:  POST', 'v3 Request:']

for page_num in range(215, 230):
    text = reader.pages[page_num].extract_text()
    if not text:
        continue
    lines = text.split('\n')
    for i, line in enumerate(lines):
        if 'v3 url' in line.lower() or '13.6.1.2 Generate OTP' in line:
            start = max(0, i-1)
            end = min(len(lines), i+2)
            context = " ".join(lines[start:end])
            if context not in found_lines:
                found_lines.add(context)
                print(f"Page {page_num}: {context}")
