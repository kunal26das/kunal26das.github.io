#!/usr/bin/env python3
"""Validate the built static site without installing Python packages.

Run after `python3 scripts/build.py`. Checks local links and fragments, CSS
assets, JSON/JSON-LD, feed and sitemap destinations, publisher verification,
protected app-policy addresses, one shared main navigation, the unchanged
DOOM artifact, and the design system's rules: the display and text font
preloads, the tracking floor, and no warm colour in a published stylesheet,
script or inline style. Use --check-js to also syntax-check the portfolio's
JavaScript with Node.js (never DOOM's bundle), and --dist to check a build
somewhere other than dist/.
"""

import argparse
from collections import Counter
import colorsys
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import shutil
import subprocess
from urllib.parse import unquote, urljoin, urlsplit
import xml.etree.ElementTree as ET

from build import PROJECT_ASSETS, ROOT, SEPARATE_PROJECTS, project_files


ORIGIN = "https://kunal26das.github.io"
# Upstream web apps the build copies unchanged: DOOM at /doom/ and the Bounty web app at /bounty/home/.
UPSTREAM_APPS = {"doom": "doom-dist", "bounty/home": "bounty-dist"}


def upstream(relative):
    """Whether a path relative to the build output belongs to an upstream app."""
    text = Path(relative).as_posix()
    return any(text == prefix or text.startswith(prefix + "/") for prefix in UPSTREAM_APPS)


CSS_URL = re.compile(r"url\(\s*(['\"]?)(.*?)\1\s*\)", re.IGNORECASE)
# Addresses other people and stores rely on: app policies registered with Google Play,
# support and account-deletion pages, product pages and legacy redirects. They must
# always exist in the build, whatever else changes.
PROTECTED_ROUTES = (
    "/", "/blog/", "/privacy/", "/resume/", "/games/", "/2048/", "/doom/",
    "/involute/", "/involute/explorer.html", "/bounty/home/",
    "/touche/", "/touche/notification-history/",
    *(f"/{app}/{page}" for app in ("bounty", "multidex-app")
      for page in ("", "privacy/", "terms/", "subscriptions/", "support/", "delete-account/")),
    "/.well-known/assetlinks.json", "/app-ads.txt", "/ads.txt", "/feed.xml", "/sitemap.xml", "/robots.txt",
)
# External policies the Touché pages must keep linking to.
TOUCHE_POLICIES = ("https://touche-84483.web.app/privacy", "https://touche-84483.web.app/terms")

