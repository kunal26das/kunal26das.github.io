#!/usr/bin/env python3
"""Render Bounty's product page and approved notices from checked-in content.

Normal generation/checks are self-contained. To refresh the snapshot explicitly:
  python3 scripts/generate_bounty.py --import-json /path/to/bounty/legal/content.json \
    --source-revision COMMIT_SHA --snapshot-date YYYY-MM-DD
  python3 scripts/generate_bounty.py --check
"""

import argparse
from datetime import date, datetime
import hashlib
from html import escape
import json
from pathlib import Path
import re
import shutil


ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "content" / "bounty" / "content.json"
PROVENANCE = CONTENT.with_name("provenance.json")
MARKETING = CONTENT.with_name("marketing.json")
SITEMAP = ROOT / "site" / "sitemap.xml"
ORIGIN = "https://kunal26das.github.io"
SLUGS = ("privacy", "terms", "subscriptions", "support", "delete-account")
# Same theme contract as the rest of the site (see web/src/entry/static-pages.ts, published as /assets/site.js).
THEME_BOOT = "try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}"


def load_brand_version():
    brand_root = ROOT / "site" / "bounty"
    brand = json.loads((brand_root / "brand-assets.json").read_text())
    expected = {"bounty-icon.svg", "bounty-icon-180.png", "bounty-icon-512.png"}
    if brand["brandMaster"] != "design/brand/bounty-icon.svg" or {item["file"] for item in brand["files"]} != expected or len(brand["files"]) != len(expected):
        raise SystemExit("Unsupported Bounty brand asset manifest.")
    for item in brand["files"]:
        asset = (brand_root / item["file"]).read_bytes()
        if len(asset) != item["bytes"] or hashlib.sha256(asset).hexdigest() != item["sha256"]:
            raise SystemExit(f"Bounty brand asset does not match its provenance: {item['file']}")
    svg_hash = hashlib.sha256((brand_root / "bounty-icon.svg").read_bytes()).hexdigest()
    if svg_hash != brand["brandSha256"]:
        raise SystemExit("Bounty website icon does not match its approved master hash.")
    return brand["brandSha256"][:12]


BRAND_VERSION = load_brand_version()


def load_content():
    content_bytes = CONTENT.read_bytes()
    data = json.loads(content_bytes)
    provenance = json.loads(PROVENANCE.read_text())
    if hashlib.sha256(content_bytes).hexdigest() != provenance["sha256"]:
        raise SystemExit("Bounty content snapshot does not match its provenance hash.")
    if data["schemaVersion"] != 1 or not isinstance(data["isDraft"], bool):
        raise SystemExit("Unsupported Bounty notice schema.")
    if tuple(document["slug"] for document in data["documents"]) != SLUGS:
        raise SystemExit("Bounty notice routes changed; review the generator first.")
    return data


def document_links(data, current=None):
    links = []
    for document in data["documents"]:
        selected = ' aria-current="page"' if document["slug"] == current else ""
        links.append(f'<a href="/bounty/{document["slug"]}/"{selected}>{escape(document["title"])}</a>')
    return "\n                ".join(links)


def load_marketing(data):
    marketing = json.loads(MARKETING.read_text())
    expected_play_url = f'https://play.google.com/store/apps/details?id={data["appId"]}'
    # playListed says whether the app is listed on Google Play now; while it is not, the product
    # page shows no Google Play button and its structured data no install address.
    if (marketing.get("schemaVersion") != 1 or marketing.get("playUrl") != expected_play_url
            or not isinstance(marketing.get("playListed"), bool)
            or not (marketing.get("webUrl") is None or str(marketing["webUrl"]).startswith("https://"))):
        raise SystemExit("Unsupported Bounty product content or Google Play app identifier.")
    date.fromisoformat(marketing["updatedOn"])
    return marketing


def structured_data(data, title, description, path):
    app_id = f"{ORIGIN}/bounty/#app"
    graph = [{
        "@type": "WebPage", "@id": f"{ORIGIN}{path}#webpage",
        "url": f"{ORIGIN}{path}", "name": title, "description": description,
        "inLanguage": "en", "about": {"@id": app_id},
    }]
    if path == "/bounty/":
        application = {
            "@type": "MobileApplication", "@id": app_id, "name": data["appName"],
            "url": f"{ORIGIN}/bounty/", "operatingSystem": "Android",
            "applicationCategory": "FinanceApplication", "description": description,
            "image": f"{ORIGIN}/bounty/bounty-icon-512.png?v={BRAND_VERSION}",
            "installUrl": f'https://play.google.com/store/apps/details?id={data["appId"]}',
            "creator": {"@type": "Person", "name": data["operatorName"]},
        }
        marketing = load_marketing(data)
        # A web app address makes the product a web application; Google Play no longer lists Bounty.
        if marketing.get("webUrl"):
            application.update({"@type": "WebApplication", "url": marketing["webUrl"], "operatingSystem": "Any",
                                "browserRequirements": "Requires JavaScript and WebAssembly in a current browser."})
        if not marketing["playListed"]:
            del application["installUrl"]
        graph.insert(0, application)
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, indent=4).replace("<", "\\u003c")


