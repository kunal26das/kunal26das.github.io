# App Policy Pages Specification

## Purpose

Covers the Bounty, Multidex and Touché product pages and the Bounty and Multidex privacy, terms, subscription, support and account-deletion notices that Google Play listings and app users rely on. It excludes the portfolio's own website privacy notice, the separately deployed Multidex web app at `/multidex/`, and the text of Touché's policies, which are hosted outside this site.

## Requirements

### Requirement: Protected app addresses

The build SHALL always contain the product pages at `/bounty/` and `/multidex-app/`, the `privacy/`, `terms/`, `subscriptions/`, `support/` and `delete-account/` notices beneath each of them, and the Touché pages at `/touche/` and `/touche/notification-history/`. App stores and app users rely on these fourteen addresses, so they MUST NOT move.

#### Scenario: Complete build
- **WHEN** the site is built and checked
- **THEN** each of the fourteen addresses resolves to a page in the build output

#### Scenario: Missing address
- **WHEN** any of these addresses is absent from the build output
- **THEN** the site check fails with "protected address is missing from the build:" followed by that address

#### Scenario: Notice routes changed in content
- **WHEN** Multidex's content, or a Bounty snapshot that matches its provenance hash, lists notice routes other than privacy, terms, subscriptions, support and delete-account, in that order
- **THEN** that app's generator, its `--check` and the site build stop with "Bounty notice routes changed; review the generator first." or "Multidex notice routes changed; review the generator first."

Verified by: [scripts/check.py](../../../scripts/check.py) (protected-address list); [scripts/generate_bounty.py](../../../scripts/generate_bounty.py) and [scripts/generate_multidex.py](../../../scripts/generate_multidex.py) (fixed notice routes).

### Requirement: Approved notice text is rendered verbatim

Each Bounty and Multidex notice SHALL present its title, summary, section headings and paragraphs exactly as stored in the app's checked-in content, in the stored order, altered only by HTML escaping. The page adds navigation, metadata and contact links around that text but MUST NOT rewrite it. Product-page copy is stored separately and never appears on a notice.

#### Scenario: Notice rendered from content
- **WHEN** a notice is generated
- **THEN** its title becomes the only H1, its summary becomes the subtitle and meta description, each section becomes an H2 followed by its paragraphs in order, an "On this page" list links to every section, and the header shows the content's review date and the app's package name

#### Scenario: Text that resembles markup
- **WHEN** a stored title, summary, heading or paragraph contains `<`, `>`, `&` or quotation marks
- **THEN** those characters are escaped, so visitors read the stored text rather than markup

#### Scenario: Reading without JavaScript
- **WHEN** a visitor opens a notice with JavaScript disabled
- **THEN** the full notice text, both contents lists and all links are present in the static HTML and the page follows the system light or dark setting; the theme toggle stays hidden, and the reading-progress bar and current-section highlighting in the contents do not appear

#### Scenario: Reading on a phone
- **WHEN** the viewport is 860 pixels wide or narrower
- **THEN** the side contents list is replaced by a collapsible "On this page" list above the notice text

Verified by: [scripts/generate_bounty.py](../../../scripts/generate_bounty.py) and [scripts/generate_multidex.py](../../../scripts/generate_multidex.py) (`--check` fails when a notice differs from its rendering of the content); manual review for reading without JavaScript and on phones.

### Requirement: Bounty notices match a verified snapshot

Bounty's notice content SHALL be a byte-for-byte snapshot of the Bounty application project's canonical JSON, recorded with its source revision, snapshot date and SHA-256; this repository checks only that recorded hash, not the Bounty project. Generation, its check and the site build MUST stop when the snapshot no longer matches the hash, and only the explicit import command, never the site build, replaces the snapshot.

#### Scenario: Snapshot matches its provenance
- **WHEN** the snapshot's SHA-256 equals the recorded hash
- **THEN** generation renders the Bounty pages from it, and `--check` and the site build go on to compare those pages and Bounty's sitemap entries with the checked-in files

#### Scenario: Snapshot edited in place
- **WHEN** the snapshot's bytes change without a matching provenance update
- **THEN** generation, `--check` and the site build stop with "Bounty content snapshot does not match its provenance hash."

#### Scenario: Refreshing the snapshot
- **WHEN** a maintainer runs `python3 scripts/generate_bounty.py --import-json <file>` with a full 40-character lowercase hexadecimal commit SHA as `--source-revision` and a `--snapshot-date` in `YYYY-MM-DD` form, and the file has schema version 1, a boolean draft flag and the five expected notice routes
- **THEN** the file is copied byte for byte over the snapshot, the provenance records the fixed source project "Bounty" and source path "legal/content.json", the given revision and date and the new SHA-256, and the six Bounty pages and Bounty's sitemap entries are regenerated

#### Scenario: Refused import
- **WHEN** an import omits `--source-revision` or `--snapshot-date`, gives a revision that is not 40 lowercase hexadecimal characters or a date not in `YYYY-MM-DD` form, is combined with `--check`, or supplies content whose schema version is not 1 or whose draft flag is not a boolean
- **THEN** the command exits with an argument error and the checked-in snapshot and provenance are unchanged

