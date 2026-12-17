# email-unclip

**Every tool tells you your email is over Gmail's 102 KB clip limit. `email-unclip` shows you the exact hierarchy of what takes the most space, lets you trim invisible clutter and empty gaps with 0 words lost, and lets you test how Gmail and Classic Windows Outlook actually see your email after making the cuts.**

Live app: **https://dragolicielena.github.io/email-unclip/**

---

## Why I Built This
Drag-and-drop email builders (Stripo, Klaviyo, HubSpot, Brevo, Mailchimp) routinely export 110 KB to 170 KB HTML files packed with unused `<style>` rules, leftover editor attributes (`esd-*`, `data-hs-*`, `data-testid`), hidden builder comments, and empty nested spacer tables. When Gmail clips an email at **102 KB (104,448 bytes)**, it hides the bottom of your campaign, your tracking pixel, and your unsubscribe link.

Instead of deleting real copy or products, `email-unclip` helps you remove invisible weight and negative space first.

## Key Features
- **Reactive Bear Advisor & 1-Click Safe Cleanup:** Instantly measures raw UTF-8 byte weight against Gmail's 102 KB clip line, checks unsubscribe placement, and trims safe invisible clutter + empty gaps without losing a single visible word.
- **Weight & Space Hierarchy (`File Details`):** Drill into **Biggest space**, **Invisible clutter**, **Empty space**, and **Email sections** (ranked heaviest to lightest). Click any pale-yellow empty gap directly on the live preview to remove it (with instant `Undo`).
- **Safe Comment & Base64 Handling:** Uses a DOM `TreeWalker` so Stripo/HubSpot/MJML `<!--[if !mso]><!-->` wrappers are never swallowed, and lets you paste real hosted ESP image URLs when swapping embedded Base64 blobs.
- **Dedicated `Test it` Tab (Right Pane):**
  - **Gmail Simulation:** Clips raw HTML at exact byte `104,448` (`[Message clipped] View entire message`), enforces Gmail's `16 KB` `<style>` drop limit, and flags blocked `<svg>` and Base64 graphics.
  - **Classic Windows Outlook (Word Engine) Simulation:** Runs `<!--[if mso]>` conditionals, hides `<!--[if !mso]>`, transpiles VML `<v:roundrect>` buttons, collapses bare `<a>` button padding, strips `@media`/gradients/web fonts, reveals `display:none` leaks missing `mso-hide:all`, and highlights images missing HTML `width="..."`.
  - **Before / After Diff:** Compare Original vs. After your cuts in **Side-by-Side (fit)** or **Full-Size Flip** mode.
- **Guided Email Learning Studio:** 200 research-backed email rules organized into 8 bite-sized topic tracks + a live walkthrough of issues spotted in your current email, with saved mastery progress and honest distinctions between automated HTML checks (49 rules) and manual best practices.
- **100% Browser-Local Privacy:** Zero backend, zero uploads, zero external API calls, zero paywalls. Your campaign HTML never leaves your browser.

## Run Locally
Open `index.html` directly in any modern browser or serve the directory locally:

```bash
python3 -m http.server 8770
```

Built by [Elena Ariadna Dragolici](https://dragolicielena.github.io) · Open-source under MIT.
