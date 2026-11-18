"""Remove baked-in black title text. Restore-safe, tight ROI, no crop."""

from pathlib import Path

import cv2
import numpy as np

PHOTOS = Path(r"C:\Users\gjffp\OneDrive\Desktop\test-maker\photographer-portfolio\public\photos")
BACKUP = PHOTOS / "_overlay_backup"

TOP_LEFT = [
    "2.jpg",
    "3.jpg",
    "4.jpg",
    "5.jpg",
    "6.jpg",
    "7.jpg",
    "8.jpg",
    "9.jpg",
]


def black_title_mask(bgr: np.ndarray) -> np.ndarray:
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    b, g, r = cv2.split(bgr)
    chroma = np.maximum(np.maximum(np.abs(r.astype(np.int16) - g), np.abs(g.astype(np.int16) - b)), np.abs(r.astype(np.int16) - b))
    # Printed titles are near-black and almost gray.
    mask = ((gray < 68) & (chroma < 38)).astype(np.uint8) * 255
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (2, 2))
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel, iterations=1)
    # Connect letter strokes, then pad so inpaint covers anti-aliased edges.
    kernel_c = cv2.getStructuringElement(cv2.MORPH_RECT, (9, 5))
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel_c, iterations=2)
    kernel_d = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
    mask = cv2.dilate(mask, kernel_d, iterations=2)
    return mask


def apply(img: np.ndarray, x0: int, y0: int, x1: int, y1: int) -> np.ndarray:
    roi = img[y0:y1, x0:x1]
    mask = black_title_mask(roi)
    n = int(cv2.countNonZero(mask))
    if n < 80:
        return img, n
    full = np.zeros(img.shape[:2], np.uint8)
    full[y0:y1, x0:x1] = mask
    out = cv2.inpaint(img, full, 5, cv2.INPAINT_TELEA)
    return out, n


def restore() -> None:
    for bak in BACKUP.glob("*.jpg"):
        (PHOTOS / bak.name).write_bytes(bak.read_bytes())
        print(f"restored {bak.name}")


def main() -> None:
    restore()
    for name in TOP_LEFT:
        path = PHOTOS / name
        img = cv2.imread(str(path))
        h, w = img.shape[:2]
        # Stay in the title block: left panel, above heads.
        x1 = max(int(w * 0.18), 520)
        y1 = max(int(h * 0.155), 280)
        out, n = apply(img, 0, 0, min(x1, w), min(y1, h))
        cv2.imwrite(str(path), out, [int(cv2.IMWRITE_JPEG_QUALITY), 96])
        print(f"{name}: mask={n} roi={min(x1, w)}x{min(y1, h)}")

    # White layout titles (not on a face)
    for name, box in {
        "1.jpg": "left_mid",
        "2_1.jpg": "right_bot",
        "3_1.jpg": "right_bot",
    }.items():
        path = PHOTOS / name
        img = cv2.imread(str(path))
        h, w = img.shape[:2]
        if box == "left_mid":
            x0, y0, x1, y1 = 0, int(h * 0.32), w // 2, int(h * 0.72)
        else:
            x0, y0, x1, y1 = w // 2, int(h * 0.62), w, h
        out, n = apply(img, x0, y0, x1, y1)
        cv2.imwrite(str(path), out, [int(cv2.IMWRITE_JPEG_QUALITY), 96])
        print(f"{name}: mask={n} {box}")


if __name__ == "__main__":
    main()