#### Scenario: Imported content changes the notice routes
- **WHEN** an otherwise valid import supplies content whose notice routes are not privacy, terms, subscriptions, support and delete-account, in that order
- **THEN** the snapshot and provenance have already been replaced when generation stops with "Bounty notice routes changed; review the generator first.", and no page or sitemap entry is written

Verified by: [scripts/generate_bounty.py](../../../scripts/generate_bounty.py) (provenance hash and import arguments); [scripts/build.py](../../../scripts/build.py) (runs the Bounty check before every build).

### Requirement: Draft state controls indexing

Each app's draft flag (`isDraft`) SHALL apply to all six of its pages together. While an app is a draft, its pages MUST carry `noindex, follow`, show a visible draft-preview notice and stay out of the sitemap. Once it is final, its pages MUST be indexable and listed in the sitemap; while the app is listed on Google Play (`playListed` in its marketing content), the product page MUST link to that listing; and, while the homepage lists apps, the homepage MUST link to its product page.

#### Scenario: App marked as a draft
- **WHEN** an app's content is marked as a draft and its pages are regenerated
- **THEN** its product page and five notices carry `<meta name="robots" content="noindex, follow">` and a "Draft preview" notice with the content's draft message, and each notice is labelled "Draft notice"; Bounty's preview notice also states that cloud sharing and automatic cloud-account deletion are paused and that the preview confirms neither a completed deletion nor a production launch

#### Scenario: Bounty sitemap entries follow the flag
- **WHEN** the Bounty generator runs
- **THEN** it removes the existing Bounty sitemap entries, keeps every other entry unchanged, and appends the six Bounty addresses at the end of the sitemap only when Bounty is final, dated by the product copy's update date for the product page and the content review date for the notices

#### Scenario: Unrecognised sitemap
- **WHEN** the sitemap does not contain exactly one closing `</urlset>` tag
- **THEN** the Bounty generator, its `--check` and the site build stop with "Unsupported sitemap format; Bounty entries could not be synchronized."

#### Scenario: Multidex sitemap entries are maintained by hand
- **WHEN** Multidex's draft flag changes
- **THEN** its generator leaves the sitemap untouched, and the site check fails for each Multidex page with "draft Multidex page must be noindex and outside the sitemap" or "final Multidex page must be indexable and discoverable in the sitemap" until the six entries are removed by hand for a draft or restored for a final app

#### Scenario: Final page loses discoverability
- **WHEN** a final app's page carries `noindex` or is missing from the sitemap, the homepage shows app tiles but stops linking to its product page, or the product page of an app listed on Google Play stops linking to its listing
- **THEN** the site check fails and names the affected page

#### Scenario: Google Play listing paused
- **WHEN** an app's marketing content sets `playListed` to false and its pages are regenerated
- **THEN** its product page shows no Google Play button and its structured data no install address, Multidex's product page makes its web app the primary action, its notices are unchanged, and the site check stops asking the product page to link to Google Play

#### Scenario: Homepage app listing paused
- **WHEN** the build's composition root passes the homepage no apps
- **THEN** the homepage shows no apps group and no app tiles, the site check stops asking it to link to the product pages, and the product pages and notices stay published, indexable, in the sitemap and linked from the website privacy notice and the 404 page

Verified by: [scripts/check.py](../../../scripts/check.py) (draft and final indexing, sitemap membership, homepage and Google Play links); [scripts/generate_bounty.py](../../../scripts/generate_bounty.py) and [scripts/generate_multidex.py](../../../scripts/generate_multidex.py) (`--check` fails when a page's robots meta or draft notice no longer matches the draft flag; Bounty's also compares its sitemap entries with the draft state).

### Requirement: One self-canonical URL and one H1 per page

Every Bounty, Multidex and Touché page SHALL declare exactly one canonical URL, equal to its own address under `https://kunal26das.github.io`, and SHALL contain exactly one H1.

#### Scenario: Bounty or Multidex page
- **WHEN** any of the twelve Bounty and Multidex pages is built
- **THEN** it has one canonical link to its own address and one H1: the headline on a product page or the notice title on a notice

#### Scenario: Canonical or heading drift
- **WHEN** a Bounty or Multidex page has no canonical, several canonicals or a canonical pointing elsewhere, or has no H1 or several H1s
- **THEN** the site check fails with "Bounty page needs one self-canonical and one H1" or the Multidex equivalent

#### Scenario: Touché pages
- **WHEN** the Touché product page or notification-history guide is published
- **THEN** each names its own address as canonical and has one H1

Verified by: [scripts/check.py](../../../scripts/check.py) (one self-canonical and one H1 on each Bounty and Multidex page); manual review for the two Touché pages.

### Requirement: Footers link to every notice

Every Bounty and Multidex page SHALL end with a footer that names the app's Google Play publisher and operator and links, in order, to all five of that app's notices, then to the website privacy notice and a contact email link. The footer link to the page being viewed SHALL be marked as the current page.

