#!/usr/bin/env python3
"""Open the note library in the default macOS browser."""

import errno
from functools import partial
from http.client import HTTPConnection, HTTPException
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from subprocess import run


ROOT = Path(__file__).resolve().parents[1]
HOST = "127.0.0.1"
PORT = 4173


def archive_is_running():
    expected = (ROOT / "archive" / "index.html").read_bytes()
    connection = HTTPConnection(HOST, PORT, timeout=1)
    try:
        connection.request("GET", "/archive/")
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
