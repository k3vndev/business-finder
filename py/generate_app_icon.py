"""Draws build/icon.png, the app icon electron-builder turns into the Windows and Linux icons."""

from pathlib import Path

from PIL import Image, ImageDraw

SIZE = 1024
# Drawn larger, then shrunk, so the edges come out smooth
SCALE = 4
ACCENT = "#4f46e5"
WHITE = "#ffffff"


def main() -> None:
    image = Image.new("RGBA", (SIZE * SCALE, SIZE * SCALE))
    draw = ImageDraw.Draw(image)

    def box(*values: int) -> list[int]:
        return [value * SCALE for value in values]

    draw.rounded_rectangle(box(32, 32, 992, 992), radius=220 * SCALE, fill=ACCENT)

    # A magnifying glass: the lens, then a handle with round ends
    draw.ellipse(box(212, 212, 652, 652), outline=WHITE, width=84 * SCALE)
    draw.line(box(590, 590, 780, 780), fill=WHITE, width=100 * SCALE)
    draw.ellipse(box(730, 730, 830, 830), fill=WHITE)

    output = Path(__file__).resolve().parents[1] / "build" / "icon.png"
    image.resize((SIZE, SIZE), Image.LANCZOS).save(output)


if __name__ == "__main__":
    main()