def layout(data, title, description, path, body, landing=False):
    noindex = '\n    <meta name="robots" content="noindex, follow">' if data["isDraft"] else ""
    page_title = title if landing else f"{title} — Bounty"
    page_class = " product-landing" if landing else ""
    selected = ' aria-current="page"' if landing else ""

    def current(route):
        return ' aria-current="page"' if path == route else ""

    progress = "" if landing else '\n<div class="reading-progress" aria-hidden="true" data-reading-progress></div>'
    policies = []
    for document in data["documents"]:
        route = f'/bounty/{document["slug"]}/'
        policies.append(f'<a href="{route}"{current(route)}>{escape(document["title"])}</a>')
    policies = "".join(policies)
    return f'''<!DOCTYPE html>
<!-- Generated by scripts/generate_bounty.py; approved notices come from content/bounty/content.json. -->
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{escape(page_title)}</title>
    <meta name="description" content="{escape(description, quote=True)}">{noindex}
    <link rel="canonical" href="{ORIGIN}{path}">
    <meta property="og:title" content="{escape(page_title, quote=True)}">
    <meta property="og:description" content="{escape(description, quote=True)}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="{ORIGIN}{path}">
    <meta property="og:image" content="{ORIGIN}/bounty/bounty-icon-512.png?v={BRAND_VERSION}">
    <meta property="og:image:type" content="image/png">
    <meta property="og:image:width" content="512">
    <meta property="og:image:height" content="512">
    <meta property="og:image:alt" content="Bounty’s six-segment citrus app icon">
    <meta name="twitter:card" content="summary">
    <meta name="twitter:title" content="{escape(page_title, quote=True)}">
    <meta name="twitter:description" content="{escape(description, quote=True)}">
    <meta name="twitter:image" content="{ORIGIN}/bounty/bounty-icon-512.png?v={BRAND_VERSION}">
    <meta name="twitter:image:alt" content="Bounty’s six-segment citrus app icon">
    <meta name="theme-color" content="#eef0f8" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="#0b0e2a" media="(prefers-color-scheme: dark)">
    <link rel="icon" type="image/svg+xml" sizes="any" href="/bounty/bounty-icon.svg?v={BRAND_VERSION}">
    <link rel="apple-touch-icon" sizes="180x180" href="/bounty/bounty-icon-180.png?v={BRAND_VERSION}">
    <link rel="preload" href="/assets/fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="/assets/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
    <script>{THEME_BOOT}</script>
    <link rel="stylesheet" href="/assets/site.css">
    <link rel="stylesheet" href="/assets/product.css">
    <script type="application/ld+json">
{structured_data(data, page_title, description, path)}
    </script>
    <script src="/assets/site.js" defer></script>
</head>
<body class="product-page product-bounty{page_class}">
<a class="skip-link" href="#main">Skip to Bounty content</a>{progress}
<header class="site-header product-header">
    <div class="shell header-inner">
        <a class="brand product-brand" href="/bounty/"{selected}><img src="/bounty/bounty-icon.svg?v={BRAND_VERSION}" width="40" height="40" alt=""><span class="brand-name">Bounty</span></a>
        <nav class="header-nav product-nav" aria-label="Bounty navigation"><a href="/bounty/support/"{current("/bounty/support/")}>Support</a><a href="/bounty/privacy/"{current("/bounty/privacy/")}>Privacy</a><a class="product-owner" href="/">Kunal Das</a></nav>
        <button class="theme-toggle" type="button" hidden data-theme-toggle>Dark</button>
    </div>
</header>
<main id="main" class="shell {"product-main" if landing else "article-page"}">
{body}
</main>
<footer class="site-footer shell product-footer">
    <p>Bounty is published by {escape(data["developerName"])} and operated by {escape(data["operatorName"])}.</p>
    <nav aria-label="Bounty policies and support">{policies}<a href="/privacy/">Website privacy</a><a href="mailto:{escape(data["supportEmail"], quote=True)}">Contact</a></nav>
</footer>
</body>
</html>
'''


