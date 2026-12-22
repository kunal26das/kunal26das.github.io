# Portfolio Content Specification

## Purpose

The portfolio pages written for hiring managers: the homepage, the writing index and articles under `/blog/`, the privacy notice at `/privacy/`, the 404 page at `/404.html` and the RSS feed at `/feed.xml`, covering where their content comes from, how they read without JavaScript, how articles are listed and how each page describes itself. It excludes the shared header, navigation and theme behaviour, the résumé, the games, Involute and the app product and policy pages.

## Requirements

### Requirement: Homepage figures and roles come from the résumé

Every figure the homepage states about Kunal's experience and results (counts, percentages, versions, dates and durations) SHALL come from the résumé source, `projects/resume/src/resume.html`, together with the qualifier the résumé attaches to it, and the homepage SHALL list every role the résumé describes, in the résumé's order, including the Wish contract role and the part-time Flickerwall role, which the résumé itself hides by default.

#### Scenario: A figure keeps its qualifier
- **WHEN** a hiring manager compares a homepage figure with the résumé
- **THEN** the résumé states the same value with the same qualifier, for example "418 pull requests from 26 engineers over two years" and "100% of reports for seven months"

#### Scenario: Every role the résumé describes
- **WHEN** the homepage lists experience or summarises it in its description
- **THEN** it names Flickerwall, Licious, Wish, Alle, Koo and Powerplay, every company the résumé describes, and lists their roles in the résumé's order

#### Scenario: Stack figure links to its evidence
- **WHEN** a hiring manager selects a platform layer in the Licious stack figure (release train, monitoring, React Native hosting or build)
- **THEN** the page moves to the matching group of the Licious experience entry, which states the same figure as that layer

#### Scenario: Article dates are not résumé figures
- **WHEN** the homepage's Writing section shows an article's date and reading time
- **THEN** they come from that article's record, the same record that feeds the writing index and the feed, not from the résumé

Verified by: [web/test/content/ResumeProvenance.test.ts](../../../web/test/content/ResumeProvenance.test.ts) (reads the résumé's full view, the roles it hides by default included, fails when a figure or role date in the homepage's records, rendered views or metadata is missing from it, and fails unless the homepage lists every role the résumé describes); [scripts/check.py](../../../scripts/check.py) (fails when a stack-figure layer, like any other in-page link, targets an ID that is missing from the page).

### Requirement: Legacy homepage links keep working

The homepage SHALL keep the legacy anchors `#journey` on the Experience section's heading and introduction, `#work` on the Projects section's heading and introduction, and `#code` on the "Libraries and experiments" heading, and SHALL show the same static portfolio for old query links such as `?view=interactive` and `?view=html`.

#### Scenario: Old section links
- **WHEN** a visitor opens `/#journey`, `/#work` or `/#code`
- **THEN** the browser scrolls to the Experience heading, the Projects heading or the "Libraries and experiments" heading respectively

#### Scenario: Old view links
- **WHEN** a visitor opens `/?view=interactive` or `/?view=html`
- **THEN** the current static homepage is shown, with no separate interactive or HTML mode

#### Scenario: Anchors stay unique
- **WHEN** an element ID, including one of the legacy anchors, appears more than once on a page
- **THEN** the site check fails and names the duplicated ID

Verified by: manual review (no automated check requires the three anchors or the query-link behaviour; the site check still passes when the anchors are removed); [scripts/check.py](../../../scripts/check.py) (fails on duplicate element IDs).

### Requirement: Pages read completely without JavaScript

The homepage, writing index, articles, privacy notice and 404 page SHALL be pre-rendered at build time into complete HTML, so their text, headings, links and article bodies are readable without running scripts. Scripts SHALL only add enhancements, and controls that cannot work without scripts SHALL stay hidden until the scripts run.

#### Scenario: Reading with JavaScript off
- **WHEN** a visitor or crawler loads one of these pages with JavaScript disabled
- **THEN** the full content is present, including every experience entry, project and article body, and the page follows the system's light or dark setting

#### Scenario: Contents point at headings in the markup
- **WHEN** an article or the privacy notice lists its sections under "On this page"
- **THEN** every contents link targets a heading ID that is present in the same pre-rendered HTML

#### Scenario: Small screens without JavaScript
- **WHEN** a visitor on a screen 860 pixels wide or narrower has JavaScript disabled
- **THEN** the "Menu" and the "On this page" contents still open and close, because both are native disclosure elements

#### Scenario: Script-only controls
- **WHEN** a page's scripts have not run
- **THEN** the theme toggle and the "Copy article link" and "Copy feed address" buttons are hidden rather than shown inert, and they appear once the scripts run

