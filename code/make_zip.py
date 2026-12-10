#!/usr/bin/env python3
"""Packs code/examples/ into code/geedo-examples.zip, the download on code.html.

The same files every time give the same zip (fixed dates, sorted names), so
it only changes when an example does. Run it after changing an example:

    python3 code/make_zip.py          # write it
    python3 code/make_zip.py --check  # say if it is out of date
"""
import io
import os
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'examples')
OUT = os.path.join(HERE, 'geedo-examples.zip')


def build():
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w', zipfile.ZIP_DEFLATED) as z:
        for root, dirs, files in os.walk(SRC):
            dirs.sort()
            for name in sorted(files):
                path = os.path.join(root, name)
                arc = os.path.join('geedo-examples', os.path.relpath(path, SRC)).replace(os.sep, '/')
                info = zipfile.ZipInfo(arc, date_time=(2026, 12, 1, 0, 0, 0))
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = 0o644 << 16
                with open(path, 'rb') as f:
                    z.writestr(info, f.read())
    return buf.getvalue()


def main():
    data = build()
    if '--check' in sys.argv:
        old = open(OUT, 'rb').read() if os.path.exists(OUT) else b''
        if old != data:
            print('code/geedo-examples.zip is out of date: run python3 code/make_zip.py')
            sys.exit(1)
        print('code/geedo-examples.zip matches code/examples/')
        return
    with open(OUT, 'wb') as f:
        f.write(data)
    print(f'wrote code/geedo-examples.zip: {len(data)} bytes')


if __name__ == '__main__':
    main()
