#!/usr/bin/env python3
"""Open the note library in the default macOS browser."""

import errno
from functools import partial
from http.client import HTTPConnection, HTTPException
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from subprocess import CalledProcessError, run
from tempfile import NamedTemporaryFile


ROOT = Path(__file__).resolve().parents[1]
HOST = "127.0.0.1"
PORT = 4173


def archive_is_running():
    # Different worktrees can have identical archive HTML. Only this checkout
    # can serve a file just created here, even with a plain Python HTTP server.
    scratch = ROOT / "tmp"
    connection = HTTPConnection(HOST, PORT, timeout=1)
    try:
        scratch.mkdir(exist_ok=True)
        with NamedTemporaryFile(dir=scratch, prefix="preview-") as marker:
            name = Path(marker.name).name
            expected = name.encode("ascii")
            marker.write(expected)
            marker.flush()
            connection.request("GET", "/tmp/" + name)
            response = connection.getresponse()
            return response.status == 200 and response.read(len(expected) + 1) == expected
    except (HTTPException, OSError):
        return False
    finally:
        connection.close()


def open_archive(port):
    url = f"http://{HOST}:{port}/archive/"
    print(url, flush=True)
    run(["/usr/bin/open", url])


def main():
    if not which("npm"):
        raise SystemExit("Install Node.js 24 and make npm available before opening the preview.")
    packages = ROOT / "node_modules"
    if not packages.is_dir() or not any(packages.iterdir()):
        run(["npm", "ci"], cwd=ROOT, check=True)
    try:
        run(["npm", "run", "generate:notes"], cwd=ROOT, check=True)
    except CalledProcessError:
        raise SystemExit(
            "Preview build failed. If dependencies are incomplete, run npm ci in the repository."
        ) from None

    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    try:
        server = ThreadingHTTPServer((HOST, PORT), handler)
    except OSError as error:
        if error.errno != errno.EADDRINUSE:
            raise
        if archive_is_running():
            open_archive(PORT)
            return
        server = ThreadingHTTPServer((HOST, 0), handler)

    with server:
        print("Keep this window open while browsing. Press Control-C to stop.", flush=True)
        open_archive(server.server_port)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
