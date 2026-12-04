import os
from fontTools.ttLib import TTFont

SRC = r"D:\rean\_font\THSarabunNew\F0nt"
OUT = r"D:\rean\assets\fonts"
os.makedirs(OUT, exist_ok=True)

new_dir = os.path.join(SRC, "THSarabunNew")
it9_dir = next(os.path.join(SRC, d) for d in os.listdir(SRC) if d.startswith("THSarabunIT"))

jobs = []
for f in os.listdir(new_dir):
    low = f.lower()
    if not low.endswith(".ttf"):
        continue
    if "niramit" in low:
        continue
    weight = "700" if "bold" in low else "400"
    style = "i" if "italic" in low else ""
    jobs.append((os.path.join(new_dir, f), f"thsarabunnew-{weight}{style}.woff2"))

for f in os.listdir(it9_dir):
    low = f.lower()
    if not low.endswith(".ttf") or "sarabun" not in low:
        continue
    weight = "700" if "bold" in low else "400"
    style = "i" if "italic" in low else ""
    jobs.append((os.path.join(it9_dir, f), f"thsarabunit9-{weight}{style}.woff2"))

for src, dst in sorted(jobs):
    fnt = TTFont(src, fontNumber=0)
    fnt.flavor = "woff2"
    fnt.save(os.path.join(OUT, dst))
    names = {}
    for r in fnt["name"].names:
        if r.nameID in (1, 2, 16, 17):
            try:
                names.setdefault(r.nameID, r.toUnicode())
            except Exception:
                pass
    print(f"{os.path.basename(src)} -> {dst}  {os.path.getsize(os.path.join(OUT, dst))//1024} KB")
    print("   names:", names)