def app_id_markup(app_id):
    """The app ID with a line-break opportunity after each dot, so a narrow column wraps it
    between its parts instead of inside one."""
    return ".<wbr>".join(escape(part) for part in app_id.split("."))


def status_notice(data):
    if not data["isDraft"]:
        return ""
    return f'''    <aside class="product-status" aria-label="Publication status">
        <strong>Draft preview</strong>
        <p>{escape(data["draftNotice"])}</p>
        <p>Cloud sharing and automatic cloud-account deletion are paused. This preview does not confirm a completed deletion or a production launch.</p>
    </aside>'''


def contents(document, mobile=False):
    links = "\n".join(f'            <li><a href="#section-{index}">{escape(section["heading"])}</a></li>' for index, section in enumerate(document["sections"], 1))
    nav = f'<nav aria-label="On this page"><ol>\n{links}\n        </ol></nav>'
    if mobile:
        return f'    <details class="toc-mobile"><summary>On this page</summary>{nav}</details>'
    return f'        <aside class="toc"><p class="toc-title">On this page</p>{nav}</aside>'


def render_document(data, document):
    sections = []
    for index, section in enumerate(document["sections"], 1):
        paragraphs = "\n".join(f'            <p>{escape(paragraph)}</p>' for paragraph in section["paragraphs"])
        sections.append(f'            <h2 id="section-{index}">{escape(section["heading"])}</h2>\n{paragraphs}')
    contact = ""
    if document["slug"] in {"support", "delete-account"}:
        subject = "Bounty%20account%20deletion" if document["slug"] == "delete-account" else "Bounty%20support"
        label = "Prepare a deletion request email" if document["slug"] == "delete-account" else "Prepare a support email"
        contact = f'''\n            <div class="product-contact"><a class="button" href="mailto:{escape(data["supportEmail"], quote=True)}?subject={subject}">{label}</a><p>Opens your email app. Review the message before sending; no request is submitted by this page. Sending a message does not confirm deletion or cancel a subscription.</p></div>'''
    label = "Draft notice" if data["isDraft"] else "Bounty notice"
    body = f'''    <header class="article-header tone-product">
        <a class="back-link" href="/bounty/">Bounty information</a>
        <p class="eyebrow">{label}</p>
        <h1 class="article-title" id="document-title">{escape(document["title"])}</h1>
        <p class="article-subtitle">{escape(document["summary"])}</p>
        <div class="article-meta"><span>Content reviewed {escape(data["reviewedOn"])}</span><span>{app_id_markup(data["appId"])}</span></div>
    </header>
{status_notice(data)}
    <nav class="product-document-nav" aria-label="Bounty documents">{document_links(data, document["slug"])}</nav>
{contents(document, mobile=True)}
    <div class="reading-layout">
{contents(document)}
        <article class="prose" aria-labelledby="document-title">
{chr(10).join(sections)}{contact}
            <div class="article-end"><a href="/bounty/">All Bounty information</a><a href="/bounty/support/">Get help</a></div>
        </article>
    </div>'''
    return layout(data, document["title"], document["summary"], f'/bounty/{document["slug"]}/', body)


