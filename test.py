"""Run a local test copy without adding test routes to the published site."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from tempfile import TemporaryDirectory
import shutil
root=Path(__file__).resolve().parent
with TemporaryDirectory() as tmp:
    target=Path(tmp)
    shutil.copytree(root/'dist',target,dirs_exist_ok=True)
    shutil.copy(root/'smoke.js',target)
    entry=target/'index.html'
    entry.write_text(entry.read_text().replace('</body>', '<script defer src="smoke.js"></script></body>'))
    print("Open http://127.0.0.1:8040/ to run the browser tests. Press Ctrl-C when finished.")
    with ThreadingHTTPServer(('127.0.0.1',8040), partial(SimpleHTTPRequestHandler,directory=tmp)) as server:
        server.serve_forever()
