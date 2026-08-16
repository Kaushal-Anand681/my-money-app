#!/usr/bin/env python3
"""Generate MY MONEY branded app assets: icon, adaptive icon, splash, favicon."""
from PIL import Image, ImageDraw, ImageFont

MCI = '/app/frontend/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/MaterialCommunityIcons.ttf'
MONO = '/app/frontend/assets/fonts/SpaceMono-Regular.ttf'
OUT = '/app/frontend/assets/images'
RUPEE = chr(983471)  # MCI 'currency-inr'
NAVY_TOP = (31, 41, 55)     # #1F2937
NAVY_BOT = (10, 13, 20)     # #0A0D14
GREEN = (52, 199, 89)       # #34C759
WHITE = (255, 255, 255)

def gradient_bg(size):
    img = Image.new('RGB', (size, size))
    px = img.load()
    for y in range(size):
        t = y / size
        r = int(NAVY_TOP[0] + (NAVY_BOT[0] - NAVY_TOP[0]) * t)
        g = int(NAVY_TOP[1] + (NAVY_BOT[1] - NAVY_TOP[1]) * t)
        b = int(NAVY_TOP[2] + (NAVY_BOT[2] - NAVY_TOP[2]) * t)
        for x in range(size):
            px[x, y] = (r, g, b)
    return img.convert('RGBA')

def draw_mark(draw, cx, cy, circle_r, glyph_size, ss=1):
    """Green circle with white rupee glyph, supersampled coordinates."""
    # soft outer ring
    ring_r = int(circle_r * 1.13)
    draw.ellipse([cx - ring_r, cy - ring_r, cx + ring_r, cy + ring_r], outline=GREEN + (70,), width=int(10 * ss))
    draw.ellipse([cx - circle_r, cy - circle_r, cx + circle_r, cy + circle_r], fill=GREEN + (255,))
    font = ImageFont.truetype(MCI, glyph_size)
    bbox = draw.textbbox((0, 0), RUPEE, font=font)
    w, h = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.text((cx - w / 2 - bbox[0], cy - h / 2 - bbox[1]), RUPEE, font=font, fill=WHITE)

def make_icon(path, size=1024):
    ss = 4
    S = size * ss // 4  # render at 1024 directly with AA via supersample x2
    big = size * 2
    img = gradient_bg(big)
    d = ImageDraw.Draw(img)
    draw_mark(d, big // 2, big // 2, int(big * 0.31), int(big * 0.42), ss=2)
    img = img.resize((size, size), Image.LANCZOS)
    img.save(path)

def make_adaptive(path, size=1024):
    big = size * 2
    img = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # safe zone = center 66% -> keep mark within radius ~0.30 * size
    draw_mark(d, big // 2, big // 2, int(big * 0.26), int(big * 0.35), ss=2)
    img = img.resize((size, size), Image.LANCZOS)
    img.save(path)

def make_splash(path, size=800):
    big = size * 2
    img = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cx, cy = big // 2, int(big * 0.40)
    draw_mark(d, cx, cy, int(big * 0.20), int(big * 0.27), ss=2)
    # App name
    font = ImageFont.truetype(MONO, int(big * 0.075))
    text = 'MY MONEY'
    bbox = d.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    ty = cy + int(big * 0.28)
    d.text((cx - tw / 2 - bbox[0], ty), text, font=font, fill=WHITE)
    sub_font = ImageFont.truetype(MONO, int(big * 0.032))
    sub = 'Track. Save. Grow.'
    sb = d.textbbox((0, 0), sub, font=sub_font)
    d.text((cx - (sb[2] - sb[0]) / 2 - sb[0], ty + int(big * 0.11)), sub, font=sub_font, fill=(156, 163, 175, 255))
    img = img.resize((size, size), Image.LANCZOS)
    img.save(path)

def make_favicon(path, size=256):
    big = size * 4
    img = gradient_bg(big)
    d = ImageDraw.Draw(img)
    draw_mark(d, big // 2, big // 2, int(big * 0.34), int(big * 0.46), ss=4)
    # round corners
    mask = Image.new('L', (big, big), 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle([0, 0, big, big], radius=int(big * 0.2), fill=255)
    img.putalpha(mask)
    img = img.resize((size, size), Image.LANCZOS)
    img.save(path)

make_icon(f'{OUT}/icon.png')
make_adaptive(f'{OUT}/adaptive-icon.png')
make_splash(f'{OUT}/splash-image.png')
make_favicon(f'{OUT}/favicon.png')
print('done')