def render_hub(data, marketing):
    use_cases = "\n".join(f'''            <div class="bento-tile"><h3>{escape(item["title"])}</h3><p>{escape(item["description"])}</p></div>''' for item in marketing["useCases"])
    tools = "\n".join(f'''            <div class="bento-tile"><h3>{escape(item["title"])}</h3><p>{escape(item["description"])}</p></div>''' for item in marketing["tools"])
    free_features = "\n".join(f'                    <li>{escape(item)}</li>' for item in marketing["freeFeatures"])
    pro_features = "\n".join(f'                    <li>{escape(item)}</li>' for item in marketing["proFeatures"])
    faqs = []
    for item in marketing["faqs"]:
        link = item.get("link")
        extra = f' <a href="{escape(link["href"], quote=True)}">{escape(link["label"])}</a>.' if link else ""
        faqs.append(f'''            <div class="product-faq-item"><h3>{escape(item["question"])}</h3><p>{escape(item["answer"])}{extra}</p></div>''')
    notices = "\n".join(f'''            <a href="/bounty/{document["slug"]}/"><span>{escape(document["title"])}</span></a>''' for document in data["documents"])
    play_button = (f'<a class="button product-cta" href="{escape(marketing["playUrl"], quote=True)}">Get Bounty on Google Play</a>'
                   if marketing["playListed"] else "")
    web_button = (f'<a class="button product-cta" href="{escape(marketing["webUrl"], quote=True)}">Open Bounty in your browser</a>'
                  if marketing.get("webUrl") else "")
    body = f'''{status_notice(data)}
    <section class="product-hero" aria-labelledby="bounty-title">
        <div class="product-hero-copy bento-tile rank-hero tone-product">
            <p class="product-name"><img src="/bounty/bounty-icon.svg?v={BRAND_VERSION}" width="56" height="56" alt=""><span>Bounty<small>Shared-expense tracker</small></span></p>
            <h1 id="bounty-title">{escape(marketing["hero"]["title"])}</h1>
            <p class="product-lede">{escape(marketing["hero"]["description"])}</p>
            <div class="product-actions button-row">{web_button}{play_button}<a class="button secondary" href="#features">Explore the features</a></div>
            <p class="product-note">{escape(marketing["hero"]["note"])}</p>
            <p class="product-note">Your records stay on your device. <a href="#local-and-cloud">How Local works</a></p>
        </div>
        <figure class="product-example bento-tile tone-navy" aria-labelledby="example-caption">
            <figcaption id="example-caption">An example: dinner with friends</figcaption>
            <div class="product-example-total"><span>The bill</span><strong>₹1,200</strong><span>Three people. ₹400 each.</span></div>
            <table>
                <caption class="sr-only">An equal split with different payer contributions</caption>
                <thead><tr><th scope="col">Person</th><th scope="col">Paid</th><th scope="col">Share</th></tr></thead>
                <tbody><tr><th scope="row">Alex</th><td>₹900</td><td>₹400</td></tr><tr><th scope="row">Sam</th><td>₹300</td><td>₹400</td></tr><tr><th scope="row">You</th><td>₹0</td><td>₹400</td></tr></tbody>
            </table>
            <p class="product-example-result">Alex gets back <strong>₹500</strong></p>
            <p class="product-example-note">Sam owes ₹100. You owe ₹400.<br>Record a settlement after paying separately.</p>
        </figure>
    </section>
    <section class="product-section" aria-labelledby="everyday-title">
        <div class="product-section-intro"><h2 id="everyday-title">For the things you share.</h2><p>Keep a record of the group’s expenses, from the big booking to the last coffee.</p></div>
        <div class="product-grid">
{use_cases}
        </div>
    </section>
    <section class="product-section" id="features" aria-labelledby="features-title">
        <div class="product-section-intro"><h2 id="features-title">Who paid. Who owes. All in one place.</h2><p>More detail when you need it, with the split and the balance kept in view.</p></div>
        <div class="product-grid">
{tools}
        </div>
    </section>
    <section class="product-section" aria-labelledby="plans-title">
        <div class="product-section-intro"><h2 id="plans-title">The essentials are free.</h2><p>Use the core expense tools for free. Bounty Pro, for more insight and less manual entry, is coming soon.</p></div>
        <div class="product-plans">
            <div class="product-plan bento-tile">
                <h3>Free</h3><p>The everyday tools for your shared expenses.</p>
                <ul>
{free_features}
                </ul>
            </div>
            <div class="product-plan product-plan-pro bento-tile tone-product">
                <h3>Bounty Pro</h3><p>Coming soon.</p>
                <ul>
{pro_features}
                </ul>
                <p class="product-plan-note">Bounty Pro isn’t on sale at the moment, so nothing can be bought or charged. If you subscribed through Google Play before 1 December 2026, manage it in Google Play.</p>
                <a class="product-link" href="/bounty/subscriptions/">Subscription information</a>
            </div>
        </div>
    </section>
    <section class="product-section" id="local-and-cloud" aria-labelledby="local-title">
        <div class="product-band bento-tile tone-navy">
            <div class="product-band-head"><h2 id="local-title">Your ledger, on your device.</h2><p>Start in Local, or explore Demo. No sign-in is needed for either workspace.</p></div>
            <div class="product-band-copy">
                <p>Local and Demo stay separate. Signing in with Google remembers your account on this device; it never uploads these records.</p>
                <p><strong>No cloud sync yet.</strong> In the web app your records are kept in your browser on this device, so save a ledger backup to keep a copy. To settle up with friends, share a group’s balances or send a payment request as a message from any app.</p>
                <p>Bounty records what you enter. It does not move money or link to your bank. Keep backups and original receipt files where you can recover them.</p>
                <a class="product-link" href="/bounty/privacy/">Read how Bounty handles data</a>
            </div>
        </div>
    </section>
    <section class="product-section" aria-labelledby="faq-title">
        <div class="product-section-intro"><h2 id="faq-title">Before you start.</h2><p>A few useful answers about accounts, sharing and subscriptions.</p></div>
        <div class="product-faq bento-tile">
{chr(10).join(faqs)}
        </div>
    </section>
    <section class="product-section product-help" aria-labelledby="help-title">
        <div class="product-help-intro bento-tile tone-product"><h2 id="help-title">Help, without the hunt.</h2><p>Find support, subscription details and the app’s policies.</p><a class="button secondary" href="mailto:{escape(data["supportEmail"], quote=True)}?subject=Bounty%20support">Email Bounty support</a><p class="product-email-note">Opens your email app; review the message before sending.</p></div>
        <nav class="product-notices" aria-label="Bounty information and support">
{notices}
        </nav>
    </section>'''
    return layout(data, marketing["title"], marketing["description"], "/bounty/", body, landing=True)


