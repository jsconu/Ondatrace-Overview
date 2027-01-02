"""Refresh the homepage and README badges from one filtered release snapshot."""

import json
import os
import re
from collections import Counter
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


# Agensi listings per skill card. Each listing page embeds the same use counter
# that the Agensi creator dashboard shows ("Uses"), as install_count.
AGENSI_LISTINGS = {
    "pmo": [
        "build-the-portfolio-report", "challenge-my-status", "check-the-decision",
        "check-the-success-metrics", "choose-today-s-focus", "debrief-the-meeting",
        "draft-the-charter", "draft-the-stakeholder-update", "find-capacity-conflicts",
        "find-recurring-lessons", "find-the-projects", "group-portfolio-risks",
        "interview-the-sponsor", "plan-change-adoption", "plan-the-handoff",
        "prep-the-portfolio-review", "prioritize-the-backlog", "reconcile-the-dates",
        "review-a-change-request", "review-the-budget", "run-the-retrospective",
        "trace-a-decision", "trace-the-impact", "triage-the-risks", "write-the-weekly-update",
    ],
}


def agensi_uses(slug):
    """Return the listing's use count, or None while the listing is not public (still in review)."""
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
        raise ValueError("Invalid Agensi listing slug")
    url = f"https://www.agensi.io/skills/{slug}"
    request = Request(url, headers={"User-Agent": "Ondatrace public skill statistics"})
    try:
        with urlopen(request, timeout=30) as response:
            if response.geturl().rstrip("/") != url:
                return None
            html = response.read().decode("utf-8")
    except HTTPError as error:
        if error.code == 404:
            return None
        raise
    if f'slug:"{slug}"' not in html:
        raise ValueError(f"Agensi page for {slug} does not describe that listing")
    matches = re.findall(r"\binstall_count:(\d+)\b", html)
    if len(matches) != 1:
        raise ValueError(f"Could not verify an exact Agensi use count for {slug}")
    return int(matches[0])


def pages(url):
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "ondatrace-skill-downloads"}
    if token := os.getenv("GH_TOKEN"):
        headers["Authorization"] = f"Bearer {token}"

    page = 1
    while True:
        request = Request(f"{url}?per_page=100&page={page}", headers=headers)
        with urlopen(request, timeout=30) as response:
            items = json.load(response)
        if not isinstance(items, list):
            raise ValueError(f"Expected a GitHub collection at {url}")
        yield from items
        if len(items) < 100:
            return
        page += 1


# These are counts per asset ID, never visitor or account identifiers.
# Add only confirmed single-file tests *outside* an already excluded full sweep.
EXTRA_TESTS = {
    792451376: 1,  # pmo-skills v0.6.0, pmo-skills-all.zip: our check on 2026-12-04
    792451313: 1,  # pmo-skills v0.6.0, debrief-the-meeting.zip: our check on 2026-12-04
    903605789: 1,  # ondatrace-work-agents v0.1.1, ondatrace-work-hub.zip: our release check on 2026-12-18
}
MIN_SWEEP_SIZE = 10


def filter_release(assets, previous):
    """Compare a release with the last successful snapshot, using immutable asset IDs."""
    files = {str(a["id"]): a for a in assets
             if a["state"] == "uploaded" and a["name"].endswith((".zip", ".md"))}
    raw = {key: a["download_count"] for key, a in files.items()}
    if any(type(n) is not int or n < 0 for n in raw.values()):
        raise ValueError("Invalid asset count")
    # Skip detection on a changed set of files. A replacement starts fresh.
    delta = [n - previous.get(key, [0, 0])[0] for key, n in raw.items()]
    sweeps = 0
    if len(files) >= MIN_SWEEP_SIZE and (not previous or files.keys() == previous.keys()):
        sweeps = max(0, min(delta))
    state = {}
    adjusted = Counter()
    for key, asset in files.items():
        excluded = min(raw[key], previous.get(key, [0, 0])[1] + sweeps)
        state[key] = [raw[key], excluded]
        tests = EXTRA_TESTS.get(asset["id"], 0)
        adjusted[asset["name"]] += max(0, raw[key] - excluded - tests)
    return adjusted, state


def downloads_by_file(repository, previous, current):
    base = f"https://api.github.com/repos/jsconu/{repository}/releases"
    totals = Counter()
    for release in pages(base):
        if release["draft"]:
            continue
        key = str(release["id"])
        assets = pages(f"{base}/{key}/assets")
        counts, current[key] = filter_release(assets, previous.get(key, {}))
        totals.update(counts)
    if not totals:
        raise ValueError(f"No published download assets found in {repository}")
    return totals


def log_pmo_ranking(files, listing_uses):
    downloads = Counter()
    bundles = 0
    for filename, count in files.items():
        skill = Path(filename).stem
        if skill in {"pmo-skills", "pmo-skills-all"}:
            bundles += count
        else:
            downloads[skill] += count

    uses = {("choose-todays-focus" if slug == "choose-today-s-focus" else slug): value
            for slug, value in listing_uses.items()}
    skills = sorted(downloads.keys() | uses.keys(),
                    key=lambda skill: (-(downloads[skill] + (uses.get(skill) or 0)), skill))
    for skill in skills:
        use_count = uses.get(skill)
        use_label = "unavailable" if use_count is None else f"{use_count:,}"
        print(f"{skill}: {downloads[skill]:,} downloads, {use_label} Agensi uses")
    print(f"Full PMO bundle: {bundles:,} downloads")


