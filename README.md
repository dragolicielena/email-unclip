# email-unclip

**Live app:** https://dragolicielena.github.io/email-unclip/

Static, 100% browser-local HTML email weight inspector and safe source optimizer. Upload UTF-8 HTML (up to 5 MB), paste HTML, or click **Load example** to inspect where every byte goes, avoid Gmail's 102 KiB clipping limit, and review client compatibility without uploading your campaigns to any server.

Remote images are blocked by default (so inspecting a campaign never fires open-tracking pixels) and can be enabled explicitly with a toggle.

## What it does
- **Exact UTF-8 byte accounting (`Weight`):** Non-overlapping byte categories that sum to the exact loaded HTML file size, with an 85 KiB working target to leave headroom for ESP click-tracking links below Gmail's 102 KiB reference limit.
- **Conservative, guarded source edits (`Optimize`):** Offers explicit, selectable candidate groups (recognized builder audit notes, unused builder-prefixed CSS selectors, candidate editor metadata, exact adjacent duplicate inline declarations, and optional final-export prose comments). Nothing applies automatically, and a runtime `protectedSignature` guard blocks any edit that alters visible copy, tag structure, non-editor attributes, or Outlook conditional comments.
- **Element & DOM hierarchy (`Elements`):** Switch between an expandable parent-child **Tree** (own vs. total inclusive bytes) and **Ranked** view. Click any visible element in the preview to inspect it, or click **Locate** to highlight it.
- **Inline styling cost & Design Cost Lab (`Styling`):** Breaks down inline declarations, estimates net shared-class savings (charging class + stylesheet overhead), and includes an interactive **Design Cost Lab** comparing Styled Anchor vs. Table-Cell Padding vs. VML + HTML button weight at scale.
- **Link repetition (`Links`):** Groups links by normalized destination URL while protecting unsubscribe/preference links, Outlook fallback branches, and cross-block CTAs.
- **Client simulations + Real-client test pack:** Browser-based approximations for **Gmail** (102 KiB source clipping, >16 KiB `<style>` drop, blocked SVG/base64) and **Classic Windows Outlook** (MSO conditionals, VML buttons, unsupported CSS), paired with a **Real-client test** seed-inbox checklist and exact-size synthetic fixtures (`90`, `101`, `103`, `115 KiB`).
- **200-tip Email Design Library (`Learn`):** Searchable, topic-filtered library with local progress tracking.

## Honest limitations
- **Simulations are approximations, not certification:** Gmail and Classic Outlook modes run in your browser, not inside Gmail or Microsoft Word's rendering engine. Always test real sends through your ESP to authorized seed inboxes before launching a campaign.
- **Conservative by design:** Risky CSS and metadata edits are automatically withheld when dynamic ESP templating (`{{`, `{%`, `*|`, `%%`, `mc:edit`, `pardot-region`), `<script>`, external CSS imports, or entity-encoded classes are detected. No links, images, spacers, or visible sections are deleted automatically.

## Run locally
Open `index.html` directly, or serve this folder locally:

```bash
python3 -m http.server 8000
```

## Automated tests
Install Playwright with Chromium (`pip install playwright && playwright install chromium`), then run:

```bash
python3 tests/regression.py
python3 tests/recommendations.py
```

Optional full-browser audit against six real public templates (Cerberus Hybrid/Responsive/Fluid, Mailgun Alert/Billing, and Mailchimp 2-column):

```bash
python3 tests/public_templates.py
```

See [tests/public-corpus-audit.md](./tests/public-corpus-audit.md) for the recorded public template source audit.

## License
MIT (see [LICENSE](./LICENSE)).
