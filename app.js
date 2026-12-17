/* email-unclip | 100% Client-Side HTML Email Weight Hierarchy & Negative-Space Stripper
 * Zero backend, zero uploads, zero external dependencies.
 */
(function () {
  "use strict";

  const GMAIL_CLIP_BYTES = 104448; // 102 KB exact (102 * 1024)
  const WARN_BYTES = 94208; // 92 KB caution zone

  const ESP_ATTR_PATTERNS = [
    /^esd-/i,
    /^data-hs-/i,
    /^data-testid$/i,
    /^data-mce-/i,
    /^data-click-track/i,
    /^data-section-name$/i,
    /^contenteditable$/i,
  ];

  const state = {
    rawHtml: "",
    analysis: null,
    toggles: {
      stripComments: false,
      stripWhitespace: false,
      stripEspAttrs: false,
      pruneUnusedCss: false,
      compactInlineStyles: false,
      stripMsoComments: false,
      collapseAllSpacers: false,
      tightenPadding: false,
      replaceBase64: false,
    },
    excludedSpacers: new Set(),
    excludedSections: new Set(),
    base64CustomUrls: {},
    highlightNegativeSpace: true,
    activeCategory: null, // null = Home Big Cards | "hierarchy" | "elements" | "clutter" | "space" | "sections"
    elementsFilter: "all",
    lastElementsSnippets: new Map(),
    viewport: "desktop",
    rightTab: "preview", // "preview" | "test"
    testMode: "gmail", // "gmail" | "outlook" | "compare"
    compareMode: "split", // "split" | "flip"
    flipSide: "clean", // "orig" | "clean"
    lastSlimHtml: "",
    lastResult: null,
    lastMatchedTips: new Map(),
    tipsQuery: "",
    learnView: "home", // "home" | "deck"
    learnTrackId: "flagged",
    learnDeckIds: [],
    learnIndex: 0,
    learnedTips: loadLearnedTips(),
  };

  function loadLearnedTips() {
    try {
      const raw = localStorage.getItem("email_unclip_learned_v1");
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveLearnedTips() {
    try {
      localStorage.setItem("email_unclip_learned_v1", JSON.stringify([...state.learnedTips]));
    } catch (_) {
      // ignore storage errors
    }
  }

  const els = {
    statCurrent: document.getElementById("stat-current"),
    kpiSizeBar: document.getElementById("kpi-size-bar"),
    clipPill: document.getElementById("clip-status-pill"),
    unsubStatus: document.getElementById("unsub-status-text"),
    advisorCard: document.getElementById("advisor-card"),
    advisorMascotImg: document.getElementById("advisor-mascot-img"),
    advisorPillIcon: document.getElementById("advisor-pill-icon"),
    advisorPillText: document.getElementById("advisor-pill-text"),
    advisorHeadline: document.getElementById("advisor-headline"),
    btnAdvisorMain: document.getElementById("btn-advisor-main"),
    advisorBtnText: document.getElementById("advisor-btn-text"),
    advisorCaption: document.getElementById("advisor-caption"),
    tipsFlaggedCount: document.getElementById("tips-flagged-count"),
    tipsModal: document.getElementById("tips-modal"),
    tipsSearchInput: document.getElementById("tips-search-input"),
    tipsResultsMeta: document.getElementById("tips-results-meta"),
    tipsModalList: document.getElementById("tips-modal-list"),
    learnMasterySub: document.getElementById("learn-mastery-sub"),
    learnMasteryBar: document.getElementById("learn-mastery-bar"),
    learnMasteryPct: document.getElementById("learn-mastery-pct"),
    learnHome: document.getElementById("learn-home"),
    learnOverviewBody: document.getElementById("learn-overview-body"),
    learnSearchResults: document.getElementById("learn-search-results"),
    learnFeaturedCard: document.getElementById("learn-featured-card"),
    learnFeaturedTitle: document.getElementById("learn-featured-title"),
    learnFeaturedDesc: document.getElementById("learn-featured-desc"),
    learnFeaturedMeta: document.getElementById("learn-featured-meta"),
    btnStartFlaggedTrack: document.getElementById("btn-start-flagged-track"),
    learnTracksGrid: document.getElementById("learn-tracks-grid"),
    btnResetLearning: document.getElementById("btn-reset-learning"),
    learnDeck: document.getElementById("learn-deck"),
    btnDeckBack: document.getElementById("btn-deck-back"),
    deckTrackName: document.getElementById("deck-track-name"),
    deckStepCounter: document.getElementById("deck-step-counter"),
    deckProgressFill: document.getElementById("deck-progress-fill"),
    deckStage: document.getElementById("deck-stage"),
    deckFooter: document.getElementById("deck-footer"),
    btnDeckPrev: document.getElementById("btn-deck-prev"),
    btnDeckSkip: document.getElementById("btn-deck-skip"),
    btnDeckLearned: document.getElementById("btn-deck-learned"),
    panelHome: document.getElementById("panel-home"),
    drillHeader: document.getElementById("drill-header"),
    drillTitle: document.getElementById("drill-title"),
    drillBadge: document.getElementById("drill-badge"),
    btnBackCategories: document.getElementById("btn-back-categories"),
    homeStatHierarchy: document.getElementById("home-stat-hierarchy"),
    homeSubHierarchy: document.getElementById("home-sub-hierarchy"),
    homeStatElements: document.getElementById("home-stat-elements"),
    homeSubElements: document.getElementById("home-sub-elements"),
    elementsFilterRow: document.getElementById("elements-filter-row"),
    elementsBreakdownList: document.getElementById("elements-breakdown-list"),
    homeStatClutter: document.getElementById("home-stat-clutter"),
    homeStatSpace: document.getElementById("home-stat-space"),
    homeStatSections: document.getElementById("home-stat-sections"),
    homeSubSections: document.getElementById("home-sub-sections"),
    unifiedHierarchyList: document.getElementById("unified-hierarchy-list"),
    layerBase64Kb: document.getElementById("layer-base64-kb"),
    codeFatList: document.getElementById("code-fat-list"),
    codeAlreadyClean: document.getElementById("code-already-clean"),
    negSpaceToggles: document.getElementById("neg-space-toggles"),
    spacerItemsHead: document.getElementById("spacer-items-head"),
    spacerCountBadge: document.getElementById("spacer-count-badge"),
    spacerItemsList: document.getElementById("spacer-items-list"),
    base64Card: document.getElementById("base64-card"),
    base64List: document.getElementById("base64-list"),
    sectionsList: document.getElementById("sections-list"),
    previewFrame: document.getElementById("email-preview-frame"),
    iframeStage: document.getElementById("iframe-stage"),
    gapToggleWrap: document.getElementById("gap-toggle-wrap"),
    toggleHighlightSpace: document.getElementById("toggle-highlight-space"),
    viewDesktop: document.getElementById("view-desktop"),
    viewMobile: document.getElementById("view-mobile"),
    btnTestIt: document.getElementById("btn-test-it"),
    testItDot: document.getElementById("test-it-dot"),
    testStage: document.getElementById("test-stage"),
    btnExitTest: document.getElementById("btn-exit-test"),
    badgeTestGmail: document.getElementById("badge-test-gmail"),
    badgeTestOutlook: document.getElementById("badge-test-outlook"),
    badgeTestCompare: document.getElementById("badge-test-compare"),
    testChecksCard: document.getElementById("test-checks-card"),
    testSingleWrap: document.getElementById("test-single-wrap"),
    testPreviewLabel: document.getElementById("test-preview-label"),
    testPreviewNote: document.getElementById("test-preview-note"),
    testClientFrame: document.getElementById("test-client-frame"),
    testCompareWrap: document.getElementById("test-compare-wrap"),
    testCompareGrid: document.getElementById("test-compare-grid"),
    compareColOrig: document.getElementById("compare-col-orig"),
    compareColClean: document.getElementById("compare-col-clean"),
    btnCompareSplit: document.getElementById("btn-compare-split"),
    btnCompareFlip: document.getElementById("btn-compare-flip"),
    compareFlipPicker: document.getElementById("compare-flip-picker"),
    btnFlipOrig: document.getElementById("btn-flip-orig"),
    btnFlipClean: document.getElementById("btn-flip-clean"),
    testCompareOrig: document.getElementById("test-compare-orig"),
    testCompareClean: document.getElementById("test-compare-clean"),
    compareOrigMeta: document.getElementById("compare-orig-meta"),
    compareCleanMeta: document.getElementById("compare-clean-meta"),
    dropZone: document.getElementById("drop-zone"),
    fileInput: document.getElementById("file-input"),
    uploadTrigger: document.getElementById("btn-upload-trigger"),
    pasteModal: document.getElementById("paste-modal"),
    pasteTextarea: document.getElementById("paste-textarea"),
    confirmModal: document.getElementById("confirm-remove-modal"),
    confirmBadge: document.getElementById("confirm-remove-badge"),
    confirmTitle: document.getElementById("confirm-remove-title"),
    confirmBody: document.getElementById("confirm-remove-body"),
    confirmChips: document.getElementById("confirm-remove-chips"),
    confirmCompliance: document.getElementById("confirm-remove-compliance"),
    btnConfirmKeep: document.getElementById("btn-confirm-keep"),
    btnConfirmProceed: document.getElementById("btn-confirm-proceed"),
    btnCloseConfirm: document.getElementById("btn-close-confirm"),
    toast: document.getElementById("toast"),
  };

  let toastTimer = null;
  let pendingConfirmAction = null;

  function byteSize(str) {
    return new Blob([str || ""]).size;
  }

  function fmtKb(bytes) {
    return (bytes / 1024).toFixed(1) + " KB";
  }

  function fmtSizeSmart(bytes) {
    const b = Math.max(0, Math.round(bytes || 0));
    if (b >= 1024) return (b / 1024).toFixed(1) + " KB";
    return b + " B";
  }

  // 100% harmless inline style compactor: trims spaces, deduplicates repeated properties, 0px -> 0
  function compactStyleValue(styleStr) {
    if (!styleStr) return "";
    const parts = [];
    let buf = "";
    let parenDepth = 0;
    for (let i = 0; i < styleStr.length; i++) {
      const ch = styleStr[i];
      if (ch === "(") parenDepth++;
      else if (ch === ")" && parenDepth > 0) parenDepth--;
      if (ch === ";" && parenDepth === 0) {
        parts.push(buf);
        buf = "";
      } else {
        buf += ch;
      }
    }
    if (buf.trim()) parts.push(buf);

    const map = new Map();
    parts.forEach((raw) => {
      const colonIdx = raw.indexOf(":");
      if (colonIdx === -1) return;
      const prop = raw.slice(0, colonIdx).trim().toLowerCase();
      let val = raw.slice(colonIdx + 1).trim();
      if (!prop || !val) return;
      // Safe normalization: collapse whitespace and simplify 0px -> 0 (not inside url())
      if (!/url\(/i.test(val)) {
        val = val
          .replace(/\s+/g, " ")
          .replace(/,\s+/g, ",")
          .replace(/(^|[\s:])0px\b/gi, "$10");
      }
      // Keep last value for identical property names (matches CSS cascade)
      if (map.has(prop)) map.delete(prop);
      map.set(prop, val);
    });

    const out = [];
    map.forEach((val, prop) => {
      out.push(prop + ":" + val);
    });
    return out.join(";");
  }

  function showToast(msg, undoFn) {
    if (typeof undoFn === "function") {
      els.toast.innerHTML =
        `<span>${escapeHtml(msg)}</span><button type="button" class="toast-undo-btn" id="toast-undo-action">Undo</button>`;
      const undoBtn = document.getElementById("toast-undo-action");
      if (undoBtn) {
        undoBtn.addEventListener("click", () => {
          undoFn();
          els.toast.classList.remove("is-visible");
        });
      }
    } else {
      els.toast.textContent = msg;
    }
    els.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("is-visible"), undoFn ? 4200 : 2400);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatTipText(str) {
    return escapeHtml(str).replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
  }

  /* ---------- Core DOM Parsing & Heuristics ---------- */

  function parseHtmlDoc(html) {
    const parser = new DOMParser();
    return parser.parseFromString(html, "text/html");
  }

  function serializeDoc(doc, originalRaw) {
    const hasDoctype = /^\s*<!doctype/i.test(originalRaw);
    const prefix = hasDoctype ? "<!DOCTYPE html>\n" : "";
    return prefix + doc.documentElement.outerHTML;
  }

  function extractVisibleWords(doc) {
    const clone = doc.body ? doc.body.cloneNode(true) : null;
    if (!clone) return [];
    clone.querySelectorAll("style, script, noscript").forEach((n) => n.remove());
    // Strip hidden preheader blocks
    clone.querySelectorAll("*").forEach((el) => {
      const style = (el.getAttribute("style") || "").toLowerCase().replace(/\s+/g, "");
      if (
        style.includes("display:none") ||
        style.includes("max-height:0") ||
        style.includes("font-size:0") ||
        style.includes("opacity:0")
      ) {
        el.remove();
      }
    });
    const text = (clone.textContent || "")
      .replace(/\u00a0/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return text ? text.split(" ") : [];
  }

  function getAiSummaryPreview(doc) {
    const words = extractVisibleWords(doc);
    if (!words.length) {
      return "Warning: No readable live text found (likely an image-only email). AI summaries may fail or pull footer text.";
    }
    const snippet = words.slice(0, 20).join(" ");
    return words.length > 20 ? snippet + "..." : snippet;
  }

  function parsePx(val) {
    if (!val) return 0;
    const m = String(val).match(/(\d+(?:\.\d+)?)\s*(?:px)?/i);
    return m ? Math.round(parseFloat(m[1])) : 0;
  }

  function estimateSpacerHeight(el) {
    let maxH = 0;
    const candidates = [el, ...el.querySelectorAll("td, tr, p, div, img")];
    candidates.forEach((node) => {
      const attrH = parsePx(node.getAttribute("height"));
      if (attrH > maxH) maxH = attrH;
      const st = node.getAttribute("style") || "";
      const hMatch = st.match(/(?:^|;)\s*height\s*:\s*([^;]+)/i);
      const lhMatch = st.match(/(?:^|;)\s*line-height\s*:\s*([^;]+)/i);
      const ptMatch = st.match(/padding-top\s*:\s*([^;]+)/i);
      const pbMatch = st.match(/padding-bottom\s*:\s*([^;]+)/i);
      const padSum = (ptMatch ? parsePx(ptMatch[1]) : 0) + (pbMatch ? parsePx(pbMatch[1]) : 0);
      const localMax = Math.max(
        hMatch ? parsePx(hMatch[1]) : 0,
        lhMatch ? parsePx(lhMatch[1]) : 0,
        padSum
      );
      if (localMax > maxH) maxH = localMax;
    });
    return maxH || 16;
  }

  function isRealImage(img) {
    const w = parsePx(img.getAttribute("width"));
    const h = parsePx(img.getAttribute("height"));
    const src = (img.getAttribute("src") || "").toLowerCase();
    if ((w > 0 && w <= 2) || (h > 0 && h <= 2)) {
      return false;
    }
    if (/\b(spacer|blank|pixel|1x1)\b/i.test(src) && w <= 10 && h <= 10) {
      return false;
    }
    return true;
  }

  function isEmptySpacerElement(el) {
    const tag = el.tagName;
    if (!["TABLE", "TR", "P", "DIV"].includes(tag)) return false;
    // Skip hidden preheaders
    const st = (el.getAttribute("style") || "").toLowerCase().replace(/\s+/g, "");
    if (st.includes("display:none") || st.includes("max-height:0")) return false;

    const text = (el.textContent || "").replace(/[\s\u00a0\u200c\u200b\ufeff]+/g, "");
    if (text.length > 0) return false;

    const imgs = [...el.querySelectorAll("img")];
    if (imgs.some(isRealImage)) return false;

    if (el.querySelector("a, button, input, hr, svg, picture, video, canvas")) return false;

    // Never treat visual background-image banners as empty spacers
    const bgNodes = [el, ...el.querySelectorAll("[background], [style]")];
    for (const node of bgNodes) {
      if (node.getAttribute("background")) return false;
      const nst = node.getAttribute("style") || "";
      if (/background(-image)?\s*:[^;]*url\(/i.test(nst)) return false;
    }

    const h = estimateSpacerHeight(el);
    return h >= 8;
  }

  function findPrimarySectionContainer(doc) {
    let curr = doc.body;
    if (!curr) return null;

    for (let depth = 0; depth < 8; depth++) {
      const meaningfulChildren = [...curr.children].filter((child) => {
        if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(child.tagName)) return false;
        const st = (child.getAttribute("style") || "").toLowerCase().replace(/\s+/g, "");
        if (st.includes("display:none") || st.includes("max-height:0")) return false;
        return true;
      });

      if (meaningfulChildren.length === 1) {
        const only = meaningfulChildren[0];
        if (only.tagName === "TABLE") {
          const tbody = only.querySelector(":scope > tbody") || only;
          const rows = [...tbody.children].filter((r) => r.tagName === "TR");
          if (rows.length === 1) {
            const cells = [...rows[0].children].filter((c) => c.tagName === "TD" || c.tagName === "TH");
            if (cells.length === 1) {
              curr = cells[0];
              continue;
            }
          }
          return tbody;
        }
        if (["CENTER", "DIV", "MAIN", "SECTION"].includes(only.tagName)) {
          curr = only;
          continue;
        }
      }
      break;
    }
    return curr;
  }

  function inferSectionLabel(el, idx) {
    const explicit = el.getAttribute("data-section-name");
    if (explicit) return explicit;

    const textAll = (el.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
    if (/unsubscribe|manage preferences|opted in/i.test(textAll) && textAll.length < 280) {
      return "Footer & Unsubscribe";
    }
    const heading = el.querySelector("h1, h2, h3");
    if (heading && heading.textContent.trim()) {
      const h = heading.textContent.trim().replace(/\s+/g, " ");
      return h.length > 36 ? h.slice(0, 35) + "..." : h;
    }
    if (textAll) {
      const words = textAll.split(" ").slice(0, 5).join(" ");
      return words.length > 36 ? words.slice(0, 35) + "..." : words;
    }
    const img = el.querySelector("img[alt]");
    if (img && img.getAttribute("alt").trim()) {
      return "Image: " + img.getAttribute("alt").trim().slice(0, 28);
    }
    return "Content Block " + (idx + 1);
  }

  /* ---------- Safe CSS Pruner ---------- */

  const PRESERVE_SELECTOR_RE =
    /(ExternalClass|ReadMsgBody|yshortcuts|apple|ogsc|ogsb|mso|hover|focus|active|visited|before|after|media|webkit|moz|\[data-)/i;

  function extractMsoIdentifiers(rawHtml) {
    const blocks = (rawHtml || "").match(/<!--\[if[\s\S]*?<!\[endif\]-->/gi) || [];
    const joined = blocks.join(" ");
    const tokens = new Set();
    const classMatches = joined.matchAll(/class\s*=\s*["']([^"']+)["']/gi);
    for (const m of classMatches) {
      m[1].split(/\s+/).forEach((c) => {
        if (c) tokens.add("." + c);
      });
    }
    const idMatches = joined.matchAll(/id\s*=\s*["']([^"']+)["']/gi);
    for (const m of idMatches) {
      if (m[1]) tokens.add("#" + m[1]);
    }
    return tokens;
  }

  function pruneUnusedStyleContent(cssText, doc, rawHtml) {
    let removedRules = 0;
    let savedBytes = 0;
    const msoTokens = extractMsoIdentifiers(rawHtml);

    // Split top-level blocks while preserving @media / @font-face / @keyframes intact
    const output = [];
    let i = 0;
    const len = cssText.length;

    while (i < len) {
      // Preserve whitespace
      const wsStart = i;
      while (i < len && /\s/.test(cssText[i])) i++;
      if (i >= len) break;

      // Preserve CSS comments
      if (cssText[i] === "/" && cssText[i + 1] === "*") {
        const end = cssText.indexOf("*/", i + 2);
        const close = end === -1 ? len : end + 2;
        output.push(cssText.slice(wsStart, close));
        i = close;
        continue;
      }

      // Preserve @-rules (@media, @font-face, @keyframes, @import)
      if (cssText[i] === "@") {
        const braceIdx = cssText.indexOf("{", i);
        const semiIdx = cssText.indexOf(";", i);
        if (semiIdx !== -1 && (braceIdx === -1 || semiIdx < braceIdx)) {
          output.push(cssText.slice(wsStart, semiIdx + 1));
          i = semiIdx + 1;
          continue;
        }
        if (braceIdx !== -1) {
          let depth = 1;
          let j = braceIdx + 1;
          while (j < len && depth > 0) {
            if (cssText[j] === "{") depth++;
            else if (cssText[j] === "}") depth--;
            j++;
          }
          output.push(cssText.slice(wsStart, j));
          i = j;
          continue;
        }
      }

      // Regular selector { body } rule
      const openBrace = cssText.indexOf("{", i);
      if (openBrace === -1) {
        output.push(cssText.slice(wsStart));
        break;
      }
      const closeBrace = cssText.indexOf("}", openBrace + 1);
      if (closeBrace === -1) {
        output.push(cssText.slice(wsStart));
        break;
      }

      const fullRule = cssText.slice(wsStart, closeBrace + 1);
      const selectorRaw = cssText.slice(i, openBrace).trim();
      const bodyRaw = cssText.slice(openBrace, closeBrace + 1);

      const selectors = selectorRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const keptSelectors = selectors.filter((sel) => {
        if (PRESERVE_SELECTOR_RE.test(sel)) return true;
        if (/^(html|body|\*|table|td|tr|th|img|a|p|h1|h2|h3|h4|div|span)$/i.test(sel)) return true;
        if (msoTokens.size > 0) {
          for (const tok of msoTokens) {
            if (sel.includes(tok)) return true;
          }
        }
        try {
          return Boolean(doc.querySelector(sel));
        } catch (_) {
          // Keep any selector that DOM querySelector does not understand
          return true;
        }
      });

      if (keptSelectors.length === 0) {
        removedRules++;
        savedBytes += byteSize(fullRule);
      } else if (keptSelectors.length === selectors.length) {
        output.push(fullRule);
      } else {
        const rebuilt = "\n    " + keptSelectors.join(", ") + " " + bodyRaw;
        savedBytes += Math.max(0, byteSize(fullRule) - byteSize(rebuilt));
        output.push(rebuilt);
      }

      i = closeBrace + 1;
    }

    return { css: output.join(""), removedRules, savedBytes };
  }

  /* ---------- Full Email Analysis (Hierarchy & Diagnostics) ---------- */

  function analyzeEmail(rawHtml) {
    const originalBytes = byteSize(rawHtml);
    const doc = parseHtmlDoc(rawHtml);
    const originalWords = extractVisibleWords(doc).length;

    // 1. Tag structural sections and negative-space blocks with deterministic IDs
    const container = findPrimarySectionContainer(doc);
    const sections = [];
    const spacers = [];
    const taggedSpacers = new Set();

    let secIndex = 0;
    let spIndex = 0;

    if (container) {
      const directBlocks = [...container.children].filter((el) => {
        if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(el.tagName)) return false;
        const st = (el.getAttribute("style") || "").toLowerCase().replace(/\s+/g, "");
        if (st.includes("display:none") || st.includes("max-height:0")) return false;
        return true;
      });

      directBlocks.forEach((el) => {
        if (isEmptySpacerElement(el)) {
          const id = "sp-" + spIndex++;
          taggedSpacers.add(el);
          spacers.push({
            id,
            label: "Empty spacer row (" + estimateSpacerHeight(el) + "px)",
            heightPx: estimateSpacerHeight(el),
            bytes: byteSize(el.outerHTML),
            location: "Top-level gap",
          });
        } else {
          const id = "sec-" + secIndex++;
          const secBytes = byteSize(el.outerHTML);
          const words = extractVisibleWords({ body: el }).length;
          const label = inferSectionLabel(el, sections.length);
          sections.push({
            id,
            label,
            bytes: secBytes,
            words,
            pct: originalBytes ? Math.round((secBytes / originalBytes) * 1000) / 10 : 0,
          });

          // Also scan inside each section for nested empty spacer tables or <p>&nbsp;</p>
          el.querySelectorAll("table, p").forEach((nested) => {
            if (taggedSpacers.has(nested)) return;
            // Skip if ancestor already marked as spacer
            if ([...taggedSpacers].some((sp) => sp.contains(nested))) return;
            if (isEmptySpacerElement(nested)) {
              const sid = "sp-" + spIndex++;
              taggedSpacers.add(nested);
              const h = estimateSpacerHeight(nested);
              spacers.push({
                id: sid,
                label:
                  (nested.tagName === "P" ? "Empty paragraph gap" : "Nested spacer table") +
                  " (" +
                  h +
                  "px)",
                heightPx: h,
                bytes: byteSize(nested.outerHTML),
                location: "Inside " + label,
              });
            }
          });
        }
      });
    }

    // Sort sections heaviest -> lightest, spacers largest height/bytes -> smallest
    sections.sort((a, b) => b.bytes - a.bytes);
    spacers.sort((a, b) => b.bytes - a.bytes || b.heightPx - a.heightPx);

    // 2. Measure exact individual savings for each Layer 1 & Layer 2 toggle
    const base64Matches = rawHtml.match(/data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g) || [];
    const base64Bytes = base64Matches.reduce((sum, m) => sum + byteSize(m), 0);

    const savings = {
      stripComments: originalBytes - byteSize(applyTransformations(rawHtml, { stripComments: true }).html),
      stripWhitespace: originalBytes - byteSize(applyTransformations(rawHtml, { stripWhitespace: true }).html),
      stripEspAttrs: originalBytes - byteSize(applyTransformations(rawHtml, { stripEspAttrs: true }).html),
      pruneUnusedCss: originalBytes - byteSize(applyTransformations(rawHtml, { pruneUnusedCss: true }).html),
      compactInlineStyles: originalBytes - byteSize(applyTransformations(rawHtml, { compactInlineStyles: true }).html),
      stripMsoComments: originalBytes - byteSize(applyTransformations(rawHtml, { stripMsoComments: true }).html),
      collapseAllSpacers: originalBytes - byteSize(applyTransformations(rawHtml, { collapseAllSpacers: true }).html),
      tightenPadding: originalBytes - byteSize(applyTransformations(rawHtml, { tightenPadding: true }).html),
      replaceBase64: originalBytes - byteSize(applyTransformations(rawHtml, { replaceBase64: true }).html),
    };

    const totalSpacerHeight = spacers.reduce((s, x) => s + x.heightPx, 0);
    const totalSpacerBytes = spacers.reduce((s, x) => s + x.bytes, 0);

    return {
      originalBytes,
      originalWords,
      sections,
      spacers,
      totalSpacerHeight,
      totalSpacerBytes,
      base64Count: base64Matches.length,
      base64Bytes,
      savings,
    };
  }

  /* ---------- Deterministic Transformation Pipeline ---------- */

  function assignDeterministicIds(doc) {
    const container = findPrimarySectionContainer(doc);
    let secIndex = 0;
    let spIndex = 0;
    const taggedSpacers = new Set();

    if (!container) return;
    const directBlocks = [...container.children].filter((el) => {
      if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(el.tagName)) return false;
      const st = (el.getAttribute("style") || "").toLowerCase().replace(/\s+/g, "");
      if (st.includes("display:none") || st.includes("max-height:0")) return false;
      return true;
    });

    directBlocks.forEach((el) => {
      if (isEmptySpacerElement(el)) {
        const spBytes = byteSize(el.outerHTML);
        el.setAttribute("data-eu-id", "sp-" + spIndex++);
        el.setAttribute("data-eu-spacer", "1");
        el.setAttribute(
          "data-eu-spacer-label",
          "\u2702  Empty space: " + estimateSpacerHeight(el) + "px (-" + fmtKb(spBytes) + ")"
        );
        taggedSpacers.add(el);
      } else {
        const secId = "sec-" + secIndex++;
        const secBytes = byteSize(el.outerHTML);
        const secName = inferSectionLabel(el, secIndex - 1);
        el.setAttribute("data-eu-id", secId);
        el.setAttribute("data-eu-section", "1");
        el.setAttribute("data-eu-section-label", secName + " (" + fmtKb(secBytes) + ") · Click to hide");
        el.querySelectorAll("table, p").forEach((nested) => {
          if (taggedSpacers.has(nested)) return;
          if ([...taggedSpacers].some((sp) => sp.contains(nested))) return;
          if (isEmptySpacerElement(nested)) {
            const nBytes = byteSize(nested.outerHTML);
            nested.setAttribute("data-eu-id", "sp-" + spIndex++);
            nested.setAttribute("data-eu-spacer", "1");
            nested.setAttribute(
              "data-eu-spacer-label",
              "\u2702  Empty space: " + estimateSpacerHeight(nested) + "px (-" + fmtKb(nBytes) + ")"
            );
            taggedSpacers.add(nested);
          }
        });
      }
    });
  }

  function applyTransformations(rawHtml, opts, previewMode) {
    const o = Object.assign(
      {
        stripComments: false,
        stripWhitespace: false,
        stripEspAttrs: false,
        pruneUnusedCss: false,
        compactInlineStyles: false,
        stripMsoComments: false,
        collapseAllSpacers: false,
        tightenPadding: false,
        replaceBase64: false,
        excludedSpacers: new Set(),
        excludedSections: new Set(),
      },
      opts || {}
    );

    const hasAnyMutation =
      o.stripComments ||
      o.stripWhitespace ||
      o.stripEspAttrs ||
      o.pruneUnusedCss ||
      o.compactInlineStyles ||
      o.stripMsoComments ||
      o.collapseAllSpacers ||
      o.tightenPadding ||
      o.replaceBase64 ||
      (o.excludedSpacers && o.excludedSpacers.size > 0) ||
      (o.excludedSections && o.excludedSections.size > 0);

    const doc = parseHtmlDoc(rawHtml);
    if (!previewMode && !hasAnyMutation) {
      return {
        html: rawHtml,
        bytes: byteSize(rawHtml),
        words: extractVisibleWords(doc).length,
        aiSummary: getAiSummaryPreview(doc),
        stats: {
          removedSpacerCount: 0,
          removedSectionCount: 0,
          removedCssRules: 0,
          removedEspAttrs: 0,
        },
      };
    }

    assignDeterministicIds(doc);

    let removedSpacerCount = 0;
    let removedSectionCount = 0;
    let removedCssRules = 0;
    let removedEspAttrs = 0;

    // 1. Remove excluded content sections
    if (o.excludedSections && o.excludedSections.size) {
      o.excludedSections.forEach((id) => {
        const node = doc.querySelector('[data-eu-id="' + id + '"]');
        if (node) {
          node.remove();
          removedSectionCount++;
        }
      });
    }

    // 2. Collapse negative-space spacer blocks (global or individually checked)
    doc.querySelectorAll('[data-eu-spacer="1"]').forEach((sp) => {
      const id = sp.getAttribute("data-eu-id");
      if (o.collapseAllSpacers || (o.excludedSpacers && o.excludedSpacers.has(id))) {
        sp.remove();
        removedSpacerCount++;
      }
    });

    // 3. Tighten oversized vertical padding / heights (36px+ -> 16px)
    if (o.tightenPadding) {
      doc.querySelectorAll("[height], [style]").forEach((el) => {
        const hAttr = parsePx(el.getAttribute("height"));
        if (hAttr >= 36 && el.tagName !== "IMG") {
          el.setAttribute("height", "16");
        }
        const st = el.getAttribute("style");
        if (st) {
          const updated = st
            .replace(/(padding-top|padding-bottom)\s*:\s*(\d+)px/gi, (m, prop, px) =>
              parseInt(px, 10) >= 36 ? prop + ":16px" : m
            )
            .replace(/(^|;)\s*(height|line-height)\s*:\s*(\d+)px/gi, (m, sep, prop, px) => {
              if (el.getAttribute("data-eu-spacer") === "1" || el.closest('[data-eu-spacer="1"]')) {
                return parseInt(px, 10) >= 36 ? sep + prop + ":16px" : m;
              }
              return m;
            });
          el.setAttribute("style", updated);
        }
      });
    }

    // 4. Prune unused CSS rules inside <style>
    if (o.pruneUnusedCss) {
      doc.querySelectorAll("style").forEach((styleEl) => {
        const res = pruneUnusedStyleContent(styleEl.textContent || "", doc, rawHtml);
        styleEl.textContent = res.css;
        removedCssRules += res.removedRules;
      });
    }

    // 5. Strip ESP editor metadata & empty class/style attributes
    if (o.stripEspAttrs) {
      doc.querySelectorAll("*").forEach((el) => {
        [...el.attributes].forEach((attr) => {
          if (ESP_ATTR_PATTERNS.some((re) => re.test(attr.name))) {
            el.removeAttribute(attr.name);
            removedEspAttrs++;
          } else if ((attr.name === "class" || attr.name === "style") && attr.value.trim() === "") {
            el.removeAttribute(attr.name);
            removedEspAttrs++;
          }
        });
      });
    }

    // 5b. Compact redundant inline styles (100% harmless, 0% visual change)
    if (o.compactInlineStyles) {
      doc.querySelectorAll("[style]").forEach((el) => {
        const compacted = compactStyleValue(el.getAttribute("style") || "");
        if (compacted) el.setAttribute("style", compacted);
        else el.removeAttribute("style");
      });
    }

    // Tag individual elements for hover-to-highlight in the live preview when inspecting All Elements
    if (previewMode) {
      tagPreviewElementsForInspection(doc);
    }

    // 6. Strip HTML / MSO comments safely via DOM TreeWalker (never regex, so <!--[if !mso]><!--> can NEVER swallow email content)
    if (o.stripComments || o.stripMsoComments) {
      const walker = doc.createTreeWalker(doc.documentElement, NodeFilter.SHOW_COMMENT);
      const commentNodes = [];
      let cur = walker.nextNode();
      while (cur) {
        commentNodes.push(cur);
        cur = walker.nextNode();
      }
      commentNodes.forEach((node) => {
        const val = (node.nodeValue || "").trim();
        const isMso = /^\[if\b|^<!\[endif\]|^\[endif\]/i.test(val);
        if (isMso && o.stripMsoComments) {
          // If this was a rare downlevel-hidden <!--[if !mso]>HTML<![endif]-->, preserve its inner HTML
          const hiddenNotMso = val.match(/^\[if\s+!mso[^\]]*\]>([\s\S]+?)<!\[endif\]$/i);
          if (hiddenNotMso && hiddenNotMso[1].trim() && !/^<!(-+)?$/.test(hiddenNotMso[1].trim())) {
            const tpl = doc.createElement("template");
            tpl.innerHTML = hiddenNotMso[1];
            node.replaceWith(tpl.content);
          } else {
            node.remove();
          }
        } else if (!isMso && o.stripComments) {
          node.remove();
        }
      });
    }

    // Strip internal preview markers unless building the live preview iframe
    if (!previewMode) {
      doc
        .querySelectorAll("[data-eu-id], [data-eu-spacer], [data-eu-spacer-label], [data-eu-section], [data-eu-section-label]")
        .forEach((el) => {
          el.removeAttribute("data-eu-id");
          el.removeAttribute("data-eu-spacer");
          el.removeAttribute("data-eu-spacer-label");
          el.removeAttribute("data-eu-section");
          el.removeAttribute("data-eu-section-label");
        });
    }

    let html = serializeDoc(doc, rawHtml);

    // 7. Replace embedded base64 data:image blobs (use real user-provided URL when set, otherwise explicit placeholder)
    if (o.replaceBase64) {
      let b64Idx = 1;
      const customMap = o.base64CustomUrls || {};
      html = html.replace(/data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, () => {
        const idx = b64Idx++;
        const custom = String(customMap[idx] || "").trim();
        if (/^https?:\/\/\S+$/i.test(custom)) {
          return custom;
        }
        return "REPLACE_WITH_HOSTED_IMAGE_URL_" + idx + ".png";
      });
    }

    // 8. Minify inter-tag whitespace & indentation
    if (o.stripWhitespace) {
      html = html
        .replace(/\r\n/g, "\n")
        .replace(/^[ \t]+/gm, "")
        .replace(/>\s*\n\s*</g, "><")
        .replace(/\n{2,}/g, "\n")
        .trim();
    }

    const currentWords = extractVisibleWords(doc).length;
    const aiSummary = getAiSummaryPreview(doc);

    return {
      html,
      bytes: byteSize(html),
      words: currentWords,
      aiSummary,
      stats: {
        removedSpacerCount,
        removedSectionCount,
        removedCssRules,
        removedEspAttrs,
      },
    };
  }

  /* ---------- Rendering UI ---------- */

  function renderCodeFatControls(a) {
    const items = [
      {
        key: "pruneUnusedCss",
        title: "Remove unused styling code",
        shortName: "Unused styles",
        desc: "Old design styles your email builder left behind. Looks identical in every inbox.",
        bytes: Math.max(0, a.savings.pruneUnusedCss),
      },
      {
        key: "stripComments",
        title: "Remove hidden builder notes",
        shortName: "Builder notes",
        desc: "Invisible notes left by Stripo, HubSpot, or Klaviyo. Zero visual change.",
        bytes: Math.max(0, a.savings.stripComments),
      },
      {
        key: "stripWhitespace",
        title: "Remove blank lines in the file",
        shortName: "Blank file lines",
        desc: "Tightens empty line breaks inside the file without changing a single word.",
        bytes: Math.max(0, a.savings.stripWhitespace),
      },
      {
        key: "stripEspAttrs",
        title: "Remove leftover editor tags",
        shortName: "Editor tags",
        desc: "Internal drag-and-drop builder tags that subscribers never see.",
        bytes: Math.max(0, a.savings.stripEspAttrs),
      },
      {
        key: "compactInlineStyles",
        title: "Compact redundant inline styles",
        shortName: "Redundant inline styles",
        desc: "Shortens repeated CSS spacing, hex codes, and 0px units across buttons, links, and text. Zero visual change.",
        bytes: Math.max(0, a.savings.compactInlineStyles),
      },
      {
        key: "stripMsoComments",
        title: "Remove old Windows Outlook backup code",
        shortName: "Old Outlook code",
        desc: "B2C (mostly Gmail / iPhone): usually safe to remove. B2B (corporate Outlook desktop): keep so buttons and columns stay aligned.",
        bytes: Math.max(0, a.savings.stripMsoComments),
        caution: true,
      },
    ];

    const actionable = items.filter((item) => item.bytes >= 50);
    const alreadyClean = items.filter((item) => item.bytes < 50 && !item.caution);

    // Show safe items sorted heaviest -> lightest first, then optional Outlook item at bottom
    actionable.sort((x, y) => {
      if (Boolean(x.caution) !== Boolean(y.caution)) return x.caution ? 1 : -1;
      return y.bytes - x.bytes;
    });

    const remainingClutter = actionable
      .filter((item) => !state.toggles[item.key])
      .reduce((sum, item) => sum + item.bytes, 0);
    els.homeStatClutter.textContent =
      remainingClutter > 0 ? fmtKb(remainingClutter) : "Clean";
    if (state.activeCategory === "clutter") {
      els.drillBadge.textContent = fmtKb(remainingClutter);
    }

    if (!actionable.length) {
      els.codeFatList.innerHTML =
        `<div class="toggle-row"><div class="toggle-left"><div><span class="toggle-title">Nice! No invisible clutter found.</span><span class="toggle-desc">Your email code is already clean. Check Empty Space or Your Sections below.</span></div></div></div>`;
    } else {
      els.codeFatList.innerHTML = actionable
        .map((item) => {
          const checked = state.toggles[item.key];
          const tagClass = item.caution ? "savings-tag is-caution" : "savings-tag";
          const badgeHtml = item.caution
            ? `<span class="caution-badge">B2C Safe · Keep for B2B Outlook</span>`
            : `<span class="safe-badge">100% Safe</span>`;
          return (
            `<label class="toggle-row ${checked ? "is-checked" : ""}">` +
            `<div class="toggle-left">` +
            `<input type="checkbox" data-toggle-key="${item.key}" ${checked ? "checked" : ""}>` +
            `<div><span class="toggle-title">${escapeHtml(item.title)}${badgeHtml}</span><span class="toggle-desc">${escapeHtml(item.desc)}</span></div>` +
            `</div>` +
            `<span class="${tagClass}">-${fmtKb(item.bytes)}</span>` +
            `</label>`
          );
        })
        .join("");
    }

    if (alreadyClean.length) {
      els.codeAlreadyClean.hidden = false;
      els.codeAlreadyClean.textContent =
        "Already clean (0 KB): " + alreadyClean.map((x) => x.shortName).join(", ");
    } else {
      els.codeAlreadyClean.hidden = true;
    }
  }

  function renderNegativeSpaceControls(a) {
    const remainingSp = state.toggles.collapseAllSpacers
      ? []
      : a.spacers.filter((sp) => !state.excludedSpacers.has(sp.id));
    const remBytes = remainingSp.reduce((s, x) => s + x.bytes, 0);
    const remPx = remainingSp.reduce((s, x) => s + x.heightPx, 0);
    els.homeStatSpace.textContent = fmtKb(remBytes);
    if (state.activeCategory === "space") {
      els.drillBadge.textContent = remainingSp.length + " gaps · " + remPx + "px";
    }

    const negItems = [
      {
        key: "collapseAllSpacers",
        title: "Remove all blank gap blocks",
        desc: `Removes ${a.spacers.length} empty spacing blocks (${a.totalSpacerHeight}px of empty vertical scroll) with 0 words lost.`,
        bytes: Math.max(0, a.savings.collapseAllSpacers),
      },
      {
        key: "tightenPadding",
        title: "Tighten extra-tall gaps (36px+ -> 16px)",
        desc: "Shrinks tall blank padding down to a cleaner height while keeping breathing room.",
        bytes: Math.max(0, a.savings.tightenPadding),
      },
    ].filter((item) => item.bytes >= 50 || item.key === "collapseAllSpacers");

    if (a.spacers.length === 0 && negItems.every((i) => i.bytes < 50)) {
      els.negSpaceToggles.innerHTML =
        `<div class="toggle-row"><div class="toggle-left"><div><span class="toggle-title">No empty spacer blocks found</span><span class="toggle-desc">This email does not use bloated empty spacer tables.</span></div></div></div>`;
    } else {
      els.negSpaceToggles.innerHTML = negItems
        .map((item) => {
          const checked = state.toggles[item.key];
          return (
            `<label class="toggle-row ${checked ? "is-checked" : ""}">` +
            `<div class="toggle-left">` +
            `<input type="checkbox" data-toggle-key="${item.key}" ${checked ? "checked" : ""}>` +
            `<div><span class="toggle-title">${escapeHtml(item.title)}</span><span class="toggle-desc">${escapeHtml(item.desc)}</span></div>` +
            `</div>` +
            `<span class="savings-tag ${item.bytes > 0 ? "" : "is-zero"}">${item.bytes > 0 ? "-" + fmtKb(item.bytes) : "0 KB"}</span>` +
            `</label>`
          );
        })
        .join("");
    }

    if (a.spacers.length > 0) {
      els.spacerItemsHead.hidden = false;
      els.spacerCountBadge.textContent = a.spacers.length + " found";
      const maxSpBytes = Math.max(1, a.spacers[0].bytes);
      els.spacerItemsList.innerHTML = a.spacers
        .map((sp) => {
          const isRemoved = state.toggles.collapseAllSpacers || state.excludedSpacers.has(sp.id);
          const pct = Math.max(8, Math.round((sp.bytes / maxSpBytes) * 100));
          return (
            `<div class="hier-item ${isRemoved ? "is-excluded" : ""}" data-hover-id="${sp.id}">` +
            `<div class="hier-top">` +
            `<label class="hier-left">` +
            `<input type="checkbox" data-spacer-id="${sp.id}" ${isRemoved ? "" : "checked"} ${state.toggles.collapseAllSpacers ? "disabled" : ""}>` +
            `<span class="hier-name">${escapeHtml(sp.label)}</span>` +
            `</label>` +
            `<span class="hier-meta">${fmtKb(sp.bytes)}</span>` +
            `</div>` +
            `<div class="hier-bar-track"><div class="hier-bar-fill is-spacer" style="width:${pct}%"></div></div>` +
            `<div class="hier-sub"><span>${escapeHtml(sp.location)}</span><span>${isRemoved ? "Removed" : "Kept"}</span></div>` +
            `</div>`
          );
        })
        .join("");
    } else {
      els.spacerItemsHead.hidden = true;
      els.spacerItemsList.innerHTML = "";
    }
  }

  function countPendingBase64Placeholders() {
    if (!state.toggles.replaceBase64 || !state.analysis || !state.analysis.base64Count) return 0;
    let pending = 0;
    for (let i = 1; i <= state.analysis.base64Count; i++) {
      const val = String(state.base64CustomUrls[i] || "").trim();
      if (!/^https?:\/\/\S+$/i.test(val)) pending++;
    }
    return pending;
  }

  function renderBase64Controls(a) {
    if (a.base64Count === 0) {
      els.base64Card.hidden = true;
      return;
    }
    els.base64Card.hidden = false;
    els.layerBase64Kb.textContent = fmtKb(a.base64Bytes);
    const checked = state.toggles.replaceBase64;
    const pending = countPendingBase64Placeholders();
    let inputsHtml = "";
    if (checked) {
      const rows = [];
      for (let i = 1; i <= a.base64Count; i++) {
        const val = state.base64CustomUrls[i] || "";
        rows.push(
          `<label class="base64-url-label">` +
            `<span>Hosted URL for image #${i}</span>` +
            `<input type="url" class="base64-url-input" data-b64-url-idx="${i}" value="${escapeHtml(val)}" placeholder="https://cdn.yourbrand.com/logo.png">` +
            `</label>`
        );
      }
      inputsHtml =
        `<div class="base64-url-list">${rows.join("")}</div>` +
        (pending > 0
          ? `<p class="base64-warn-note">Paste your real hosted image URL above before sending (${pending} placeholder left).</p>`
          : "");
    }
    els.base64List.innerHTML =
      `<label class="toggle-row ${checked ? "is-checked" : ""}">` +
      `<div class="toggle-left">` +
      `<input type="checkbox" data-toggle-key="replaceBase64" ${checked ? "checked" : ""}>` +
      `<div>` +
      `<span class="toggle-title">Swap ${a.base64Count} pasted image(s) for a hosted image link</span>` +
      `<span class="toggle-desc">Images pasted directly inside HTML add huge weight and are blocked by Gmail and Outlook. Host them in your ESP media library instead.</span>` +
      `</div>` +
      `</div>` +
      `<span class="savings-tag">-${fmtKb(Math.max(0, a.savings.replaceBase64))}</span>` +
      `</label>` +
      inputsHtml;
  }

  function renderSectionHierarchy(a) {
    const keptSections = a.sections.filter((s) => !state.excludedSections.has(s.id));
    const totalSecBytes = keptSections.reduce((s, x) => s + x.bytes, 0);
    els.homeStatSections.textContent = fmtKb(totalSecBytes);
    els.homeSubSections.textContent = keptSections.length + " blocks";
    if (state.activeCategory === "sections") {
      els.drillBadge.textContent = keptSections.length + " blocks";
    }
    if (!a.sections.length) {
      els.sectionsList.innerHTML = `<div class="hier-item"><span class="hier-name">No multi-section table layout detected.</span></div>`;
      return;
    }
    const maxSecBytes = Math.max(1, a.sections[0].bytes);
    els.sectionsList.innerHTML = a.sections
      .map((sec, idx) => {
        const isRemoved = state.excludedSections.has(sec.id);
        const pctWidth = Math.max(6, Math.round((sec.bytes / maxSecBytes) * 100));
        return (
          `<div class="hier-item ${isRemoved ? "is-excluded" : ""}" data-hover-id="${sec.id}">` +
          `<div class="hier-top">` +
          `<label class="hier-left">` +
          `<input type="checkbox" data-section-id="${sec.id}" ${isRemoved ? "" : "checked"}>` +
          `<span class="hier-name">#${idx + 1} · ${escapeHtml(sec.label)}</span>` +
          `</label>` +
          `<span class="hier-meta">${fmtKb(sec.bytes)} (${sec.pct}%)</span>` +
          `</div>` +
          `<div class="hier-bar-track"><div class="hier-bar-fill" style="width:${pctWidth}%"></div></div>` +
          `<div class="hier-sub"><span>${sec.words} visible words</span><span>${isRemoved ? "Hidden from export" : "Included"}</span></div>` +
          `</div>`
        );
      })
      .join("");
  }

  function buildPreviewHtml(rawPreviewHtml) {
    const highlightCss = `
<style id="__eu_preview_style__">
  [data-eu-hover="1"] {
    outline: 2.5px solid #228B22 !important;
    outline-offset: 2px !important;
    box-shadow: 0 0 0 6px rgba(34, 139, 34, 0.16) !important;
    transition: outline-color 120ms ease !important;
  }
  [data-eu-section="1"] {
    position: relative !important;
  }
  [data-eu-section="1"]:hover {
    outline: 2px dashed rgba(34, 139, 34, 0.55) !important;
    outline-offset: 2px !important;
  }
  [data-eu-section="1"]:hover::before {
    content: attr(data-eu-section-label);
    position: absolute;
    top: 4px;
    right: 6px;
    z-index: 20;
    background: #1A2B1E;
    color: #FFFFFF;
    font-family: ui-monospace, monospace;
    font-size: 10px;
    font-weight: 600;
    padding: 3px 9px;
    border-radius: 999px;
    cursor: pointer;
    box-shadow: 0 3px 10px rgba(26, 43, 30, 0.22);
  }
  ${
    state.highlightNegativeSpace
      ? `
  [data-eu-spacer="1"] {
    position: relative !important;
    cursor: pointer !important;
    outline: 1.5px dashed #DEC66B !important;
    outline-offset: -1px !important;
    background: #FDF5CC !important;
    transition: background-color 120ms ease, outline-color 120ms ease !important;
  }
  [data-eu-spacer="1"]:hover {
    outline-color: #C49E24 !important;
    background: #FCEBA0 !important;
  }
  [data-eu-spacer="1"] td {
    background: transparent !important;
  }
  [data-eu-spacer="1"]::after {
    content: attr(data-eu-spacer-label);
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: #7D6412;
    font-family: 'JetBrains Mono', ui-monospace, monospace;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.01em;
    white-space: nowrap;
    pointer-events: none;
  }`
      : ""
  }
</style>
<script>
  window.addEventListener("message", function (e) {
    if (!e.data || e.data.type !== "eu-highlight") return;
    document.querySelectorAll("[data-eu-hover]").forEach(function (n) {
      n.removeAttribute("data-eu-hover");
    });
    if (e.data.id) {
      var target = document.querySelector('[data-eu-id="' + e.data.id + '"], [data-eu-el-id="' + e.data.id + '"]');
      if (target) {
        target.setAttribute("data-eu-hover", "1");
        if (e.data.scroll) {
          target.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    }
  });
  document.addEventListener("click", function (e) {
    var spacer = e.target.closest('[data-eu-spacer="1"]');
    if (spacer) {
      e.preventDefault();
      e.stopPropagation();
      window.parent.postMessage({ type: "eu-remove-spacer", id: spacer.getAttribute("data-eu-id") }, "*");
      return;
    }
    var section = e.target.closest('[data-eu-section="1"]');
    if (section && !e.target.closest("a")) {
      var rect = section.getBoundingClientRect();
      // Only trigger hide when clicking the top-right badge zone so normal browsing does not hide accidentally
      if (e.clientY <= rect.top + 30 && e.clientX >= rect.right - 260) {
        e.preventDefault();
        e.stopPropagation();
        window.parent.postMessage({ type: "eu-remove-section", id: section.getAttribute("data-eu-id") }, "*");
      }
    }
  }, true);
<\/script>`;

    if (/<\/body>/i.test(rawPreviewHtml)) {
      const idx = rawPreviewHtml.toLowerCase().lastIndexOf("</body>");
      return rawPreviewHtml.slice(0, idx) + highlightCss + "\n" + rawPreviewHtml.slice(idx);
    }
    return rawPreviewHtml + highlightCss;
  }

  function setIframeHtml(iframeKey, html) {
    const oldFrame = els[iframeKey];
    if (!oldFrame || !oldFrame.parentNode) return;
    const fresh = document.createElement("iframe");
    fresh.id = oldFrame.id;
    fresh.className = oldFrame.className;
    fresh.title = oldFrame.title;
    const sandboxAttr = oldFrame.getAttribute("sandbox");
    if (sandboxAttr !== null) fresh.setAttribute("sandbox", sandboxAttr);
    fresh.srcdoc = html || "";
    oldFrame.replaceWith(fresh);
    els[iframeKey] = fresh;
  }

  function updateMetricsAndPreview() {
    const a = state.analysis;
    if (!a) return;

    const opts = Object.assign({}, state.toggles, {
      excludedSpacers: state.excludedSpacers,
      excludedSections: state.excludedSections,
      base64CustomUrls: state.base64CustomUrls,
    });

    const cleanResult = applyTransformations(state.rawHtml, opts, false);
    const previewResult = applyTransformations(state.rawHtml, opts, true);

    state.lastSlimHtml = cleanResult.html;
    state.lastResult = cleanResult;

    const orig = a.originalBytes;
    const curr = cleanResult.bytes;
    const saved = Math.max(0, orig - curr);
    const savedPct = orig ? Math.round((saved / orig) * 100) : 0;

    // File Details Size Bar
    els.statCurrent.textContent = fmtKb(curr);

    const sizeBarPct = Math.min(100, (curr / GMAIL_CLIP_BYTES) * 100);
    els.kpiSizeBar.style.width = sizeBarPct.toFixed(1) + "%";
    els.kpiSizeBar.classList.remove("is-green", "is-canary", "is-danger");
    els.clipPill.classList.remove("is-safe", "is-warn", "is-danger");

    const diffBytes = curr - GMAIL_CLIP_BYTES;
    if (curr > GMAIL_CLIP_BYTES) {
      els.kpiSizeBar.classList.add("is-danger");
      els.clipPill.classList.add("is-danger");
      els.clipPill.textContent = "(+" + fmtKb(diffBytes) + " over)";
    } else if (curr >= WARN_BYTES) {
      els.kpiSizeBar.classList.add("is-canary");
      els.clipPill.classList.add("is-warn");
      els.clipPill.textContent = "(" + fmtKb(Math.abs(diffBytes)) + " buffer)";
    } else {
      els.kpiSizeBar.classList.add("is-green");
      els.clipPill.classList.add("is-safe");
      els.clipPill.textContent = "(" + fmtKb(Math.abs(diffBytes)) + " under)";
    }

    // Unsubscribe clip-line placement check
    const unsubMatch = cleanResult.html.toLowerCase().indexOf("unsubscribe");
    if (unsubMatch === -1) {
      els.unsubStatus.textContent = "No unsubscribe text detected";
    } else {
      const unsubByteOffset = byteSize(cleanResult.html.slice(0, unsubMatch));
      if (curr > GMAIL_CLIP_BYTES && unsubByteOffset > GMAIL_CLIP_BYTES) {
        els.unsubStatus.textContent = "Unsubscribe clipped at " + fmtKb(unsubByteOffset);
      } else {
        els.unsubStatus.textContent = "Unsubscribe safe at " + fmtKb(unsubByteOffset);
      }
    }

    // Remaining weight buckets for Advisor
    const afterAllSafeCode = applyTransformations(
      cleanResult.html,
      {
        pruneUnusedCss: true,
        stripComments: true,
        stripWhitespace: true,
        stripEspAttrs: true,
        compactInlineStyles: true,
      },
      false
    );
    const remainingCodeFat = Math.max(0, curr - afterAllSafeCode.bytes);

    const afterMsoToo = state.toggles.stripMsoComments
      ? afterAllSafeCode
      : applyTransformations(afterAllSafeCode.html, { stripMsoComments: true }, false);
    const remainingMso = state.toggles.stripMsoComments
      ? 0
      : Math.max(0, afterAllSafeCode.bytes - afterMsoToo.bytes);

    const remainingSpace = state.toggles.collapseAllSpacers
      ? 0
      : a.spacers
          .filter((sp) => !state.excludedSpacers.has(sp.id))
          .reduce((sum, sp) => sum + sp.bytes, 0);

    // Update Cream Email Advisor Hero Card
    renderAdvisorPanel(cleanResult, a, remainingCodeFat, remainingSpace, remainingMso);

    // Live Preview iframe (always mount fresh while visible so Chromium never blanks srcdoc after hidden toggle)
    state.lastPreviewHtml = buildPreviewHtml(previewResult.html);
    if (state.rightTab === "preview") {
      setIframeHtml("previewFrame", state.lastPreviewHtml);
    }

    // Update granular All Elements by Size panel & home counter
    renderElementsBreakdown(cleanResult, a);

    // Update Test It tab badges and live client simulation
    renderTestLab();
  }

  /* ---------- Gmail & Outlook Compatibility Simulator (Test It Tab) ---------- */

  const GMAIL_STYLE_LIMIT_BYTES = 16384; // 16 KB exact
  const GMAIL_HEADROOM_SAFE_BYTES = 87040; // 85 KB (leaves headroom for ESP tracking)

  function sliceByUtf8Bytes(str, maxBytes) {
    const encoder = new TextEncoder();
    const bytes = encoder.encode(str || "");
    if (bytes.length <= maxBytes) return { text: str || "", clipped: false };
    const decoder = new TextDecoder("utf-8", { fatal: false });
    let cut = decoder.decode(bytes.slice(0, maxBytes));
    const lastOpen = cut.lastIndexOf("<");
    const lastClose = cut.lastIndexOf(">");
    if (lastOpen > lastClose) {
      cut = cut.slice(0, lastOpen);
    }
    return { text: cut, clipped: true };
  }

  function runClientCompatibilityAudit(origHtml, cleanHtml) {
    const cleanBytes = byteSize(cleanHtml);
    const origBytes = byteSize(origHtml);
    const cleanDoc = parseHtmlDoc(cleanHtml);

    // --- Gmail checks ---
    const styleBlocks = [...cleanDoc.querySelectorAll("style")];
    const styleBytes = styleBlocks.reduce((sum, s) => sum + byteSize(s.textContent || ""), 0);
    const base64Count = (cleanHtml.match(/data:image\/[a-zA-Z0-9.+-]+;base64,/gi) || []).length;
    const svgCount = (cleanHtml.match(/<svg[\s>]/gi) || []).length;
    const blockedAssetCount = base64Count + svgCount;

    const gmailChecks = [];
    if (cleanBytes > GMAIL_CLIP_BYTES) {
      gmailChecks.push({
        status: "fail",
        title: "Clipped at 102 KB (" + fmtKb(cleanBytes) + ")",
        desc: "Gmail cuts off everything after byte 104,448 and hides your footer behind [Message clipped].",
        metric: "+" + fmtKb(cleanBytes - GMAIL_CLIP_BYTES) + " over",
        action: "apply-safe",
        actionLabel: "Apply Safe Cleanup",
      });
    } else if (cleanBytes > GMAIL_HEADROOM_SAFE_BYTES) {
      gmailChecks.push({
        status: "warn",
        title: "Tight ESP tracking headroom (" + fmtKb(cleanBytes) + ")",
        desc: "Under 102 KB now, but HubSpot, Klaviyo, or Brevo link tracking can add 5 to 20 KB on send.",
        metric: fmtKb(GMAIL_CLIP_BYTES - cleanBytes) + " buffer",
      });
    } else {
      gmailChecks.push({
        status: "pass",
        title: "Safe under Gmail's 102 KB clip limit",
        desc: "Plenty of headroom left for ESP click-tracking links and headers on send.",
        metric: fmtKb(cleanBytes),
      });
    }

    if (styleBytes > GMAIL_STYLE_LIMIT_BYTES) {
      gmailChecks.push({
        status: "fail",
        title: "Stylesheet exceeds Gmail's 16 KB <style> limit",
        desc: "Gmail drops the entire <style> block when it passes 16 KB, which breaks mobile stacking.",
        metric: fmtKb(styleBytes) + " / 16 KB",
        action: !state.toggles.pruneUnusedCss ? "prune-css" : null,
        actionLabel: "Remove unused CSS",
      });
    } else {
      gmailChecks.push({
        status: "pass",
        title: "<style> block fits inside Gmail's 16 KB limit",
        desc: "Gmail preserves your responsive @media rules and layout styling.",
        metric: fmtKb(styleBytes) + " / 16 KB",
      });
    }

    if (blockedAssetCount > 0) {
      gmailChecks.push({
        status: "warn",
        title: "Blocked inline graphics detected (" + blockedAssetCount + ")",
        desc: "Gmail strips inline <svg> tags and data:image base64 strings. Use hosted PNG or JPG links instead.",
        metric: blockedAssetCount + " blocked",
        action: base64Count > 0 && !state.toggles.replaceBase64 ? "replace-base64" : null,
        actionLabel: "Swap to hosted URL",
      });
    } else {
      gmailChecks.push({
        status: "pass",
        title: "No Gmail-blocked SVG or base64 graphics",
        desc: "All images use standard email-safe markup.",
        metric: "0 blocked",
      });
    }

    // --- Outlook (Windows Desktop Word Engine) deep checks ---
    const positiveMsoRe = /<!--\[if\s+(?!.*!mso)[^\]]*\bmso\b[^\]]*\]>[\s\S]*?<!\[endif\]-->/gi;
    const origMsoBlocks = (origHtml.match(positiveMsoRe) || []).length;
    const cleanMsoBlocks = (cleanHtml.match(positiveMsoRe) || []).length;
    const origVmlCount = (origHtml.match(/<v:[a-z]+/gi) || []).length;
    const cleanVmlCount = (cleanHtml.match(/<v:[a-z]+/gi) || []).length;

    // Parse post-MSO Outlook DOM so checks inspect what Outlook actually sees!
    const outlookParsedHtml = transpileVmlForOutlook(processMsoConditionalsForOutlook(cleanHtml));
    const outlookDoc = parseHtmlDoc(outlookParsedHtml);

    const realImgs = [...outlookDoc.querySelectorAll("img")].filter(isRealImage);
    const missingWidthImgs = realImgs.filter((img) => !img.getAttribute("width"));

    // Detect bare <a> padded buttons (Outlook ignores padding on <a>)
    const barePaddedAnchorButtons = detectBarePaddedAnchorButtons(outlookDoc);

    // Detect custom web fonts loaded without an MSO fallback (Times New Roman bug)
    const webFontsInfo = detectOutlookWebFontRisk(cleanHtml);

    // Detect CSS gradients / background-image without solid background-color fallback
    const bgRisk = detectOutlookBackgroundRisk(outlookDoc);

    // Detect display:none elements missing mso-hide:all (mobile blocks leaking into Outlook)
    const leakCount = detectOutlookDisplayNoneLeaks(outlookDoc).length;

    // Detect max-width containers without explicit HTML width (or ghost table)
    const unconstrainedMaxWidthCount = detectUnconstrainedMaxWidth(outlookDoc);

    const hasFlexOrGrid = /display\s*:\s*(inline-)?(flex|grid)/i.test(outlookParsedHtml);
    const hasRoundedOrShadow = /(border-radius|box-shadow)\s*:/i.test(outlookParsedHtml);

    const outlookChecks = [];
    if (origMsoBlocks > 0 && cleanMsoBlocks < origMsoBlocks) {
      const removedCount = origMsoBlocks - cleanMsoBlocks;
      const vmlNote =
        origVmlCount > cleanVmlCount
          ? " (including " + (origVmlCount - cleanVmlCount) + " VML button/shape tag(s))"
          : "";
      outlookChecks.push({
        status: "fail",
        title: "Outlook fallback blocks were removed",
        desc:
          "Removed " +
          removedCount +
          " of " +
          origMsoBlocks +
          " Windows Outlook fallback block(s)" +
          vmlNote +
          ". Fine for Gmail/iPhone; restore for B2B corporate Outlook.",
        metric: cleanMsoBlocks + " / " + origMsoBlocks + " kept",
        action: "restore-mso",
        actionLabel: "Restore Outlook code",
      });
    } else if (origMsoBlocks > 0) {
      outlookChecks.push({
        status: "pass",
        title: "All Windows Outlook fallbacks preserved",
        desc:
          "All " +
          origMsoBlocks +
          " MSO conditional block(s)" +
          (origVmlCount > 0 ? " and " + origVmlCount + " VML tag(s)" : "") +
          " stayed untouched after your cuts.",
        metric: origMsoBlocks + " intact",
      });
    } else {
      outlookChecks.push({
        status: "pass",
        title: "No legacy MSO fallbacks removed",
        desc: "Your original email did not contain Windows Outlook conditional tables.",
        metric: "0 MSO blocks",
      });
    }

    if (barePaddedAnchorButtons.length > 0) {
      outlookChecks.push({
        status: "warn",
        title: barePaddedAnchorButtons.length + " button(s) lose padding in Classic Outlook",
        desc: "Word's engine ignores padding on <a> links. Wrap CTA padding on a <td> cell or use a VML <v:roundrect> button.",
        metric: barePaddedAnchorButtons.length + " collapsed",
      });
    }

    if (blockedAssetCount > 0) {
      outlookChecks.push({
        status: "warn",
        title: "Blocked SVG or base64 graphics (" + blockedAssetCount + ")",
        desc: "Classic Windows Outlook blocks inline <svg> and data:image strings. Host them as PNG or JPG URLs.",
        metric: blockedAssetCount + " blocked",
        action: base64Count > 0 && !state.toggles.replaceBase64 ? "replace-base64" : null,
        actionLabel: "Swap to hosted URL",
      });
    }

    if (missingWidthImgs.length > 0) {
      outlookChecks.push({
        status: "fail",
        title: missingWidthImgs.length + " image(s) missing HTML width attribute",
        desc: 'Classic Outlook ignores CSS max-width and renders images at full raw resolution. Add width="..." on each <img>.',
        metric: missingWidthImgs.length + " missing",
      });
    } else {
      outlookChecks.push({
        status: "pass",
        title: "All images have explicit HTML width",
        desc: "Images will stay locked to their designed width in Windows Desktop Outlook.",
        metric: realImgs.length + " checked",
      });
    }

    if (webFontsInfo.timesNewRomanRisk) {
      outlookChecks.push({
        status: "warn",
        title: "Times New Roman font fallback risk (" + webFontsInfo.fonts.slice(0, 2).join(", ") + ")",
        desc: "Custom web font loaded without an <!--[if mso]> fallback rule. Classic Outlook often defaults to Times New Roman.",
        metric: "No MSO font",
      });
    }

    if (bgRisk.missingFallback > 0) {
      outlookChecks.push({
        status: "fail",
        title: bgRisk.missingFallback + " CSS gradient or background-image missing solid fallback",
        desc: "Classic Outlook strips CSS gradients and background-image. Add a solid background-color so text stays readable.",
        metric: bgRisk.missingFallback + " unguarded",
      });
    } else if (bgRisk.total > 0) {
      outlookChecks.push({
        status: "pass",
        title: "Background images fall back to solid color",
        desc: "Classic Outlook ignores CSS gradients/background-image and shows your solid fallback color.",
        metric: bgRisk.total + " guarded",
      });
    }

    if (leakCount > 0) {
      outlookChecks.push({
        status: "warn",
        title: leakCount + " hidden element(s) leak into Outlook",
        desc: "Classic Outlook ignores display:none unless mso-hide:all is also set on the element.",
        metric: leakCount + " leaked",
      });
    }

    if (unconstrainedMaxWidthCount > 0) {
      outlookChecks.push({
        status: "warn",
        title: "Container relies on max-width without Outlook ghost table",
        desc: 'Classic Outlook ignores CSS max-width. Wrap in <!--[if mso]><table width="600"> or set width="600" on the table.',
        metric: unconstrainedMaxWidthCount + " wide",
      });
    }

    if (hasFlexOrGrid) {
      outlookChecks.push({
        status: "fail",
        title: "Flexbox or CSS Grid detected",
        desc: "Classic Windows Outlook ignores flexbox and grid, stacking columns vertically. Use HTML tables instead.",
        metric: "Flex / Grid",
      });
    } else if (
      barePaddedAnchorButtons.length === 0 &&
      unconstrainedMaxWidthCount === 0 &&
      bgRisk.missingFallback === 0
    ) {
      outlookChecks.push({
        status: "pass",
        title: hasRoundedOrShadow ? "Table-safe layout (corners degrade cleanly)" : "Word-engine safe CSS detected",
        desc: hasRoundedOrShadow
          ? "Classic Outlook renders square corners and skips shadows while keeping your layout intact."
          : "No unsupported flexbox, grid, or fragile CSS properties found.",
        metric: "Word-safe",
      });
    }

    const worstOf = (arr) =>
      arr.some((c) => c.status === "fail")
        ? "fail"
        : arr.some((c) => c.status === "warn")
        ? "warn"
        : "pass";

    return {
      origBytes,
      cleanBytes,
      styleBytes,
      webFontsInfo,
      gmailChecks,
      outlookChecks,
      gmailStatus: worstOf(gmailChecks),
      outlookStatus: worstOf(outlookChecks),
    };
  }

  /* ---------- Classic Windows Outlook (Word Engine) Helpers & Transpiler ---------- */

  function processMsoConditionalsForOutlook(html) {
    let out = html || "";
    // 1. Hide non-MSO blocks without ever crossing </head> or <body (protects against unclosed <head> conditionals)
    out = out.replace(
      /<!--\[if\s+!mso[^\]]*\]>(?:<!--\s*-->|<!-->)?(?:(?!(?:<\/head>|<body\b))[\s\S])*?(?:<!--)?<!\[endif\]-->/gi,
      ""
    );
    // 2. Unwrap positive Outlook MSO conditional blocks (MSO 9+ / Outlook 2007-2021)
    out = out.replace(
      /<!--\[if\s+(?!.*!mso)(?!.*\blte?\s+mso\s+[0-8]\b)[^\]]*\bmso\b[^\]]*\]>([\s\S]*?)<!\[endif\]-->/gi,
      "$1"
    );
    // 3. Strip Office XML settings blocks (<xml><o:OfficeDocumentSettings>...</xml>) so DPI numbers do not render as text
    out = out.replace(/<xml\b[\s\S]*?<\/xml>/gi, "");
    return out;
  }

  function parseHtmlAttrs(attrStr) {
    const attrs = {};
    const re = /([a-zA-Z0-9_:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
    let m;
    while ((m = re.exec(attrStr || "")) !== null) {
      attrs[m[1].toLowerCase()] = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4] || "";
    }
    return attrs;
  }

  function transpileVmlForOutlook(html) {
    return (html || "").replace(
      /<v:(roundrect|rect)\b([^>]*)>([\s\S]*?)<\/v:\1>/gi,
      (_, shape, attrStr, inner) => {
        const attrs = parseHtmlAttrs(attrStr);
        const st = attrs.style || "";
        const wMatch = st.match(/(?:^|;)\s*width\s*:\s*([^;]+)/i);
        const hMatch = st.match(/(?:^|;)\s*height\s*:\s*([^;]+)/i);
        const widthVal = wMatch ? wMatch[1].trim() : "auto";
        const heightVal = hMatch ? hMatch[1].trim() : "42px";
        const heightPx = parsePx(heightVal) || 42;

        // Check inner <v:fill> / <v:stroke> overrides
        const fillTag = inner.match(/<v:fill\b([^>]*)\/?>/i);
        const fillAttrs = fillTag ? parseHtmlAttrs(fillTag[1]) : {};
        const strokeTag = inner.match(/<v:stroke\b([^>]*)\/?>/i);
        const strokeAttrs = strokeTag ? parseHtmlAttrs(strokeTag[1]) : {};

        const isFilled = (attrs.filled || "").toLowerCase() !== "f" && (attrs.filled || "").toLowerCase() !== "false";
        const isStroked = (attrs.stroked || "").toLowerCase() !== "f" && (attrs.stroked || "").toLowerCase() !== "false";

        const bg = isFilled ? fillAttrs.color || attrs.fillcolor || "#228B22" : "transparent";
        const strokeCol = strokeAttrs.color || attrs.strokecolor || "";
        const borderCss = isStroked && strokeCol ? "1px solid " + strokeCol : "none";

        let radiusPx = 0;
        if (shape.toLowerCase() === "roundrect") {
          const arcRaw = attrs.arcsize || "12%";
          const arcNum = parseFloat(arcRaw);
          if (!isNaN(arcNum)) {
            radiusPx = arcRaw.includes("%") ? Math.round((arcNum / 100) * heightPx) : Math.round(arcNum * heightPx);
          } else {
            radiusPx = 6;
          }
        }

        const cleanedInner = inner
          .replace(/<w:anchorlock\b[^>]*\/?>/gi, "")
          .replace(/<\/w:anchorlock>/gi, "")
          .replace(/<v:fill\b[^>]*\/?>/gi, "")
          .replace(/<v:stroke\b[^>]*\/?>/gi, "")
          .replace(/<\/?v:textbox\b[^>]*>/gi, "")
          .trim();

        const contentHtml = attrs.href
          ? `<a href="${escapeHtml(attrs.href)}" data-eu-vml="1" style="display:block;width:100%;text-decoration:none;color:inherit;">${cleanedInner}</a>`
          : cleanedInner;

        return (
          `<table role="presentation" cellpadding="0" cellspacing="0" border="0" data-eu-vml="1" ` +
          `style="display:inline-table;border-collapse:separate;width:${escapeHtml(widthVal)};margin:0;">` +
          `<tr><td align="center" valign="middle" data-eu-vml="1" ` +
          `style="height:${escapeHtml(heightVal)};width:${escapeHtml(widthVal)};background-color:${escapeHtml(bg)};border:${escapeHtml(borderCss)};border-radius:${radiusPx}px;padding:0 12px;">` +
          `${contentHtml}</td></tr></table>`
        );
      }
    );
  }

  function stripOutlookUnsupportedCssAtRules(cssText) {
    const out = [];
    let i = 0;
    const len = (cssText || "").length;
    while (i < len) {
      if (cssText[i] === "@") {
        const rest = cssText.slice(i);
        const isDroppedAt = /^@(media|supports|font-face|keyframes|-webkit-keyframes|import)\b/i.test(rest);
        if (isDroppedAt) {
          const braceIdx = cssText.indexOf("{", i);
          const semiIdx = cssText.indexOf(";", i);
          if (semiIdx !== -1 && (braceIdx === -1 || semiIdx < braceIdx)) {
            i = semiIdx + 1;
            continue;
          }
          if (braceIdx !== -1) {
            let depth = 1;
            let j = braceIdx + 1;
            while (j < len && depth > 0) {
              if (cssText[j] === "{") depth++;
              else if (cssText[j] === "}") depth--;
              j++;
            }
            i = j;
            continue;
          }
        }
      }
      out.push(cssText[i]);
      i++;
    }
    return out.join("");
  }

  function detectOutlookWebFontRisk(html) {
    const fonts = [];
    const linkMatches = (html || "").matchAll(/fonts\.googleapis\.com\/css2?\?[^"'\s>]+/gi);
    for (const m of linkMatches) {
      const famMatches = m[0].matchAll(/family=([^&:]+)/gi);
      for (const fm of famMatches) {
        const name = decodeURIComponent(fm[1].replace(/\+/g, " ")).trim();
        if (name && !fonts.includes(name)) fonts.push(name);
      }
    }
    const ffMatches = (html || "").matchAll(/@font-face\s*\{[^}]*font-family\s*:\s*["']?([^;"'}]+)/gi);
    for (const m of ffMatches) {
      const name = m[1].trim();
      if (name && !fonts.includes(name)) fonts.push(name);
    }

    const msoBlocks = (html || "").match(/<!--\[if\s+(?!.*!mso)[^\]]*mso[^\]]*\]>[\s\S]*?<!\[endif\]-->/gi) || [];
    const hasMsoFontGuard = msoBlocks.some((b) => /font-family\s*:/i.test(b));

    return {
      fonts,
      hasMsoFontGuard,
      timesNewRomanRisk: fonts.length > 0 && !hasMsoFontGuard,
    };
  }

  function detectBarePaddedAnchorButtons(doc) {
    // Collect class selectors in <style> that assign both background and >= 6px padding
    const paddedButtonClasses = new Set();
    doc.querySelectorAll("style").forEach((s) => {
      const css = stripOutlookUnsupportedCssAtRules(s.textContent || "");
      const ruleRe = /([^{}]+)\{([^{}]+)\}/g;
      let m;
      while ((m = ruleRe.exec(css)) !== null) {
        const sel = m[1];
        const body = m[2];
        const hasBg = /background(-color)?\s*:\s*(?!transparent|none)/i.test(body);
        const padMatch = body.match(/padding(?:-(?:top|bottom|left|right))?\s*:\s*(\d+)px/i);
        const hasPad = padMatch && parseInt(padMatch[1], 10) >= 6;
        const borderMatch = body.match(/border(?:-(?:top|bottom))?\s*:\s*(\d+)px/i);
        const hasBorderTrick = borderMatch && parseInt(borderMatch[1], 10) >= 6;
        if (hasBg && hasPad && !hasBorderTrick) {
          const clsMatches = sel.matchAll(/\.([a-zA-Z0-9_-]+)/g);
          for (const cm of clsMatches) paddedButtonClasses.add(cm[1]);
        }
      }
    });

    const broken = [];
    doc.querySelectorAll("a").forEach((a) => {
      if (a.getAttribute("data-eu-vml") === "1" || a.closest('[data-eu-vml="1"]')) return;
      const st = a.getAttribute("style") || "";
      const inlineBg = /background(-color)?\s*:\s*(?!transparent|none)/i.test(st);
      const inlinePadM = st.match(/padding(?:-(?:top|bottom|left|right))?\s*:\s*(\d+)px/i);
      const inlinePad = inlinePadM && parseInt(inlinePadM[1], 10) >= 6;
      const borderM = st.match(/border(?:-(?:top|bottom))?\s*:\s*(\d+)px/i);
      const hasBorderTrick = borderM && parseInt(borderM[1], 10) >= 6;

      const classList = [...a.classList];
      const viaClass = classList.some((c) => paddedButtonClasses.has(c));

      if (((inlineBg && inlinePad) || viaClass) && !hasBorderTrick) {
        // Check if parent TD already provides the button background + padding (bulletproof table button)
        const td = a.closest("td");
        const tdSt = td ? td.getAttribute("style") || "" : "";
        const tdHasBg = td && (Boolean(td.getAttribute("bgcolor")) || /background(-color)?\s*:\s*(?!transparent|none|#fff\b|#ffffff\b)/i.test(tdSt));
        const tdPadM = tdSt.match(/padding(?:-(?:top|bottom))?\s*:\s*(\d+)px/i);
        const tdHasPad = tdPadM && parseInt(tdPadM[1], 10) >= 6;
        if (!(tdHasBg && tdHasPad)) {
          broken.push(a);
        }
      }
    });
    return broken;
  }

  function detectOutlookBackgroundRisk(doc) {
    let total = 0;
    let missingFallback = 0;
    doc.querySelectorAll("[style]").forEach((el) => {
      const st = el.getAttribute("style") || "";
      const hasBgImg = /background-image\s*:\s*(?!none)/i.test(st) || /(?:linear|radial)-gradient\s*\(/i.test(st);
      if (!hasBgImg) return;
      total++;
      const hasSolidFallback =
        Boolean(el.getAttribute("bgcolor")) ||
        /background-color\s*:\s*(?!transparent|none)/i.test(st);
      if (!hasSolidFallback) missingFallback++;
    });
    return { total, missingFallback };
  }

  function detectOutlookDisplayNoneLeaks(doc) {
    const leaks = [];
    if (!doc.body) return leaks;
    doc.body.querySelectorAll("[style]").forEach((el) => {
      const st = (el.getAttribute("style") || "").toLowerCase().replace(/\s+/g, "");
      if (!st.includes("display:none")) return;
      if (st.includes("mso-hide:all")) return;
      if (st.includes("max-height:0") || st.includes("font-size:0")) return;
      leaks.push(el);
    });
    return leaks;
  }

  function detectUnconstrainedMaxWidth(doc) {
    let count = 0;
    if (!doc.body) return 0;
    doc.body.querySelectorAll("div, table").forEach((el) => {
      const st = el.getAttribute("style") || "";
      if (!/max-width\s*:\s*\d+px/i.test(st)) return;
      if (el.tagName === "TABLE" && el.getAttribute("width") && !/%/.test(el.getAttribute("width"))) {
        return; // Explicit pixel HTML width constrains Outlook
      }
      // Check if an ancestor table has an explicit pixel width (e.g. unwrapped MSO ghost table)
      let anc = el.parentElement;
      while (anc) {
        if (anc.tagName === "TABLE" && anc.getAttribute("width") && /^\d+(px)?$/i.test(anc.getAttribute("width").trim())) {
          return;
        }
        anc = anc.parentElement;
      }
      count++;
    });
    return count;
  }

  function buildGmailSimulatedHtml(cleanHtml, audit) {
    // 1. Real Gmail order: enforce exact 102 KB (104,448 byte) raw HTML clip line FIRST
    // (because <style> and base64 bytes DO count toward Gmail's 102 KB clip cutoff!)
    const sliced = sliceByUtf8Bytes(cleanHtml || "", GMAIL_CLIP_BYTES);
    let html = sliced.text;

    // 2. Gmail drops <style> blocks when total <style> exceeds 16 KB
    const droppedStyle = audit.styleBytes > GMAIL_STYLE_LIMIT_BYTES;
    if (droppedStyle) {
      html = html.replace(/<style\b[\s\S]*?<\/style>/gi, "");
      // Also strip a truncated unclosed <style> if the 102 KB cut landed inside <head><style>
      html = html.replace(/<style\b[\s\S]*$/i, "");
    }

    // 3. Gmail strips inline <svg> and data:image base64
    html = html.replace(
      /<svg\b[\s\S]*?<\/svg>/gi,
      '<span style="display:inline-block;padding:6px 10px;border:1px dashed #DF4B4B;border-radius:6px;background:#FDECEC;color:#B92C2C;font-family:Arial,sans-serif;font-size:11px;">[SVG blocked by Gmail]</span>'
    );
    html = html.replace(
      /(<img\b[^>]*?src\s*=\s*["'])data:image\/[^"']+(["'][^>]*>)/gi,
      '<span style="display:inline-block;padding:8px 12px;border:1px dashed #DF4B4B;border-radius:6px;background:#FDECEC;color:#B92C2C;font-family:Arial,sans-serif;font-size:11px;">[Base64 image blocked by Gmail]</span>'
    );

    const clipBannerHtml =
      '<div style="clear:both;margin:24px auto 16px auto;max-width:600px;padding:14px 16px;border-top:1px solid #DADCE0;background:#F8F9FA;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#5F6368;">' +
      '<span style="font-weight:700;color:#B92C2C;">[Message clipped]</span> &nbsp;' +
      '<span style="color:#1A73E8;text-decoration:underline;">View entire message</span>' +
      '<div style="margin-top:4px;font-size:11.5px;color:#6B7280;">Gmail stopped rendering right here at byte 104,448 (102 KB). Everything below this line is hidden.</div>' +
      "</div>";

    if (sliced.clipped) {
      // If even <body had not started yet (huge <head>), show a clear clipped shell
      if (!/<body\b/i.test(sliced.text)) {
        return (
          '<!DOCTYPE html><html><body style="margin:0;padding:28px;font-family:Arial,sans-serif;background:#FFFFFF;color:#1A2B1E;">' +
          clipBannerHtml +
          "</body></html>"
        );
      }
      // Parse through DOMParser to auto-close any truncated <table>/<tr>/<td> tags cleanly before appending the clip banner
      const clippedDoc = parseHtmlDoc(html);
      if (clippedDoc.body) {
        clippedDoc.body.insertAdjacentHTML("beforeend", clipBannerHtml);
      }
      return serializeDoc(clippedDoc, cleanHtml || "");
    }

    return html;
  }

  function buildOutlookSimulatedHtml(cleanHtml, audit) {
    // 1. Real Outlook conditional comments: hide !mso, unwrap positive MSO blocks
    let html = processMsoConditionalsForOutlook(cleanHtml || "");

    // 2. Transpile VML <v:roundrect> and <v:rect> into faithful HTML equivalents
    html = transpileVmlForOutlook(html);

    // 3. Strip external webfont <link rel="stylesheet"> tags
    html = html.replace(/<link\b[^>]*rel\s*=\s*["']stylesheet["'][^>]*>/gi, "");

    // 4. Block inline <svg> and data:image base64 images (classic Outlook rejects both)
    html = html.replace(
      /<svg\b[\s\S]*?<\/svg>/gi,
      '<span style="display:inline-block;padding:4px 8px;border:1px solid #C8C8C8;background:#F5F5F5;color:#B92C2C;font-family:Arial,sans-serif;font-size:11px;">[X] SVG blocked in Outlook</span>'
    );
    html = html.replace(
      /<img\b([^>]*?)src\s*=\s*["']data:image\/[^"']+["']([^>]*)>/gi,
      '<span style="display:inline-block;padding:4px 8px;border:1px solid #C8C8C8;background:#F5F5F5;color:#B92C2C;font-family:Arial,sans-serif;font-size:11px;vertical-align:middle;">[X] Base64 image blocked in Outlook</span>'
    );

    // 5. Parse into DOM so we can accurately apply Word-engine CSS & leak rules
    const doc = parseHtmlDoc(html);

    // 5a. Strip @media, @font-face, @import, @supports inside <style> blocks
    doc.querySelectorAll("style").forEach((styleEl) => {
      styleEl.textContent = stripOutlookUnsupportedCssAtRules(styleEl.textContent || "");
    });

    // 5b. Strip CSS gradients & background-image on inline styles (preserving any solid background-color)
    doc.querySelectorAll("[style]").forEach((el) => {
      if (el.getAttribute("data-eu-vml") === "1") return;
      let st = el.getAttribute("style") || "";
      st = st.replace(/background-image\s*:\s*[^;]+;?/gi, "");
      st = st.replace(/background\s*:\s*[^;]*(?:linear-gradient|radial-gradient|url\()[^;]*;?/gi, "");
      el.setAttribute("style", st);
    });

    // 5c. Simulate Times New Roman fallback bug when web fonts are declared without MSO font guard
    const webFonts = audit && audit.webFontsInfo;
    if (webFonts && webFonts.timesNewRomanRisk && webFonts.fonts.length > 0) {
      const fontRe = new RegExp(
        webFonts.fonts.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"),
        "i"
      );
      doc.querySelectorAll("[style]").forEach((el) => {
        const st = el.getAttribute("style") || "";
        if (/font-family\s*:/i.test(st) && fontRe.test(st)) {
          el.setAttribute(
            "style",
            st.replace(/font-family\s*:\s*[^;]+/gi, "font-family: 'Times New Roman', Times, serif")
          );
        }
      });
      doc.querySelectorAll("style").forEach((styleEl) => {
        const css = styleEl.textContent || "";
        if (fontRe.test(css)) {
          styleEl.textContent = css.replace(
            /font-family\s*:\s*[^;{}]+/gi,
            (match) => (fontRe.test(match) ? "font-family: 'Times New Roman', Times, serif" : match)
          );
        }
      });
    }

    // 5d. Reveal display:none blocks missing mso-hide:all (classic Outlook leak!)
    detectOutlookDisplayNoneLeaks(doc).forEach((el) => {
      el.setAttribute("data-eu-outlook-leak", "1");
    });

    // 5e. Inject Word-engine stylesheet
    const wordEngineCss = `
<style id="__eu_outlook_sim__">
  *:not([data-eu-vml="1"]) {
    border-radius: 0 !important;
    box-shadow: none !important;
    text-shadow: none !important;
    opacity: 1 !important;
    transform: none !important;
    filter: none !important;
    float: none !important;
    position: static !important;
  }
  table:not([data-eu-vml="1"]), td:not([data-eu-vml="1"]), th, div, section, header, footer, main, p {
    background-image: none !important;
  }
  div, section, main, header, footer {
    max-width: none !important;
    min-width: 0 !important;
  }
  table:not([width]):not([data-eu-vml="1"]) {
    max-width: none !important;
  }
  a:not([data-eu-vml="1"]) {
    padding: 0 !important;
    margin: 0 !important;
  }
  [style*="display:flex"], [style*="display: flex"],
  [style*="display:inline-flex"], [style*="display: inline-flex"],
  [style*="display:grid"], [style*="display: grid"],
  div[style*="inline-block"], section[style*="inline-block"] {
    display: block !important;
  }
  img:not([width]) {
    width: auto !important;
    max-width: none !important;
    outline: 2px dashed #D97706 !important;
    outline-offset: 2px !important;
  }
  [data-eu-outlook-leak="1"] {
    display: block !important;
    outline: 1.5px dashed #D97706 !important;
    outline-offset: 2px !important;
    position: relative !important;
  }
  [data-eu-outlook-leak="1"]::before {
    content: "Leaked in Outlook (missing mso-hide:all)";
    display: inline-block;
    background: #FCEEA7;
    color: #5C4708;
    font-family: Arial, sans-serif;
    font-size: 10px;
    font-weight: 700;
    padding: 2px 7px;
    margin-bottom: 4px;
  }
</style>`;

    let serialized = serializeDoc(doc, cleanHtml || "");
    if (serialized.includes("</head>")) {
      return serialized.replace("</head>", wordEngineCss + "\n</head>");
    }
    return wordEngineCss + serialized;
  }

  function renderChecksRows(checks) {
    return checks
      .map((c) => {
        const icon = c.status === "pass" ? "&#10003;" : c.status === "warn" ? "!" : "&times;";
        const fixBtn = c.action
          ? `<button type="button" class="check-fix-btn" data-test-fix="${c.action}">${escapeHtml(c.actionLabel)}</button>`
          : "";
        return (
          `<div class="check-row">` +
          `<div class="check-row-left">` +
          `<span class="check-icon is-${c.status}" aria-hidden="true">${icon}</span>` +
          `<div>` +
          `<span class="check-title">${escapeHtml(c.title)}</span>` +
          `<span class="check-desc">${escapeHtml(c.desc)}</span>` +
          `</div>` +
          `</div>` +
          `<div class="check-row-right">` +
          (c.metric ? `<span class="check-metric">${escapeHtml(c.metric)}</span>` : "") +
          fixBtn +
          `</div>` +
          `</div>`
        );
      })
      .join("");
  }

  function setStatusBadge(el, status, labels) {
    if (!el) return;
    el.classList.remove("is-warn", "is-fail", "is-neutral");
    if (status === "fail") {
      el.classList.add("is-fail");
      el.textContent = labels.fail;
    } else if (status === "warn") {
      el.classList.add("is-warn");
      el.textContent = labels.warn;
    } else {
      el.textContent = labels.pass;
    }
  }

  function buildCompareFrameHtml(rawHtml, scaled) {
    const html = rawHtml || "";
    if (!scaled) return html;
    const fitCss =
      '<style id="__eu_compare_fit__">html { zoom: 0.61; } body { overflow-x: hidden; }</style>';
    if (/<\/head>/i.test(html)) {
      return html.replace(/<\/head>/i, fitCss + "\n</head>");
    }
    return fitCss + html;
  }

  function renderTestLab() {
    if (!state.analysis || !state.lastSlimHtml) return;
    const audit = runClientCompatibilityAudit(state.rawHtml, state.lastSlimHtml);

    // Update top-bar "Test it" status dot even while user is in preview mode
    const overallStatus =
      audit.gmailStatus === "fail" || audit.outlookStatus === "fail"
        ? "fail"
        : audit.gmailStatus === "warn" || audit.outlookStatus === "warn"
        ? "warn"
        : "pass";
    els.testItDot.classList.remove("is-warn", "is-fail");
    if (overallStatus === "fail") els.testItDot.classList.add("is-fail");
    else if (overallStatus === "warn") els.testItDot.classList.add("is-warn");

    setStatusBadge(els.badgeTestGmail, audit.gmailStatus, {
      pass: "Pass",
      warn: audit.cleanBytes > GMAIL_HEADROOM_SAFE_BYTES ? "Tight" : "Review",
      fail: "Clipped",
    });
    setStatusBadge(els.badgeTestOutlook, audit.outlookStatus, {
      pass: "Safe",
      warn: "Review",
      fail: "Issue",
    });

    const savedBytes = Math.max(0, audit.origBytes - audit.cleanBytes);
    els.badgeTestCompare.textContent = savedBytes > 0 ? "-" + fmtKb(savedBytes) : "No cuts";

    if (state.rightTab !== "test") return;

    document.querySelectorAll("[data-test-mode]").forEach((btn) => {
      const isAct = btn.getAttribute("data-test-mode") === state.testMode;
      btn.classList.toggle("is-active", isAct);
      btn.setAttribute("aria-selected", isAct ? "true" : "false");
    });

    if (state.testMode === "gmail") {
      els.testSingleWrap.hidden = false;
      els.testCompareWrap.hidden = true;
      els.testChecksCard.innerHTML = renderChecksRows(audit.gmailChecks);
      els.testPreviewLabel.textContent = "Gmail Web Simulation";
      els.testPreviewNote.textContent =
        audit.cleanBytes > GMAIL_CLIP_BYTES
          ? "Clipped live at 102 KB (scroll down to see the cut)"
          : "Full email renders cleanly under 102 KB";
      setIframeHtml("testClientFrame", buildGmailSimulatedHtml(state.lastSlimHtml, audit));
    } else if (state.testMode === "outlook") {
      els.testSingleWrap.hidden = false;
      els.testCompareWrap.hidden = true;
      els.testChecksCard.innerHTML = renderChecksRows(audit.outlookChecks);
      els.testPreviewLabel.textContent = "Classic Windows Outlook (Word Engine)";
      els.testPreviewNote.textContent = "Runs MSO comments & VML, strips @media/gradients/<a> padding, and blocks SVG/base64";
      setIframeHtml("testClientFrame", buildOutlookSimulatedHtml(state.lastSlimHtml, audit));
    } else {
      els.testSingleWrap.hidden = true;
      els.testCompareWrap.hidden = false;

      const wordsLost = Math.max(0, state.analysis.originalWords - (state.lastResult ? state.lastResult.words : 0));
      const pctSaved = audit.origBytes ? Math.round((savedBytes / audit.origBytes) * 100) : 0;
      const stats = (state.lastResult && state.lastResult.stats) || {};
      const diffChecks = [
        {
          status: savedBytes > 0 ? "pass" : "warn",
          title: savedBytes > 0 ? "Weight trimmed by " + fmtKb(savedBytes) + " (-" + pctSaved + "%)" : "No cuts applied yet",
          desc:
            savedBytes > 0
              ? "Compare Original on the left against After your cuts on the right to verify nothing shifted."
              : "Apply Safe Cleanup or remove blank gaps on the left, then compare side by side.",
          metric: fmtKb(audit.origBytes) + " -> " + fmtKb(audit.cleanBytes),
        },
        {
          status: wordsLost === 0 ? "pass" : "warn",
          title: wordsLost === 0 ? "100% of visible copy intact (0 words lost)" : wordsLost + " visible word(s) hidden",
          desc:
            wordsLost === 0
              ? "Every headline, paragraph, button label, and footer word matches the original."
              : "You hid " + (stats.removedSectionCount || 0) + " content section(s) from the export.",
          metric: (state.lastResult ? state.lastResult.words : 0) + " words",
        },
      ];
      els.testChecksCard.innerHTML = renderChecksRows(diffChecks);
      els.compareOrigMeta.textContent = fmtKb(audit.origBytes);
      els.compareCleanMeta.textContent =
        fmtKb(audit.cleanBytes) + (savedBytes > 0 ? " (-" + pctSaved + "%)" : "");

      const isFlip = state.compareMode === "flip";
      els.btnCompareSplit.classList.toggle("is-active", !isFlip);
      els.btnCompareFlip.classList.toggle("is-active", isFlip);
      els.compareFlipPicker.hidden = !isFlip;
      els.testCompareGrid.classList.toggle("is-flip", isFlip);
      els.btnFlipOrig.classList.toggle("is-active", state.flipSide === "orig");
      els.btnFlipClean.classList.toggle("is-active", state.flipSide === "clean");

      els.compareColOrig.hidden = isFlip && state.flipSide !== "orig";
      els.compareColClean.hidden = isFlip && state.flipSide !== "clean";

      if (!els.compareColOrig.hidden) {
        setIframeHtml("testCompareOrig", buildCompareFrameHtml(state.rawHtml, !isFlip));
      }
      if (!els.compareColClean.hidden) {
        setIframeHtml("testCompareClean", buildCompareFrameHtml(state.lastSlimHtml, !isFlip));
      }
    }
  }

  function setRightTab(tab) {
    state.rightTab = tab;
    const isTest = tab === "test";
    els.iframeStage.hidden = isTest;
    els.testStage.hidden = !isTest;
    els.gapToggleWrap.hidden = isTest;
    els.btnTestIt.classList.toggle("is-active", isTest);
    els.btnTestIt.setAttribute("aria-pressed", isTest ? "true" : "false");

    if (isTest) {
      els.viewDesktop.classList.remove("is-active");
      els.viewMobile.classList.remove("is-active");
      renderTestLab();
    } else {
      els.viewDesktop.classList.toggle("is-active", state.viewport === "desktop");
      els.viewMobile.classList.toggle("is-active", state.viewport === "mobile");
      if (state.lastPreviewHtml) {
        setIframeHtml("previewFrame", state.lastPreviewHtml);
      }
    }
  }

  function renderUnifiedHierarchy(a) {
    const entries = [];

    // 1. Invisible Clutter items (>= 50 bytes)
    const clutterSpecs = [
      {
        key: "pruneUnusedCss",
        label: "Unused styling code",
        bytes: Math.max(0, a.savings.pruneUnusedCss),
        barCls: "is-code",
        pillCls: "is-safe",
        pillText: "100% Safe",
        sub: "Invisible CSS rules left by builder",
      },
      {
        key: "stripMsoComments",
        label: "Old Windows Outlook backup code",
        bytes: Math.max(0, a.savings.stripMsoComments),
        barCls: "is-mso",
        pillCls: "is-mso",
        pillText: "B2C Safe · Keep for B2B",
        sub: "Desktop Outlook fallback blocks",
      },
      {
        key: "stripComments",
        label: "Hidden builder notes",
        bytes: Math.max(0, a.savings.stripComments),
        barCls: "is-code",
        pillCls: "is-safe",
        pillText: "100% Safe",
        sub: "Invisible HTML comments",
      },
      {
        key: "stripWhitespace",
        label: "Blank lines & indentation in code",
        bytes: Math.max(0, a.savings.stripWhitespace),
        barCls: "is-code",
        pillCls: "is-safe",
        pillText: "100% Safe",
        sub: "Formatting whitespace only",
      },
      {
        key: "stripEspAttrs",
        label: "Leftover editor tags",
        bytes: Math.max(0, a.savings.stripEspAttrs),
        barCls: "is-code",
        pillCls: "is-safe",
        pillText: "100% Safe",
        sub: "Internal drag-and-drop attributes",
      },
      {
        key: "compactInlineStyles",
        label: "Redundant inline CSS styles",
        bytes: Math.max(0, a.savings.compactInlineStyles),
        barCls: "is-code",
        pillCls: "is-safe",
        pillText: "100% Safe",
        sub: "Compacts repeated inline rules across buttons, links & text",
      },
    ];

    clutterSpecs.forEach((c) => {
      if (c.bytes >= 50) {
        entries.push({
          kind: "toggle",
          key: c.key,
          label: c.label,
          bytes: c.bytes,
          barCls: c.barCls,
          pillCls: c.pillCls,
          pillText: c.pillText,
          sub: c.sub,
          removed: Boolean(state.toggles[c.key]),
        });
      }
    });

    // 2. Pasted Base64 images (if any)
    if (a.base64Count > 0 && a.savings.replaceBase64 >= 50) {
      entries.push({
        kind: "toggle",
        key: "replaceBase64",
        label: "Pasted image(s) inside HTML (" + a.base64Count + ")",
        bytes: Math.max(0, a.savings.replaceBase64),
        barCls: "is-base64",
        pillCls: "is-base64",
        pillText: "Host Image Instead",
        sub: "Inline data:image bloat",
        removed: Boolean(state.toggles.replaceBase64),
      });
    }

    // 3. Empty Space / Negative-Space Spacer Group
    if (a.spacers.length > 0 && a.totalSpacerBytes >= 50) {
      entries.push({
        kind: "toggle",
        key: "collapseAllSpacers",
        label: "Blank gap blocks (" + a.spacers.length + " gaps · " + a.totalSpacerHeight + "px)",
        bytes: Math.max(0, a.savings.collapseAllSpacers || a.totalSpacerBytes),
        barCls: "is-spacer",
        pillCls: "is-spacer",
        pillText: "Empty Space",
        sub: "0 words lost · Click Gaps tab to pick individually",
        removed: Boolean(state.toggles.collapseAllSpacers),
      });
    }

    // 4. Individual Content Sections
    a.sections.forEach((sec) => {
      entries.push({
        kind: "section",
        id: sec.id,
        label: "Section: " + sec.label,
        bytes: sec.bytes,
        barCls: "is-content",
        pillCls: "is-content",
        pillText: "Content (" + sec.words + " words)",
        sub: "Hover to highlight on preview",
        removed: state.excludedSections.has(sec.id),
      });
    });

    // Sort active items heaviest -> lightest first, removed items neatly underneath
    entries.sort((x, y) => {
      if (x.removed !== y.removed) return x.removed ? 1 : -1;
      return y.bytes - x.bytes;
    });

    const activeEntries = entries.filter((e) => !e.removed);
    if (activeEntries.length) {
      const top = activeEntries[0];
      els.homeStatHierarchy.textContent = fmtKb(top.bytes);
      els.homeSubHierarchy.textContent = top.label.replace(/^Section:\s*/i, "");
    } else {
      els.homeStatHierarchy.textContent = "0.0 KB";
      els.homeSubHierarchy.textContent = "All clean";
    }
    if (state.activeCategory === "hierarchy") {
      els.drillBadge.textContent = activeEntries.length + " items";
    }

    const maxBytes = Math.max(1, ...entries.map((e) => e.bytes));
    const orig = Math.max(1, a.originalBytes);

    els.unifiedHierarchyList.innerHTML = entries
      .map((item, idx) => {
        const pctShare = Math.max(0.1, Math.round((item.bytes / orig) * 1000) / 10);
        const barPct = Math.max(6, Math.round((item.bytes / maxBytes) * 100));
        const hoverAttr = item.kind === "section" ? ` data-hover-id="${item.id}"` : "";
        const actionAttr =
          item.kind === "toggle"
            ? `data-hier-toggle="${item.key}"`
            : `data-hier-section="${item.id}"`;
        const btnLabel = item.removed
          ? "Restore"
          : item.kind === "section"
          ? "Hide"
          : "Remove";

        return (
          `<div class="hier-item ${item.removed ? "is-excluded" : ""}"${hoverAttr}>` +
          `<div class="hier-top">` +
          `<div class="hier-left">` +
          `<span class="rank-num">#${idx + 1}</span>` +
          `<span class="hier-name" title="${escapeHtml(item.label)}">${escapeHtml(item.label)}</span>` +
          `</div>` +
          `<div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">` +
          `<span class="hier-meta">${fmtKb(item.bytes)} (${pctShare}%)</span>` +
          `<button type="button" class="hier-action-btn ${item.removed ? "is-removed" : ""}" ${actionAttr}>${btnLabel}</button>` +
          `</div>` +
          `</div>` +
          `<div class="hier-bar-track"><div class="hier-bar-fill ${item.barCls}" style="width:${barPct}%"></div></div>` +
          `<div class="hier-sub"><span>${escapeHtml(item.sub)}</span><span class="cat-pill ${item.pillCls}">${escapeHtml(item.pillText)}</span></div>` +
          `</div>`
        );
      })
      .join("");
  }

  /* ---------- Granular All Elements by Size + Harmless Lighter Versions ---------- */

  function isHiddenEl(el) {
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const st = (cur.getAttribute("style") || "").toLowerCase().replace(/\s+/g, "");
      if (
        st.includes("display:none") ||
        st.includes("visibility:hidden") ||
        st.includes("max-height:0") ||
        st.includes("font-size:0")
      ) {
        return true;
      }
      cur = cur.parentElement;
    }
    return false;
  }

  function isButtonAnchor(el) {
    if (!el) return false;
    if (el.tagName === "BUTTON") return true;
    if (el.tagName !== "A") return false;
    const cls = (el.getAttribute("class") || "").toLowerCase();
    const st = (el.getAttribute("style") || "").toLowerCase();
    if (/\b(btn|button|cta)\b/.test(cls)) return true;
    const hasBg = /background(-color)?\s*:\s*(?!transparent|none|#fff\b|#ffffff\b)/i.test(st);
    const hasPad = /padding(?:-(?:top|bottom|left|right))?\s*:\s*[6-9]\d*px|padding(?:-(?:top|bottom|left|right))?\s*:\s*\d{2,}px/i.test(st);
    const hasBorderBtn = /border(?:-(?:top|bottom))?\s*:\s*[6-9]\d*px|border(?:-(?:top|bottom))?\s*:\s*\d{2,}px/i.test(st);
    if (hasBg && (hasPad || hasBorderBtn)) return true;
    const td = el.closest("td");
    if (td && td.querySelectorAll("a[href]").length === 1) {
      const tdText = (td.textContent || "").replace(/\s+/g, " ").trim();
      const aText = (el.textContent || "").replace(/\s+/g, " ").trim();
      const tdSt = (td.getAttribute("style") || "").toLowerCase();
      const tdBg =
        Boolean(td.getAttribute("bgcolor")) ||
        /background(-color)?\s*:\s*(?!transparent|none|#fff\b|#ffffff\b|#f[0-9a-f]{5}\b)/i.test(tdSt);
      if (tdBg && aText && tdText === aText && aText.length <= 50) return true;
    }
    return false;
  }

  function getButtonContainerNode(el) {
    const tbl = el.closest("table");
    if (tbl && tbl.querySelectorAll("a[href], button").length === 1 && tbl.querySelectorAll("img").length === 0) {
      const tblText = (tbl.textContent || "").replace(/\s+/g, " ").trim();
      const elText = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (elText && tblText === elText) return tbl;
    }
    return el;
  }

  function tagPreviewElementsForInspection(doc) {
    if (!doc || !doc.body) return;
    let actIdx = 0;
    doc.body.querySelectorAll("a[href], button").forEach((el) => {
      if (isHiddenEl(el)) return;
      const target = isButtonAnchor(el) ? getButtonContainerNode(el) : el;
      if (!target.getAttribute("data-eu-el-id")) {
        target.setAttribute("data-eu-el-id", "el-act-" + actIdx);
      }
      actIdx++;
    });

    let imgIdx = 0;
    [...doc.body.querySelectorAll("img")].forEach((img) => {
      if (!isRealImage(img) || isHiddenEl(img)) return;
      img.setAttribute("data-eu-el-id", "el-img-" + imgIdx++);
    });

    let txtIdx = 0;
    doc.body.querySelectorAll("h1, h2, h3, h4, p").forEach((el) => {
      if (isHiddenEl(el)) return;
      const txt = (el.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
      if (txt.length < 2) return;
      if (el.querySelector("a[href], button") && (el.querySelector("a[href], button").textContent || "").trim() === txt) {
        return;
      }
      el.setAttribute("data-eu-el-id", "el-txt-" + txtIdx++);
    });
  }

  function shortenUrlPreview(url) {
    const raw = (url || "").trim();
    if (!raw) return "#";
    const clean = raw.replace(/^https?:\/\//i, "");
    return clean.length > 42 ? clean.slice(0, 39) + "..." : clean;
  }

  function extractHexColor(str, fallback) {
    const m = (str || "").match(/#([0-9a-f]{3}|[0-9a-f]{6})\b/i);
    if (!m) return fallback;
    return "#" + m[1].toLowerCase();
  }

  function stripEspAttrsFromClone(node) {
    const clone = node.cloneNode(true);
    const all = [clone, ...clone.querySelectorAll("*")];
    all.forEach((el) => {
      [...el.attributes].forEach((attr) => {
        if (ESP_ATTR_PATTERNS.some((re) => re.test(attr.name))) {
          el.removeAttribute(attr.name);
        } else if (attr.name === "style") {
          const compacted = compactStyleValue(attr.value);
          if (compacted) el.setAttribute("style", compacted);
          else el.removeAttribute("style");
        } else if (attr.name === "class" && !attr.value.trim()) {
          el.removeAttribute("class");
        }
      });
    });
    return clone;
  }

  function collectEmailElements(cleanHtml, analysis) {
    const doc = parseHtmlDoc(cleanHtml || "");
    const items = [];
    const totalBytes = Math.max(1, byteSize(cleanHtml || ""));

    // 1. <style> blocks
    doc.querySelectorAll("style").forEach((styleEl, i) => {
      const raw = styleEl.outerHTML || "";
      const bytes = byteSize(raw);
      if (bytes < 20) return;
      const pruneAvail = !state.toggles.pruneUnusedCss && analysis ? Math.max(0, analysis.savings.pruneUnusedCss) : 0;
      const minCss = (styleEl.textContent || "").replace(/\s+/g, " ").trim();
      const minBytes = byteSize("<style>" + minCss + "</style>");
      let lighterBytes = bytes;
      let suggestion = "Already lean. Keep total <style> under Gmail's 16 KB limit.";
      let action = null;

      if (pruneAvail >= 50) {
        lighterBytes = Math.max(80, bytes - pruneAvail);
        suggestion =
          "Drop unused builder CSS rules while keeping every active class and @media rule intact (0% visual change).";
        action = { type: "toggle", key: "pruneUnusedCss", label: "Prune unused CSS" };
      } else if (bytes - minBytes >= 40 && !state.toggles.stripWhitespace) {
        lighterBytes = minBytes;
        suggestion = "Compress blank lines and indentation inside <style> with zero visual change.";
        action = { type: "toggle", key: "stripWhitespace", label: "Minify whitespace" };
      }

      items.push({
        id: "el-style-" + i,
        hoverId: null,
        type: "style",
        typeLabel: "Style",
        name: "Stylesheet <style> #" + (i + 1),
        meta: "Head CSS rules",
        bytes,
        pct: Math.max(0.1, Math.round((bytes / totalBytes) * 1000) / 10),
        harmless: {
          lighterBytes,
          savedBytes: Math.max(0, bytes - lighterBytes),
          text: suggestion,
          action,
          snippet: null,
          copyLabel: "",
        },
      });
    });

    if (doc.body) {
      // 2. Buttons & Links (same order as tagPreviewElementsForInspection)
      let actIdx = 0;
      doc.body.querySelectorAll("a[href], button").forEach((el) => {
        if (isHiddenEl(el)) return;
        const hoverId = "el-act-" + actIdx++;
        const isBtn = isButtonAnchor(el);
        const measuredNode = isBtn ? getButtonContainerNode(el) : el;
        const raw = measuredNode.outerHTML || "";
        const bytes = byteSize(raw);
        const labelText = (el.textContent || "").replace(/\s+/g, " ").trim();
        const href = el.getAttribute("href") || "";
        const displayName = labelText
          ? '"' + (labelText.length > 36 ? labelText.slice(0, 33) + "..." : labelText) + '"'
          : el.querySelector("img")
          ? "Linked image (" + ((el.querySelector("img").getAttribute("alt") || "image").slice(0, 26)) + ")"
          : shortenUrlPreview(href);

        if (isBtn) {
          const stAll = (el.getAttribute("style") || "") + ";" + (measuredNode.getAttribute("style") || "");
          const tdBg = measuredNode.querySelector("td[bgcolor]");
          const bgHex = extractHexColor(
            (tdBg ? tdBg.getAttribute("bgcolor") : "") + " " + (stAll.match(/background(?:-color)?\s*:\s*([^;]+)/i) || ["", ""])[1],
            "#228b22"
          );
          const colorMatch = stAll.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i);
          const textHex = extractHexColor(colorMatch ? colorMatch[1] : "", "#ffffff");
          const radMatch = stAll.match(/border-radius\s*:\s*(\d+px)/i);
          const radius = radMatch ? radMatch[1] : "6px";
          const safeText = escapeHtml(labelText || "Learn more");
          const safeHref = escapeHtml(href || "https://example.com");
          const tableSnippet =
            `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>` +
            `<td bgcolor="${bgHex}" style="border-radius:${radius};">` +
            `<a href="${safeHref}" style="display:inline-block;padding:12px 22px;font-family:Arial,sans-serif;font-size:14px;font-weight:700;color:${textHex};text-decoration:none;border-radius:${radius};">${safeText}</a>` +
            `</td></tr></table>`;

          const compactedClone = stripEspAttrsFromClone(measuredNode);
          const compactedHtml = compactedClone.outerHTML || raw;
          const compactedBytes = byteSize(compactedHtml);
          const tableSnippetBytes = byteSize(tableSnippet);
          const useTableSnippet = tableSnippetBytes < compactedBytes;
          const snippet = useTableSnippet ? tableSnippet : compactedHtml;
          const bestBytes = Math.min(bytes, byteSize(snippet));
          const savedBytes = Math.max(0, bytes - bestBytes);

          const hasLongUrl = byteSize(href) > 95;
          const suggestion =
            useTableSnippet && savedBytes >= 25
              ? "Replace heavy nested button markup with a single bulletproof <table> CTA keeping the exact label, link, and colors" +
                (hasLongUrl ? " (shortening verbose UTM values trims even more)." : ".")
              : savedBytes >= 15
              ? "Compact redundant inline styles and leftover builder tags on this button while keeping the exact look and link."
              : hasLongUrl
              ? "Button markup is lean, though its URL is " +
                byteSize(href) +
                " B. Use shorter lowercase UTM tags (e.g. utm_campaign=q2) to trim link bytes safely."
              : "Already lightweight CTA markup. Keep the exact label, colors, and destination URL intact.";

          items.push({
            id: hoverId,
            hoverId,
            type: "button",
            typeLabel: "Button",
            name: displayName,
            meta: shortenUrlPreview(href),
            bytes,
            pct: Math.max(0.1, Math.round((bytes / totalBytes) * 1000) / 10),
            harmless: {
              lighterBytes: bestBytes,
              savedBytes,
              text: suggestion,
              action:
                !state.toggles.compactInlineStyles && bytes - compactedBytes >= 15
                  ? { type: "toggle", key: "compactInlineStyles", label: "Compact inline styles" }
                  : null,
              snippet,
              copyLabel: "Copy harmless button",
            },
          });
        } else {
          const cleanLinkNode = stripEspAttrsFromClone(el);
          const snippet = cleanLinkNode.outerHTML || raw;
          const snippetBytes = byteSize(snippet);
          const hasLongUrl = byteSize(href) > 95;
          const urlTrimEst = hasLongUrl ? Math.max(0, byteSize(href) - 65) : 0;
          const lighterBytes = Math.max(40, Math.min(bytes, snippetBytes) - (urlTrimEst > 25 ? Math.round(urlTrimEst * 0.5) : 0));
          const savedBytes = Math.max(0, bytes - lighterBytes);

          const suggestion =
            bytes - snippetBytes >= 15
              ? "Strip leftover builder tags and compact inline styles while keeping the exact text and destination URL."
              : hasLongUrl
              ? "URL is " +
                byteSize(href) +
                " B. Shortening long query/UTM values (same destination page) safely cuts link weight."
              : "Already lightweight link. Keep exact anchor text and destination intact.";

          items.push({
            id: hoverId,
            hoverId,
            type: "link",
            typeLabel: "Link",
            name: displayName,
            meta: shortenUrlPreview(href),
            bytes,
            pct: Math.max(0.1, Math.round((bytes / totalBytes) * 1000) / 10),
            harmless: {
              lighterBytes,
              savedBytes,
              text: suggestion,
              action:
                !state.toggles.compactInlineStyles && bytes - snippetBytes >= 15
                  ? { type: "toggle", key: "compactInlineStyles", label: "Compact inline styles" }
                  : null,
              snippet,
              copyLabel: "Copy clean link",
            },
          });
        }
      });

      // 3. Images (same order as tagPreviewElementsForInspection)
      let imgIdx = 0;
      [...doc.body.querySelectorAll("img")].forEach((img) => {
        if (!isRealImage(img) || isHiddenEl(img)) return;
        const hoverId = "el-img-" + imgIdx++;
        const raw = img.outerHTML || "";
        const bytes = byteSize(raw);
        const src = img.getAttribute("src") || "";
        const alt = (img.getAttribute("alt") || "").trim();
        const widthAttr = img.getAttribute("width") || "";
        const heightAttr = img.getAttribute("height") || "";
        const isBase64 = /^data:image\//i.test(src);

        const safeAlt = escapeHtml(alt || "Email image");
        const safeSrc = isBase64 ? "https://cdn.yourbrand.com/image.png" : escapeHtml(src);
        const dims = (widthAttr ? ` width="${escapeHtml(widthAttr)}"` : "") + (heightAttr ? ` height="${escapeHtml(heightAttr)}"` : "");
        const snippet = `<img src="${safeSrc}"${dims} alt="${safeAlt}" style="display:block;border:0;">`;
        const snippetBytes = byteSize(snippet);
        const lighterBytes = Math.min(bytes, snippetBytes);
        const savedBytes = Math.max(0, bytes - lighterBytes);

        let suggestion;
        let action = null;
        if (isBase64) {
          suggestion =
            "Embedded base64 image adds massive HTML weight and is blocked by Gmail and Outlook. Host it in your ESP media library so it looks identical at ~110 B.";
          if (!state.toggles.replaceBase64) {
            action = { type: "toggle", key: "replaceBase64", label: "Swap to hosted URL" };
          }
        } else if (savedBytes >= 20) {
          suggestion =
            "Keep the exact image URL, dimensions, and alt text while dropping extra builder wrappers and redundant inline CSS.";
          if (!state.toggles.compactInlineStyles) {
            action = { type: "toggle", key: "compactInlineStyles", label: "Compact inline styles" };
          }
        } else {
          suggestion =
            (!widthAttr ? 'Add explicit width="..." for Classic Outlook safety. ' : "") +
            "HTML tag is already lean (compress the hosted PNG/JPG file separately for faster inbox loading).";
        }

        items.push({
          id: hoverId,
          hoverId,
          type: "image",
          typeLabel: "Image",
          name: alt ? 'Image: "' + (alt.length > 32 ? alt.slice(0, 29) + "..." : alt) + '"' : isBase64 ? "Embedded Base64 image" : "Hosted image",
          meta: isBase64 ? "Inline data:image bloat" : shortenUrlPreview(src),
          bytes,
          pct: Math.max(0.1, Math.round((bytes / totalBytes) * 1000) / 10),
          harmless: {
            lighterBytes,
            savedBytes,
            text: suggestion,
            action,
            snippet,
            copyLabel: "Copy clean <img>",
          },
        });
      });

      // 4. Headings & Text blocks (same order as tagPreviewElementsForInspection)
      let txtIdx = 0;
      doc.body.querySelectorAll("h1, h2, h3, h4, p").forEach((el) => {
        if (isHiddenEl(el)) return;
        const txt = (el.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
        if (txt.length < 2) return;
        const innerBtn = el.querySelector("a[href], button");
        if (innerBtn && (innerBtn.textContent || "").trim() === txt) return;

        const hoverId = "el-txt-" + txtIdx++;
        const raw = el.outerHTML || "";
        const bytes = byteSize(raw);
        const cleanNode = stripEspAttrsFromClone(el);
        const snippet = cleanNode.outerHTML || raw;
        const snippetBytes = byteSize(snippet);
        const lighterBytes = Math.min(bytes, snippetBytes);
        const savedBytes = Math.max(0, bytes - lighterBytes);
        const words = txt.split(/\s+/).filter(Boolean).length;
        const tagLabel = /^H[1-4]$/.test(el.tagName) ? "Heading" : "Text";

        const suggestion =
          savedBytes >= 15
            ? "Keep 100% of your exact words while compacting repeated inline CSS (font declarations, 0px units, and builder attrs)."
            : "Copy block is already lean. Inherit font-family from the parent table instead of repeating it on every paragraph.";

        items.push({
          id: hoverId,
          hoverId,
          type: "text",
          typeLabel: tagLabel,
          name: '"' + (txt.length > 42 ? txt.slice(0, 39) + "..." : txt) + '"',
          meta: words + (words === 1 ? " word" : " words") + " · <" + el.tagName.toLowerCase() + ">",
          bytes,
          pct: Math.max(0.1, Math.round((bytes / totalBytes) * 1000) / 10),
          harmless: {
            lighterBytes,
            savedBytes,
            text: suggestion,
            action:
              !state.toggles.compactInlineStyles && savedBytes >= 15
                ? { type: "toggle", key: "compactInlineStyles", label: "Compact inline styles" }
                : null,
            snippet,
            copyLabel: "Copy clean block",
          },
        });
      });
    }

    // 5. Active Blank Spacer blocks
    if (analysis && !state.toggles.collapseAllSpacers) {
      analysis.spacers.forEach((sp) => {
        if (state.excludedSpacers.has(sp.id)) return;
        const cssPadSnippet = `padding-bottom:${sp.heightPx}px;`;
        const lighterBytes = byteSize(cssPadSnippet);
        items.push({
          id: "el-sp-" + sp.id,
          hoverId: sp.id,
          type: "spacer",
          typeLabel: "Spacer",
          name: sp.label,
          meta: sp.location + " · 0 words",
          bytes: sp.bytes,
          pct: Math.max(0.1, Math.round((sp.bytes / totalBytes) * 1000) / 10),
          harmless: {
            lighterBytes,
            savedBytes: Math.max(0, sp.bytes - lighterBytes),
            text:
              "Replace this multi-tag spacer table with padding-bottom:" +
              sp.heightPx +
              "px on the cell above (~22 B), or remove the empty gap completely.",
            action: { type: "spacer", id: sp.id, label: "Remove empty gap" },
            snippet: cssPadSnippet,
            copyLabel: "Copy CSS padding",
          },
        });
      });
    }

    // Rank heaviest -> lightest across every element type
    items.sort((a, b) => b.bytes - a.bytes);
    return items;
  }

  function renderElementsBreakdown(cleanResult, analysis) {
    if (!els.elementsBreakdownList || !els.elementsFilterRow) return;
    const allItems = collectEmailElements(cleanResult.html, analysis);

    const counts = {
      all: allItems.length,
      style: 0,
      image: 0,
      button: 0,
      link: 0,
      text: 0,
      spacer: 0,
    };
    allItems.forEach((it) => {
      if (counts[it.type] !== undefined) counts[it.type]++;
    });

    if (els.homeStatElements) {
      els.homeStatElements.textContent = allItems.length + " items";
    }
    if (els.homeSubElements) {
      const parts = [];
      if (counts.button) parts.push(counts.button + (counts.button === 1 ? " button" : " buttons"));
      if (counts.link) parts.push(counts.link + (counts.link === 1 ? " link" : " links"));
      if (counts.image) parts.push(counts.image + (counts.image === 1 ? " image" : " images"));
      if (counts.text) parts.push(counts.text + " text");
      els.homeSubElements.textContent = parts.length ? parts.slice(0, 3).join(", ") : "Buttons, links, images, text";
    }
    if (state.activeCategory === "elements") {
      els.drillBadge.textContent = allItems.length + " elements";
    }

    // If current filter has 0 items, reset cleanly to "all"
    if (state.elementsFilter !== "all" && !counts[state.elementsFilter]) {
      state.elementsFilter = "all";
    }

    const filterDefs = [
      { id: "all", label: "All" },
      { id: "button", label: "Buttons" },
      { id: "link", label: "Links" },
      { id: "image", label: "Images" },
      { id: "text", label: "Text" },
      { id: "spacer", label: "Spacers" },
      { id: "style", label: "Styles" },
    ].filter((f) => f.id === "all" || counts[f.id] > 0);

    els.elementsFilterRow.innerHTML = filterDefs
      .map(
        (f) =>
          `<button type="button" class="el-filter-chip ${state.elementsFilter === f.id ? "is-active" : ""}" data-el-filter="${f.id}">` +
          `${escapeHtml(f.label)} (${counts[f.id]})` +
          `</button>`
      )
      .join("");

    const visible =
      state.elementsFilter === "all"
        ? allItems
        : allItems.filter((it) => it.type === state.elementsFilter);

    state.lastElementsSnippets = new Map();
    if (!visible.length) {
      els.elementsBreakdownList.innerHTML =
        `<div class="hier-item"><span class="hier-name">No elements found for this filter.</span></div>`;
      return;
    }

    const maxBytes = Math.max(1, visible[0].bytes);
    const barClassByType = {
      style: "is-code",
      image: "is-base64",
      button: "is-content",
      link: "is-content",
      text: "is-content",
      spacer: "is-spacer",
    };

    els.elementsBreakdownList.innerHTML = visible
      .map((item, idx) => {
        const barPct = Math.max(6, Math.round((item.bytes / maxBytes) * 100));
        const hoverAttr = item.hoverId ? ` data-hover-id="${escapeHtml(item.hoverId)}"` : "";
        const h = item.harmless;
        if (h && h.snippet) {
          state.lastElementsSnippets.set(item.id, { snippet: h.snippet, label: h.copyLabel || "Harmless snippet" });
        }

        const saveBadge =
          h && h.savedBytes >= 10
            ? `<span class="harmless-save">~${fmtSizeSmart(h.lighterBytes)} (saves ${fmtSizeSmart(h.savedBytes)})</span>`
            : `<span class="harmless-save">Already lean (${fmtSizeSmart(item.bytes)})</span>`;

        const actionBtns = [];
        if (h && h.action) {
          if (h.action.type === "toggle") {
            actionBtns.push(
              `<button type="button" class="harmless-btn" data-el-toggle="${escapeHtml(h.action.key)}">${escapeHtml(h.action.label)}</button>`
            );
          } else if (h.action.type === "spacer") {
            actionBtns.push(
              `<button type="button" class="harmless-btn" data-el-spacer="${escapeHtml(h.action.id)}">${escapeHtml(h.action.label)}</button>`
            );
          }
        }
        if (h && h.snippet) {
          actionBtns.push(
            `<button type="button" class="harmless-btn" data-el-copy="${escapeHtml(item.id)}">${escapeHtml(h.copyLabel || "Copy harmless version")}</button>`
          );
        }

        return (
          `<div class="hier-item"${hoverAttr}>` +
          `<div class="hier-top">` +
          `<div class="hier-left">` +
          `<span class="rank-num">#${idx + 1}</span>` +
          `<span class="el-type-badge is-${item.type}">${escapeHtml(item.typeLabel)}</span>` +
          `<span class="hier-name" title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</span>` +
          `</div>` +
          `<span class="hier-meta">${fmtSizeSmart(item.bytes)} (${item.pct}%)</span>` +
          `</div>` +
          `<div class="hier-bar-track"><div class="hier-bar-fill ${barClassByType[item.type] || "is-content"}" style="width:${barPct}%"></div></div>` +
          `<div class="hier-sub"><span>${escapeHtml(item.meta)}</span><span>${item.hoverId ? "Hover to spot" : "In &lt;head&gt;"}</span></div>` +
          `<div class="harmless-box">` +
          `<div class="harmless-head"><span class="harmless-tag">Harmless lighter version</span>${saveBadge}</div>` +
          `<p class="harmless-text">${escapeHtml(h.text)}</p>` +
          (actionBtns.length ? `<div class="harmless-actions">${actionBtns.join("")}</div>` : "") +
          `</div>` +
          `</div>`
        );
      })
      .join("");
  }

  function renderAdvisorPanel(cleanResult, a, remainingCodeFat, remainingSpace, remainingMso) {
    const curr = cleanResult.bytes;
    const stillOver = curr > GMAIL_CLIP_BYTES;
    const diffBytes = Math.abs(curr - GMAIL_CLIP_BYTES);
    const wordsRemoved = Math.max(0, a.originalWords - cleanResult.words);
    const remainingSafe = remainingCodeFat + remainingSpace;

    const matchedMap =
      typeof window.runEmailTipsAudit === "function"
        ? window.runEmailTipsAudit(
            cleanResult.html,
            a,
            state.toggles,
            state.excludedSpacers,
            state.excludedSections
          )
        : new Map();
    state.lastMatchedTips = matchedMap;
    if (els.tipsFlaggedCount) {
      els.tipsFlaggedCount.textContent = String(matchedMap.size);
    }

    const pendingUrlsForMascot = countPendingBase64Placeholders();
    els.advisorCard.classList.toggle("is-safe", !stillOver && pendingUrlsForMascot === 0);

    // Reactive Bear Advisor pose: worried when over 102 KB, laptop when finishing a fix, phone in Mobile, thumbs up when safe
    if (els.advisorMascotImg) {
      let bearSrc = "assets/bear-worried.png?v=3";
      let bearAlt = "Worried bear holding an overweight scale - your email is over Gmail's 102 KB limit";
      if (stillOver) {
        bearSrc = "assets/bear-worried.png?v=3";
        bearAlt = "Worried bear holding an overweight scale - your email is over Gmail's 102 KB limit";
      } else if (pendingUrlsForMascot > 0) {
        bearSrc = "assets/bear-laptop.png";
        bearAlt = "Bear working on your email at a laptop";
      } else if (state.rightTab === "preview" && state.viewport === "mobile") {
        bearSrc = "assets/bear-phone.png";
        bearAlt = "Bear checking your email on a smartphone";
      } else {
        bearSrc = "assets/bear-thumbsup.png";
        bearAlt = "Bear giving thumbs up - your email is ready to send";
      }
      if (els.advisorMascotImg.getAttribute("src") !== bearSrc) {
        els.advisorMascotImg.setAttribute("src", bearSrc);
        els.advisorMascotImg.setAttribute("alt", bearAlt);
      }
    }

    if (stillOver) {
      els.advisorPillIcon.textContent = "\u26A0";
      els.advisorPillText.textContent = "Your email is " + fmtKb(diffBytes) + " over Gmail's limit.";

      if (remainingSafe >= 512) {
        els.advisorHeadline.innerHTML = "Let's bring it under<br>102 KB safely.";
        els.advisorBtnText.textContent = "Apply Safe Cleanup · Saves " + fmtKb(remainingSafe);
        els.btnAdvisorMain.setAttribute("data-advisor-mode", "safe");
        els.advisorCaption.textContent = "Removes invisible weight & empty gaps · 100% safe";
      } else if (remainingMso >= 3072) {
        els.advisorHeadline.innerHTML = "Skip old Outlook<br>or pick a compromise.";
        els.advisorBtnText.textContent = "Skip Old Outlook · Saves " + fmtKb(remainingMso);
        els.btnAdvisorMain.setAttribute("data-advisor-mode", "outlook");
        els.advisorCaption.textContent = "Safe for B2C (Gmail & iPhone) · Keep for corporate B2B Outlook";
      } else {
        els.advisorHeadline.innerHTML = "No easy clutter left.<br>Let's pick a compromise.";
        els.advisorBtnText.textContent = "Review Biggest Sections & Tips";
        els.btnAdvisorMain.setAttribute("data-advisor-mode", "compromise");
        els.advisorCaption.textContent = "Open your heaviest blocks or tailored 200-tip compromises";
      }
    } else {
      const pendingUrls = countPendingBase64Placeholders();
      const unsubIdx = cleanResult.html.toLowerCase().indexOf("unsubscribe");
      const unsubPart = unsubIdx === -1 ? "No unsubscribe link found" : "Unsubscribe protected";

      els.advisorPillIcon.textContent = "\u2713";
      els.advisorPillText.textContent = "Safely " + fmtKb(diffBytes) + " under Gmail's 102 KB limit.";
      els.advisorHeadline.innerHTML =
        pendingUrls > 0
          ? "Under 102 KB. Add your<br>hosted image URL."
          : "Your email is ready<br>to send safely.";
      els.advisorBtnText.textContent = "Copy Clean HTML (" + fmtKb(curr) + ")";
      els.btnAdvisorMain.setAttribute("data-advisor-mode", "copy");
      els.advisorCaption.textContent =
        pendingUrls > 0
          ? pendingUrls + " placeholder image URL left to replace in Invisible clutter"
          : (wordsRemoved === 0 ? "All copy intact (0 words lost)" : wordsRemoved + " words hidden") +
            " · " +
            unsubPart;
    }

    if (els.tipsModal && !els.tipsModal.hidden) {
      renderTipsLibraryModal();
    }
  }

  const LEARNING_TRACKS = [
    { id: "weight", title: "Weight & Clipping", desc: "Keep raw HTML lean so Gmail never clips your footer or unsubscribe link." },
    { id: "layout", title: "Layout & Mobile", desc: "Build clean single- and multi-column emails that survive Outlook and phones." },
    { id: "darkmode", title: "Dark Mode & Assets", desc: "Prevent harsh color inversions, blurry logos, and broken image dimensions." },
    { id: "ai", title: "AI & Copy", desc: "Shape your first 20 words so Apple Intelligence and Gmail AI summarize accurately." },
    { id: "deliverability", title: "Deliverability", desc: "Avoid spam triggers, broken authentication habits, and compliance traps." },
    { id: "links", title: "Links & UTMs", desc: "Keep GA4 attribution clean, readable, and free of placeholder or messy URLs." },
    { id: "accessibility", title: "Accessibility", desc: "Make emails effortless to read for screen readers, high contrast, and EAA rules." },
    { id: "strategy", title: "Timing & Compromises", desc: "Smart tradeoffs when an email is still heavy and every word matters." },
  ];

  function splitLessonBody(bodyText) {
    const clean = (bodyText || "").trim();
    // Split on sentence end followed by whitespace (avoiding decimals like 1.5 or e.g.)
    const parts = clean.split(/(?<!\be\.g|\bi\.e|\bvs|\b[0-9])([.!?])\s+(?=[A-Z`"'])/);
    if (parts.length < 3) {
      return { why: clean, how: "" };
    }
    const first = (parts[0] + parts[1]).trim();
    const rest = clean.slice(first.length).trim();
    return { why: first, how: rest };
  }

  function startLearningTrack(trackId, focusTipId) {
    const lib = window.EMAIL_TIPS_LIBRARY || [];
    const matched = state.lastMatchedTips || new Map();

    let tips = [];
    if (trackId === "flagged") {
      tips = lib.filter((t) => matched.has(t.id));
      tips.sort((a, b) => {
        const pa = (matched.get(a.id) && matched.get(a.id).priority) || 2;
        const pb = (matched.get(b.id) && matched.get(b.id).priority) || 2;
        return pa - pb || a.id - b.id;
      });
    } else {
      tips = lib.filter((t) => t.catId === trackId);
      // Put flagged tips in this track first so the user learns what matters in their current email first
      tips.sort((a, b) => {
        const am = matched.has(a.id) ? 0 : 1;
        const bm = matched.has(b.id) ? 0 : 1;
        return am - bm || a.id - b.id;
      });
    }

    if (!tips.length) {
      showToast("No lessons in this track yet");
      return;
    }

    state.learnTrackId = trackId;
    state.learnDeckIds = tips.map((t) => t.id);

    if (focusTipId) {
      const idx = state.learnDeckIds.indexOf(focusTipId);
      state.learnIndex = idx >= 0 ? idx : 0;
    } else {
      const firstUnlearned = state.learnDeckIds.findIndex((id) => !state.learnedTips.has(id));
      state.learnIndex = firstUnlearned >= 0 ? firstUnlearned : 0;
    }

    state.learnView = "deck";
    renderTipsLibraryModal();
  }

  function renderTipsLibraryModal() {
    const lib = window.EMAIL_TIPS_LIBRARY || [];
    const matched = state.lastMatchedTips || new Map();
    const total = lib.length || 200;
    const learnedCount = state.learnedTips.size;
    const masteryPct = Math.round((learnedCount / total) * 100);

    // Top overall mastery header
    els.learnMasterySub.textContent = learnedCount + " of " + total + " email rules learned";
    els.learnMasteryBar.style.width = masteryPct + "%";
    els.learnMasteryPct.textContent = masteryPct + "%";
    els.btnResetLearning.hidden = learnedCount === 0;

    const isDeck = state.learnView === "deck";
    els.learnHome.hidden = isDeck;
    els.learnDeck.hidden = !isDeck;

    if (!isDeck) {
      const q = (state.tipsQuery || "").trim().toLowerCase();
      if (q) {
        els.learnOverviewBody.hidden = true;
        els.learnSearchResults.hidden = false;

        const hits = lib
          .filter((tip) => (tip.title + " " + tip.body + " " + tip.cat).toLowerCase().includes(q))
          .sort((a, b) => {
            const am = matched.has(a.id) ? 0 : 1;
            const bm = matched.has(b.id) ? 0 : 1;
            return am - bm || a.id - b.id;
          });

        els.tipsResultsMeta.textContent =
          "Found " + hits.length + " matching rule(s) for \"" + state.tipsQuery.trim() + "\"";

        if (!hits.length) {
          els.tipsModalList.innerHTML =
            `<div class="lesson-block"><p class="lesson-block-text">No rules match "${escapeHtml(state.tipsQuery.trim())}". Try keywords like Outlook, Gmail, alt text, UTM, or dark mode.</p></div>`;
          return;
        }

        els.tipsModalList.innerHTML = hits
          .map((tip) => {
            const hit = matched.get(tip.id);
            const isLearned = state.learnedTips.has(tip.id);
            return (
              `<button type="button" class="search-lesson-btn ${hit ? "is-matched" : ""}" data-open-lesson-id="${tip.id}" data-open-lesson-cat="${tip.catId}">` +
              `<div>` +
              `<span class="search-lesson-title">${formatTipText(tip.title)}</span>` +
              `<span class="search-lesson-meta">${escapeHtml(tip.cat)} · #${tip.id}` +
              (hit ? ` · Spotted in your email (${escapeHtml(hit.impact)})` : "") +
              (isLearned ? ` · Learned` : "") +
              `</span>` +
              `</div>` +
              `<span class="search-lesson-go">${isLearned ? "Review &rarr;" : "Learn &rarr;"}</span>` +
              `</button>`
            );
          })
          .join("");
        return;
      }

      // Overview Home (Featured Walkthrough + 8 Topic Tracks)
      els.learnOverviewBody.hidden = false;
      els.learnSearchResults.hidden = true;

      const flaggedIds = [...matched.keys()];
      const flaggedLearned = flaggedIds.filter((id) => state.learnedTips.has(id)).length;
      if (flaggedIds.length > 0) {
        els.learnFeaturedCard.classList.remove("is-all-clear");
        els.learnFeaturedTitle.textContent =
          "Walk through " + flaggedIds.length + " issue" + (flaggedIds.length === 1 ? "" : "s") + " spotted in this email";
        els.learnFeaturedDesc.textContent =
          "Learn why each one matters and fix them step by step, one focused card at a time.";
        els.btnStartFlaggedTrack.hidden = false;
        els.btnStartFlaggedTrack.innerHTML =
          flaggedLearned > 0 && flaggedLearned < flaggedIds.length
            ? "Continue Walkthrough (" + flaggedLearned + "/" + flaggedIds.length + ") &rarr;"
            : "Start Guided Walkthrough (" + flaggedIds.length + ") &rarr;";
        els.learnFeaturedMeta.textContent = flaggedLearned + " of " + flaggedIds.length + " learned";
      } else {
        els.learnFeaturedCard.classList.add("is-all-clear");
        els.learnFeaturedTitle.textContent = "Your current email passes all automated checks!";
        els.learnFeaturedDesc.textContent =
          "Pick any topic track below to sharpen your email craft at your own pace.";
        els.btnStartFlaggedTrack.hidden = true;
        els.learnFeaturedMeta.textContent = "0 live issues found";
      }

      els.learnTracksGrid.innerHTML = LEARNING_TRACKS.map((tr) => {
        const trackTips = lib.filter((t) => t.catId === tr.id);
        const trackLearned = trackTips.filter((t) => state.learnedTips.has(t.id)).length;
        const trackFlagged = trackTips.filter((t) => matched.has(t.id)).length;
        const pct = trackTips.length ? Math.round((trackLearned / trackTips.length) * 100) : 0;
        const pillHtml =
          trackLearned === trackTips.length && trackTips.length > 0
            ? `<span class="track-done-pill">&#10003; Complete</span>`
            : trackFlagged > 0
            ? `<span class="track-flagged-pill">${trackFlagged} in this email</span>`
            : "";
        return (
          `<button type="button" class="track-card" data-start-track="${tr.id}">` +
          `<div>` +
          `<div class="track-card-top">` +
          `<span class="track-card-title">${escapeHtml(tr.title)}</span>` +
          pillHtml +
          `</div>` +
          `<p class="track-card-desc">${escapeHtml(tr.desc)}</p>` +
          `</div>` +
          `<div class="track-card-foot">` +
          `<div class="track-mini-bar"><div class="track-mini-fill" style="width:${pct}%"></div></div>` +
          `<span class="track-card-count">${trackLearned}/${trackTips.length} learned</span>` +
          `</div>` +
          `</button>`
        );
      }).join("");
      return;
    }

    // VIEW 2: Focused Step-by-Step Lesson Card
    const deckIds = state.learnDeckIds;
    const totalInDeck = deckIds.length;
    const trackMeta = LEARNING_TRACKS.find((t) => t.id === state.learnTrackId);
    els.deckTrackName.textContent =
      state.learnTrackId === "flagged"
        ? "Walkthrough: Your Current Email"
        : trackMeta
        ? trackMeta.title
        : "Email Lesson";

    // Track Complete Celebration State
    if (state.learnIndex >= totalInDeck) {
      const doneInTrack = deckIds.filter((id) => state.learnedTips.has(id)).length;
      els.deckStepCounter.textContent = "Complete";
      els.deckProgressFill.style.width = "100%";
      els.deckFooter.hidden = true;
      els.deckStage.innerHTML =
        `<div class="deck-complete-card">` +
        `<img src="assets/bear-thumbsup.png" alt="Bear giving thumbs up" width="96" height="96" class="deck-complete-bear">` +
        `<h3>Nice work! Track finished.</h3>` +
        `<p>You learned <strong>${doneInTrack} of ${totalInDeck}</strong> rules in ${escapeHtml(els.deckTrackName.textContent)}, bringing your total mastery to <strong>${learnedCount} of ${total}</strong> email craft rules.</p>` +
        `<div class="deck-complete-actions">` +
        `<button type="button" class="btn-modal-outline" id="btn-deck-restart">Review Track Again</button>` +
        `<button type="button" class="learn-primary-btn" id="btn-deck-done-home">Back to All Tracks</button>` +
        `</div>` +
        `</div>`;
      return;
    }

    els.deckFooter.hidden = false;
    const tipId = deckIds[state.learnIndex];
    const tip = lib.find((t) => t.id === tipId);
    if (!tip) return;

    const hit = matched.get(tip.id);
    const isLearned = state.learnedTips.has(tip.id);
    const stepNum = state.learnIndex + 1;
    els.deckStepCounter.textContent = "Lesson " + stepNum + " of " + totalInDeck;
    els.deckProgressFill.style.width = Math.round((stepNum / Math.max(1, totalInDeck)) * 100) + "%";

    const split = splitLessonBody(tip.body);

    const autoChecked =
      window.EMAIL_TIPS_AUTO_CHECKED_IDS instanceof Set && window.EMAIL_TIPS_AUTO_CHECKED_IDS.has(tip.id);

    const statusBadge = hit
      ? `<span class="lesson-status-pill is-flagged">Spotted in your email · ${escapeHtml(hit.impact)}</span>`
      : autoChecked
      ? `<span class="lesson-status-pill is-clean">&#10003; Passed in your HTML</span>`
      : `<span class="lesson-status-pill is-manual">Manual check · Best practice</span>`;

    const blocks = [];
    if (split.how) {
      blocks.push(
        `<div class="lesson-block">` +
          `<span class="lesson-block-label">Why it matters</span>` +
          `<p class="lesson-block-text">${formatTipText(split.why)}</p>` +
          `</div>`
      );
      blocks.push(
        `<div class="lesson-block">` +
          `<span class="lesson-block-label">How to apply it</span>` +
          `<p class="lesson-block-text">${formatTipText(split.how)}</p>` +
          `</div>`
      );
    } else {
      blocks.push(
        `<div class="lesson-block">` +
          `<span class="lesson-block-label">The rule</span>` +
          `<p class="lesson-block-text">${formatTipText(split.why)}</p>` +
          `</div>`
      );
    }

    if (hit && hit.detail) {
      let actionHtml = "";
      if (hit.actionAttr && hit.actionLabel) {
        actionHtml =
          `<div class="lesson-live-action">` +
          `<button type="button" class="lesson-fix-btn" ${hit.actionAttr}>${escapeHtml(hit.actionLabel)}</button>` +
          `</div>`;
      }
      blocks.push(
        `<div class="lesson-block is-live">` +
          `<span class="lesson-block-label">In your email right now</span>` +
          `<p class="lesson-block-text">${formatTipText(hit.detail)}</p>` +
          actionHtml +
          `</div>`
      );
    }

    els.deckStage.innerHTML =
      `<article class="lesson-card">` +
      `<div class="lesson-badges">` +
      `<div class="lesson-badges-left">` +
      `<span class="lesson-cat-pill">${escapeHtml(tip.cat)}</span>` +
      `<span class="lesson-num">Rule #${tip.id}</span>` +
      (isLearned ? `<span class="lesson-learned-note">&#10003; Learned</span>` : "") +
      `</div>` +
      statusBadge +
      `</div>` +
      `<h3 class="lesson-title">${formatTipText(tip.title)}</h3>` +
      `<div class="lesson-blocks">${blocks.join("")}</div>` +
      `</article>`;

    els.btnDeckPrev.disabled = state.learnIndex === 0;
    els.btnDeckPrev.style.opacity = state.learnIndex === 0 ? "0.45" : "1";
    els.btnDeckSkip.textContent = stepNum === totalInDeck ? "Finish without marking" : "Skip for now";
    els.btnDeckLearned.innerHTML = isLearned
      ? stepNum === totalInDeck
        ? "Finish Track &rarr;"
        : "Next Lesson &rarr;"
      : stepNum === totalInDeck
      ? "&#10003; Mark Learned &amp; Finish"
      : "&#10003; Got it, next lesson &rarr;";
  }

  function renderAll() {
    const a = state.analysis;
    if (!a) return;
    renderUnifiedHierarchy(a);
    renderCodeFatControls(a);
    renderNegativeSpaceControls(a);
    renderBase64Controls(a);
    renderSectionHierarchy(a);
    updateMetricsAndPreview();
  }

  function loadHtml(html, toastMessage) {
    state.rawHtml = html;
    state.toggles = {
      stripComments: false,
      stripWhitespace: false,
      stripEspAttrs: false,
      pruneUnusedCss: false,
      compactInlineStyles: false,
      stripMsoComments: false,
      collapseAllSpacers: false,
      tightenPadding: false,
      replaceBase64: false,
    };
    state.elementsFilter = "all";
    state.excludedSpacers = new Set();
    state.excludedSections = new Set();
    state.base64CustomUrls = {};
    state.analysis = analyzeEmail(html);
    renderAll();
    if (toastMessage) showToast(toastMessage);
  }

  /* ---------- Content & Important Element Deletion Warning Guard ---------- */

  function inspectSectionImpact(secId) {
    const sec = state.analysis && state.analysis.sections.find((s) => s.id === secId);
    const doc = parseHtmlDoc(state.rawHtml || "");
    assignDeterministicIds(doc);
    const node = doc.querySelector('[data-eu-id="' + secId + '"]');

    const textAll = node ? (node.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim() : "";
    const words = sec ? sec.words : node ? extractVisibleWords({ body: node }).length : 0;
    const links = node ? node.querySelectorAll("a[href]").length : 0;
    const images = node ? [...node.querySelectorAll("img")].filter(isRealImage).length : 0;
    const hasHeading = Boolean(node && node.querySelector("h1, h2"));
    const hasUnsubscribe = /unsubscribe|manage preferences|opt[\s-]?out|email preferences/i.test(
      textAll + " " + (node ? node.innerHTML : "")
    );
    const hasHeaderOrLogo = /header|logo/i.test(sec ? sec.label : "");

    return {
      id: secId,
      label: sec ? sec.label : "Email section",
      bytes: sec ? sec.bytes : node ? byteSize(node.outerHTML) : 0,
      words,
      links,
      images,
      hasHeading,
      hasUnsubscribe,
      hasHeaderOrLogo,
    };
  }

  function closeConfirmWarning(runCancel) {
    const action = pendingConfirmAction;
    pendingConfirmAction = null;
    els.confirmModal.hidden = true;
    if (runCancel && action && typeof action.onCancel === "function") {
      action.onCancel();
    }
  }

  function openConfirmWarning(cfg) {
    pendingConfirmAction = {
      onProceed: cfg.onProceed,
      onCancel: cfg.onCancel,
    };
    els.confirmBadge.textContent = cfg.badge || "\u26A0 Content Protection";
    els.confirmBadge.classList.toggle("is-critical", Boolean(cfg.critical));
    els.confirmTitle.textContent = cfg.title;
    els.confirmBody.textContent = cfg.body;

    els.confirmChips.innerHTML = (cfg.chips || [])
      .map(
        (chip) =>
          `<span class="confirm-chip ${chip.danger ? "is-danger" : ""}">${escapeHtml(chip.label)}</span>`
      )
      .join("");

    if (cfg.complianceNote) {
      els.confirmCompliance.hidden = false;
      els.confirmCompliance.textContent = cfg.complianceNote;
    } else {
      els.confirmCompliance.hidden = true;
    }

    els.btnConfirmKeep.textContent = cfg.keepLabel || "Keep in email";
    els.btnConfirmProceed.textContent = cfg.proceedLabel || "Hide anyway";
    els.confirmModal.hidden = false;
    els.btnConfirmKeep.focus();
  }

  function confirmRemoveSection(secId, onCancel) {
    const info = inspectSectionImpact(secId);
    const chips = [];
    if (info.words > 0) chips.push({ label: info.words + " visible words", danger: true });
    if (info.links > 0) chips.push({ label: info.links + (info.links === 1 ? " link / CTA" : " links / CTAs"), danger: info.hasUnsubscribe });
    if (info.images > 0) chips.push({ label: info.images + (info.images === 1 ? " image" : " images") });
    if (info.bytes > 0) chips.push({ label: "Saves " + fmtKb(info.bytes) });

    const isCritical = info.hasUnsubscribe;
    const isImportantHero = info.hasHeading || info.hasHeaderOrLogo;

    openConfirmWarning({
      badge: isCritical
        ? "\u26A0 Required Legal / Unsubscribe Part"
        : isImportantHero
        ? "\u26A0 Important Email Content"
        : "\u26A0 Visible Email Text",
      critical: isCritical,
      title: isCritical
        ? 'Hold on! "' + info.label + '" contains your Unsubscribe link.'
        : 'Hide "' + info.label + '" from your email?',
      body: isCritical
        ? "Removing this block deletes your footer or unsubscribe link from the exported HTML. Keep it so subscribers can opt out cleanly."
        : "This block contains real subscriber-facing content from your original email. Try removing invisible clutter and empty space first before hiding real text or visuals.",
      chips,
      complianceNote: isCritical
        ? "Compliance warning: Sending marketing email without a working unsubscribe link violates GDPR, CAN-SPAM, and Gmail/Yahoo bulk-sender rules."
        : "",
      keepLabel: isCritical ? "Keep Footer & Unsubscribe" : "Keep in email",
      proceedLabel: isCritical ? "Hide anyway (not recommended)" : "Hide section anyway",
      onProceed: () => {
        state.excludedSections.add(secId);
        renderAll();
        showToast(
          "Hid " + info.label + " (-" + fmtKb(info.bytes) + ")",
          () => {
            state.excludedSections.delete(secId);
            renderAll();
          }
        );
      },
      onCancel,
    });
  }

  function confirmStripMsoComments(onCancel) {
    const positiveMsoRe = /<!--\[if\s+(?!.*!mso)[^\]]*\bmso\b[^\]]*\]>[\s\S]*?<!\[endif\]-->/gi;
    const msoCount = ((state.rawHtml || "").match(positiveMsoRe) || []).length;
    const vmlCount = ((state.rawHtml || "").match(/<v:[a-z]+/gi) || []).length;
    const saved = state.analysis ? Math.max(0, state.analysis.savings.stripMsoComments) : 0;

    if (msoCount === 0 && vmlCount === 0) {
      state.toggles.stripMsoComments = true;
      renderAll();
      return;
    }

    const chips = [
      { label: msoCount + " Outlook fallback block(s)", danger: true },
      ...(vmlCount > 0 ? [{ label: vmlCount + " VML button/shape tag(s)", danger: true }] : []),
      ...(saved > 0 ? [{ label: "Saves " + fmtKb(saved) }] : []),
    ];

    openConfirmWarning({
      badge: "\u26A0 Classic Windows Outlook Protection",
      critical: vmlCount > 0,
      title: "Remove Windows Outlook backup code?",
      body:
        "Removing MSO fallback tables or VML buttons is usually fine for B2C lists (Gmail and iPhone), but can cause buttons or multi-column layouts to break in corporate Desktop Outlook.",
      chips,
      complianceNote: "",
      keepLabel: "Keep Outlook code",
      proceedLabel: "Remove Outlook code",
      onProceed: () => {
        state.toggles.stripMsoComments = true;
        renderAll();
        showToast("Removed legacy Desktop Outlook fallback code");
      },
      onCancel,
    });
  }

  els.btnConfirmKeep.addEventListener("click", () => closeConfirmWarning(true));
  els.btnCloseConfirm.addEventListener("click", () => closeConfirmWarning(true));
  els.confirmModal.addEventListener("click", (e) => {
    if (e.target === els.confirmModal) closeConfirmWarning(true);
  });
  els.btnConfirmProceed.addEventListener("click", () => {
    const action = pendingConfirmAction;
    pendingConfirmAction = null;
    els.confirmModal.hidden = true;
    if (action && typeof action.onProceed === "function") {
      action.onProceed();
    }
  });

  /* ---------- Event Wiring ---------- */

  document.addEventListener("change", (e) => {
    const toggleKey = e.target.getAttribute("data-toggle-key");
    if (toggleKey) {
      if (toggleKey === "stripMsoComments" && e.target.checked) {
        const inputEl = e.target;
        inputEl.checked = false;
        confirmStripMsoComments(() => {
          inputEl.checked = false;
        });
        return;
      }
      state.toggles[toggleKey] = e.target.checked;
      renderAll();
      return;
    }

    const spacerId = e.target.getAttribute("data-spacer-id");
    if (spacerId) {
      if (e.target.checked) state.excludedSpacers.delete(spacerId);
      else state.excludedSpacers.add(spacerId);
      renderAll();
      return;
    }

    const sectionId = e.target.getAttribute("data-section-id");
    if (sectionId) {
      if (e.target.checked) {
        state.excludedSections.delete(sectionId);
        renderAll();
      } else {
        const inputEl = e.target;
        inputEl.checked = true;
        confirmRemoveSection(sectionId, () => {
          inputEl.checked = true;
        });
      }
    }
  });

  function postPreviewHighlight(id, scroll) {
    if (!els.previewFrame.contentWindow) return;
    els.previewFrame.contentWindow.postMessage({ type: "eu-highlight", id: id || "", scroll: Boolean(scroll) }, "*");
  }

  [els.unifiedHierarchyList, els.elementsBreakdownList, els.sectionsList, els.spacerItemsList].forEach((listEl) => {
    if (!listEl) return;
    listEl.addEventListener("mouseover", (e) => {
      const card = e.target.closest("[data-hover-id]");
      if (card) postPreviewHighlight(card.getAttribute("data-hover-id"), false);
    });
    listEl.addEventListener("mouseout", (e) => {
      if (!e.relatedTarget || !listEl.contains(e.relatedTarget)) {
        postPreviewHighlight("", false);
      }
    });
    listEl.addEventListener("click", (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "BUTTON") return;
      const card = e.target.closest("[data-hover-id]");
      if (card) postPreviewHighlight(card.getAttribute("data-hover-id"), true);
    });
  });

  // Filter chips & harmless action buttons inside All Elements by Size
  if (els.elementsFilterRow) {
    els.elementsFilterRow.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-el-filter]");
      if (!chip) return;
      state.elementsFilter = chip.getAttribute("data-el-filter") || "all";
      if (state.lastResult && state.analysis) {
        renderElementsBreakdown(state.lastResult, state.analysis);
      }
    });
  }

  if (els.elementsBreakdownList) {
    els.elementsBreakdownList.addEventListener("click", async (e) => {
      const toggleBtn = e.target.closest("[data-el-toggle]");
      if (toggleBtn) {
        const key = toggleBtn.getAttribute("data-el-toggle");
        state.toggles[key] = true;
        renderAll();
        showToast("Applied harmless optimization (0 words lost)");
        return;
      }
      const spacerBtn = e.target.closest("[data-el-spacer]");
      if (spacerBtn) {
        const spId = spacerBtn.getAttribute("data-el-spacer");
        const sp = state.analysis && state.analysis.spacers.find((s) => s.id === spId);
        state.excludedSpacers.add(spId);
        renderAll();
        showToast(
          "Removed " + (sp ? sp.label + " (-" + fmtSizeSmart(sp.bytes) + ")" : "empty gap"),
          () => {
            state.excludedSpacers.delete(spId);
            renderAll();
          }
        );
        return;
      }
      const copyBtn = e.target.closest("[data-el-copy]");
      if (copyBtn) {
        const itemId = copyBtn.getAttribute("data-el-copy");
        const entry = state.lastElementsSnippets.get(itemId);
        if (!entry) return;
        try {
          await navigator.clipboard.writeText(entry.snippet);
          showToast(
            "Copied " +
              entry.label.replace(/^copy\s+/i, "").toLowerCase() +
              " (" +
              fmtSizeSmart(byteSize(entry.snippet)) +
              ")"
          );
        } catch (_) {
          showToast("Clipboard blocked by browser");
        }
      }
    });
  }

  // One-click Remove / Restore buttons inside the unified Hierarchy tab
  els.unifiedHierarchyList.addEventListener("click", (e) => {
    const toggleBtn = e.target.closest("[data-hier-toggle]");
    if (toggleBtn) {
      const key = toggleBtn.getAttribute("data-hier-toggle");
      if (key === "stripMsoComments" && !state.toggles.stripMsoComments) {
        confirmStripMsoComments();
        return;
      }
      state.toggles[key] = !state.toggles[key];
      renderAll();
      return;
    }
    const secBtn = e.target.closest("[data-hier-section]");
    if (secBtn) {
      const id = secBtn.getAttribute("data-hier-section");
      if (state.excludedSections.has(id)) {
        state.excludedSections.delete(id);
        renderAll();
      } else {
        confirmRemoveSection(id);
      }
    }
  });

  // Listen for direct click-to-remove actions from inside the live email preview
  window.addEventListener("message", (e) => {
    if (!e.data || !e.data.type) return;
    if (e.data.type === "eu-remove-spacer" && e.data.id) {
      const id = e.data.id;
      const sp = state.analysis && state.analysis.spacers.find((s) => s.id === id);
      state.excludedSpacers.add(id);
      renderAll();
      showToast(
        "Removed " + (sp ? sp.label + " (-" + fmtKb(sp.bytes) + ")" : "blank gap"),
        () => {
          state.excludedSpacers.delete(id);
          renderAll();
        }
      );
    } else if (e.data.type === "eu-remove-section" && e.data.id) {
      confirmRemoveSection(e.data.id);
    }
  });

  async function copyCleanHtmlWithGuard() {
    const pending = countPendingBase64Placeholders();
    try {
      await navigator.clipboard.writeText(state.lastSlimHtml);
      const sizeStr = fmtKb(byteSize(state.lastSlimHtml));
      showToast(
        pending > 0
          ? "Copied (" + sizeStr + ") - replace " + pending + " placeholder image URL before sending"
          : "Copied clean HTML (" + sizeStr + ")"
      );
    } catch (_) {
      showToast("Clipboard blocked. Use Download instead.");
    }
  }

  // Main Green Advisor Action Button
  els.btnAdvisorMain.addEventListener("click", async () => {
    const mode = els.btnAdvisorMain.getAttribute("data-advisor-mode");
    if (mode === "safe") {
      state.toggles.pruneUnusedCss = true;
      state.toggles.stripComments = true;
      state.toggles.stripWhitespace = true;
      state.toggles.stripEspAttrs = true;
      state.toggles.compactInlineStyles = true;
      state.toggles.collapseAllSpacers = true;
      renderAll();
      showToast("Safe cleanup applied (0 words lost)");
    } else if (mode === "outlook") {
      confirmStripMsoComments();
    } else if (mode === "compromise") {
      openCategory("hierarchy");
    } else if (mode === "copy") {
      await copyCleanHtmlWithGuard();
    }
  });

  document.getElementById("btn-reset-toggles").addEventListener("click", () => {
    loadHtml(state.rawHtml, "Reset all toggles");
  });

  els.toggleHighlightSpace.addEventListener("change", () => {
    state.highlightNegativeSpace = els.toggleHighlightSpace.checked;
    updateMetricsAndPreview();
  });

  els.viewDesktop.addEventListener("click", () => {
    state.viewport = "desktop";
    els.previewFrame.classList.add("is-desktop");
    els.previewFrame.classList.remove("is-mobile");
    setRightTab("preview");
    updateMetricsAndPreview();
  });

  els.viewMobile.addEventListener("click", () => {
    state.viewport = "mobile";
    els.previewFrame.classList.add("is-mobile");
    els.previewFrame.classList.remove("is-desktop");
    setRightTab("preview");
    updateMetricsAndPreview();
  });

  els.btnTestIt.addEventListener("click", () => {
    setRightTab(state.rightTab === "test" ? "preview" : "test");
  });

  els.btnExitTest.addEventListener("click", () => {
    setRightTab("preview");
  });

  document.querySelectorAll("[data-test-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.testMode = btn.getAttribute("data-test-mode");
      renderTestLab();
    });
  });

  els.btnCompareSplit.addEventListener("click", () => {
    state.compareMode = "split";
    renderTestLab();
  });

  els.btnCompareFlip.addEventListener("click", () => {
    state.compareMode = "flip";
    renderTestLab();
  });

  els.btnFlipOrig.addEventListener("click", () => {
    state.flipSide = "orig";
    renderTestLab();
  });

  els.btnFlipClean.addEventListener("click", () => {
    state.flipSide = "clean";
    renderTestLab();
  });

  // Live Base64 custom hosted URL input (keeps focus while updating preview & advisor live)
  els.base64List.addEventListener("input", (e) => {
    const idx = e.target.getAttribute("data-b64-url-idx");
    if (!idx) return;
    state.base64CustomUrls[idx] = e.target.value;
    const pending = countPendingBase64Placeholders();
    const noteEl = els.base64List.querySelector(".base64-warn-note");
    if (noteEl) {
      noteEl.hidden = pending === 0;
      if (pending > 0) {
        noteEl.textContent =
          "Paste your real hosted image URL above before sending (" + pending + " placeholder left).";
      }
    }
    updateMetricsAndPreview();
  });

  els.testChecksCard.addEventListener("click", (e) => {
    const fixBtn = e.target.closest("[data-test-fix]");
    if (!fixBtn) return;
    const action = fixBtn.getAttribute("data-test-fix");
    if (action === "apply-safe") {
      state.toggles.pruneUnusedCss = true;
      state.toggles.stripComments = true;
      state.toggles.stripWhitespace = true;
      state.toggles.stripEspAttrs = true;
      state.toggles.compactInlineStyles = true;
      state.toggles.collapseAllSpacers = true;
      renderAll();
      showToast("Safe cleanup applied (0 words lost)");
    } else if (action === "prune-css") {
      state.toggles.pruneUnusedCss = true;
      renderAll();
      showToast("Removed unused styling code");
    } else if (action === "restore-mso") {
      state.toggles.stripMsoComments = false;
      renderAll();
      showToast("Restored Windows Outlook fallback code");
    } else if (action === "replace-base64") {
      state.toggles.replaceBase64 = true;
      renderAll();
      openCategory("clutter");
      showToast("Swapped base64 image - paste your real hosted URL in Invisible clutter");
    }
  });

  // Export buttons
  document.getElementById("btn-copy-html").addEventListener("click", copyCleanHtmlWithGuard);

  document.getElementById("btn-download-html").addEventListener("click", () => {
    const pending = countPendingBase64Placeholders();
    const blob = new Blob([state.lastSlimHtml], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "email-slimmed.html";
    a.click();
    URL.revokeObjectURL(url);
    showToast(
      pending > 0
        ? "Downloaded - replace " + pending + " placeholder image URL before sending"
        : "Downloaded email-slimmed.html"
    );
  });

  // Load sample & Paste modal
  document.getElementById("btn-load-sample").addEventListener("click", () => {
    loadHtml(window.EMAIL_UNCLIP_SAMPLE, "Loaded 131 KB bloated sample email");
  });

  function openModal() {
    els.pasteTextarea.value = "";
    els.pasteModal.hidden = false;
    els.pasteTextarea.focus();
  }

  function closeModal() {
    els.pasteModal.hidden = true;
  }

  document.getElementById("btn-open-paste").addEventListener("click", openModal);
  document.getElementById("btn-close-modal").addEventListener("click", closeModal);
  document.getElementById("btn-cancel-modal").addEventListener("click", closeModal);
  els.pasteModal.addEventListener("click", (e) => {
    if (e.target === els.pasteModal) closeModal();
  });
  document.getElementById("btn-paste-sample").addEventListener("click", () => {
    els.pasteTextarea.value = window.EMAIL_UNCLIP_SAMPLE;
  });
  document.getElementById("btn-analyze-paste").addEventListener("click", () => {
    const val = els.pasteTextarea.value.trim();
    if (val.length < 30) {
      showToast("Paste a full HTML email snippet first");
      return;
    }
    closeModal();
    loadHtml(val, "Analyzed your email HTML");
  });

  // Drag-and-drop file upload
  function handleFile(file) {
    if (!file) return;
    if (file.size === 0) {
      showToast("That file is empty - upload a non-empty .html email");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || "").trim();
      if (content.length < 20) {
        showToast("File looks empty or too short to be an HTML email");
        return;
      }
      loadHtml(content, "Loaded " + file.name);
    };
    reader.readAsText(file);
  }

  const CATEGORY_META = {
    hierarchy: "Biggest Space Hogs",
    elements: "All Elements by Size",
    clutter: "Invisible Clutter",
    space: "Empty Space & Gaps",
    sections: "Your Email Sections",
  };

  function openCategory(catId) {
    state.activeCategory = catId;
    const isHome = !catId;
    els.panelHome.hidden = !isHome;
    els.drillHeader.hidden = isHome;
    ["hierarchy", "elements", "clutter", "space", "sections"].forEach((id) => {
      const panel = document.getElementById("panel-" + id);
      if (panel) panel.hidden = id !== catId;
    });
    if (!isHome) {
      els.drillTitle.textContent = CATEGORY_META[catId] || "Options";
      renderAll();
    }
  }

  document.querySelectorAll("[data-open-cat]").forEach((card) => {
    card.addEventListener("click", () => {
      openCategory(card.getAttribute("data-open-cat"));
    });
  });

  els.btnBackCategories.addEventListener("click", () => {
    openCategory(null);
  });

  // Guided Email Learning Studio Modal Wiring
  document.getElementById("btn-open-tips-library").addEventListener("click", () => {
    state.learnView = "home";
    state.tipsQuery = "";
    els.tipsSearchInput.value = "";
    els.tipsModal.hidden = false;
    renderTipsLibraryModal();
  });

  document.getElementById("btn-close-tips-modal").addEventListener("click", () => {
    els.tipsModal.hidden = true;
  });

  els.tipsModal.addEventListener("click", (e) => {
    if (e.target === els.tipsModal) els.tipsModal.hidden = true;
  });

  els.tipsSearchInput.addEventListener("input", () => {
    state.tipsQuery = els.tipsSearchInput.value;
    renderTipsLibraryModal();
  });

  els.btnStartFlaggedTrack.addEventListener("click", () => {
    startLearningTrack("flagged");
  });

  els.learnTracksGrid.addEventListener("click", (e) => {
    const card = e.target.closest("[data-start-track]");
    if (!card) return;
    startLearningTrack(card.getAttribute("data-start-track"));
  });

  els.tipsModalList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-open-lesson-id]");
    if (!btn) return;
    const tipId = parseInt(btn.getAttribute("data-open-lesson-id"), 10);
    const catId = btn.getAttribute("data-open-lesson-cat");
    startLearningTrack(catId, tipId);
  });

  els.btnResetLearning.addEventListener("click", () => {
    state.learnedTips = new Set();
    saveLearnedTips();
    renderTipsLibraryModal();
    showToast("Learning progress reset");
  });

  els.btnDeckBack.addEventListener("click", () => {
    state.learnView = "home";
    renderTipsLibraryModal();
  });

  els.btnDeckPrev.addEventListener("click", () => {
    if (state.learnIndex > 0) {
      state.learnIndex--;
      renderTipsLibraryModal();
    }
  });

  els.btnDeckSkip.addEventListener("click", () => {
    if (state.learnIndex < state.learnDeckIds.length) {
      state.learnIndex++;
      renderTipsLibraryModal();
    }
  });

  els.btnDeckLearned.addEventListener("click", () => {
    const tipId = state.learnDeckIds[state.learnIndex];
    if (tipId !== undefined && !state.learnedTips.has(tipId)) {
      state.learnedTips.add(tipId);
      saveLearnedTips();
    }
    if (state.learnIndex < state.learnDeckIds.length) {
      state.learnIndex++;
      renderTipsLibraryModal();
    }
  });

  // Live 1-click fix buttons & track-complete actions inside the lesson card
  els.deckStage.addEventListener("click", (e) => {
    const toggleBtn = e.target.closest("[data-comp-toggle]");
    if (toggleBtn) {
      const key = toggleBtn.getAttribute("data-comp-toggle");
      if (key === "stripMsoComments" && !state.toggles.stripMsoComments) {
        confirmStripMsoComments();
        return;
      }
      state.toggles[key] = true;
      renderAll();
      showToast("Fix applied! Email size is now " + fmtKb(byteSize(state.lastSlimHtml)));
      return;
    }
    const secBtn = e.target.closest("[data-comp-section]");
    if (secBtn) {
      const secId = secBtn.getAttribute("data-comp-section");
      confirmRemoveSection(secId);
      return;
    }
    if (e.target.closest("#btn-deck-restart")) {
      state.learnIndex = 0;
      renderTipsLibraryModal();
      return;
    }
    if (e.target.closest("#btn-deck-done-home")) {
      state.learnView = "home";
      renderTipsLibraryModal();
    }
  });

  // Keyboard navigation inside modals (Escape closes Confirm, Paste, or Learning Studio)
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!els.confirmModal.hidden) {
        closeConfirmWarning(true);
        return;
      }
      if (!els.pasteModal.hidden) {
        closeModal();
        return;
      }
      if (!els.tipsModal.hidden) {
        els.tipsModal.hidden = true;
        return;
      }
    }
    if (els.tipsModal.hidden) return;
    if (state.learnView !== "deck" || document.activeElement === els.tipsSearchInput) return;
    if (e.key === "ArrowLeft" && state.learnIndex > 0) {
      state.learnIndex--;
      renderTipsLibraryModal();
    } else if (e.key === "ArrowRight" && state.learnIndex < state.learnDeckIds.length) {
      state.learnIndex++;
      renderTipsLibraryModal();
    }
  });

  // Upload trigger & Drag-and-drop onto workspace
  els.uploadTrigger.addEventListener("click", () => els.fileInput.click());
  els.fileInput.addEventListener("change", () => {
    if (els.fileInput.files && els.fileInput.files[0]) {
      handleFile(els.fileInput.files[0]);
      els.fileInput.value = "";
    }
  });
  ["dragenter", "dragover"].forEach((evt) => {
    els.dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      els.dropZone.classList.add("is-dragover");
    });
  });
  ["dragleave", "drop"].forEach((evt) => {
    els.dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      els.dropZone.classList.remove("is-dragover");
    });
  });
  els.dropZone.addEventListener("drop", (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleFile(file);
  });

  // Boot with realistic bloated sample so first visit is instantly interactive
  loadHtml(window.EMAIL_UNCLIP_SAMPLE);
})();