#### Scenario: Page text is not shipped as script
- **WHEN** the script bundle these pages load is inspected
- **THEN** it holds the interactive components (header, copy buttons, contents lists and reading progress) and the React runtime, but no article body or other page text outside those components

#### Scenario: Readable source
- **WHEN** someone views a page's source
- **THEN** block-level elements start on their own lines, except inside interactive components and preformatted code, which are left exactly as rendered

Verified by: [scripts/check.py](../../../scripts/check.py) (parses the built HTML without running scripts and fails when an in-page or contents link targets an ID that is not in the markup); [scripts/build.py](../../../scripts/build.py) (renders these pages to static HTML on every build and stops if the homepage is not produced); manual review (no-JavaScript rendering, hidden controls, script bundle contents and source formatting).

### Requirement: Each article is listed everywhere from one record

Each article SHALL be published at `/blog/<slug>/` and listed, newest first, in the homepage's Writing section, the writing index at `/blog/` and the RSS feed, all generated from a single article record. Its address SHALL also be listed in `/sitemap.xml`, and its social card SHALL be published at `/assets/images/social/<slug>.png`.

#### Scenario: Adding an article
- **WHEN** an article record and its body are added
- **THEN** the build renders `/blog/<slug>/` and lists the article, with its date and summary, in the homepage's Writing section, the writing index (including its structured data) and the feed without hand edits to any of them, while the sitemap entry and the social card are added separately because neither is generated from the record

#### Scenario: Newest first
- **WHEN** articles have different publication dates
- **THEN** all three lists show the most recent first, so the July 2026 Multidex article follows the three September 2026 articles

#### Scenario: Feed item or sitemap entry missing
- **WHEN** the address of a built article page is absent from `/feed.xml` or `/sitemap.xml`
- **THEN** the site check fails and names the missing article

#### Scenario: Social card missing
- **WHEN** an article's social card is not in the build
- **THEN** the site check fails, because the article's `og:image` address has no file behind it

#### Scenario: Listed twice
- **WHEN** the feed or the sitemap lists the same address twice
- **THEN** the site check fails

