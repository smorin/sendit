#!/usr/bin/env python3

import os
from PIL import Image, ImageDraw

def create_icon(size, filename):
    img = Image.new('RGBA', (size, size), color=(66, 133, 244, 255))
    draw = ImageDraw.Draw(img)

    arrow_color = (255, 255, 255, 255)

    margin = size // 4
    arrow_size = size - (margin * 2)

    start_x = margin
    start_y = size - margin
    end_x = size - margin
    end_y = margin

    arrow_width = max(2, size // 16)
    draw.line([(start_x, start_y), (end_x, end_y)], fill=arrow_color, width=arrow_width)

    head_size = max(4, size // 8)
    draw.line([(end_x, end_y), (end_x - head_size, end_y)], fill=arrow_color, width=arrow_width)
    draw.line([(end_x, end_y), (end_x, end_y + head_size)], fill=arrow_color, width=arrow_width)

    img.save(filename, 'PNG')
    print(f"Created {filename}")

sizes = [16, 48, 128]

for size in sizes:
    filename = f"icons/icon{size}.png"
    create_icon(size, filename)