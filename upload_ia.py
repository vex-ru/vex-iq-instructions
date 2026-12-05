from pathlib import Path
import internetarchive as ia

IDENTIFIER = "vex-robotics-hexbug-instructions-2026"  # придумайте уникальный ID
ROOT = Path(r"C:\github\vex-iq-instructions\public\instructions")

metadata = {
    "mediatype": "texts",
    "title": "VEX Robotics & HEXBUG Build Instructions Archive",
    "description": (
        "Complete collection of 107 VEX Robotics and HEXBUG STEM build "
        "instruction manuals (PDF manuals, motor installations, upgrade sheets, "
        "and preview images)."
    ),
    "subject": [
        "VEX Robotics",
        "HEXBUG",
        "robotics",
        "STEM",
        "build instructions",
        "BattleBots",
    ],
    "language": "eng",
}

files = {
    p.relative_to(ROOT).as_posix(): str(p)
    for p in sorted(ROOT.rglob("*"))
    if p.is_file()
}

item = ia.get_item(IDENTIFIER)
item.upload(files=files, metadata=metadata, verbose=True, retries=5)
print(f"Готово: https://archive.org/details/{IDENTIFIER}")