# The design system (site/assets/site.css). Every page that loads it preloads the display and
# text fonts, with crossorigin so the preload serves the font request, and preloads no font the
# system no longer uses.
DESIGN_STYLESHEET = "/assets/site.css"
FONT_PRELOADS = ("/assets/fonts/bricolage-grotesque.woff2", "/assets/fonts/figtree.woff2")
RETIRED_FONT = re.compile(r"(?:^|/)archivo[^/]*$", re.IGNORECASE)
CSS_URL_PATH = re.compile(r"url\(\s*['\"]?([^'\")\s]+)", re.IGNORECASE)
# Bricolage Grotesque joins glyphs tighter than this ("71", "#1", "ft"), so no published
# stylesheet tracks tighter, through letter-spacing or the --track-* tokens.
TRACKING_FLOOR = -0.025
TRACKING = re.compile(r"(?<![\w-])(letter-spacing|--track[\w-]*)\s*:\s*([^;{}]*)", re.IGNORECASE)
EM_LENGTH = re.compile(r"(?<![\w.])([+-]?(?:\d+\.?\d*|\.\d+))em(?![\w%-])", re.IGNORECASE)
# No brown, amber, orange, tan or cream: a hue from 15 to 55 degrees with HSL saturation of 20%
# or more, in any published stylesheet, script or inline style, written as hex, rgb(), hsl() or a
# CSS colour name. Images are product imagery and are not read.
WARM_HUES = (15, 55)
WARM_SATURATION = 0.20
HEX_COLOUR = re.compile(r"(?<![\w&#-])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])", re.IGNORECASE)
COLOUR_FUNCTION = re.compile(r"(?<![\w-])(?:rgba?|hsla?)\([^()]*\)", re.IGNORECASE)
WARM_NAMES = {
    "antiquewhite": "#faebd7", "bisque": "#ffe4c4", "blanchedalmond": "#ffebcd", "burlywood": "#deb887",
    "chocolate": "#d2691e", "coral": "#ff7f50", "cornsilk": "#fff8dc", "darkgoldenrod": "#b8860b",
    "darkorange": "#ff8c00", "darksalmon": "#e9967a", "floralwhite": "#fffaf0", "gold": "#ffd700",
    "goldenrod": "#daa520", "khaki": "#f0e68c", "lemonchiffon": "#fffacd", "lightsalmon": "#ffa07a",
    "linen": "#faf0e6", "moccasin": "#ffe4b5", "navajowhite": "#ffdead", "oldlace": "#fdf5e6",
    "orange": "#ffa500", "orangered": "#ff4500", "palegoldenrod": "#eee8aa", "papayawhip": "#ffefd5",
    "peachpuff": "#ffdab9", "peru": "#cd853f", "saddlebrown": "#8b4513", "sandybrown": "#f4a460",
    "seashell": "#fff5ee", "sienna": "#a0522d", "tan": "#d2b48c", "wheat": "#f5deb3",
}
NAMED_COLOUR = re.compile(r"(?<![\w-])(" + "|".join(WARM_NAMES) + r")(?![\w-])", re.IGNORECASE)
SCRIPT_COLOUR_NAME = re.compile(r"(['\"`])\s*(" + "|".join(WARM_NAMES) + r")\s*\1", re.IGNORECASE)
# Declarations whose values name fonts, animations or grid areas rather than colours.
NAMING_PROPERTIES = {
    "font", "font-family", "animation", "animation-name", "content", "quotes", "grid-template-areas",
    "grid-area", "grid-row", "grid-column", "counter-reset", "counter-increment", "counter-set",
    "transition", "transition-property", "will-change", "container", "container-name",
    "view-transition-name", "anchor-name", "position-anchor",
}
# Presentation attributes that colour inline SVG.
COLOUR_ATTRIBUTES = {"fill", "stroke", "stop-color", "flood-color", "lighting-color", "color", "bgcolor"}
# The résumé page inlines its shell and its document, and the document keeps its own design, so
# the page is left out and the shell's stylesheet is read from source instead, without the
# datasheet layout's rules for the document (selectors under :root[data-layout="datasheet"] .sheet).
RESUME_PAGE = "resume/index.html"
RESUME_SHELL = ROOT / "projects/resume/src/screen.css"
RESUME_DOCUMENT_RULE = re.compile(r':root\[data-layout="datasheet"\](?:\[[^\]]*\])*\s+\.sheet(?![\w-])')


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.ids = []
        self.classes = set()
        self.links = []
        self.json_blocks = []
        self.styles = []
        self.script_sources = []
        self.canonicals = []
        self.robots = []
        self.h1_count = 0
        self.main_nav = None
        # Font preloads as (href, has crossorigin), and stylesheet addresses.
        self.font_preloads = []
        self.stylesheets = []
        # What the page styles inline, with the line each starts on: style attributes and
        # <style> blocks as (line, css, is a block), inline scripts as (line, source), and
        # SVG presentation attributes as (line, attribute, value).
        self.inline_styles = []
        self.inline_scripts = []
        self.colour_attributes = []
        self._in_main_nav = False
        self._json = None
        self._style = None
        self._script = None
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        line = self.getpos()[0]
        if tag == "h1":
            self.h1_count += 1
        if tag == "link":
            rel = (attrs.get("rel") or "").lower().split()
            if "preload" in rel and attrs.get("as") == "font":
                self.font_preloads.append((attrs.get("href") or "", "crossorigin" in attrs))
            if "stylesheet" in rel:
                self.stylesheets.append(attrs.get("href") or "")
        for name in COLOUR_ATTRIBUTES & attrs.keys():
            if attrs[name]:
                self.colour_attributes.append((line, name, attrs[name]))
        if attrs.get("style"):
            self.inline_styles.append((line, attrs["style"], False))
        if tag == "nav" and attrs.get("aria-label") == "Main navigation":
            self.main_nav = []
            self._in_main_nav = True
        if tag == "a" and self._in_main_nav and attrs.get("href"):
            self.main_nav.append(attrs["href"])
        if tag == "link" and "canonical" in attrs.get("rel", "").split():
            self.canonicals.append(attrs.get("href"))
        if tag == "meta" and attrs.get("name", "").lower() == "robots":
            self.robots.append(attrs.get("content", "").lower())
        if attrs.get("id"):
            self.ids.append(attrs["id"])
        if attrs.get("class"):
            self.classes.update(attrs["class"].split())
        if tag == "a" and attrs.get("name"):
            self.ids.append(attrs["name"])
        for attribute in ("href", "src", "poster", "action"):
            if attrs.get(attribute):
                self.links.append(attrs[attribute])
        if attrs.get("srcset"):
            for candidate in attrs["srcset"].split(","):
                if candidate.strip():
                    self.links.append(candidate.strip().split()[0])
        if attrs.get("style"):
            self.styles.append(attrs["style"])
        if tag == "meta" and attrs.get("property") in {"og:image", "og:url"}:
            if attrs.get("content"):
                self.links.append(attrs["content"])
        if tag == "script":
            if attrs.get("src"):
                self.script_sources.append(attrs["src"])
            if attrs.get("type") == "application/ld+json":
                self._json = []
            elif not attrs.get("src"):
                self._script = (line, [])
        if tag == "style":
            self._style = (line, [])

    def handle_data(self, data):
        if self._json is not None:
            self._json.append(data)
        if self._style is not None:
            self._style[1].append(data)
        if self._script is not None:
            self._script[1].append(data)

    def handle_endtag(self, tag):
        if tag == "nav":
            self._in_main_nav = False
        if tag == "script" and self._json is not None:
            self.json_blocks.append("".join(self._json))
            self._json = None
        if tag == "script" and self._script is not None:
            self.inline_scripts.append((self._script[0], "".join(self._script[1])))
            self._script = None
        if tag == "style" and self._style is not None:
            css = "".join(self._style[1])
            self.styles.append(css)
            self.inline_styles.append((self._style[0], css, True))
            self._style = None


