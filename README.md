# email-unclip

**Every tool tells you your email is over Gmail's 102 KB clip limit. `email-unclip` shows you the exact hierarchy of what takes the most space (invisible code bloat, negative-space spacer rows, embedded base64, and heavy sections) so you can pick what to remove without compromising your content.**

Live demo: `https://kannaary.github.io/email-unclip/` *(once GitHub Pages is enabled)*

---

## Why I Built This
Drag-and-drop email builders (Stripo, Klaviyo, HubSpot, Mailchimp, BeeFree) routinely export 110 KB to 150 KB HTML files filled with unused CSS theme rules, leftover editor attributes (`esd-*`, `data-hs-*`), debug comments, and dozens of empty nested spacer tables. When Gmail clips an email at **102 KB (104,448 bytes)**, it hides the bottom of your message, your tracking pixel, and your unsubscribe link.

Instead of deleting real copy or products, `email-unclip` lets you inspect and slim down the invisible fat first.

## What It Does
- **Layer 1: Invisible Code Fat (0% visual change):** Calculates exact KB savings and lets you safely prune unused `<style>` rules (preserving `@media` and Outlook hooks), strip non-MSO HTML comments (preserving `<!--[if mso]>` fallbacks), minify indentation, and remove ESP builder metadata (`esd-*`, `data-hs-*`, `data-testid`).
- **Layer 2: Negative Space & Empty Spacer Blocks:** Detects empty spacer tables and `&nbsp;` filler rows, highlights them directly inside the live preview in yellow with exact pixel height (`px`) and weight (`KB`), and lets you collapse or tighten oversized gaps (`36px+ -> 16px`).
- **Layer 3: Content Section Hierarchy (Heaviest to Lightest):** Ranks every visible email section by byte weight and `%` share. Hover any section to light it up in the live preview.
- **Live 102 KB Gauge & Unsubscribe Placement Check:** Confirms whether your unsubscribe link sits safely above Gmail's 102 KB cutoff, alongside a live **AI Inbox Preview** showing the first ~18 visible words read by Apple Intelligence and Gmail Gemini.
- **100% Browser-Local Privacy:** Zero backend, zero analytics, zero uploads. Your campaign HTML never leaves your browser.

## Run Locally
Open `index.html` directly in any modern browser or serve the folder locally:

```bash
python3 -m http.server 8770
```

Built by [Elena Ariadna Dragolici](https://kannaary.github.io) · Open-source under MIT.