#### Scenario: Footer on a notice
- **WHEN** a visitor reaches the footer of a Bounty or Multidex notice
- **THEN** it links to Privacy policy, Terms of use, Subscription information, Support and Account and data deletion, then Website privacy and Contact, with the open notice marked `aria-current="page"`; the same five notices are also linked above the notice text

#### Scenario: Footer on a product page
- **WHEN** a visitor reaches the footer of the Bounty or Multidex product page
- **THEN** it shows the same seven links with no notice marked current, and the page's help section lists the five notices again

Verified by: [scripts/generate_bounty.py](../../../scripts/generate_bounty.py) and [scripts/generate_multidex.py](../../../scripts/generate_multidex.py) (`--check` fails when any part of a page, its footer included, differs from the generated page); [scripts/check.py](../../../scripts/check.py) (every local link, footer links included, resolves to a built page).

### Requirement: Email links only open the mail app

Every contact link on the Bounty and Multidex pages SHALL be a `mailto:` link to the app's support address, which opens the visitor's email app and submits nothing itself. The pages MUST NOT contain forms, tracking scripts or third-party resources, and the support and account-deletion notices MUST state that sending an email neither confirms deletion nor cancels a subscription.

#### Scenario: Preparing a deletion request
- **WHEN** a visitor follows "Prepare a deletion request email" on an account-deletion notice
- **THEN** their email app opens a message to the support address with the subject "Bounty account deletion" or "Multidex account deletion", beside a note that the page submits no request

#### Scenario: Contacting support
- **WHEN** a visitor follows the support email link on a support notice or product page
- **THEN** their email app opens a message with the subject "Bounty support" or "Multidex support", beside a note to review the message before sending

#### Scenario: Page loads
- **WHEN** any Bounty or Multidex page loads
- **THEN** it fetches only this site's own styles, script, fonts and images, and it contains no form

Verified by: [scripts/generate_bounty.py](../../../scripts/generate_bounty.py) and [scripts/generate_multidex.py](../../../scripts/generate_multidex.py) (`--check` keeps pages identical to the generated mailto links and notes); manual review for the absence of forms, tracking and third-party resources.

### Requirement: Touché links to its externally hosted policies

Both Touché pages SHALL link to Touché's privacy policy at `https://touche-84483.web.app/privacy` and its terms at `https://touche-84483.web.app/terms`. Those policies and Touché's support page are hosted outside this site, which links to them instead of publishing copies.

#### Scenario: Policy links on both pages
- **WHEN** a visitor opens the Touché product page or notification-history guide
- **THEN** its footer links to the external privacy policy, terms and support page and to the website privacy notice, and the product page's purchase-terms link and the guide's privacy-policy link point to the same external addresses

#### Scenario: Policy link removed
- **WHEN** either Touché page stops linking to either policy address
- **THEN** the site check fails with "must keep linking to the Touché policy at" followed by the missing address

Verified by: [scripts/check.py](../../../scripts/check.py) (each Touché page links, anywhere on the page, to both policy addresses); manual review for the footer, support and in-text links.

### Requirement: Generated pages match their sources

The Bounty and Multidex pages SHALL be produced by their generators from the checked-in content, never edited by hand. Before replacing its previous output, the site build MUST run both generators' parity checks and stop if any page, or Bounty's sitemap entries, differ from a fresh rendering.

#### Scenario: Pages are current
- **WHEN** `python3 scripts/generate_bounty.py --check` and `python3 scripts/generate_multidex.py --check` run against up-to-date pages
- **THEN** they report "Verified six Bounty pages, content provenance and final/draft sitemap state." and "Verified six Multidex pages."

#### Scenario: Stale or hand-edited page
- **WHEN** a checked-in page is missing or differs from its generator's output, for example after a hand edit, or after a product-copy or Multidex content change without regeneration
- **THEN** the check and the site build fail, listing the stale files under "Bounty pages or sitemap need regeneration:" or "Multidex pages need regeneration:", and the previous build output is kept

#### Scenario: Unsupported input
- **WHEN** the content or product copy has a schema version other than 1, the draft flag is not a boolean, the product copy's Google Play URL does not match the app's package name, its update date is not an ISO date, a Bounty icon differs from the size or SHA-256 recorded in its brand manifest, or a Multidex icon is missing
- **THEN** the generator stops without writing any page, and its `--check` and the site build stop as well

#### Scenario: Continuous integration
- **WHEN** a pull request targets `master`, a change is pushed to it, or the workflow is run manually
- **THEN** CI runs the build, including both parity checks, and the site check, and a push to `master` or a manual run deploys only after both pass

Verified by: [scripts/generate_bounty.py](../../../scripts/generate_bounty.py) and [scripts/generate_multidex.py](../../../scripts/generate_multidex.py) (`--check`); [scripts/build.py](../../../scripts/build.py) (runs both checks before replacing the build output); [.github/workflows/deploy.yml](../../../.github/workflows/deploy.yml) (build and site check gate deployment).