def digest(path):
    return hashlib.sha256(path.read_bytes()).digest()


def blank_comments(css):
    """The stylesheet with its comments blanked, keeping every offset and line."""
    return re.sub(r"/\*.*?\*/", lambda match: re.sub(r"[^\n]", " ", match.group()), css, flags=re.S)


def declaration_spans(css):
    """Yield (preludes, start, end) for each run of declarations in a comment-free stylesheet:
    a block's own text between its braces, without the rules nested in it, and the selector or
    at-rule prelude of every block it sits in, outermost first."""
    stack, segment, prelude, quote = [], 0, 0, None
    for index, char in enumerate(css):
        if quote:
            if char == quote and css[index - 1] != "\\":
                quote = None
        elif char in "\"'":
            quote = char
        elif char == "{":
            if stack:
                yield tuple(stack), segment, prelude
            stack.append(css[prelude:index].strip())
            segment = prelude = index + 1
        elif char == "}":
            if stack:
                yield tuple(stack), segment, index
                stack.pop()
            segment = prelude = index + 1
        elif char == ";":
            prelude = index + 1


def selector_list(prelude):
    """A selector list split at its top-level commas."""
    selectors, depth, start = [], 0, 0
    for index, char in enumerate(prelude):
        if char in "([":
            depth += 1
        elif char in ")]":
            depth -= 1
        elif char == "," and depth == 0:
            selectors.append(prelude[start:index].strip())
            start = index + 1
    return [*selectors, prelude[start:].strip()]


def tight_tracking(declarations):
    """Yield (offset, property, value) for each tracking value tighter than the floor."""
    for match in TRACKING.finditer(declarations):
        for length in EM_LENGTH.finditer(match.group(2)):
            if float(length.group(1)) < TRACKING_FLOOR - 1e-9:
                yield match.start(2) + length.start(), match.group(1), length.group()