BADGES = {
    "pmo": ("PMO Skills", "#59e3cd"),
    "agents": ("Delivery Agents", "#ffc875"),
    "work": ("Org Agents", "#9fb8ff"),
}

# Repositories that may not have a published release yet. They count as zero
# until they do, instead of failing the whole refresh.
NEW_REPOSITORIES = {"ondatrace-work-agents", "process-improvement-skills", "customer-experience-skills",
                    "corporate-skills", "ai-enablement-skills", "ondatrace_skills"}


def downloads_or_zero(repo, previous, current):
    """Count a repository's release downloads. A new repository with no release yet counts zero."""
    try:
        return downloads_by_file(repo, previous, current)
    except ValueError as error:
        if repo not in NEW_REPOSITORIES or "No published download assets" not in str(error):
            raise
        print(f"{repo}: no published release yet, counting zero")
        return Counter()


def marketplace_installs(path):
    """All-time Claude Marketplace installs per card, copied by hand or by a local task
    from each listing's Usage tab (the directory has no public API). Missing means zero."""
    if not path.exists():
        return {}
    data = json.loads(path.read_text())
    installs = {}
    for key, entry in data.items():
        count = entry.get("installs")
        if type(count) is not int or count < 0:
            raise ValueError(f"Invalid Marketplace install count for {key}")
        installs[key] = count
    return installs


def badge(key, downloads):
    """Self-contained SVG for GitHub's image proxy. No web fonts or scripts."""
    title, accent = BADGES[key]
    number = f"{downloads:,}"
    label = f"{title} · {number} downloads and Claude Marketplace installs"
    split = 176
    width = split + 129 + max(0, len(number) - 3) * 11
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="44" viewBox="0 0 {width} 44" role="img" aria-label="{label}">
  <title>{label}</title>
  <rect x=".5" y=".5" width="{width-1}" height="43" rx="10" fill="#102432" stroke="#385260"/>
  <g transform="translate(12 9)" fill="none" stroke="{accent}" stroke-width="1.6" stroke-linejoin="round">
    <circle cx="13" cy="13" r="12"/>
    <path d="M13 4 15.4 10.6 22 13 15.4 15.4 13 22 10.6 15.4 4 13 10.6 10.6Z"/>
  </g>
  <rect x="{split}" y="5" width="{width-split-5}" height="34" rx="6" fill="{accent}"/>
  <g font-family="DejaVu Sans,Arial,sans-serif" font-weight="bold">
    <text x="46" y="27" fill="#f6fbff" font-size="13">{title}</text>
    <text x="{width-83}" y="27" text-anchor="end" fill="#09232f" font-size="15">{number}</text>
    <text x="{width-78}" y="26" fill="#09232f" font-size="11" font-weight="normal">downloads</text>
  </g>
</svg>
'''


def main():
    root = Path(__file__).resolve().parents[1]
    ledger = root / "scripts/release_counts.json"
    previous = json.loads(ledger.read_text())
    current = {}
    path = root / "ai-skills/counts.json"
    snapshot = {}
    installs = marketplace_installs(root / "scripts/marketplace_installs.json")
    for element, repo in (("pmo", "pmo-skills"), ("agents", "ondatrace-delivery-agents"),
                          ("work", "ondatrace-work-agents"), ("process", "process-improvement-skills"),
                          ("cx", "customer-experience-skills"), ("corporate", "corporate-skills"),
                          ("ai", "ai-enablement-skills"), ("all", "ondatrace_skills")):
        files = downloads_or_zero(repo, previous, current)
        downloads = sum(files.values())
        uses = None
        try:
            listing_uses = {slug: agensi_uses(slug) for slug in AGENSI_LISTINGS.get(element, [])}
            if element == "pmo":
                log_pmo_ranking(files, listing_uses)
            live = [n for n in listing_uses.values() if n is not None]
            uses = sum(live) if live else None
        except (URLError, TimeoutError, ValueError) as error:
            print(f"Agensi unavailable for {repo}: {error}")
            uses = json.loads(path.read_text())[element].get("agensiUses")
        marketplace = installs.get(element, 0)
        snapshot[element] = {"count": downloads + marketplace, "label": "downloads", "agensiUses": uses,
                             "githubDownloads": downloads, "marketplaceInstalls": marketplace}
        print(f"{repo}: {downloads:,} filtered downloads, {marketplace:,} Marketplace installs")

    for key, stats in snapshot.items():
        if key not in BADGES:
            continue
        (path.parent / f"{key}-downloads.svg").write_text(badge(key, stats["count"]))
    path.write_text(json.dumps(snapshot, indent=2) + "\n")
    # One line per release keeps changes easy to review.
    lines = [f'  "{key}": ' + json.dumps(current[key], sort_keys=True) for key in sorted(current)]
    ledger.write_text("{\n" + ",\n".join(lines) + "\n}\n")


if __name__ == "__main__":
    main()
