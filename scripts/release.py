"""Plan or prepare a stable wiki release from Conventional Commits."""
import argparse
import datetime
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HEADER = re.compile(r"^(\w+)(?:\([^)]+\))?(!)?: .+")
VERSION = re.compile(r"(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*)){2}")


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()


def changes(commits):
    cancelled = set()
    for sha, message in commits:  # newest first
        if sha in cancelled:
            continue
        revert = re.search(r"^This reverts commit ([0-9a-f]{7,40})\.$", message, re.M)
        if revert:
            original = next((key for key, _ in commits if key.startswith(revert[1])), None)
            if original:
                cancelled.update([sha, original])

    for sha, message in commits:
        if sha in cancelled:
            continue
        title, _, body = message.partition("\n")
        header = HEADER.match(title)
        if (header and header[2]) or re.search(r"^BREAKING[ -]CHANGE:", body, re.M):
            level = 3
        elif header:
            level = {"feat": 2, "fix": 1, "perf": 1, "revert": 1}.get(header[1], 0)
        elif title.startswith('Revert "') and "This reverts commit " in body:
            level = 1
        else:
            continue
        if level:
            yield level, title, sha


def bump(version, level, allow_major=False):
    major, minor, patch = map(int, version.split("."))
    if level == 3 and allow_major:
        return f"{major + 1}.0.0"
    if level >= 2:
        return f"{major}.{minor + 1}.0"
    return f"{major}.{minor}.{patch + 1}" if level else version


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--check", action="store_true")
    mode.add_argument("--write", action="store_true")
    parser.add_argument("--allow-major", action="store_true")
    args = parser.parse_args()
    version_file = ROOT / ".version"
    manifest = ROOT / "package.json"
    changelog = ROOT / "CHANGELOG.md"
    version = version_file.read_text().strip()
    package = json.loads(manifest.read_text())
    if not VERSION.fullmatch(version) or package["version"] != version:
        raise SystemExit("Expected matching stable versions in .version and package.json")
    if args.check:
        return
    base = f"v{version}"
    git("merge-base", "--is-ancestor", base, "HEAD")
    log = git("log", "--format=%H%x00%B%x00", f"{base}..HEAD").split("\0")
    entries = list(changes([(sha.strip(), msg) for sha, msg in zip(log[::2], log[1::2])]))
    target = bump(version, max((item[0] for item in entries), default=0), args.allow_major)
    print(target)
    if not args.write or target == version:
        return
    if git("status", "--porcelain", "--", ".version", "package.json", "CHANGELOG.md"):
        raise SystemExit("Commit changes to release files before preparing a version")
    date = datetime.datetime.now(datetime.timezone.utc).date()
    url = "https://github.com/themadorg/deltachat-wiki"
    notes = f"## [{target}]({url}/compare/{base}...v{target}) ({date})\n\n"
    notes += "".join(f"- {title} ([{sha[:7]}]({url}/commit/{sha}))\n" for _, title, sha in entries)
    package["version"] = target
    changelog.write_text(notes + "\n" + changelog.read_text())
    manifest.write_text(json.dumps(package, indent="\t", ensure_ascii=False) + "\n")
    version_file.write_text(target + "\n")


if __name__ == "__main__":
    main()
