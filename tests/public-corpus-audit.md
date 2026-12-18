# Public template source audit (2026-12-17)

The complete sources were retrieved from GitHub using the file API. The focused source test ran the tokenizer, comment classification and exact adjacent duplicate-inline logic against those strings. This was not a full Chromium run of each public file. Direct source downloads into the local browser test environment failed; the full-app corpus runner is included for a network-enabled environment. The values below are the focused test's exact UTF-8 byte measurements; they are not claims of verified client rendering or fully optimized size. All six tokenizer outputs reconciled exactly with their input; no conditional comments were selected. No messages were sent.

| Template | Git blob SHA | Input bytes | Eligible comments | Protected comments | Duplicate-inline attrs | Candidate reduction (bytes) |
|---|---|---:|---:|---:|---:|---:|
| [Cerberus Hybrid](https://github.com/emailmonday/Cerberus/blob/main/cerberus-hybrid.html) | a9e51c42a2a533429b7df5788813eda27fe40b74 | 43,254 | 49 | 37 | 0 | 2,828 |
| [Cerberus Responsive](https://github.com/emailmonday/Cerberus/blob/main/cerberus-responsive.html) | 2810f0f5ed20638c0afedde44f796f05c53eea3b | 34,839 | 65 | 19 | 0 | 2,932 |
| [Cerberus Fluid](https://github.com/emailmonday/Cerberus/blob/main/cerberus-fluid.html) | 42dae51c2989d34c92f60f409b68356acbd44996 | 22,164 | 37 | 17 | 0 | 2,421 |
| [Mailgun Alert](https://github.com/mailgun/transactional-email-templates/blob/master/templates/alert.html) | 7d60d1d09eefa6decb17c5aaa04f1a6eae783cab | 8,816 | 0 | 6 | 0 | 0 |
| [Mailgun Billing](https://github.com/mailgun/transactional-email-templates/blob/master/templates/billing.html) | 9382d3431484530eceb1594fff70d5a22999abdd | 13,419 | 0 | 4 | 0 | 0 |
| [Mailchimp 2-column left sidebar](https://github.com/mailchimp/email-blueprints/blob/master/templates/2col-1-2-leftsidebar.html) | 2de26fdce555f5a02749ef1c0e06f0b04eb65fca | 36,532 | 0 | 29 | 0 | 0 |

## Findings
Cerberus includes intentional repeated CTA destinations and conditional compatibility markup; documentation comments were the principal candidate for final-export cleanup. Mailgun's examples had no eligible prose comments. Mailchimp includes merge tags and client-added selectors, so source edits were withheld rather than treating those features as unnecessary. All six inputs were already below the 85 KiB working target: the application should not recommend applying edits solely for compression.

References: https://developers.google.com/workspace/gmail/design/css ; https://mailchimp.com/help/use-the-css-inliner/ ; https://email.digital.nsw.gov.au/development/best-practices ; https://www.cerberusemail.com/ .
