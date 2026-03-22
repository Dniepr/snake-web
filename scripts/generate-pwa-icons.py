"""Write solid-color PNGs for PWA (no extra deps). RGB 8-bit, color type 2."""
from __future__ import annotations

import struct
import zlib
from pathlib import Path


def _chunk(chunk_type: bytes, data: bytes) -> bytes:
    crc = zlib.crc32(chunk_type + data) & 0xFFFFFFFF
    return struct.pack(">I", len(data)) + chunk_type + data + struct.pack(">I", crc)


def write_solid_png(path: Path, size: int, rgb: tuple[int, int, int]) -> None:
    r, g, b = rgb
    row = b"\x00" + bytes([r, g, b] * size)
    raw = row * size
    compressed = zlib.compress(raw, level=9)

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n"
    png += _chunk(b"IHDR", ihdr)
    png += _chunk(b"IDAT", compressed)
    png += _chunk(b"IEND", b"")
    path.write_bytes(png)


def main() -> None:
    root = Path(__file__).resolve().parent.parent / "public"
    root.mkdir(parents=True, exist_ok=True)
    green = (34, 197, 94)
    write_solid_png(root / "pwa-192x192.png", 192, green)
    write_solid_png(root / "pwa-512x512.png", 512, green)
    print("Wrote", root / "pwa-192x192.png", "and", root / "pwa-512x512.png")


if __name__ == "__main__":
    main()
