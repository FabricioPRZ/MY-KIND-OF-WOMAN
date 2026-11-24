"""Compile the supplied contract into safe, buildless browser data."""
from pathlib import Path
import hashlib
import base64
import json
import re

ROOT = Path(__file__).resolve().parent.parent
source = (ROOT / 'Nuestro_primer_contrato.md').read_text(encoding='utf-8')


def inline(text):
    result, cursor = [], 0
    for match in re.finditer(r'(\*\*|\*)(.+?)\1', text):
        if match.start() > cursor:
            result.append({'text': text[cursor:match.start()]})
        result.append({'text': match.group(2), 'style': 'strong' if match.group(1) == '**' else 'em'})
        cursor = match.end()
    if cursor < len(text):
        result.append({'text': text[cursor:]})
    return result


chunks = re.split(r'\n\s*\n', source.strip())
title = chunks.pop(0).removeprefix('# ').strip()
blocks = []
closing_note = ''
for chunk in chunks:
    if chunk == '---' or re.match(r'\*\*(Mi firma|Tu firma|Fecha):\*\*', chunk):
        continue
    if chunk.startswith('*Nuestro primer contrato.'):
        closing_note = chunk.strip('*')
    elif chunk.startswith('## '):
        blocks.append({'type': 'heading', 'text': chunk[3:]})
    elif re.match(r'1\. ', chunk):
        items = [inline(re.sub(r'^\d+\. ', '', line)) for line in chunk.splitlines()]
        blocks.append({'type': 'list', 'items': items})
    else:
        blocks.append({'type': 'paragraph', 'parts': inline(chunk)})

contract = {
    'id': 'nuestro-primer-contrato',
    'version': hashlib.sha256(source.encode()).hexdigest(),
    'title': title,
    'blocks': blocks,
    'closingNote': closing_note,
    'authorSignature': 'data:image/png;base64,' + base64.b64encode((ROOT / 'draw-signature.png').read_bytes()).decode('ascii'),
}
(ROOT / 'contract.js').write_text(
    '// Generated from Nuestro_primer_contrato.md by scripts/build_contract.py.\n'
    + 'window.RELATIONSHIP_CONTRACT = ' + json.dumps(contract, ensure_ascii=False, indent=2) + ';\n',
    encoding='utf-8'
)
print(f'Contract compiled: {len(blocks)} blocks; {sum(len(b.get("items", [])) for b in blocks)} terms.')
