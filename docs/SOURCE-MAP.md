# Public source navigation

Audit source: https://s4access.com/ and https://s4access.com/sitemap.xml

The project intentionally uses the original compiled frontend rather than a speculative reconstruction. The HTML responses are saved with their actual class names, original image paths, original text and inline client bootstrap data. The original compiled CSS/JS is stored at its original path, so DevTools Sources and VS Code Find in Files locate the same selectors as the live website.

## Source files and motion reference

| Feature | Original public source file | Search terms |
|---|---|---|
| Global typography and navigation | `capture/site/_next/static/chunks/079j0wwk75p25.css` | Barlow, Roboto Mono, mobile-nav-menu, header |
| Header/mobile interactions | `capture/site/_next/static/chunks/0cgt_pzndizif.js` | mobile-menu-toggle, megamenu |
| Desktop hero carousel | `capture/site/_next/static/chunks/0turtsvg4ayz8.js` | setInterval, carousel-slides, translateX, Slide 1 |
| Carousel layout and transition | `capture/site/_next/static/chunks/063wuqv3~bo8p.css` | carousel-slides, carousel-section |
| Mega menu styles | `capture/site/_next/static/chunks/09pgam~2zyx3~.css` | megamenu |
| Swiper core and pagination | `capture/site/_next/static/chunks/0r1i1x.r-3jd0.js` | swiper, pagination |
| Careers testimonials | `capture/site/_next/static/chunks/0xo1a24f0klcu.js` | testimonial, slidesPerView |
| Services page/layout | `capture/site/_next/static/chunks/0t3yx342o5p4-.css` | services-hero-left, services-hero-right |
| Article layout/styles | `capture/site/_next/static/chunks/0d~lw31w6_~oq.css` | blog-hero-image-v2 |
| Contact form styles | `capture/site/_next/static/chunks/0urn33ijhwkt-.css` | contact-form, contact-input |
| Contact client UI | `capture/site/_next/static/chunks/03m21r~1eg-br.js` | contact-form |
| About page styles | `capture/site/_next/static/chunks/172et2milmh51.css` | about-image-section |
| CTA background | `capture/site/_next/static/chunks/0.ll35~rw.7_r.css` | image-cta-section |

The live hero's timer advances every 10 seconds and the public stylesheet sets a 500ms horizontal transition. Swiper handles the public card/testimonial sliders. The captured CSS/JS are the site's actual motion mechanisms; no GSAP replacement was added. The observed bundles contain no confirmed GSAP/ScrollTrigger implementation. View the source with VS Code Format Document or DevTools Pretty Print; for an exact match keep the original files unchanged.

## Brand tokens from actual source

- Primary mint #40FFC9, deep blue #003377, black #000000, white #FFFFFF, alternate grey #F4F4F4, charcoal #2E3840/#2E3841, pale cyan #E0FFFF.
- Barlow default typography; Roboto Mono navigation/action text. Public Google font CSS also requests Poppins and JetBrains Mono.
- Measured desktop hero 50px/60px, section H2 48px/62.4px, body 18px/28.8px; mobile CSS switches common section type to 35px/16px at 800px.
- Common desktop 100px vertical/50px horizontal section padding; mobile 60px/20px; published common link animation around 300ms.
- Site images are preserved without resizing or WebP re-encoding. Their actual public URLs and hashes are listed in the manifest.

This is an inferred web design inventory, not a standalone official brand guide. A previous reconstruction is separate; do not use that reconstructed project to infer the original DOM or CSS.

## Capture verification and completeness

All 53 public sitemap URLs returned HTTP 200. SHA-256 checked 339 saved source files (53 HTML pages, 285 resources and the sitemap). Every image, stylesheet and script explicitly referenced in the 53 HTML responses is present. Five additional URL candidates found in string scanning returned 404; they are recorded in the manifest and were not required by the actual HTML image/style/script elements. No public source map was linked from the fetched JavaScript bundles. The Next static Flight payload is retained in each original HTML file; the separate route prefetch segment endpoints are not included.

**Exact desktop comparison:** the live homepage and locally replayed homepage were both rendered at 1440×900 in Chromium, with the same slide active. PNG pixel comparison returned zero differing RGB pixels. This verifies the specific homepage viewport/state, not every viewport or state. The original local carousel dot moved the track by −1440 px; the service category selection changed the active category and content; mobile menu opened. The local replay does not send analytics/form requests or implement the separate live routing backend. All 53 routes were opened at desktop width and 11 representative routes at mobile width with zero JavaScript exceptions. One dynamically requested public customer-success banner was identified during browser testing, downloaded and added to the archive.

## Complete source route list