def colour_rgb(literal):
    """The sRGB channels (0-255) of a hex, rgb() or hsl() colour or a warm colour name, or None."""
    text = literal.strip().lower()
    if text in WARM_NAMES:
        text = WARM_NAMES[text]
    if text.startswith("#"):
        digits = text[1:]
        if len(digits) in (3, 4):
            digits = "".join(digit * 2 for digit in digits[:3])
        return tuple(int(digits[index:index + 2], 16) for index in (0, 2, 4))
    function, _, arguments = text.partition("(")
    parts = [part for part in re.split(r"[\s,/]+", arguments.rstrip(")")) if part]
    if len(parts) < 3:
        return None

    def amount(part, scale):
        if part == "none":
            return 0.0
        if part.endswith("%"):
            return float(part[:-1]) * scale / 100
        return float(part)

    try:
        if function.startswith("rgb"):
            return tuple(min(255.0, max(0.0, amount(part, 255))) for part in parts[:3])
        unit = re.fullmatch(r"([+-]?[\d.]+)(deg|grad|rad|turn)?", parts[0])
        hue = float(unit.group(1)) * {"grad": 0.9, "rad": 57.29577951308232, "turn": 360}.get(unit.group(2), 1)
        saturation, lightness = (min(1.0, max(0.0, amount(part, 100) / 100)) for part in parts[1:3])
    except (AttributeError, ValueError):
        return None
    return tuple(channel * 255 for channel in colorsys.hls_to_rgb(hue / 360 % 1, lightness, saturation))


def warmth(literal):
    """(hue in degrees, HSL saturation) when the colour is warm, otherwise None."""
    rgb = colour_rgb(literal)
    if rgb is None:
        return None
    hue, _, saturation = colorsys.rgb_to_hls(*(channel / 255 for channel in rgb))
    if WARM_HUES[0] <= hue * 360 <= WARM_HUES[1] and saturation >= WARM_SATURATION:
        return hue * 360, saturation
    return None


def warm_in_css(declarations):
    """Yield (offset, literal) for each warm colour in a run of CSS declarations, data URIs
    included."""
    text = declarations.replace("%23", "  #")
    for pattern in (HEX_COLOUR, COLOUR_FUNCTION):
        for match in pattern.finditer(text):
            yield match.start(), match.group()
    named = [(match.start(), match.group()) for match in NAMED_COLOUR.finditer(text)]
    if named:
        naming = [match.span(2) for match in re.finditer(r"(?<![\w-])([\w-]+)\s*:\s*([^;]*)", text)
                  if match.group(1).lower() in NAMING_PROPERTIES]
        yield from ((offset, name) for offset, name in named
                    if not any(start <= offset < end for start, end in naming))


def warm_in_script(source):
    """Yield (offset, literal) for each warm colour a script declares: hex, rgb() and hsl()
    anywhere, a colour name as a whole string."""
    for pattern in (HEX_COLOUR, COLOUR_FUNCTION):
        for match in pattern.finditer(source):
            yield match.start(), match.group()
    for match in SCRIPT_COLOUR_NAME.finditer(source):
        yield match.start(2), match.group(2)


def stylesheet_findings(css, exempt=None):
    """Tracking and warm-colour findings in a stylesheet, as (line, message), leaving out the
    rules whose every selector `exempt` matches."""
    css = blank_comments(css)
    findings = []
    for preludes, start, end in declaration_spans(css):
        if exempt and all(exempt.match(selector) for selector in selector_list(preludes[-1])):
            continue
        findings += declaration_findings(css[start:end], css[:start].count("\n") + 1)
    return findings


def declaration_findings(declarations, first_line, colours=warm_in_css):
    """Tracking and warm-colour findings in a run of declarations that starts on first_line."""
    def line(offset):
        return first_line + declarations[:offset].count("\n")

    findings = [(line(offset), f"{name} {value} is tighter than {TRACKING_FLOOR}em, so glyphs touch")
                for offset, name, value in tight_tracking(declarations)]
    findings += warm_findings(colours(declarations), line)
    return findings


def warm_findings(colours, line):
    """One finding per warm colour, at the line of its first use."""
    findings = []
    for offset, literal in colours:
        warm = warmth(literal)
        if warm is not None:
            hue, saturation = warm
            findings.append((line(offset), f"warm colour {literal} (hue {hue:.0f}°, saturation {saturation:.0%}); "
                             "the palette has no brown, amber, orange, tan or cream"))
    return findings