def rendered_pages(data):
    return {ROOT / "site" / "bounty" / "index.html": render_hub(data, load_marketing(data)), **{
        ROOT / "site" / "bounty" / document["slug"] / "index.html": render_document(data, document)
        for document in data["documents"]
    }}


def rendered_sitemap(data):
    """Own only Bounty entries; retain other projects' hand-maintained metadata."""
    source = SITEMAP.read_text()
    routes = ["/bounty/", *(f"/bounty/{slug}/" for slug in SLUGS)]
    # The web app gets a sitemap entry when the product content points to its address on this site.
    if load_marketing(data).get("webUrl") == f"{ORIGIN}/bounty/home/":
        routes.insert(1, "/bounty/home/")
    urls = {f"{ORIGIN}{route}" for route in routes}

    def retain_other_routes(match):
        location = re.search(r"<loc>([^<]+)</loc>", match.group())
        return "" if location and location[1] in urls else match.group()

    source = re.sub(r"    <url>\n.*?    </url>\n", retain_other_routes, source, flags=re.DOTALL)
    if source.count("</urlset>") != 1:
        raise SystemExit("Unsupported sitemap format; Bounty entries could not be synchronized.")
    entries = []
    if not data["isDraft"]:
        marketing_date = load_marketing(data)["updatedOn"]
        notice_date = datetime.strptime(data["reviewedOn"], "%d %B %Y").date().isoformat()
        for route in routes:
            modified = marketing_date if route in ("/bounty/", "/bounty/home/") else notice_date
            entries.append(f"    <url>\n        <loc>{ORIGIN}{route}</loc>\n        <lastmod>{modified}</lastmod>\n    </url>\n")
    return source.replace("</urlset>", "".join(entries) + "</urlset>")


def check():
    data = load_content()
    pages = {**rendered_pages(data), SITEMAP: rendered_sitemap(data)}
    stale = [str(path.relative_to(ROOT)) for path, text in pages.items() if not path.is_file() or path.read_text() != text]
    if stale:
        raise SystemExit("Bounty pages or sitemap need regeneration:\n" + "\n".join(stale))
    print("Verified six Bounty pages, content provenance and final/draft sitemap state.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--import-json", type=Path)
    parser.add_argument("--source-revision")
    parser.add_argument("--snapshot-date")
    args = parser.parse_args()
    if args.import_json:
        if args.check or not re.fullmatch(r"[a-f0-9]{40}", args.source_revision or "") or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", args.snapshot_date or ""):
            parser.error("Import requires --source-revision (full commit SHA) and --snapshot-date (YYYY-MM-DD), without --check.")
        # Import happens only on an explicit authoring command, never on a site build.
        content = json.loads(args.import_json.read_text())
        if content.get("schemaVersion") != 1 or not isinstance(content.get("isDraft"), bool):
            parser.error("Unsupported canonical content schema.")
        CONTENT.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(args.import_json, CONTENT)
        provenance = {"sourceProject": "Bounty", "sourcePath": "legal/content.json", "sourceRevision": args.source_revision,
            "snapshotDate": args.snapshot_date, "sha256": hashlib.sha256(CONTENT.read_bytes()).hexdigest()}
        PROVENANCE.write_text(json.dumps(provenance, indent=2) + "\n")
    if args.check:
        check()
    else:
        data = load_content()
        for path, text in {**rendered_pages(data), SITEMAP: rendered_sitemap(data)}.items():
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text)
        print("Rendered Bounty's product page, five notices and final/draft sitemap entries.")


if __name__ == "__main__":
    main()
