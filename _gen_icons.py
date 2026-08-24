import zlib, struct, os
OUT = os.path.dirname(os.path.abspath(__file__))
def png(path, size):
    w = h = size
    cx = cy = size / 2.0
    r = size * 0.36
    bg = (59, 108, 246)   # brand blue
    fg = (255, 255, 255)
    raw = bytearray()
    for y in range(h):
        raw.append(0)
        for x in range(w):
            dx, dy = x - cx, y - cy
            d = (dx * dx + dy * dy) ** 0.5
            raw += bytes(fg if d <= r else bg)
    comp = zlib.compress(bytes(raw), 9)
    def chunk(typ, data):
        return struct.pack('>I', len(data)) + typ + data + struct.pack('>I', zlib.crc32(typ + data) & 0xffffffff)
    sig = b'\x89PNG\r\n\x1a\n'
    ihdr = struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)
    with open(path, 'wb') as f:
        f.write(sig + chunk(b'IHDR', ihdr) + chunk(b'IDAT', comp) + chunk(b'IEND', b''))
png(os.path.join(OUT, 'icon-192.png'), 192)
png(os.path.join(OUT, 'icon-512.png'), 512)
print('icons generated at', OUT)
