"""Synchronize exact copies of canonical skills for marketplace discovery."""
from pathlib import Path
import argparse
import shutil

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "skills"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    sources = sorted(ROOT.glob("ai-skills/shared-memory/ondatrace-shared-memory/SKILL.md"))
    if not sources:
        raise SystemExit("No canonical skills found")
    expected = {}
    names = set()
    for md in sources:
        folder = md.parent
        if folder.name in names:
            raise SystemExit(f"Duplicate skill name: {folder.name}")
        names.add(folder.name)
        for file in folder.rglob("*"):
            if file.is_file() and not any(p in {"__pycache__", ".DS_Store"} for p in file.relative_to(folder).parts):
                expected[Path(folder.name) / file.relative_to(folder)] = file
    actual = {p.relative_to(DEST) for p in DEST.rglob("*") if p.is_file() and p != DEST / "README.md"}
    stale = sorted(str(p) for p, source in expected.items() if not (DEST / p).is_file() or (DEST / p).read_bytes() != source.read_bytes())
    extra = sorted(str(p) for p in actual - set(expected))
    if args.check:
        if stale or extra:
            raise SystemExit(f"Marketplace mirror differs: stale/missing={stale}; extra={extra}")
    else:
        for p in actual - set(expected):
            (DEST / p).unlink()
        for p, source in expected.items():
            target = DEST / p
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, target)
    print(f"{len(names)} marketplace skills, {len(expected)} files: {'verified' if args.check else 'synchronized'}")


if __name__ == "__main__":
    main()
