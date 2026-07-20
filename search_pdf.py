import PyPDF2
import re

pdf_path = 'd:/Doctor_Saas/ABDM_ABHA_V3_AP_Is_V1_31_07_2025_869ab8cda9.pdf'
reader = PyPDF2.PdfReader(pdf_path)

found_lines = set()

# Search terms
terms = ['/gateway/v', '/v3/sessions', '/v1/auth', '/v3/users/auth', '/gateway']

for page_num in range(min(150, len(reader.pages))):
    text = reader.pages[page_num].extract_text()
    if not text:
        continue
    lines = text.split('\n')
    for i, line in enumerate(lines):
        for term in terms:
            if term.lower() in line.lower():
                # print the line and surrounding context
                start = max(0, i-2)
                end = min(len(lines), i+3)
                context = " ".join(lines[start:end])
                if context not in found_lines:
                    found_lines.add(context)
                    print(f"Page {page_num}: {context}")