Verified by: [scripts/check.py](../../../scripts/check.py) (every built article must appear once in the feed and once in the sitemap, and every page's `og:image` must exist), run by [.github/workflows/deploy.yml](../../../.github/workflows/deploy.yml) on pull requests and before each deployment.

### Requirement: RSS feed

The site SHALL publish an RSS 2.0 feed at `/feed.xml`, titled "Kunal Das — Writing" with a self link, holding one item per article with its full title, its absolute address as both link and permanent GUID, its publication date and its summary. Every portfolio page SHALL advertise the feed with an RSS alternate link.

#### Scenario: Subscribing
- **WHEN** a feed reader fetches `/feed.xml`
- **THEN** it receives well-formed RSS 2.0 whose channel links to `https://kunal26das.github.io/blog/` and whose `atom:link` with `rel="self"` points to `https://kunal26das.github.io/feed.xml`

#### Scenario: Item contents
- **WHEN** an article appears in the feed
- **THEN** its item carries the article's full title, `https://kunal26das.github.io/blog/<slug>/` as the link and as a permalink GUID, a `pubDate` at midnight UTC on the publication date, and the summary as the description

#### Scenario: Reserved characters
- **WHEN** an article title or summary contains `&`, `<` or `>`
- **THEN** the feed escapes those characters and remains well-formed XML

#### Scenario: Finding the feed
- **WHEN** a visitor or feed reader looks for the feed from a portfolio page
- **THEN** the page head links to `/feed.xml` as `application/rss+xml`, the footer, the homepage's Writing section and the writing index link to it, and the writing index offers "Copy feed address" once its scripts run

#### Scenario: Broken feed
- **WHEN** `/feed.xml` is missing or malformed, or an item's link or GUID does not resolve to a built page
- **THEN** the site check fails

Verified by: [scripts/check.py](../../../scripts/check.py) (`/feed.xml` is a protected address that must parse as XML, and its channel, self and item links and GUIDs must resolve to built files); manual review (item contents and dates, and the alternate, footer and section links that lead to the feed, which no check requires).

### Requirement: Pages describe themselves for search and sharing

Every portfolio page SHALL declare a title, a description, its author, Open Graph metadata with a 1200 by 630 social image and its alt text, and a Twitter `summary_large_image` card with the same title, description and image. Every page except the 404 page SHALL also declare its own address as the canonical URL and include JSON-LD structured data.

#### Scenario: Sharing an article
- **WHEN** an article's address is shared
- **THEN** the preview uses the article's own card at `/assets/images/social/<slug>.png`, its full title, its social description (the summary unless the record sets a separate one), the `article` Open Graph type and its `article:published_time`

#### Scenario: Sharing other pages
- **WHEN** the homepage, writing index or privacy notice is shared
- **THEN** the preview uses the site-wide card at `/assets/images/social-card.png` with the `website` Open Graph type

#### Scenario: Structured data
- **WHEN** a search engine reads a page's structured data
- **THEN** the homepage describes Kunal Das as a `Person` with job title, employer, location and GitHub and LinkedIn profiles, the writing index is a `Blog` listing every article, each article is a `BlogPosting` with headline, description, dates, image and keywords, and the privacy notice is a `WebPage` whose `dateModified` matches its visible "Updated" date, with every author pointing at the homepage's `Person`

#### Scenario: Broken metadata
- **WHEN** a page's canonical, `og:url` or `og:image` address has no file in the build, or one of its JSON-LD blocks is not valid JSON
- **THEN** the site check fails and names the page

#### Scenario: Not-found page
- **WHEN** the 404 page is served
- **THEN** it carries `noindex` and declares no canonical URL, no `og:url` and no structured data

Verified by: [scripts/check.py](../../../scripts/check.py) (canonical, `og:url` and `og:image` addresses must resolve to built files, and every JSON-LD block must parse); manual review (that each canonical URL is the page's own address, the Twitter card, the image size, the 404 page's `noindex`, and the content of the structured data).

### Requirement: Privacy notice

The portfolio SHALL publish a privacy notice at `/privacy/` that states which pages it covers, the theme preference kept in browser storage, GitHub Pages hosting, what email contact shares and where linked apps' own policies are, with a visible last-updated date. Every portfolio page's footer SHALL link to it.

#### Scenario: Opening the notice
- **WHEN** a visitor selects "Privacy" in the footer of any portfolio page
- **THEN** `/privacy/` shows "Privacy and storage" with the sections "Which pages this covers", "Browser preferences", "Hosting", "Email contact" and "Apps and other projects", and an "Updated" date

#### Scenario: Browser storage
- **WHEN** a visitor reads "Browser preferences"
- **THEN** it explains that the light or dark choice is saved under the local storage key `theme` and is not sent to a server, and that reading still works when storage is blocked

#### Scenario: Finding an app's policy
- **WHEN** a visitor is looking for an app's own privacy policy
- **THEN** the notice links to the Touché, Yify, Multidex and Bounty privacy policies, together with the Multidex and Bounty information pages

#### Scenario: Notice missing
- **WHEN** `/privacy/` is missing from the build or from `/sitemap.xml`
- **THEN** the site check fails

Verified by: [scripts/check.py](../../../scripts/check.py) (`/privacy/` is a protected address, must be listed in the sitemap, and its local links must resolve); manual review (the notice's wording and date, and the footer link on every portfolio page, which no check requires).

### Requirement: The 404 page guides visitors and app users

The site SHALL publish a custom 404 page at `/404.html`, which GitHub Pages serves when a requested address on this deployment does not exist. It SHALL say there is no page at that address, link to Home, Writing, Résumé and Games, and tell people looking for an app's privacy policy, terms or support to start from the Bounty, Multidex or Touché page.

#### Scenario: Mistyped address
- **WHEN** a visitor requests an address that does not exist
- **THEN** the page headed "There’s no page at this address" links to Home, Writing, Résumé and Games, each with a one-line description

#### Scenario: App user looking for a policy
- **WHEN** an app user follows an outdated or mistyped privacy, terms or support link
- **THEN** the page asks "Looking for an app’s privacy policy, terms or support?" and links to `/bounty/`, `/multidex-app/` and `/touche/`, each of which links to that app's current privacy, terms and support pages

#### Scenario: Deep missing address
- **WHEN** the missing address is several folders deep
- **THEN** the page's styles, script, icons and page links still work, because each of those addresses starts at the site root or is a full URL

#### Scenario: Destination missing
- **WHEN** a page that the 404 page links to is missing from the build
- **THEN** the site check fails, and the Bounty, Multidex and Touché pages are protected addresses that must always be built

Verified by: [scripts/check.py](../../../scripts/check.py) (every local link on the 404 page must resolve to a built page, and the app pages it names are protected addresses); manual review (no check requires `/404.html` itself or its wording, and the check resolves the page's links from the site root, so it would not catch a relative address).
