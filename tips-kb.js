/* 200 Research-Backed Email Improvement Tips + 45+ Automated Live HTML Detectors */
window.EMAIL_TIPS_LIBRARY = [
  {
    "id": 1,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Exceeding Gmail's 102 KB raw HTML limit (104,448 bytes)",
    "body": "Gmail hides everything past 102 KB behind `[Message clipped]`, cutting off your footer, tracking pixel, and unsubscribe link. Keep raw HTML under 80 KB."
  },
  {
    "id": 2,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Forgetting ESP send-time weight injection (5 to 30 KB)",
    "body": "ESPs rewrite every link into long tracking redirects and append open pixels at send time. Never ship a 98 KB template expecting it to stay under 102 KB in Gmail."
  },
  {
    "id": 3,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Unused CSS rules left in `<style>`",
    "body": "Drag-and-drop builders dump 100+ legacy theme classes you never use. Prune unused selectors while keeping `@media` and Outlook hooks."
  },
  {
    "id": 4,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Embedded `data:image` Base64 strings",
    "body": "Pasting a single Base64 image into HTML adds 15 to 80 KB instantly and is blocked by Gmail and Outlook. Host images on a CDN or ESP library."
  },
  {
    "id": 5,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Copy-pasting straight from Google Docs or MS Word",
    "body": "Brings in heavy `MsoNormal`, `o:p`, and redundant `<span>` wrappers. Always paste as plain text (`Cmd+Shift+V`) into your editor."
  },
  {
    "id": 6,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Deeply nested layout tables",
    "body": "Wrapping tables 6+ levels deep multiplies markup bytes without changing the layout. Flatten wrappers into modular single-table blocks."
  },
  {
    "id": 7,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Repeated inline `style=\"...\"` on every `<td>` and `<p>`",
    "body": "Repeating identical font stacks 200 times inflates HTML by 20 to 40 KB. Consolidate shared defaults on wrapper cells or `<head>` styles where safe."
  },
  {
    "id": 8,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Leftover ESP editor metadata (`esd-*`, `data-hs-*`, `data-testid`)",
    "body": "Internal builder attributes serve zero purpose in the inbox. Strip them before sending."
  },
  {
    "id": 9,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Verbose non-MSO HTML comments (`<!-- module notes -->`)",
    "body": "Developer notes and export headers add dead KB. Strip all non-Outlook comments before launch."
  },
  {
    "id": 10,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Excessive indentation and blank lines in HTML",
    "body": "Pretty-printed indentation across 2,500 lines adds 8 to 18 KB. Minify inter-tag whitespace before final export."
  },
  {
    "id": 11,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Heavy Windows Outlook MSO/VML fallback duplication",
    "body": "Repeating full buttons and tables inside `<!--[if mso]>` can add 20 to 45 KB. Check your device split; for B2C lists with minimal desktop Outlook share, simplify or remove legacy VML fallbacks."
  },
  {
    "id": 12,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Bloated empty spacer tables (`<td>&nbsp;</td>`)",
    "body": "Using 15 nested tables purely for blank vertical space wastes 6 to 15 KB. Replace with clean cell padding."
  },
  {
    "id": 13,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Redundant `width`, `height`, and `border` declarations in both HTML and CSS",
    "body": "Avoid duplicating identical properties across nested wrapper cells."
  },
  {
    "id": 14,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Linking image, headline, body, and button separately on every card",
    "body": "Repeating the same 140-character UTM URL 4 times per card bloats link HTML by 300%. Link the image and primary button once."
  },
  {
    "id": 15,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Overly long UTM parameter values",
    "body": "Verbose campaign names like `spring_2026_eu_segment_active_buyers_version_b_final` repeat across 30 links and add kilobytes. Use clean short slugs (`26q1-refill-b`)."
  },
  {
    "id": 16,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Large multi-column product grids (8+ items)",
    "body": "Each 2- or 3-column card row requires multiple responsive wrapper tables. Cap grids at 4 to 6 hero items and link to a landing page."
  },
  {
    "id": 17,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Inline `<svg>` code pasted for icons or illustrations",
    "body": "Bloated `<path>` data adds KB and fails to render in Gmail and Outlook. Use small hosted PNGs."
  },
  {
    "id": 18,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Unnecessary `@font-face` blocks for 6 unused font weights",
    "body": "Loading Light, Medium, SemiBold, Bold, Italic, and Black bloats `<head>` CSS. Stick to 2 weights (Regular + Bold)."
  },
  {
    "id": 19,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Empty `class=\"\"` and `style=\"\"` attributes",
    "body": "Drag-and-drop tools leave hundreds of empty attributes on cells and spans. Strip empty attributes automatically."
  },
  {
    "id": 20,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Bloated legal footers pasted into every campaign",
    "body": "Long multi-paragraph disclaimers push total bytes past 102 KB. Keep required address, preferences, and unsubscribe concise and link to full Terms."
  },
  {
    "id": 21,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Redundant `<span style=\"...\">` around single words",
    "body": "Editing text repeatedly in WYSIWYG editors creates nested `<span><span><span>` trees. Clean inline spans periodically."
  },
  {
    "id": 22,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Duplicate CSS media queries for every single block",
    "body": "Some builders emit a fresh `@media` block per section instead of grouping responsive rules once in `<head>`."
  },
  {
    "id": 23,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Heavy Liquid or Handlebars loops expanding at send time",
    "body": "A clean 40 KB template with a 12-item dynamic product feed loop can balloon to 135 KB when sent. Test rendered size with real max-item feeds."
  },
  {
    "id": 24,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Unused dark-mode CSS rules copied from another brand template",
    "body": "Audit dark-mode selectors so they match your actual classes."
  },
  {
    "id": 25,
    "catId": "weight",
    "cat": "Weight & Clipping",
    "title": "Missing live Gmail seed test before launch",
    "body": "Editor byte counters miss ESP header injection. Always open a real test send in Gmail desktop and scroll to the footer."
  },
  {
    "id": 26,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Desktop container wider than 600 to 640px",
    "body": "Wider layouts break older preview panes and create horizontal scrolling on smaller screens. Stick to `600px` max-width."
  },
  {
    "id": 27,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Horizontal overflow from fixed-width images or tables",
    "body": "A single `width=\"700\"` image without `max-width:100%` forces mobile pinch-zooming. Always pair fluid width with `max-width:100%`."
  },
  {
    "id": 28,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Body copy smaller than 15 to 16px",
    "body": "Small text forces iOS Mail auto-zoom and kills mobile readability. Use `16px` body text as your baseline."
  },
  {
    "id": 29,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Tight line-height under 1.4x",
    "body": "Crowded lines make paragraphs look dense and tiring on phones. Aim for `1.5` to `1.65` line-height."
  },
  {
    "id": 30,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Primary CTA pushed far below the mobile fold",
    "body": "Giant decorative hero banners push your value prop and button off screen. Keep hero + CTA visible in the first viewport."
  },
  {
    "id": 31,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Tap targets smaller than 44x44px",
    "body": "Tiny text links or slim buttons cause thumb mis-taps on phones. Give CTA buttons at least `12px 22px` padding and clear breathing room."
  },
  {
    "id": 32,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Adjacent links stacked too close together",
    "body": "Footers or nav bars with tiny clickable links packed side by side frustrate mobile taps. Add at least `8px` to `12px` spacing between tap targets."
  },
  {
    "id": 33,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Missing `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">`",
    "body": "Without it, mobile clients shrink desktop layouts into microscopic text."
  },
  {
    "id": 34,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Multi-column layouts that refuse to stack on mobile",
    "body": "Three side-by-side columns squished into a 375px screen create unreadable 2-word lines. Use responsive stacking classes or single-column design."
  },
  {
    "id": 35,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Oversized blank gaps (48px+) creating endless mobile scroll",
    "body": "Tall desktop spacers look even bigger on mobile. Keep section spacing crisp (`20px` to `32px`)."
  },
  {
    "id": 36,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Using `<br><br>` instead of semantic `<p>` spacing",
    "body": "Double line breaks create inconsistent vertical gaps across Outlook and Apple Mail. Use styled `<p>` or cell padding."
  },
  {
    "id": 37,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Missing left/right mobile container padding",
    "body": "Text touching the literal glass edge of an iPhone looks broken. Keep `16px` to `24px` side padding on mobile."
  },
  {
    "id": 38,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Huge top navigation bars (6+ links) inside promotional emails",
    "body": "Header nav links leak clicks away from your primary goal and wrap awkwardly on mobile. Keep headers minimal (logo + 0 to 2 links)."
  },
  {
    "id": 39,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Center-aligning long paragraphs (>3 lines)",
    "body": "Centered multi-sentence copy is noticeably slower to scan. Left-align body copy; reserve centering for short headlines or single buttons."
  },
  {
    "id": 40,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Unconstrained wide tables inside body copy (pricing or feature matrices)",
    "body": "Multi-column HTML data tables break 375px viewports. Simplify to stacked cards on mobile."
  },
  {
    "id": 41,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Long unbroken URLs or promo codes overflowing mobile containers",
    "body": "Add `word-break: break-word` on text containers so long strings never widen the layout."
  },
  {
    "id": 42,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "iOS automatic blue links on dates, addresses, and phone numbers",
    "body": "iOS Mail turns dates and addresses into bright blue underlined links. Add `a[x-apple-data-detectors]` CSS resets."
  },
  {
    "id": 43,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Missing `border-collapse: collapse` and `mso-table-lspace/rspace: 0pt`",
    "body": "Causes mysterious 1px hairline cracks between stacked tables in Outlook."
  },
  {
    "id": 44,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Missing `display: block` on standalone images",
    "body": "Inline images leave an unwanted 3 to 4px descender gap underneath in Gmail and Outlook."
  },
  {
    "id": 45,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Inconsistent border radius across nested elements",
    "body": "Use concentric rounding (e.g., `20px` outer card, `12px` inner boxes) so cards feel intentional, not stitched together."
  },
  {
    "id": 46,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Ignoring landscape mobile and tablet viewports (768px)",
    "body": "Check breakpoints at `600px` so tablet readers do not get a weirdly stretched mobile layout."
  },
  {
    "id": 47,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Sticky or CSS `position: fixed/absolute` layouts",
    "body": "Stripped by Gmail and Outlook. Always rely on flow-based table or hybrid CSS layouts."
  },
  {
    "id": 48,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Using CSS Flexbox or Grid for core email columns",
    "body": "Unsupported in desktop Outlook and stripped by several webmail clients. Stick to fluid hybrid or responsive tables."
  },
  {
    "id": 49,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "Too many competing visual styles (5+ font sizes, 4+ button colors)",
    "body": "Visual chaos lowers trust and CTR. Limit each email to 1 primary button style and 2 to 3 text sizes."
  },
  {
    "id": 50,
    "catId": "layout",
    "cat": "Layout & Mobile",
    "title": "No clear visual breathing room around the primary CTA",
    "body": "Crowding text right against your button reduces click prominence. Give your main CTA generous top and bottom margins."
  },
  {
    "id": 51,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Missing dark-mode opt-in meta tags",
    "body": "Without `<meta name=\"color-scheme\" content=\"light dark\">` and `<meta name=\"supported-color-schemes\" content=\"light dark\">`, Apple Mail ignores custom dark styles."
  },
  {
    "id": 52,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Missing `:root { color-scheme: light dark; }` in `<style>`",
    "body": "Required alongside the meta tags for predictable Apple Mail dark mode."
  },
  {
    "id": 53,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Using pure `#FFFFFF` and `#000000` everywhere",
    "body": "Gmail Android and Outlook invert pure white/black harshly into stark contrast. Off-whites (`#F8F9FA`) and deep charcoal (`#1A2B1E`) invert much more gracefully."
  },
  {
    "id": 54,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Transparent dark logos vanishing in dark mode",
    "body": "Black or navy PNG logos disappear completely on auto-inverted dark backgrounds. Add a subtle light outer glow, place the logo inside a clean pill container, or swap light/dark assets."
  },
  {
    "id": 55,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Dark monochrome social icons disappearing in dark mode",
    "body": "Black footer icons vanish on dark backgrounds. Place icons inside solid rounded badges or use mid-tone fills."
  },
  {
    "id": 56,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Missing `[data-ogsc]` and `[data-ogsb]` Outlook dark mode overrides",
    "body": "Outlook.com and Outlook mobile use these attributes to signal dark mode inversion."
  },
  {
    "id": 57,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Unreadable VML buttons in Outlook dark mode",
    "body": "Outlook leaves VML `fillcolor` static while inverting overlaid text. Use CSS border-based bulletproof buttons or set `mso-shading: transparent`."
  },
  {
    "id": 58,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "White-box JPEG stickers floating on dark backgrounds",
    "body": "Exporting icons or product cutouts as white-background JPEGs creates jarring white rectangles in dark mode. Use crisp transparent PNGs with subtle framing or intentional white cards."
  },
  {
    "id": 59,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Using pure `#FFFFFF` inside `@media (prefers-color-scheme: dark)`",
    "body": "Apple Mail occasionally drops exact `#FFFFFF` in dark queries; use `#FFFFFE` instead."
  },
  {
    "id": 60,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Animated GIFs over 500 KB to 1 MB",
    "body": "Oversized GIFs stall on cellular connections and appear frozen. Compress frames, reduce color palette, or keep under 500 KB."
  },
  {
    "id": 61,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Awkward or blank Frame 1 on animated GIFs",
    "body": "Desktop Outlook freezes animated GIFs on Frame 1. Always put your full headline, offer, and visual on Frame 1."
  },
  {
    "id": 62,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Blurry 1x images on Retina mobile screens",
    "body": "Standard `600px` hero banners look fuzzy on iPhones. Export at 2x (`1200px` wide) and set HTML `width=\"600\"` for crisp Retina rendering."
  },
  {
    "id": 63,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Missing explicit `width` and `height` HTML attributes on `<img>`",
    "body": "Outlook ignores CSS `width` and renders images at raw native resolution (e.g., 2400px wide!), exploding your entire layout."
  },
  {
    "id": 64,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Uncompressed 3 MB hero PNGs",
    "body": "Massive image files delay rendering and hurt mobile engagement. Compress JPEGs/PNGs under `200 KB` each before upload."
  },
  {
    "id": 65,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Using `.webp` or `.avif` without verifying ESP/client support",
    "body": "Older Outlook and Apple Mail versions fail to render WebP/AVIF. Stick to JPEG, PNG, and GIF for universal inbox compatibility."
  },
  {
    "id": 66,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Embedding inline `<svg>` or `<img src=\"...svg\">`",
    "body": "Blocked by Gmail, Yahoo, and Outlook. Convert icons and illustrations to 2x PNGs."
  },
  {
    "id": 67,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "CSS `background-image` without a solid `background-color` fallback",
    "body": "When images are blocked or Outlook skips CSS backgrounds, white text over a missing dark background image becomes invisible."
  },
  {
    "id": 68,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Text baked directly inside hero images",
    "body": "Cannot be resized on mobile, cannot be read by screen readers, breaks when images are blocked, and hides your offer from Apple/Gmail AI summaries."
  },
  {
    "id": 69,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Low-contrast CTA button colors after inversion",
    "body": "Mid-saturation button fills with solid matching borders survive dark-mode inversion better than pale pastels."
  },
  {
    "id": 70,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Forgetting to test images-off rendering",
    "body": "Many corporate Outlook and privacy-focused inboxes block images by default. Verify the email still makes complete sense with images hidden."
  },
  {
    "id": 71,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Using `box-shadow` as the only card boundary",
    "body": "Stripped in Outlook and invisible in dark mode. Pair shadows with a subtle `1px` hairline border."
  },
  {
    "id": 72,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Broken relative image paths (`src=\"img/logo.png\"`)",
    "body": "Emails require full absolute `https://` URLs; relative paths break in every inbox."
  },
  {
    "id": 73,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Hotlinking images from Google Drive, Dropbox, or staging servers",
    "body": "Auth-gated or throttled links break for subscribers. Host exclusively on your ESP CDN or public HTTPS bucket."
  },
  {
    "id": 74,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Color-only status badges or callouts",
    "body": "If dark mode shifts red/green hues, meaning is lost. Always pair color with clear text labels or icons."
  },
  {
    "id": 75,
    "catId": "darkmode",
    "cat": "Dark Mode & Assets",
    "title": "Testing dark mode only in a browser extension",
    "body": "Browser dark-mode extensions do not mirror Gmail Android or Outlook. Always test partial inversion (Apple) and full inversion (Gmail/Outlook) separately."
  },
  {
    "id": 76,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Relying only on hidden `display:none` preheaders",
    "body": "Apple Intelligence and Gmail Gemini ignore hidden preheaders and summarize visible body text instead. Put your real value in the first 2 visible lines."
  },
  {
    "id": 77,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "\"View in browser\" or logo text hijacking the AI summary",
    "body": "Putting boilerplate utility text at the very top causes AI summaries to read `\"View in browser, Logo, Menu...\"`. Keep top utility text minimal or move it to the footer."
  },
  {
    "id": 78,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Warm-up intros burying the offer below paragraph 2",
    "body": "Starting with *\"Happy Tuesday! We hope your week is off to a great start...\"* wastes the ~15-word AI summary window. Lead immediately with the benefit."
  },
  {
    "id": 79,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Image-only hero hiding the core offer from AI summarizers",
    "body": "Without live text near the top, AI inbox tools pull legal footer text or output vague summaries."
  },
  {
    "id": 80,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Missing preheader whitespace padding (`&zwnj;&nbsp;`)",
    "body": "In classic inboxes (non-AI), short preheaders pull awkward navigation or image alt text into the preview snippet. Pad short preheaders cleanly."
  },
  {
    "id": 81,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Repeating the exact subject line inside the preheader",
    "body": "Wastes half your inbox real estate. Pair the subject hook with a complementary second piece of context (deadline, proof, or detail)."
  },
  {
    "id": 82,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Subject lines longer than 40 to 50 characters",
    "body": "Mobile iOS and Gmail truncate longer subjects. Put the core keyword and hook in the first 35 characters."
  },
  {
    "id": 83,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Competing goals in one email (4 different offers & 4 primary buttons)",
    "body": "Multiple competing CTAs split attention and drop overall CTR. Stick to one primary goal per send."
  },
  {
    "id": 84,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Vague CTA button labels (\"Click here\", \"Learn more\", \"Submit\")",
    "body": "Weak labels create friction and fail screen-reader link scans. State the exact outcome (`Claim 20% Off`, `Get the Checklist`)."
  },
  {
    "id": 85,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Missing micro-copy friction reducers near the CTA",
    "body": "Adding one short reassurance line (`No credit card required`, `Takes 2 minutes`, `Free EU shipping`) lifts clicks measurably."
  },
  {
    "id": 86,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Wall-of-text paragraphs (>4 lines)",
    "body": "Dense blocks look like homework on a phone. Break copy into 2 to 3 line paragraphs, scannable subheadings, and short bullets."
  },
  {
    "id": 87,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Negative priming in feedback or promo copy",
    "body": "Phrasing like *\"Rate us 1 star or 5 stars\"* or *\"Don't miss out if you're tired of failing\"* plants negative framing. Lead with positive clarity."
  },
  {
    "id": 88,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Corporate buzzwords and generic AI phrasing (\"Unlock seamless synergy\")",
    "body": "Readers recognize AI fluff instantly and disengage. Write in plain, concrete human language."
  },
  {
    "id": 89,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "No clear deadline or urgency cue on time-limited offers",
    "body": "Saying *\"Limited time\"* is weaker than *\"Ends Sunday at midnight CET\"*. Be specific."
  },
  {
    "id": 90,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Unclear sender `From:` name",
    "body": "Sending from `noreply@company.com` or an unrecognizable internal brand name lowers trust. Use a consistent human + brand sender (`Elena at Sola Ritual`)."
  },
  {
    "id": 91,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Using a `no-reply@` address",
    "body": "Blocks real replies, hurts engagement signals valued by Gmail, and feels cold. Route replies to a monitored inbox."
  },
  {
    "id": 92,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Mismatch between email promise and landing page headline",
    "body": "If the email promises `\"20% off refill pouches\"` and the link drops users on a generic homepage, post-click drop-off spikes."
  },
  {
    "id": 93,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Forgetting to highlight the promo code in live text",
    "body": "Baking coupon codes into images prevents mobile copy-paste. Put codes in bold live text or auto-apply via URL."
  },
  {
    "id": 94,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Overusing ALL CAPS in headlines or subject lines",
    "body": "Feels shouty, reduces legibility, and nudges spam scoring upward."
  },
  {
    "id": 95,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Excessive exclamation marks (`!!!`) or emoji floods",
    "body": "Multiple exclamation marks look promotional and cheapen brand voice. Limit to 0 or 1 clean emoji when on-brand."
  },
  {
    "id": 96,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Missing scannable visual hierarchy (H1 -> H2 -> body -> CTA)",
    "body": "If every sentence is the same weight and size, scanners bounce in 3 seconds."
  },
  {
    "id": 97,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "No social proof or concrete detail near high-friction offers",
    "body": "One specific 1-sentence customer quote or concrete stat beats three adjectives."
  },
  {
    "id": 98,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Burying key logistics (date, timezone, price) on event/webinar invites",
    "body": "Always put date, time with timezone, and calendar CTA clearly near the top."
  },
  {
    "id": 99,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Sending long full-length blog posts inside the email body",
    "body": "Bloats HTML weight and starves website clicks. Share 2 crisp takeaways and link to the full piece."
  },
  {
    "id": 100,
    "catId": "ai",
    "cat": "AI & Copy",
    "title": "Weak or missing P.S. line on text-style founder/lifecycle emails",
    "body": "Scanners jump straight to the bottom; a concise P.S. restating the offer and link often captures extra clicks."
  },
  {
    "id": 101,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Missing SPF, DKIM, or DMARC alignment (mandatory for 5,000+/day bulk senders)",
    "body": "Gmail, Yahoo, and Microsoft reject or spam-folder unauthenticated bulk mail. Verify full domain alignment."
  },
  {
    "id": 102,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "DMARC still stuck on `p=none` without monitoring",
    "body": "Monitor aggregate reports and graduate toward `p=quarantine` or `p=reject` to stop spoofing and boost trust."
  },
  {
    "id": 103,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Missing RFC 8058 One-Click Unsubscribe headers (`List-Unsubscribe` + `List-Unsubscribe-Post`)",
    "body": "Mandatory for bulk senders; missing headers trigger Gmail throttling and spam complaints."
  },
  {
    "id": 104,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Unsubscribe link buried past Gmail's 102 KB clip cutoff",
    "body": "When Gmail clips your footer, frustrated readers hit \"Report Spam\" instead of scrolling to click \"View entire message\"."
  },
  {
    "id": 105,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Hiding or camouflaging the unsubscribe link in tiny low-contrast text",
    "body": "Drives spam complaints above the 0.10% danger zone. Make unsubscribing clear and respectful."
  },
  {
    "id": 106,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Letting Google Postmaster spam complaint rate cross 0.10% (0.30% hard limit)",
    "body": "Above 0.10%, inbox placement erodes fast. Tighten acquisition opt-ins and sunset cold contacts."
  },
  {
    "id": 107,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Missing physical postal address in the footer",
    "body": "Required by CAN-SPAM and many regional email laws. Always include a valid business address."
  },
  {
    "id": 108,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Missing permission reminder (\"Why am I receiving this?\")",
    "body": "One concise footer line reduces accidental spam complaints from older subscribers."
  },
  {
    "id": 109,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Using public URL shorteners (`bit.ly`, `tinyurl.com`, `t.co`)",
    "body": "Heavily abused by spammers and frequently flagged by spam filters. Always link full branded domains."
  },
  {
    "id": 110,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Using insecure `http://` links instead of `https://`",
    "body": "Non-HTTPS links trigger security warnings and hurt filter reputation."
  },
  {
    "id": 111,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Mismatched visible URL vs. actual `href` destination",
    "body": "Displaying `https://brand.com` while linking to another domain mimics phishing and triggers spam filters."
  },
  {
    "id": 112,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Embedding `<script>`, `<iframe>`, `<object>`, or `<embed>` tags",
    "body": "Stripped by clients and treated as major malicious-code spam signals."
  },
  {
    "id": 113,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Embedding interactive `<form>` tags without safe fallbacks",
    "body": "Broken in Outlook and Gmail, and flagged by strict corporate security gateways. Link to a hosted form or landing page."
  },
  {
    "id": 114,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Suspicious hidden text tricks (white text on white background, `font-size: 0` outside standard preheader)",
    "body": "Classic spam-filter red flag."
  },
  {
    "id": 115,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Extreme image-to-text ratio (single giant image with almost zero text)",
    "body": "Filters cannot read images cleanly and score pure-image blasts poorly. Aim for balanced live text + images."
  },
  {
    "id": 116,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Malformed or unclosed HTML tags (`<td>` or `<table>` left open)",
    "body": "Broken DOM structures mimic sloppy spam bots and corrupt layout rendering."
  },
  {
    "id": 117,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Missing `text/plain` multipart fallback version",
    "body": "Sending HTML-only without a clean plain-text part lowers deliverability trust."
  },
  {
    "id": 118,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Blasting 90/180-day never-engaged subscribers",
    "body": "Low engagement drags down domain reputation for active readers too. Run an automated sunset flow (Wait -> Re-engage once -> Suppress)."
  },
  {
    "id": 119,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Not suppressing hard bounces immediately",
    "body": "Repeatedly emailing invalid addresses triggers spam-trap hits and ISP blocks."
  },
  {
    "id": 120,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Sudden volume spikes (e.g., 10x normal send volume on Black Friday)",
    "body": "Abrupt spikes trigger throttling. Warm up volume gradually across your most engaged segments first."
  },
  {
    "id": 121,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Sending from a shared ESP tracking domain instead of a branded custom tracking domain",
    "body": "Branded CNAME tracking links align your domain reputation across every click."
  },
  {
    "id": 122,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "No double opt-in or bot protection on signup forms",
    "body": "List-bombing bots pollute lists with spam traps. Add honeypots or confirmation checks on public forms."
  },
  {
    "id": 123,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Sending marketing promos and critical transactional receipts from the exact same subdomain",
    "body": "Isolate transactional mail (`mail.brand.com`) from promotional blasts (`news.brand.com`) to protect receipts."
  },
  {
    "id": 124,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Missing preference center option next to Unsubscribe",
    "body": "Letting readers pause emails or switch to monthly digests saves 20 to 40% of would-be unsubscribes."
  },
  {
    "id": 125,
    "catId": "deliverability",
    "cat": "Deliverability",
    "title": "Missing BIMI (Brand Indicators for Message Identification) once DMARC is enforced",
    "body": "Adds your verified brand logo right in Gmail and Apple Mail inboxes for higher recognition."
  },
  {
    "id": 126,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Missing UTM tracking parameters (`utm_source`, `utm_medium`, `utm_campaign`)",
    "body": "Traffic gets misattributed to \"Direct\" in GA4, making email ROI invisible to leadership."
  },
  {
    "id": 127,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Inconsistent UTM casing (`Email` vs `email` vs `EMAIL`)",
    "body": "GA4 is case-sensitive, splitting one channel into three broken rows. Enforce lowercase strictly."
  },
  {
    "id": 128,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Spaces or special characters inside UTM values (`spring sale`)",
    "body": "Breaks URLs or creates messy `%20` strings. Replace spaces with hyphens or underscores."
  },
  {
    "id": 129,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Broken double question marks (`?ref=1?utm_source=...`)",
    "body": "Appending UTMs blindly to a URL that already has query parameters breaks tracking and sometimes 404s the page. Use `&` for subsequent params."
  },
  {
    "id": 130,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Leftover `#`, `http://example.com`, or `localhost` placeholder links",
    "body": "Clicking a dead CTA destroys campaign ROI. Audit every `<a href>` before scheduling."
  },
  {
    "id": 131,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Untested `mailto:` or `tel:` links with malformed syntax",
    "body": "Always verify `mailto:name@domain.com` and `tel:+15551234567` formatting."
  },
  {
    "id": 132,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Putting `utm_content` identically on every button in the email",
    "body": "Use distinct `utm_content` tags (`hero-cta`, `product-1`, `ps-link`) so you see which placement actually drove clicks."
  },
  {
    "id": 133,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Judging campaign winners by Apple MPP-inflated Open Rate",
    "body": "Apple Mail Privacy Protection pre-fetches pixels, making open rates unreliable. Optimize for Unique Click Rate (CTR), Click-to-Conversion, and Replies."
  },
  {
    "id": 134,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Running A/B tests on tiny segments without statistical power",
    "body": "Testing two versions on 400 contacts yields random noise. Calculate minimum sample size on clicks before testing."
  },
  {
    "id": 135,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Testing 4 variables at once (subject + hero + offer + send time)",
    "body": "Makes it impossible to know what caused the lift. Isolate one bold hypothesis per test."
  },
  {
    "id": 136,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Forgetting bot-click filtering on corporate B2B security scanners",
    "body": "Proofpoint and Mimecast auto-click every link in milliseconds. Filter zero-second burst clicks when reporting B2B CTR."
  },
  {
    "id": 137,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Missing `target=\"_blank\"` and `rel=\"noopener\"` on webmail links",
    "body": "Ensures webmail users open your landing page in a fresh tab cleanly."
  },
  {
    "id": 138,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Dead social media links or outdated URLs in footer templates",
    "body": "Old brand templates often keep broken Twitter/blog links for months. Audit footer templates quarterly."
  },
  {
    "id": 139,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Broken redirect chains (3+ hops) slowing mobile landing load",
    "body": "Every extra redirect adds latency on cellular data and drops conversions. Link directly to the canonical HTTPS destination."
  },
  {
    "id": 140,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Missing click-to-checkout or pre-filled cart links in cart-abandonment flows",
    "body": "Sending cart abandoners back to an empty homepage kills recovery rates. Deep-link directly to their saved cart."
  },
  {
    "id": 141,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Linking the logo to a dead page or leaving it unlinked",
    "body": "Readers habitually click the top logo expecting your homepage. Link it cleanly with a `logo` UTM tag."
  },
  {
    "id": 142,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "No dedicated landing page alignment for high-intent campaigns",
    "body": "Pair major promo or webinar emails with focused landing pages rather than cluttered navigation hubs."
  },
  {
    "id": 143,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Tracking parameters leaking personal data (`?email=user@domain.com`) into URLs",
    "body": "Violates GDPR and Google Analytics PII policies. Never place raw email addresses in query strings."
  },
  {
    "id": 144,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Missing anchor link fallback (`#section`) compatibility",
    "body": "In-email anchor jumps fail across Gmail iOS and Outlook. Keep emails short enough that readers do not need table-of-contents anchors."
  },
  {
    "id": 145,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "No post-send 48-hour click & deliverability retro",
    "body": "Reviewing top clicked links and bounce spikes after each send compounds improvements every week."
  },
  {
    "id": 146,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Using generic link text in plain-text fallback (`Click here: https://...`)",
    "body": "Make plain-text links clean, readable, and placed on their own line."
  },
  {
    "id": 147,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Broken URLs containing trailing punctuation or accidental whitespace",
    "body": "Extra spaces inside `href=\" https://...\"` break tracking wrappers in several ESPs."
  },
  {
    "id": 148,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Duplicate tracking pixels left over from cloned templates",
    "body": "Cloning old campaigns sometimes leaves stale third-party pixels that bloat load times and skew analytics."
  },
  {
    "id": 149,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Ignoring revenue/pipeline attribution windows beyond last-click",
    "body": "Pair email click data with CRM/lifecycle attribution (assisted conversions, repeat purchase rate, CLV)."
  },
  {
    "id": 150,
    "catId": "links",
    "cat": "Links & UTMs",
    "title": "Not testing every single link in the live test email",
    "body": "ESP link rewriters occasionally mangle special characters; click every CTA in your seed inbox before launch."
  },
  {
    "id": 151,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Missing `lang` attribute on `<html>` (e.g., `<html lang=\"en\">`)",
    "body": "Screen readers default to the wrong pronunciation rules without an explicit language code."
  },
  {
    "id": 152,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Missing `role=\"presentation\"` (or `role=\"none\"`) on layout tables",
    "body": "Without it, screen readers announce every layout cell as `\"table row 2, column 1\"` for minutes on end."
  },
  {
    "id": 153,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Missing `<title>` tag inside `<head>`",
    "body": "Screen readers announce the `<title>` first when opening web-view emails, and browser tabs look broken without it."
  },
  {
    "id": 154,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Missing `alt` attributes on informative images",
    "body": "Screen readers read raw ugly filenames (`banner_v3_final_final.jpg`) aloud when `alt` is omitted."
  },
  {
    "id": 155,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Missing empty `alt=\"\"` on purely decorative images and dividers",
    "body": "Decorative flourishes without `alt=\"\"` create noisy clutter for screen-reader users."
  },
  {
    "id": 156,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Redundant `\"image of...\"` or `\"graphic of...\"` inside `alt` text",
    "body": "Screen readers already announce that the element is an image. Describe the meaning directly."
  },
  {
    "id": 157,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Linked image `alt` text describing the photo instead of the action",
    "body": "For clickable banners or buttons, write `alt=\"Shop the Spring Refill Bundle\"` rather than `alt=\"Green bottle on table\"`."
  },
  {
    "id": 158,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Normal text contrast below 4.5:1 (WCAG AA)",
    "body": "Pale grey copy (`#999999` on `#FFFFFF`) fails accessibility and disappears in bright daylight on mobile."
  },
  {
    "id": 159,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Large text or CTA button contrast below 3:1",
    "body": "Pale yellow or mint buttons with white text are unreadable for many subscribers. Always check contrast ratios."
  },
  {
    "id": 160,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Skipping semantic heading levels (`<h1>` straight to `<h4>`) or using bold `<p>` tags instead of headings",
    "body": "Screen-reader users navigate long emails by jumping between `<h1>`, `<h2>`, and `<h3>`."
  },
  {
    "id": 161,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Using `text-align: justify` on email copy",
    "body": "Creates uneven rivers of whitespace between words that make reading much harder for dyslexic readers. Left-align body text."
  },
  {
    "id": 162,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Using `<th>` headers inside layout tables",
    "body": "Forces screen readers to treat layout wrappers as data tables even with presentation roles. Use `<td>` for layout cells."
  },
  {
    "id": 163,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Underlining non-link text for emphasis",
    "body": "Tricks readers (especially colorblind users) into tapping plain text expecting a link. Use bold weight for emphasis and reserve underlines for links."
  },
  {
    "id": 164,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Links distinguished only by subtle color change without underline or button shape",
    "body": "Add clear underlines or distinct button borders so colorblind readers immediately spot clickable text."
  },
  {
    "id": 165,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Rapidly flashing animated GIFs (>3 flashes per second)",
    "body": "Can trigger discomfort or photosensitive seizures. Keep GIF transitions calm and gentle."
  },
  {
    "id": 166,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Missing `dir=\"ltr\"` (or `dir=\"rtl\"` for Arabic/Hebrew) on `<html>`",
    "body": "Explicitly declares reading direction for multilingual subscribers."
  },
  {
    "id": 167,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Using ASCII art or repeated emoji strings as dividers (`✨✨✨✨✨`)",
    "body": "Screen readers read every single emoji name aloud (`\"sparkles sparkles sparkles sparkles\"`). Use clean CSS hairline borders with `aria-hidden=\"true\"`."
  },
  {
    "id": 168,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Unstyled `alt` text on hero images",
    "body": "Add `font-family`, `font-size`, and `color` inline on `<img>` tags so styled alt text looks intentional when images are blocked."
  },
  {
    "id": 169,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Missing `aria-hidden=\"true\"` on decorative spacer or divider elements",
    "body": "Keeps screen-reader navigation crisp and focused on real copy."
  },
  {
    "id": 170,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Using `font-weight: 300` (ultra-thin fonts) on body text",
    "body": "Thin strokes blur and lose contrast on lower-DPI screens and older eyes. Stick to `400` regular and `600`/`700` bold."
  },
  {
    "id": 171,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Ultra-wide text lines (>75 characters per line)",
    "body": "Long lines make tracking back to the next line tiring. Keep readable copy around 50 to 70 characters per line inside `600px`."
  },
  {
    "id": 172,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Non-semantic fake bullet lists built with `*` or `-` and `<br>`",
    "body": "Use real `<ul>` and `<li>` lists so screen readers announce item counts clearly."
  },
  {
    "id": 173,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Missing high-contrast focus outlines on interactive web-view links",
    "body": "Helps keyboard-only navigators see where focus sits."
  },
  {
    "id": 174,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Abbreviating dates/terms ambiguously (`04/05/26`)",
    "body": "Confuses US vs. EU readers and screen readers. Write `\"April 5, 2026\"` or `\"5 April 2026\"`."
  },
  {
    "id": 175,
    "catId": "accessibility",
    "cat": "Accessibility",
    "title": "Missing `charset=\"utf-8\"` meta tag",
    "body": "Causes garbled characters (`â€™`, `Ã©`) on accents, currency symbols, and multilingual copy (ES/RO/EN)."
  },
  {
    "id": 176,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Raw unreplaced merge tags left in HTML (`Hi {{first_name}}` or `*|FNAME|*`)",
    "body": "Destroys trust immediately. Always audit merge tag syntax against your exact ESP."
  },
  {
    "id": 177,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Missing default fallback on personalization tags (`Hi ,`)",
    "body": "Always set a graceful fallback (`{{ first_name | default: 'there' }}`) for contacts missing a first name."
  },
  {
    "id": 178,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Dirty capitalization in CRM name fields (`Hi JOHN` or `Hi elena`)",
    "body": "Apply title-case filters or normalize CRM records before launching personalized openers."
  },
  {
    "id": 179,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Missing exit filters on automated lifecycle flows",
    "body": "Sending a `\"Finish your purchase\"` or `\"Book a demo\"` reminder to someone who already converted burns trust. Always verify suppression/exit triggers."
  },
  {
    "id": 180,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Blasting Tuesday at 10:00 AM sharp with everyone else",
    "body": "Causes severe inbox congestion where your email is buried within minutes. Test quiet second-best windows and off-minute times (`10:17`, `14:14`)."
  },
  {
    "id": 181,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Ignoring recipient timezones on global lists",
    "body": "Blasting an EU/US list at 10:00 AM EST hits Europe during dinner or late night. Segment by region or use timezone-aware sending."
  },
  {
    "id": 182,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Forgetting US vs. EU Daylight Saving Time mismatch weeks",
    "body": "Twice a year clocks shift 2 to 3 weeks apart between the US and Europe, silently shifting global schedules by 1 hour."
  },
  {
    "id": 183,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Ignoring regional public holidays and Tuesday pile-ups",
    "body": "When Monday is a bank holiday, Tuesday morning inbox traffic spikes +40%. Shift to Wednesday afternoon or Sunday evening."
  },
  {
    "id": 184,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Over-mailing new subscribers before onboarding finishes",
    "body": "Exclude active welcome-flow contacts from general promo blasts for their first 7 to 14 days."
  },
  {
    "id": 185,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Sending the same B2C product email to first-time buyers and repeat VIPs",
    "body": "Segment welcome, replenishment (e.g., Day 25 refill), and VIP tiers so offers stay relevant."
  },
  {
    "id": 186,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Compromise #1 when still over 102 KB (Switch 2/3-column grids to a 1-column stack)",
    "body": "Cuts 12 to 25 KB of nested responsive tables while keeping every product and word intact."
  },
  {
    "id": 187,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Compromise #2 when still over 102 KB (Turn secondary sections into 1-line teasers)",
    "body": "Keep your top 2 blocks full-rich and summarize items 3 to 6 as punchy single-line links to a landing page."
  },
  {
    "id": 188,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Compromise #3 when still over 102 KB (Cap product/article grids at 4 hero items)",
    "body": "Long 10-card catalogs trigger Gmail clipping AND lower clicks via choice overload."
  },
  {
    "id": 189,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Compromise #4 when still over 102 KB (Simplify repeated card borders, shadows & custom typography)",
    "body": "Dropping decorative borders and extra font styles on secondary cards trims 15 to 30 KB of inline styles."
  },
  {
    "id": 190,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Compromise #5 when still over 102 KB (Split one mega-digest into two crisp sends)",
    "body": "Two focused 55 KB emails consistently beat one clipped 140 KB wall of content in clicks and unsubscribes."
  },
  {
    "id": 191,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Compromise #6 when still over 102 KB (Link only the CTA button, not image + title + text + button)",
    "body": "Cuts link/UTM HTML by up to 70% on heavy multi-card newsletters."
  },
  {
    "id": 192,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Compromise #7 when still over 102 KB (Audit legacy Outlook fallback necessity)",
    "body": "Check real open share by client; if Desktop Outlook is <5 to 10%, drop heavy VML button wrappers."
  },
  {
    "id": 193,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Compromise #8 when still over 102 KB (Move multi-paragraph legal terms to a hosted Terms link)",
    "body": "Keeps compliance intact while reclaiming 4 to 8 KB in the footer."
  },
  {
    "id": 194,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Compromise #9 when still over 102 KB (Replace decorative text-in-table badges with clean hosted pill graphics or simple bold text)",
    "body": "Eliminates deeply nested rounded-pill wrapper tables."
  },
  {
    "id": 195,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Compromise #10 when still over 102 KB (Remove redundant header navigation links)",
    "body": "Saves 3 to 6 KB of responsive header table code and focuses clicks on the main CTA."
  },
  {
    "id": 196,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Forgetting to localize date, currency, and language cleanly for bilingual lists (EN/ES)",
    "body": "Store language preference as an explicit profile property and branch content cleanly instead of stuffing two languages into one clipped email."
  },
  {
    "id": 197,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Stuffing two full languages (EN + ES) inside one single email",
    "body": "Doubles HTML weight (often pushing past 102 KB) and doubles mobile scroll. Split by language segment instead."
  },
  {
    "id": 198,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Not re-testing templates after ESP editor upgrades",
    "body": "Drag-and-drop editors periodically change their HTML output; re-check KB weight and dark mode quarterly."
  },
  {
    "id": 199,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Skipping a 60-second peer or fresh-eyes read on mobile",
    "body": "Reading your own test email on your actual phone catches 80% of spacing, tone, and truncation bugs instantly."
  },
  {
    "id": 200,
    "catId": "strategy",
    "cat": "Timing & Compromises",
    "title": "Shipping without logging what you tested",
    "body": "Keep a lightweight 1-line retro note per send (what changed, click rate, what to keep/cut next week) so every email gets measurably sharper."
  }
];

/* Exact set of tip IDs that runEmailTipsAudit actually inspects from raw HTML */
window.EMAIL_TIPS_AUTO_CHECKED_IDS = new Set([
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 17, 20,
  26, 28, 33, 36, 42, 44,
  51, 56, 63, 65, 72,
  77, 79, 84, 95, 99,
  104, 105, 109, 110, 112, 113,
  126, 127, 130,
  151, 152, 153, 154, 156, 161, 175,
  176, 187,
]);

/* Real-time 45+ Automated Email HTML Detectors mapped directly to the 200-Tip Library */
window.runEmailTipsAudit = function runEmailTipsAudit(cleanHtml, analysis, toggles, excludedSpacers, excludedSections) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(cleanHtml || "", "text/html");
  const bytes = new Blob([cleanHtml || ""]).size;
  const fmtKb = (b) => (b / 1024).toFixed(1) + " KB";
  const matched = new Map(); // tipId -> { detail, impact, priority (1=high,2=med,3=low), actionAttr?, actionLabel? }

  function flag(tipId, impact, detail, priority, actionAttr, actionLabel) {
    matched.set(tipId, {
      tipId,
      impact: impact || "Flagged",
      detail: detail || "",
      priority: priority || 2,
      actionAttr: actionAttr || "",
      actionLabel: actionLabel || "",
    });
  }

  // --- CATEGORY 1: Weight & Clipping ---
  if (bytes > 104448) {
    flag(1, "+" + fmtKb(bytes - 104448) + " over", "Currently " + fmtKb(bytes) + ". Gmail will clip everything past 102 KB.", 1);
  } else if (bytes > 81920) {
    flag(2, fmtKb(bytes) + " raw", "ESP link tracking and open pixels add 5 to 30 KB at send time, which could push this over 102 KB.", 2);
  }
  if (!toggles.pruneUnusedCss && analysis.savings.pruneUnusedCss >= 512) {
    flag(3, "Saves " + fmtKb(analysis.savings.pruneUnusedCss), "Unused CSS rules detected in <style>.", 1, 'data-comp-toggle="pruneUnusedCss"', "Remove unused styles");
  }
  if (!toggles.replaceBase64 && analysis.base64Count > 0) {
    flag(4, "Saves " + fmtKb(analysis.savings.replaceBase64), analysis.base64Count + " inline Base64 image(s) found inside HTML.", 1, 'data-comp-toggle="replaceBase64"', "Preview hosted swap");
  }
  if (/class=["'][^"']*MsoNormal|<o:p>|urn:schemas-microsoft-com:office:word/i.test(cleanHtml)) {
    flag(5, "Word/Docs junk", "Microsoft Word or Google Docs paste markup detected.", 2);
  }
  const tableCount = doc.querySelectorAll("table").length;
  if (tableCount >= 18) {
    flag(6, tableCount + " tables", "Heavy nested layout tables detected; switching multi-column grids to 1 column cuts 10 to 20 KB.", 2);
  }
  let inlineStyleBytes = 0;
  doc.querySelectorAll("[style]").forEach((el) => {
    inlineStyleBytes += new Blob([el.getAttribute("style") || ""]).size;
  });
  if (inlineStyleBytes >= 10240) {
    flag(7, fmtKb(inlineStyleBytes) + " styles", "Repeated inline styles alone take " + fmtKb(inlineStyleBytes) + ".", 2);
  }
  if (!toggles.stripEspAttrs && analysis.savings.stripEspAttrs >= 512) {
    flag(8, "Saves " + fmtKb(analysis.savings.stripEspAttrs), "Leftover builder metadata attributes (esd-*, data-hs-*, etc.) found.", 2, 'data-comp-toggle="stripEspAttrs"', "Strip editor tags");
  }
  if (!toggles.stripComments && analysis.savings.stripComments >= 512) {
    flag(9, "Saves " + fmtKb(analysis.savings.stripComments), "Non-Outlook HTML comments found inside template.", 2, 'data-comp-toggle="stripComments"', "Remove builder notes");
  }
  if (!toggles.stripWhitespace && analysis.savings.stripWhitespace >= 1024) {
    flag(10, "Saves " + fmtKb(analysis.savings.stripWhitespace), "Formatting indentation and blank lines add " + fmtKb(analysis.savings.stripWhitespace) + ".", 2, 'data-comp-toggle="stripWhitespace"', "Remove blank file lines");
  }
  if (!toggles.stripMsoComments && analysis.savings.stripMsoComments >= 3072) {
    flag(11, "Saves " + fmtKb(analysis.savings.stripMsoComments), fmtKb(analysis.savings.stripMsoComments) + " of legacy Desktop Outlook backup code detected (B2C safe to skip; keep for corporate B2B Outlook).", 1, 'data-comp-toggle="stripMsoComments"', "Try skipping old Outlook");
  }
  const remSpacers = toggles.collapseAllSpacers ? [] : analysis.spacers.filter((s) => !excludedSpacers.has(s.id));
  if (remSpacers.length > 0) {
    const spPx = remSpacers.reduce((s, x) => s + x.heightPx, 0);
    const spBytes = remSpacers.reduce((s, x) => s + x.bytes, 0);
    flag(12, remSpacers.length + " gaps · " + spPx + "px", "Empty spacer rows add " + spPx + "px of blank vertical space (" + fmtKb(spBytes) + ").", 2, 'data-comp-toggle="collapseAllSpacers"', "Remove blank gaps");
  }
  const inlineSvgs = doc.querySelectorAll("svg").length + [...doc.querySelectorAll("img[src]")].filter((i) => /\.svg(\?|$)|image\/svg/i.test(i.getAttribute("src") || "")).length;
  if (inlineSvgs > 0) {
    flag(17, inlineSvgs + " SVG(s)", "SVG graphics are blocked in Gmail and Desktop Outlook. Convert to 2x PNG.", 2);
  }
  const footerSec = analysis.sections.find((s) => /footer|unsubscribe/i.test(s.label) && !excludedSections.has(s.id));
  if (footerSec && footerSec.bytes >= 5120) {
    flag(20, fmtKb(footerSec.bytes) + " footer", "Your footer section alone is " + fmtKb(footerSec.bytes) + ". Move long legal terms behind a hosted link.", 2);
  }

  // --- CATEGORY 2: Layout & Mobile UX ---
  const hasViewport = Boolean(doc.querySelector('meta[name="viewport"]'));
  if (!hasViewport) {
    flag(33, "Missing viewport", "Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\"> for clean mobile scaling.", 2);
  }
  const wideFixed = [...doc.querySelectorAll("table[width], img[width]")].filter((el) => {
    const w = parseInt(el.getAttribute("width"), 10);
    return w > 660;
  });
  if (wideFixed.length > 0) {
    flag(26, wideFixed.length + " wide element(s)", "Found fixed width over 660px, which can trigger horizontal scrolling.", 2);
  }
  const tinyFontNodes = [...doc.querySelectorAll("p, td, li")].filter((el) => {
    const st = el.getAttribute("style") || "";
    const m = st.match(/font-size\s*:\s*(\d+)px/i);
    const txt = (el.textContent || "").trim();
    return m && parseInt(m[1], 10) >= 8 && parseInt(m[1], 10) <= 12 && txt.length > 50 && !/unsubscribe|preferences|address/i.test(txt);
  });
  if (tinyFontNodes.length > 0) {
    flag(28, tinyFontNodes.length + " small text block(s)", "Body copy under 13px hurts mobile readability and triggers iOS auto-zoom.", 2);
  }
  if (/<br\s*\/?>\s*<br\s*\/?>/i.test(cleanHtml)) {
    flag(36, "Double <br> tags", "Double <br><br> line breaks render unevenly across Outlook and Apple Mail.", 3);
  }
  if (!/x-apple-data-detectors/i.test(cleanHtml)) {
    flag(42, "iOS blue links", "No iOS x-apple-data-detectors reset found; dates and addresses may turn bright blue on iPhones.", 3);
  }
  const imgs = [...doc.querySelectorAll("img")];
  const imgsNoBlock = imgs.filter((i) => !/display\s*:\s*block|inline-block/i.test(i.getAttribute("style") || ""));
  if (imgsNoBlock.length > 0 && !/img\s*\{[^}]*display\s*:\s*block/i.test(cleanHtml)) {
    flag(44, imgsNoBlock.length + " inline img(s)", "Images without display:block can show a thin 3-4px bottom gap in Gmail.", 3);
  }

  // --- CATEGORY 3: Dark Mode & Assets ---
  const hasColorSchemeMeta = Boolean(doc.querySelector('meta[name="color-scheme"], meta[name="supported-color-schemes"]'));
  if (!hasColorSchemeMeta) {
    flag(51, "No dark meta", "Missing color-scheme meta tags so Apple Mail can respect custom dark-mode styles.", 2);
  }
  if (!/data-ogsc|data-ogsb/i.test(cleanHtml)) {
    flag(56, "No Outlook dark CSS", "No [data-ogsc] Outlook dark-mode overrides found in <style>.", 3);
  }
  const imgsMissingDims = imgs.filter((i) => !i.getAttribute("width") && !i.getAttribute("height"));
  if (imgsMissingDims.length > 0) {
    flag(63, imgsMissingDims.length + " unsized img(s)", "Images without HTML width attributes can explode to full native size in Desktop Outlook.", 2);
  }
  const webpImgs = imgs.filter((i) => /\.(webp|avif)(\?|$)/i.test(i.getAttribute("src") || ""));
  if (webpImgs.length > 0) {
    flag(65, webpImgs.length + " WebP/AVIF", "Older Outlook and Apple Mail versions do not render WebP/AVIF reliably. Use PNG or JPG.", 2);
  }
  const relImgs = imgs.filter((i) => {
    const src = (i.getAttribute("src") || "").trim();
    return src && !/^(https?:|data:|cid:|\{\{|\*\|)/i.test(src);
  });
  if (relImgs.length > 0) {
    flag(72, relImgs.length + " relative img(s)", "Relative image paths break in subscriber inboxes; use full https:// URLs.", 1);
  }

  // --- CATEGORY 4: AI Inbox Summaries & Copy ---
  const visibleClone = doc.body ? doc.body.cloneNode(true) : null;
  let visibleText = "";
  if (visibleClone) {
    visibleClone.querySelectorAll("style, script, noscript").forEach((n) => n.remove());
    visibleClone.querySelectorAll("*").forEach((el) => {
      const st = (el.getAttribute("style") || "").toLowerCase().replace(/\s+/g, "");
      if (st.includes("display:none") || st.includes("max-height:0")) el.remove();
    });
    visibleText = (visibleClone.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  }
  const first18 = visibleText.split(" ").slice(0, 18).join(" ");
  if (/view in browser|view online|web version/i.test(first18)) {
    flag(77, "AI summary hijack", '"View in browser" sits in your first 18 visible words and can pollute Apple Intelligence / Gmail AI summaries.', 2);
  }
  const wordCount = visibleText ? visibleText.split(" ").length : 0;
  if (wordCount < 25 && imgs.length > 0) {
    flag(79, "Image-heavy (" + wordCount + " words)", "Very little live text found; AI summaries and spam filters struggle with image-only emails.", 1);
  }
  if (wordCount >= 450) {
    flag(99, wordCount + " words", "Long copy (" + wordCount + " words). Turning secondary stories into 1-line teasers trims weight and lifts clicks.", 2);
  }
  const links = [...doc.querySelectorAll("a[href]")];
  const vagueLinks = links.filter((a) => /^(click here|read more|learn more|here|link|submit|more)$/i.test((a.textContent || "").trim()));
  if (vagueLinks.length > 0) {
    flag(84, vagueLinks.length + " vague CTA(s)", 'Found generic CTA labels like "' + (vagueLinks[0].textContent || "").trim() + '". Use specific action text.', 2);
  }
  if (/!!!+/.test(visibleText)) {
    flag(95, "Repeated !!!", "Multiple exclamation marks trigger spammy tone signals.", 3);
  }

  // --- CATEGORY 5: Deliverability & Compliance ---
  const lowerHtml = (cleanHtml || "").toLowerCase();
  const unsubPos = lowerHtml.indexOf("unsubscribe");
  if (unsubPos === -1) {
    flag(105, "No unsubscribe link", "No unsubscribe text detected in HTML. Required by Gmail, Yahoo, GDPR, and CAN-SPAM.", 1);
  } else if (bytes > 104448 && new Blob([cleanHtml.slice(0, unsubPos)]).size > 104448) {
    flag(104, "Unsubscribe clipped", "Your unsubscribe link sits past 102 KB, so Gmail hides it behind clipping and drives spam complaints.", 1);
  }
  const shortenerLinks = links.filter((a) => /https?:\/\/(bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|is\.gd)\//i.test(a.getAttribute("href") || ""));
  if (shortenerLinks.length > 0) {
    flag(109, shortenerLinks.length + " shortener(s)", "Public URL shorteners (bit.ly, etc.) trigger bulk-mail spam filters.", 1);
  }
  const httpLinks = links.filter((a) => /^http:\/\//i.test((a.getAttribute("href") || "").trim()));
  if (httpLinks.length > 0) {
    flag(110, httpLinks.length + " http:// link(s)", "Found insecure http:// links; switch to https:// for trust and deliverability.", 2);
  }
  if (doc.querySelector("script, iframe, object, embed")) {
    flag(112, "Blocked tags", "Found <script> or <iframe> tags, which email clients strip and spam filters heavily penalize.", 1);
  }
  if (doc.querySelector("form")) {
    flag(113, "<form> detected", "Embedded HTML forms break across Outlook and Gmail. Link to a hosted form page instead.", 2);
  }

  // --- CATEGORY 6: Links & UTMs ---
  const externalLinks = links.filter((a) => {
    const h = (a.getAttribute("href") || "").trim();
    return /^https?:\/\//i.test(h) && !/unsubscribe|preferences|web-view|view/i.test(h + " " + (a.textContent || ""));
  });
  const missingUtm = externalLinks.filter((a) => !/utm_source=|utm_medium=|utm_campaign=/i.test(a.getAttribute("href") || ""));
  if (externalLinks.length > 0 && missingUtm.length > 0) {
    flag(126, missingUtm.length + " untagged link(s)", missingUtm.length + " marketing link(s) are missing UTM parameters for GA4 attribution.", 2);
  }
  const messyUtm = externalLinks.filter((a) => {
    const h = a.getAttribute("href") || "";
    const utms = h.match(/utm_[a-z]+=[^&#]+/gi) || [];
    return utms.some((u) => /[A-Z]|%20|\s/.test(u.split("=")[1] || ""));
  });
  if (messyUtm.length > 0) {
    flag(127, messyUtm.length + " UTM casing issue(s)", "Uppercase or spaced UTM values split your GA4 campaign reports. Enforce lowercase hyphens.", 2);
  }
  const deadLinks = links.filter((a) => {
    const h = (a.getAttribute("href") || "").trim();
    return h === "#" || h === "" || /localhost|127\.0\.0\.1/i.test(h);
  });
  if (deadLinks.length > 0) {
    flag(130, deadLinks.length + " placeholder link(s)", "Found empty, #, or localhost link(s) that will break when clicked.", 1);
  }
  const hrefCounts = {};
  let hrefBytes = 0;
  links.forEach((a) => {
    const h = (a.getAttribute("href") || "").trim();
    hrefBytes += new Blob([h]).size;
    if (h && /^https?:/i.test(h)) hrefCounts[h] = (hrefCounts[h] || 0) + 1;
  });
  const repeatedUrls = Object.values(hrefCounts).filter((c) => c >= 3).length;
  if (repeatedUrls > 0 || (links.length >= 16 && hrefBytes >= 2048)) {
    flag(14, links.length + " links (" + fmtKb(hrefBytes) + ")", "Repeated links/UTMs across cards add " + fmtKb(hrefBytes) + ". Link the CTA button once per card to trim markup.", 2);
  }

  // --- CATEGORY 7: Accessibility (WCAG / EAA) ---
  if (!doc.documentElement.getAttribute("lang")) {
    flag(151, "Missing lang", 'Add lang="en" (or your language code) on <html> for screen-reader pronunciation.', 2);
  }
  const layoutTables = [...doc.querySelectorAll("table")];
  const tablesNoRole = layoutTables.filter((t) => !/presentation|none/i.test(t.getAttribute("role") || ""));
  if (tablesNoRole.length > 0) {
    flag(152, tablesNoRole.length + " table(s) missing role", 'Add role="presentation" to layout tables so screen readers do not announce every cell.', 2);
  }
  if (!doc.querySelector("title") || !(doc.querySelector("title").textContent || "").trim()) {
    flag(153, "Missing <title>", "Add a concise <title> in <head> for screen readers and browser tabs.", 3);
  }
  const imgsNoAlt = imgs.filter((i) => !i.hasAttribute("alt"));
  if (imgsNoAlt.length > 0) {
    flag(154, imgsNoAlt.length + " missing alt", imgsNoAlt.length + " image(s) have no alt attribute at all (fails WCAG & images-off readability).", 1);
  }
  const badAltPrefix = imgs.filter((i) => /^(image of|picture of|photo of|graphic of)/i.test((i.getAttribute("alt") || "").trim()));
  if (badAltPrefix.length > 0) {
    flag(156, badAltPrefix.length + " redundant alt", 'Remove "image of" / "photo of" from alt text since screen readers announce images automatically.', 3);
  }
  if (/text-align\s*:\s*justify/i.test(cleanHtml)) {
    flag(161, "Justified text", "Justified text creates awkward gaps and hurts readability; left-align body copy.", 3);
  }
  if (!/charset\s*=\s*["']?utf-8/i.test(cleanHtml)) {
    flag(175, "Missing UTF-8", 'Add <meta charset="utf-8"> so accented characters (ES/RO/EU) and currency symbols never garble.', 2);
  }

  // --- CATEGORY 8: Personalization & Smart Compromises ---
  const rawMergeTags = visibleText.match(/\{\{[^}]+\}\}|\*\|[^|]+\|\*|%%[^%]+%%/g);
  if (rawMergeTags && rawMergeTags.length > 0) {
    flag(176, rawMergeTags.length + " merge tag(s)", "Check that " + rawMergeTags[0] + " has a safe fallback value before sending.", 2);
  }
  const trimmable = analysis.sections.filter((s) => !excludedSections.has(s.id) && !/header|logo|footer|unsubscribe/i.test(s.label));
  if (trimmable.length > 0 && bytes > 90000) {
    const heaviest = trimmable[0];
    flag(187, "Saves " + fmtKb(heaviest.bytes), '"' + heaviest.label + '" alone takes ' + fmtKb(heaviest.bytes) + ". Turning it into a 1-line link drops size to ~" + fmtKb(Math.max(0, bytes - heaviest.bytes)) + ".", 1, 'data-comp-section="' + heaviest.id + '"', "Preview hiding this section");
  }

  return matched;
};
