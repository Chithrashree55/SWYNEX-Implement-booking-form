"""Serve the actual app and check HTTP availability and input integrity."""
import functools, hashlib, http.server, json, threading, urllib.request
from pathlib import Path
root=Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
lines=[]
try:
    for name in ['index.html','services.html','booking.html','bookings.html','assets/styles.css','assets/app.js','data/services.json']:
        with urllib.request.urlopen(base+'/'+name) as response:
            body=response.read()
            assert response.status==200 and body==(root/name).read_bytes()
            lines.append(f'PASS HTTP 200 {name} ({len(body)} bytes)')
    data=json.loads((root/'data/services.json').read_text())
    assert len(data)==24 and data==json.loads((root/'inputs/mock-input(1).json').read_text())
    lines.append('PASS 24 JSON records match supplied mock JSON exactly.')
    lines.append('Original input SHA-256:')
    for file in sorted((root/'inputs').iterdir()):
        lines.append(f'{hashlib.sha256(file.read_bytes()).hexdigest()}  {file.name}')
finally:
    server.shutdown()
(root/'evidence/http-smoke.txt').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print('\n'.join(lines))
