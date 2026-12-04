# 02 — Design System, Dashboard Layout and Responsive UI

## 1. Approved visual direction

**Direction:** Premium, structured operations dashboard.  
**Theme:** Dark-first.  
**Finish:** Moderate glassmorphism.  
**Background:** Deep navy with subtle blurred cyan/violet ambient lighting.  
**Brand motif:** A restrained heartbeat/ECG line, decorative only.

The dashboard should feel polished and modern, but the visual effects must never reduce data readability. The background creates atmosphere; cards, charts and controls remain the focus.

## 2. Visual hierarchy

1. Page title and context.
2. Global filters and search.
3. Three primary KPIs.
4. Attention-needed insight.
5. Main trend chart.
6. Service health/comparison.
7. Service overview table.
8. Data-quality summary.

Do not display every possible chart at once. Use chart metric tabs, compact secondary panels or expandable details.

## 3. Colour tokens

Use CSS variables/design tokens. Components must not scatter arbitrary hex values through source files.

### Dark theme

| Token | Value | Use |
|---|---|---|
| `--background` | `#08111F` | Main page background |
| `--surface` | `#101F32` | Main cards |
| `--surface-elevated` | `#172A40` | Menus, popovers, elevated panels |
| `--surface-glass` | `rgba(16, 31, 50, 0.76)` | Glass panels |
| `--border` | `#263B52` | Subtle borders |
| `--text-primary` | `#F0F6FC` | Main text |
| `--text-secondary` | `#91A4BA` | Supporting text |
| `--text-muted` | `#647A92` | Muted labels |
| `--brand-cyan` | `#42D9F5` | Primary accent |
| `--brand-cyan-hover` | `#24C4E5` | Hover/active accent |
| `--brand-cyan-soft` | `#123D50` | Soft accent surfaces |
| `--brand-violet` | `#A78BFA` | Secondary accent |
| `--brand-violet-soft` | `#30264E` | Secondary soft surfaces |
| `--healthy` | `#36D399` | Healthy state |
| `--healthy-soft` | `#123B35` | Healthy background |
| `--warning` | `#F5B94C` | Warning state |
| `--warning-soft` | `#49391E` | Warning background |
| `--critical` | `#FB7185` | Critical state |
| `--critical-soft` | `#492632` | Critical background |
| `--info` | `#42D9F5` | Informational state |

Semantic colours must always be paired with text, iconography or labels; never use colour alone.

### Chart colour mapping

Keep metric colours consistent across the application:

- Requests: cyan `#42D9F5`.
- P95 latency: violet `#A78BFA`.
- Errors: coral `#FB7185`.
- Cost: emerald `#36D399`.
- Error rate: amber `#F5B94C`.

Use neutral grid lines and restrained area fills. Avoid rainbow palettes.

### Light theme

Dark is the acceptance baseline. If a light theme is implemented, use tokens rather than duplicate component styles:

- Background `#F4F7FB`.
- Surface `#FFFFFF`.
- Border `#E2E8F0`.
- Primary text `#172033`.
- Secondary text `#64748B`.
- Darker cyan accent `#0786A5`.

Verify contrast for semantic colours in light mode before enabling it.

## 4. Background and glass treatment

### Background
- Base: `#08111F`.
- Add two or three large radial gradients with very low opacity: cyan in one corner, violet in the opposite corner.
- Use fixed/pseudo-element decorative layers behind the application content.
- Blur only decorative gradient layers, not text, charts or controls.
- Optional subtle noise texture may be generated locally as a tiny CSS/SVG asset; no paid image or external asset service.
- Avoid large moving gradients, high-frequency patterns or excessive GPU filters.

### Glass cards
- Use semi-transparent navy surfaces, approximately 70–85% opacity depending on contrast.
- Use a fine 1px border, e.g. `rgba(120, 160, 210, 0.16)`.
- Add a very subtle top-edge highlight.
- Use restrained shadow/elevation only where it clarifies hierarchy.
- On dense data panels, prefer a more opaque surface to preserve legibility.
- Do not apply `backdrop-filter` to every nested component. Use it selectively on top-level cards/overlays and provide a solid fallback.

### Glossy finish
- Small specular highlight near the top edge of selected cards.
- Gentle cyan/violet border emphasis on hover/focus.
- Avoid glossy buttons everywhere, excessive neon outlines or strong glow.
- Interactive states must be clear without animation.

## 5. Heartbeat motif and motion

The ECG line is a brand decoration, not live data. Never label it “LIVE” or imply real-time monitoring.

Implement with CSS/SVG, not a heavy animation dependency:
- Slow, subtle motion in the header/hero area.
- Keep the waveform behind content or in a reserved area.
- Animate transform/opacity/stroke dash only where practical.
- Pause or reduce motion when the document is hidden if implemented with JavaScript.
- Respect `prefers-reduced-motion: reduce`.
- Avoid animating layout properties such as width/height/left/top.
- No continuous pulsing on every card.

Suggested timings:
- Ambient wave: 12–20 seconds, low contrast.
- ECG stroke: 8–12 seconds.
- Card/tooltip transitions: 150–250ms.
- Chart transitions: around 250–350ms.
- Respect reduced-motion settings by removing nonessential motion.

