"""Convert the official practice CSV to working JSON; verify against mock input."""
import csv, json
from pathlib import Path
root = Path(__file__).resolve().parents[1]
with (root / 'inputs/practice-data(1).csv').open(newline='', encoding='utf-8-sig') as f:
    rows = list(csv.DictReader(f))
fields = ['service_id', 'name', 'duration_min', 'price', 'available_slot']
assert len(rows) == 24 and list(rows[0]) == fields
for row in rows:
    assert all(row[k] for k in fields), 'Missing data; no automatic imputation'
    row['duration_min'] = int(row['duration_min'])
    row['price'] = int(row['price'])
    assert row['duration_min'] > 0 and row['price'] >= 0
    assert row['available_slot'] in {'09:00', '11:00', '15:30'}
assert len({r['service_id'] for r in rows}) == len(rows)
assert rows == json.loads((root / 'inputs/mock-input(1).json').read_text()), 'CSV/JSON mismatch'
(root / 'data/services.json').write_text(json.dumps(rows, indent=2)+'\n', encoding='utf-8')
print(f'{len(rows)} records, 5 original fields, 24 unique IDs; CSV matches supplied JSON exactly.')