def design_system_findings(output, pages):
    """The design system's rules over a built site, as (path, message) pairs: font preloads,
    the tracking floor and warm colours. DOOM is upstream output; the résumé page is replaced by
    its shell's stylesheet (RESUME_SHELL)."""
    findings = []

    def scope(path):
        relative = path.relative_to(output).as_posix()
        return not upstream(relative) and relative != RESUME_PAGE

    def report(path, items):
        seen = set()
        for line, message in sorted(items):
            key = message.split(" (", 1)[0].lower() if message.startswith("warm colour") else (line, message)
            if key not in seen:
                seen.add(key)
                findings.append((path, f"line {line}: {message}"))

    declared = set()
    stylesheet = output / DESIGN_STYLESHEET.lstrip("/")
    if stylesheet.is_file():
        css = blank_comments(stylesheet.read_text(encoding="utf-8"))
        for preludes, start, end in declaration_spans(css):
            if preludes[-1].lower() == "@font-face":
                declared.update(urlsplit(urljoin(ORIGIN + DESIGN_STYLESHEET, url)).path
                                for url in CSS_URL_PATH.findall(css[start:end]))
    for path, page in pages.items():
        if upstream(path.relative_to(output)):
            continue
        base = ORIGIN + "/" + path.relative_to(output).as_posix()
        preloads = {}
        for href, crossorigin in page.font_preloads:
            font = urlsplit(urljoin(base, href)).path
            preloads[font] = preloads.get(font, False) or crossorigin
            if RETIRED_FONT.search(font):
                findings.append((path, f"preloads {href}, a font the design system no longer uses"))
            elif font.startswith("/assets/fonts/") and font not in declared:
                findings.append((path, f"preloads {href}, which {DESIGN_STYLESHEET} does not declare"))
        if any(urlsplit(urljoin(base, href)).path == DESIGN_STYLESHEET for href in page.stylesheets):
            missing = [font for font in FONT_PRELOADS if font not in preloads]
            if missing:
                findings.append((path, f"loads {DESIGN_STYLESHEET} but does not preload {', '.join(missing)}"))
            for font in FONT_PRELOADS:
                if preloads.get(font) is False:
                    findings.append((path, f"preloads {font} without crossorigin, so the font is downloaded twice"))

    for path in sorted(output.rglob("*")):
        if not path.is_file() or not scope(path):
            continue
        if path.suffix == ".css":
            report(path, stylesheet_findings(path.read_text(encoding="utf-8")))
        elif path.suffix in {".js", ".mjs"}:
            source = path.read_text(encoding="utf-8", errors="replace")
            report(path, warm_findings(warm_in_script(source), lambda offset: source[:offset].count("\n") + 1))
        elif path in pages:
            page = pages[path]
            items = []
            for line, css, block in page.inline_styles:
                if block:
                    items += [(line + found - 1, message) for found, message in stylesheet_findings(css)]
                else:
                    items += declaration_findings(css, line)
            for line, source in page.inline_scripts:
                items += warm_findings(warm_in_script(source), lambda offset: line + source[:offset].count("\n"))
            for line, name, value in page.colour_attributes:
                items += [(line, f"{name}: {message}") for _, message in warm_findings(warm_in_css(value), lambda offset: line)]
            report(path, items)
    if RESUME_SHELL.is_file():
        report(RESUME_SHELL, stylesheet_findings(RESUME_SHELL.read_text(encoding="utf-8"), RESUME_DOCUMENT_RULE))
    return findings