| Live page | Exact local HTML response |
|---|---|
| [/](https://s4access.com/) | `capture/pages/index.html` |
| [/about](https://s4access.com/about) | `capture/pages/about/index.html` |
| [/contact](https://s4access.com/contact) | `capture/pages/contact/index.html` |
| [/customer-success](https://s4access.com/customer-success) | `capture/pages/customer-success/index.html` |
| [/insights](https://s4access.com/insights) | `capture/pages/insights/index.html` |
| [/services](https://s4access.com/services) | `capture/pages/services/index.html` |
| [/careers](https://s4access.com/careers) | `capture/pages/careers/index.html` |
| [/careers/senior-consultant-sap-btp-security-grc](https://s4access.com/careers/senior-consultant-sap-btp-security-grc) | `capture/pages/careers/senior-consultant-sap-btp-security-grc/index.html` |
| [/services/sap-access-management-review](https://s4access.com/services/sap-access-management-review) | `capture/pages/services/sap-access-management-review/index.html` |
| [/services/sod-strategy-approach](https://s4access.com/services/sod-strategy-approach) | `capture/pages/services/sod-strategy-approach/index.html` |
| [/services/sap-access-management-automation](https://s4access.com/services/sap-access-management-automation) | `capture/pages/services/sap-access-management-automation/index.html` |
| [/services/sap-s4-access-implementation](https://s4access.com/services/sap-s4-access-implementation) | `capture/pages/services/sap-s4-access-implementation/index.html` |
| [/services/sod-role-redesign](https://s4access.com/services/sod-role-redesign) | `capture/pages/services/sod-role-redesign/index.html` |
| [/services/reorganisation-ma-projects](https://s4access.com/services/reorganisation-ma-projects) | `capture/pages/services/reorganisation-ma-projects/index.html` |
| [/services/outsourced-access-management](https://s4access.com/services/outsourced-access-management) | `capture/pages/services/outsourced-access-management/index.html` |
| [/services/authorisation-concept-owner](https://s4access.com/services/authorisation-concept-owner) | `capture/pages/services/authorisation-concept-owner/index.html` |
| [/services/security-architect](https://s4access.com/services/security-architect) | `capture/pages/services/security-architect/index.html` |
| [/services/access-risk-sod-management](https://s4access.com/services/access-risk-sod-management) | `capture/pages/services/access-risk-sod-management/index.html` |
| [/services/ff-log-review-automation](https://s4access.com/services/ff-log-review-automation) | `capture/pages/services/ff-log-review-automation/index.html` |
| [/services/sap-license-optimisation](https://s4access.com/services/sap-license-optimisation) | `capture/pages/services/sap-license-optimisation/index.html` |
| [/customer-success/sap-ucon-implementation](https://s4access.com/customer-success/sap-ucon-implementation) | `capture/pages/customer-success/sap-ucon-implementation/index.html` |
| [/blogs/sap-access-management-cost-drivers](https://s4access.com/blogs/sap-access-management-cost-drivers) | `capture/pages/blogs/sap-access-management-cost-drivers/index.html` |
| [/blogs/sap-access-management-specialist-shortage](https://s4access.com/blogs/sap-access-management-specialist-shortage) | `capture/pages/blogs/sap-access-management-specialist-shortage/index.html` |
| [/blogs/ai-in-sap-access-management](https://s4access.com/blogs/ai-in-sap-access-management) | `capture/pages/blogs/ai-in-sap-access-management/index.html` |
| [/blogs/total-cost-of-sap-access-management](https://s4access.com/blogs/total-cost-of-sap-access-management) | `capture/pages/blogs/total-cost-of-sap-access-management/index.html` |
| [/blogs/hardest-part-of-sap-security-isnt-the-technology](https://s4access.com/blogs/hardest-part-of-sap-security-isnt-the-technology) | `capture/pages/blogs/hardest-part-of-sap-security-isnt-the-technology/index.html` |
| [/blogs/sap-certification-2025](https://s4access.com/blogs/sap-certification-2025) | `capture/pages/blogs/sap-certification-2025/index.html` |
| [/blogs/autumn-2025-outlook](https://s4access.com/blogs/autumn-2025-outlook) | `capture/pages/blogs/autumn-2025-outlook/index.html` |
| [/blogs/turning-frustration-into-value](https://s4access.com/blogs/turning-frustration-into-value) | `capture/pages/blogs/turning-frustration-into-value/index.html` |
| [/blogs/best-practices-and-pitfalls](https://s4access.com/blogs/best-practices-and-pitfalls) | `capture/pages/blogs/best-practices-and-pitfalls/index.html` |
| [/blogs/typical-challenges-in-approving-sap-access-requests](https://s4access.com/blogs/typical-challenges-in-approving-sap-access-requests) | `capture/pages/blogs/typical-challenges-in-approving-sap-access-requests/index.html` |
| [/blogs/ricefw-security-guidelines-building-security-into-custom-developments-part-i](https://s4access.com/blogs/ricefw-security-guidelines-building-security-into-custom-developments-part-i) | `capture/pages/blogs/ricefw-security-guidelines-building-security-into-custom-developments-part-i/index.html` |
| [/blogs/ricefw-security-guidelines-building-security-into-custom-developments-part-ii](https://s4access.com/blogs/ricefw-security-guidelines-building-security-into-custom-developments-part-ii) | `capture/pages/blogs/ricefw-security-guidelines-building-security-into-custom-developments-part-ii/index.html` |
| [/blogs/when-access-becomes-a-risk-how-firefighter-ids-help-you-stay-compliant](https://s4access.com/blogs/when-access-becomes-a-risk-how-firefighter-ids-help-you-stay-compliant) | `capture/pages/blogs/when-access-becomes-a-risk-how-firefighter-ids-help-you-stay-compliant/index.html` |
| [/blogs/building-display-roles-the-smart-way-in-sap-s4hana](https://s4access.com/blogs/building-display-roles-the-smart-way-in-sap-s4hana) | `capture/pages/blogs/building-display-roles-the-smart-way-in-sap-s4hana/index.html` |
| [/blogs/why-feedback-from-it-auditors-matters](https://s4access.com/blogs/why-feedback-from-it-auditors-matters) | `capture/pages/blogs/why-feedback-from-it-auditors-matters/index.html` |
| [/blogs/native-hana-database-authorizations](https://s4access.com/blogs/native-hana-database-authorizations) | `capture/pages/blogs/native-hana-database-authorizations/index.html` |
| [/blogs/a-year-of-strong-growth-s4access](https://s4access.com/blogs/a-year-of-strong-growth-s4access) | `capture/pages/blogs/a-year-of-strong-growth-s4access/index.html` |
| [/blogs/your-partner-for-efficient-sap-access](https://s4access.com/blogs/your-partner-for-efficient-sap-access) | `capture/pages/blogs/your-partner-for-efficient-sap-access/index.html` |
| [/blogs/sap-access-management-consultant-guide](https://s4access.com/blogs/sap-access-management-consultant-guide) | `capture/pages/blogs/sap-access-management-consultant-guide/index.html` |
| [/blogs/sod-management-concepts](https://s4access.com/blogs/sod-management-concepts) | `capture/pages/blogs/sod-management-concepts/index.html` |
| [/blogs/sap-access-management-ciso-2026](https://s4access.com/blogs/sap-access-management-ciso-2026) | `capture/pages/blogs/sap-access-management-ciso-2026/index.html` |
| [/blogs/sap-access-governance-sod-risk](https://s4access.com/blogs/sap-access-governance-sod-risk) | `capture/pages/blogs/sap-access-governance-sod-risk/index.html` |
| [/blogs/sap-access-management-automation](https://s4access.com/blogs/sap-access-management-automation) | `capture/pages/blogs/sap-access-management-automation/index.html` |
| [/blogs/sap-user-access-lifecycle](https://s4access.com/blogs/sap-user-access-lifecycle) | `capture/pages/blogs/sap-user-access-lifecycle/index.html` |
| [/customer-success/sap-authorisation-concept-owner](https://s4access.com/customer-success/sap-authorisation-concept-owner) | `capture/pages/customer-success/sap-authorisation-concept-owner/index.html` |
| [/customer-success/stabilising-sap-access-at-scale](https://s4access.com/customer-success/stabilising-sap-access-at-scale) | `capture/pages/customer-success/stabilising-sap-access-at-scale/index.html` |
| [/customer-success/s4-transition-analysis](https://s4access.com/customer-success/s4-transition-analysis) | `capture/pages/customer-success/s4-transition-analysis/index.html` |
| [/customer-success/sam-service](https://s4access.com/customer-success/sam-service) | `capture/pages/customer-success/sam-service/index.html` |
| [/customer-success/s4-hana-fiori-transformation](https://s4access.com/customer-success/s4-hana-fiori-transformation) | `capture/pages/customer-success/s4-hana-fiori-transformation/index.html` |
| [/customer-success/s4-access-management-review](https://s4access.com/customer-success/s4-access-management-review) | `capture/pages/customer-success/s4-access-management-review/index.html` |
| [/customer-success/sap-s4hana-access-management-transformation](https://s4access.com/customer-success/sap-s4hana-access-management-transformation) | `capture/pages/customer-success/sap-s4hana-access-management-transformation/index.html` |
| [/customer-success/defining-fue-scope-sap-license-agreement](https://s4access.com/customer-success/defining-fue-scope-sap-license-agreement) | `capture/pages/customer-success/defining-fue-scope-sap-license-agreement/index.html` |

For a deeper per-route list of original chunk references, images and DOM class names, open `docs/route-source-index.json`.