## 6. Typography

Use **Inter** (self-host only if licensing and asset management are verified; otherwise use a system sans-serif stack). Geist Sans is an acceptable alternative.

| Element | Target |
|---|---|
| Page title | 28–32px, semibold |
| KPI value | 28–36px, semibold/bold |
| Section heading | 18–20px, semibold |
| Card heading | 14–16px, semibold |
| Body | 14px |
| Supporting text | 12–13px |
| Labels | 11–12px |

Use tabular numerals for KPIs, timestamps and numeric table columns. Keep line-height comfortable. Do not use tiny uppercase labels for important data.

## 7. Spacing and shape

Use a 4px base with an 8px rhythm:

- 4, 8, 12, 16, 24, 32, 40, 48px.
- Desktop sidebar: approximately 232–248px.
- Top bar: approximately 64px.
- Page padding: 24px desktop; 16px tablet; 12–16px mobile.
- Card padding: 20–24px desktop; 16px mobile.
- Card gap: 16px.
- Section gap: 24–32px.
- Input height: 40–44px.
- Button height: 36–44px.
- Card radius: 12px.
- Overlay/modal radius: 16px.

Use whitespace for hierarchy. Do not draw a border around every nested element.

## 8. Desktop layout

At wide desktop widths:
- Persistent left sidebar.
- Top header with product identity/context, date range, search and theme control if light theme exists.
- Main content with a 12-column or equivalent responsive grid.
- KPI row: three primary cards.
- Main trend chart receives the largest visual area.
- Attention panel sits beside the main chart where space allows.
- Supporting service comparison and service health panels below.
- Full service table near the bottom.
- Data-quality summary is secondary, not a dominant hero card.

Do not add a fourth KPI merely to fill a row. Cost may be a secondary metric or appear in the service table depending on data-quality policy.

## 9. Tablet layout

- Sidebar collapses to an icon rail or drawer.
- KPI cards use two columns.
- Filters wrap onto multiple rows without clipping.
- Main chart can span full width.
- Secondary cards use one or two columns based on available width.
- Table may hide low-priority columns, but users must still be able to reach full service details.

## 10. Mobile layout

Treat mobile as a designed layout, not a scaled desktop page.

- Use a compact top bar with menu/drawer navigation.
- Stack KPI cards in one column or two compact columns only when each remains readable.
- Put filters in a dedicated bottom sheet or full-width expandable filter panel.
- Search remains directly accessible.
- Charts use a single column and responsive dimensions; provide horizontal legend scrolling only if needed.
- Use service summary cards or a carefully selected compact table column set.
- Service details open as a full-screen panel.
- Attention-needed insight should remain near the top.
- Keep actions reachable with one hand and touch targets near 44px.
- No horizontal page overflow.

## 11. Breakpoints

Use mobile-first CSS and adjust based on content, not device names.

Suggested starting points:
- `640px`: small/large mobile transition.
- `768px`: tablet layout.
- `1024px`: compact desktop/sidebar transition.
- `1280px`: wide desktop grid.

The agent must test at representative widths including 320px, 375px, 430px, 768px, 1024px, 1280px and 1440px. Adjust breakpoints if the actual layout requires it.

## 12. Filter and search experience

Global toolbar controls:
- Service selector (All services + eight canonical services).
- Date range selector (Last 7 days, Last 14 days, Last 30 days, custom range).
- Search input.
- Sort selector for service table.
- Reset filters action.
- Applied filter chips / visible active state.

Search:
- Debounce approximately 250–350ms.
- Search service name and only explicitly documented fields.
- Case-insensitive matching.
- Clear button.
- Empty-result state.
- Do not issue a request for every keystroke.

Mobile:
- Search input should remain easy to reach.
- Put less frequently used filters in a bottom sheet.
- Show active-filter count on the filter trigger.
- Provide Apply and Reset actions only if filters are staged locally; otherwise update immediately and explain the behaviour.

## 13. Chart requirements

Use Apache ECharts with responsive container sizing and accessible labels.

Recommended visualisations:
1. Main time series: requests and optionally error rate/latency via metric selector or separate aligned series. Avoid mixing incompatible units on one axis without clear dual-axis labels.
2. Service comparison: horizontal bars for requests or error rate, selectable metric.
3. Service health: compact list with status, trend sparkline and evidence.
4. Optional cost view only if cost data-quality policy permits it.

Every chart needs:
- Loading/empty/error states.
- Clear title and units.
- Tooltip with date/service and formatted value.
- Legend or metric selector.
- Responsive resize handling.
- Keyboard/accessibility fallback summary where feasible.
- No misleading smoothing or truncated axes without clear indication.

## 14. Responsive definition of done

A UI component is not complete until:
- It works at mobile, tablet and desktop widths.
- No content is clipped or overlaps.
- Focus and hover states are visible.
- Touch targets are usable.
- Charts resize correctly.
- Long service names and large numbers wrap/truncate safely.
- Loading, empty and error states are designed.
- Reduced-motion preference is respected.