def check(check_js=False, output=ROOT / "dist"):
    output = Path(output).resolve()
    errors = []
    checked_links = 0
    if not (output / "index.html").is_file():
        raise SystemExit(f"No {shown(output / 'index.html')}. Run python3 scripts/build.py first.")

    def fail(path, message):
        errors.append(f"{path.relative_to(output)}: {message}")

    pages = {path: Page(path) for path in sorted(output.rglob("*.html"))}

    def local_link(source, reference):
        nonlocal checked_links
        reference = reference.strip()
        if not reference or reference.startswith(("data:", "mailto:", "tel:")):
            return
        base = ORIGIN + "/" + source.relative_to(output).as_posix()
        url = urlsplit(urljoin(base, reference))
        if url.scheme not in {"http", "https"} or url.netloc != urlsplit(ORIGIN).netloc:
            return
        path = unquote(url.path).lstrip("/")
        first_component = path.split("/", 1)[0]
        if first_component in SEPARATE_PROJECTS:
            return
        target = output / path
        if target.is_dir():
            target = target / "index.html"
        checked_links += 1
        if not target.is_file():
            fail(source, f"missing local destination {reference}")
        elif url.fragment and target in pages:
            fragment = unquote(url.fragment)
            # Text fragments are browser search directives, not element IDs.
            fragment = fragment.split(":~:text=", 1)[0]
            if fragment and fragment not in pages[target].ids:
                fail(source, f"missing fragment {reference}")

    def css_links(source, css):
        for match in CSS_URL.finditer(css):
            reference = match.group(2).strip()
            if not reference.startswith("#"):
                local_link(source, reference)

    for path, page in pages.items():
        duplicates = [key for key, count in Counter(page.ids).items() if count > 1]
        if duplicates:
            fail(path, f"duplicate element IDs: {', '.join(duplicates)}")
        for link in page.links:
            local_link(path, link)
        for style in page.styles:
            css_links(path, style)
        for block in page.json_blocks:
            try:
                json.loads(block)
            except json.JSONDecodeError as error:
                fail(path, f"invalid JSON-LD: {error}")
        if not upstream(path.relative_to(output)):
            for source in page.script_sources:
                if "composeApp" in source or source.endswith(".wasm"):
                    fail(path, f"obsolete portfolio runtime: {source}")

    for path in sorted(output.rglob("*.css")):
        css_links(path, path.read_text(encoding="utf-8"))

    for path in sorted(output.rglob("*")):
        if not path.is_file():
            continue
        relative = path.relative_to(output)
        if not upstream(relative) and (
            path.suffix == ".wasm" or path.name == "composeApp.js"
        ):
            fail(path, "portfolio runtime must not be included")
        if path.suffix in {".json", ".webmanifest"}:
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
                if path.suffix == ".webmanifest":
                    local_link(path, data["start_url"])
                    for icon in data.get("icons", []):
                        local_link(path, icon["src"])
            except (json.JSONDecodeError, KeyError) as error:
                fail(path, f"invalid JSON/manifest: {error}")

    xml_documents = {}
    for name in ("feed.xml", "sitemap.xml"):
        path = output / name
        try:
            document = ET.parse(path).getroot()
            xml_documents[name] = document
            for element in document.iter():
                tag = element.tag.rsplit("}", 1)[-1]
                if tag in {"link", "loc", "guid"} and element.text:
                    local_link(path, element.text.strip())
                if tag == "link" and element.get("href"):
                    local_link(path, element.get("href"))
        except (OSError, ET.ParseError) as error:
            fail(path, f"invalid or missing XML: {error}")

    if "feed.xml" in xml_documents and "sitemap.xml" in xml_documents:
        feed_links = [element.text for element in xml_documents["feed.xml"].findall("./channel/item/link")]
        sitemap_links = [element.text for element in xml_documents["sitemap.xml"].iter()
                         if element.tag.endswith("}loc")]
        if len(feed_links) != len(set(feed_links)):
            fail(output / "feed.xml", "duplicate article links")
        if len(sitemap_links) != len(set(sitemap_links)):
            fail(output / "sitemap.xml", "duplicate URLs")
        if ORIGIN + "/privacy/" not in sitemap_links:
            fail(output / "sitemap.xml", "portfolio privacy page is missing")
        for project in PROJECT_ASSETS:
            if ORIGIN + f"/{project}/" not in sitemap_links:
                fail(output / "sitemap.xml", f"{project} page is missing")
        # The homepage's app tiles link to the product pages. While its app listing is paused (no
        # app tiles), the product pages are still reached from the website privacy notice, their
        # own notices, the 404 page and the sitemap.
        apps_listed = "app-tile" in pages[output / "index.html"].classes
        bounty_content = json.loads((ROOT / "content/bounty/content.json").read_text())
        bounty_routes = ["/bounty/", *(
            f"/bounty/{document['slug']}/" for document in bounty_content["documents"]
        )]
        for route in bounty_routes:
            path = output / route.lstrip("/") / "index.html"
            page = pages.get(path)
            if page is None:
                fail(path, "Bounty information page is missing")
                continue
            url = ORIGIN + route
            if page.canonicals != [url] or page.h1_count != 1:
                fail(path, "Bounty page needs one self-canonical and one H1")
            noindex = any("noindex" in value for value in page.robots)
            if bounty_content["isDraft"]:
                if not noindex or url in sitemap_links:
                    fail(path, "draft Bounty page must be noindex and outside the sitemap")
            elif noindex or url not in sitemap_links:
                fail(path, "final Bounty page must be indexable and discoverable in the sitemap")
        if not bounty_content["isDraft"]:
            if apps_listed and "/bounty/" not in pages[output / "index.html"].links:
                fail(output / "index.html", "Bounty product page needs a homepage discovery link")
            # Only an app listed on Google Play now (marketing playListed) links to its listing.
            play_listed = json.loads((ROOT / "content/bounty/marketing.json").read_text())["playListed"]
            play_url = f"https://play.google.com/store/apps/details?id={bounty_content['appId']}"
            hub = pages.get(output / "bounty/index.html")
            if play_listed and hub is not None and play_url not in hub.links:
                fail(output / "bounty/index.html", "Bounty product page needs its Google Play link")
        multidex_content = json.loads((ROOT / "content/multidex/content.json").read_text())
        multidex_routes = ["/multidex-app/", *(
            f"/multidex-app/{document['slug']}/" for document in multidex_content["documents"]
        )]
        for route in multidex_routes:
            path = output / route.lstrip("/") / "index.html"
            page = pages.get(path)
            if page is None:
                fail(path, "Multidex information page is missing")
                continue
            url = ORIGIN + route
            if page.canonicals != [url] or page.h1_count != 1:
                fail(path, "Multidex page needs one self-canonical and one H1")
            noindex = any("noindex" in value for value in page.robots)
            if multidex_content["isDraft"]:
                if not noindex or url in sitemap_links:
                    fail(path, "draft Multidex page must be noindex and outside the sitemap")
            elif noindex or url not in sitemap_links:
                fail(path, "final Multidex page must be indexable and discoverable in the sitemap")
        if not multidex_content["isDraft"]:
            if apps_listed and "/multidex-app/" not in pages[output / "index.html"].links:
                fail(output / "index.html", "Multidex information page needs a homepage discovery link")
            play_listed = json.loads((ROOT / "content/multidex/marketing.json").read_text())["playListed"]
            play_url = f"https://play.google.com/store/apps/details?id={multidex_content['appId']}"
            hub = pages.get(output / "multidex-app/index.html")
            if play_listed and hub is not None and play_url not in hub.links:
                fail(output / "multidex-app/index.html", "Multidex product page needs its Google Play link")
        for article in (output / "blog").glob("*/index.html"):
            url = ORIGIN + "/" + article.parent.relative_to(output).as_posix() + "/"
            if url not in feed_links:
                fail(output / "feed.xml", f"article missing from feed: {url}")
            if url not in sitemap_links:
                fail(output / "sitemap.xml", f"article missing from sitemap: {url}")

    for route in PROTECTED_ROUTES:
        target = output / route.lstrip("/")
        if route.endswith("/"):
            target = target / "index.html"
        if not target.is_file():
            errors.append(f"protected address is missing from the build: {route}")
    for route in ("touche/index.html", "touche/notification-history/index.html"):
        page = pages.get(output / route)
        for policy in TOUCHE_POLICIES:
            if page is not None and policy not in page.links:
                fail(output / route, f"must keep linking to the Touché policy at {policy}")

    # Every copy of the main navigation (React header, games, 2048, résumé, Involute)
    # must lead to the same places as the homepage's.
    def navigation(path, page):
        base = ORIGIN + "/" + path.relative_to(output).as_posix()
        return [urljoin(base, href).replace("/index.html", "/") for href in page.main_nav]

    expected_navigation = navigation(output / "index.html", pages[output / "index.html"])
    for path, page in pages.items():
        if page.main_nav is not None and not upstream(path.relative_to(output)):
            if navigation(path, page) != expected_navigation:
                fail(path, "main navigation differs from the homepage header")

    for name in (".nojekyll", ".well-known/assetlinks.json", "app-ads.txt", "ads.txt",
                 "google03573044e28217e9.html", "robots.txt", "site.webmanifest"):
        destination = output / name
        if not destination.is_file():
            fail(destination, "required publishing file is missing")
        elif name != ".nojekyll":
            source = ROOT / "site" / name
            if not source.is_file() or digest(source) != digest(destination):
                fail(destination, "publishing file differs from source")

    published_projects = project_files()
    for project in PROJECT_ASSETS:
        expected = {path for path in published_projects if path.parts[0] == project}
        actual = {path.relative_to(output) for path in (output / project).rglob("*")
                  if path.is_file()}
        if actual != expected:
            fail(output / project, "published files differ from project allowlist")
        for relative in expected & actual:
            if digest(published_projects[relative]) != digest(output / relative):
                fail(output / relative, "project asset differs from source")

    doom_source = ROOT / "doom-dist"
    doom_destination = output / "doom"
    source_files = {path.relative_to(doom_source) for path in doom_source.rglob("*") if path.is_file()}
    built_files = {path.relative_to(doom_destination) for path in doom_destination.rglob("*") if path.is_file()}
    if source_files != built_files:
        fail(doom_destination, "DOOM file list differs from doom-dist/")
    for relative in source_files & built_files:
        if digest(doom_source / relative) != digest(doom_destination / relative):
            fail(doom_destination / relative, "DOOM artifact was changed during build")
    for name in ("index.html", "composeApp.js", "composeResources/doom.composeapp.generated.resources/files/doom1.wad"):
        if not (doom_destination / name).is_file():
            fail(doom_destination / name, "required DOOM asset is missing")
    if not list(doom_destination.glob("*.wasm")):
        fail(doom_destination, "DOOM WebAssembly assets are missing")

    bounty_source = ROOT / "bounty-dist"
    bounty_destination = output / "bounty" / "home"
    source_files = {path.relative_to(bounty_source) for path in bounty_source.rglob("*") if path.is_file()}
    built_files = {path.relative_to(bounty_destination) for path in bounty_destination.rglob("*") if path.is_file()}
    if source_files != built_files:
        fail(bounty_destination, "Bounty web app file list differs from bounty-dist/")
    for relative in source_files & built_files:
        if digest(bounty_source / relative) != digest(bounty_destination / relative):
            fail(bounty_destination / relative, "Bounty web app was changed during build")
    for name in ("index.html", "bounty.js", "bounty-browser.js", "manifest.webmanifest"):
        if not (bounty_destination / name).is_file():
            fail(bounty_destination / name, "required Bounty web app file is missing")
    if not list(bounty_destination.glob("*.wasm")):
        fail(bounty_destination, "Bounty WebAssembly assets are missing")

    for path, message in design_system_findings(output, pages):
        if path.is_relative_to(output):
            fail(path, message)
        else:
            errors.append(f"{shown(path)}: {message}")

    if check_js:
        node = shutil.which("node")
        if not node:
            errors.append("Node.js is required for --check-js")
        else:
            for path in sorted(path for path in output.rglob("*") if path.suffix in {".js", ".mjs"}):
                if upstream(path.relative_to(output)):
                    continue
                result = subprocess.run([node, "--check", str(path)], capture_output=True, text=True)
                if result.returncode:
                    errors.append(f"{shown(path)}: {result.stderr.strip()}")

    if errors:
        raise SystemExit("Static site checks failed:\n" + "\n".join(f"- {error}" for error in errors))
    print(f"Validated {len(pages)} HTML pages and {checked_links} local references; project assets, DOOM and the Bounty web app "
          "are unchanged, and fonts, tracking and colours follow the design system.")


def shown(path):
    """A path as messages show it: from the repository root when it lies inside it."""
    return path.relative_to(ROOT) if path.is_relative_to(ROOT) else path


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check-js", action="store_true", help="also run Node.js syntax checks on published JavaScript, excluding DOOM")
    parser.add_argument("--dist", type=Path, default=ROOT / "dist", metavar="PATH",
                        help="the built site to check (default: the repository's dist/)")
    args = parser.parse_args()
    check(check_js=args.check_js, output=args.dist)
