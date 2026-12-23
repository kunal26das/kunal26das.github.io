#!/usr/bin/env python3
"""Build the portfolio into dist/.

Run `python3 scripts/build.py` from any directory. The generated dist/ directory is
replaced on every build:

1. web/ type-checks and tests its source, renders the portfolio pages (home, writing,
   articles, privacy, 404) and feed.xml from React views to static HTML, and builds the
   static pages' script, /assets/site.js (`npm run build`; install once with
   `npm ci --prefix web`).
2. site/ supplies shared styles, fonts, images, product pages and verification files.
3. Allow-listed project files and the unchanged DOOM artifact are copied in.
"""

import argparse
from pathlib import Path
import shutil
import subprocess

from generate_bounty import check as check_bounty
from generate_multidex import check as check_multidex


ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"
WEB_OUTPUT = WEB / "dist" / "site"
# Rendered from web/. site/ must not contain these, or two sources would claim one URL.
WEB_ROUTES = ("index.html", "404.html", "feed.xml", "blog", "privacy", "assets/js")
# Built from web/src/entry/static-pages.ts: the theme, menu and reading tools of the static pages.
STATIC_PAGES_SCRIPT = "assets/site.js"
# Separate GitHub Pages repositories own these paths on the same origin.
SEPARATE_PROJECTS = ("startup", "yify", "multidex")
PROJECT_ASSETS = {
    "games": (
        "index.html", "styles.css", "tetris", "flow", "chess", "tic-tac-toe",
        "snake", "minesweeper", "connect-four",
        "LICENSE.txt", "NOTICE.txt",
    ),
    "2048": ("index.html", "styles.css", "js", "LICENSE.txt"),
    "resume": ("index.html",),
    "involute": (
        "index.html", "explorer.html", "styles.css", "geometry.js",
        "explorer.js", "og-image.jpg", "robots.txt", "sitemap.xml",
    ),
}


def project_files():
    """Return only publishable project files, excluding authoring/build tools."""
    files = {}
    for project, assets in PROJECT_ASSETS.items():
        source = ROOT / "projects" / project
        for asset in assets:
            path = source / asset
            if not path.exists():
                raise SystemExit(f"Missing build input: {path.relative_to(ROOT)}")
            for file in sorted(path.rglob("*")) if path.is_dir() else [path]:
                if file.is_file():
                    files[Path(project) / file.relative_to(source)] = file
    return files


def build_web():
    """Check the web source, then render its pages and the static pages' script to web/dist/site."""
    npm = shutil.which("npm")
    if not npm:
        raise SystemExit("Node.js 22.18 or later is required to check and render the web source.")
    if not (WEB / "node_modules").is_dir():
        raise SystemExit("Install the web dependencies first: npm ci --prefix web")
    if subprocess.run([npm, "run", "build", "--silent"], cwd=WEB).returncode != 0:
        raise SystemExit(
            "The web build failed: the type check, a unit, architecture or provenance test, or rendering "
            "reported the problem above. dist/ was left unchanged."
        )
    if not (WEB_OUTPUT / "index.html").is_file():
        raise SystemExit("The web build did not produce web/dist/site/index.html.")
    if not (WEB_OUTPUT / STATIC_PAGES_SCRIPT).is_file():
        raise SystemExit(f"The web build did not produce web/dist/site/{STATIC_PAGES_SCRIPT}, the static pages' script.")


def build():
    check_bounty()
    check_multidex()
    source = ROOT / "site"
    doom = ROOT / "doom-dist"
    bounty_app = ROOT / "bounty-dist"
    output = ROOT / "dist"
    projects = project_files()

    # Validate inputs before replacing the previous build.
    if not (doom / "index.html").is_file():
        raise SystemExit("Missing build input: doom-dist/index.html")
    if not (bounty_app / "index.html").is_file():
        raise SystemExit("Missing build input: bounty-dist/index.html")
    if (source / "bounty" / "home").exists():
        raise SystemExit("site/bounty/home must not shadow the Bounty web app published from bounty-dist/")
    for route in ("doom", *PROJECT_ASSETS):
        if (source / route).exists():
            raise SystemExit(f"site/{route} must not shadow the separately managed /{route}/")
    for route in SEPARATE_PROJECTS:
        if (source / route).exists():
            raise SystemExit(f"site/{route} would shadow the separately deployed /{route}/ project site")
    for route in WEB_ROUTES:
        if (source / route).exists():
            raise SystemExit(f"site/{route} is rendered from web/; edit the React source instead")
    if (source / STATIC_PAGES_SCRIPT).exists():
        raise SystemExit(
            f"site/{STATIC_PAGES_SCRIPT} must not exist: the static pages' script is built from the web source "
            "(web/src/entry/static-pages.ts); edit web/ instead"
        )

    build_web()
    if output.exists():
        shutil.rmtree(output)
    shutil.copytree(source, output)
    for file in sorted(WEB_OUTPUT.rglob("*")):
        if file.is_file():
            destination = output / file.relative_to(WEB_OUTPUT)
            if destination.exists():
                raise SystemExit(f"web/ and site/ both produce {destination.relative_to(output)}")
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(file, destination)
    shutil.copytree(doom, output / "doom")
    # The Bounty web app, exported from kunal26das/bounty, sits beside its generated product page.
    shutil.copytree(bounty_app, output / "bounty" / "home")
    for relative, source_file in projects.items():
        destination = output / relative
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source_file, destination)
    (output / ".nojekyll").touch()

    files = [path for path in output.rglob("*") if path.is_file()]
    print(f"Built {len(files)} files in {output}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.parse_args()
    build()
