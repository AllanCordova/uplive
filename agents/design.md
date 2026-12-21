# Design mode

upLive is a professional night journal: Ant Design controls on a warm parchment page, with a dark sky frame inspired by a game skill menu. Titles feel inscribed. Body text stays plain so forms, sets, and meals stay easy to read.

## Visual principles

1. **Typography & hierarchy**:
   - Titles use **Cinzel** (`--font-serif`). Controls, tables, and body copy use **Plus Jakarta Sans**.
   - Page titles use tight tracking (`-0.02em`) and weight `600`.
   - Apply `tabular-nums` to all numeric metrics, timers, weights, reps, and counters.
2. **Two surfaces, one metal**:
   - Pages rest on parchment (`#EBE4D4`) with a warm gold glow (`.uplive-page`).
   - The sticky header and mobile tab bar use the night sky (`#070B12`) with a gold hairline (`rgba(198, 161, 90, 0.38)`).
   - Cards stay warm paper (`#F7F3EA`) with a gold hairline, not cool gray tiles.
3. **Strict primary vs. semantic color standard**:
   - **Primary (`#8A6232`, hover `#6F4E27`, active `#5A3E1E`)**: buttons, links, switches, selection, active nav, and the logo. Gold highlight on the night frame is `#C6A15A`.
   - **Success (`#16A34A`)**: STRICTLY completed/done states and the `Easy` effort tier — never for primary buttons, links, or selection.
   - **Warning (`#C6A15A`)** and **Danger (`#DC2626`)**: streaks, warnings, destructive actions, and errors.
   - **Category badges** stay classification colors and do not replace the gold selection border.
4. **Motion**:
   - The Emil Kowalski web skills live in `apps/web/.agents/skills/`. Motion, mobile feel, and layout follow them. Keep `react-router` there as well. Do not vendor Expo, Swift, or Sonner skills in this web app.
   - Pressable controls scale to `0.97` in `160ms` with `--ease-out`, on `transform` only. Disabled controls do not scale.
   - Touch targets use `touch-action: manipulation`, no tap highlight, and no text selection. Hover styles require a fine pointer. Lists and cards change color on hover; they do not lift or grow a shadow. Coarse pointers get `16px` inputs. The header clears the top safe area. Shells use `min-h-dvh`, drawers scroll with `dvh`, and scroll does not chain into pull-to-refresh.
   - Long season names, sports, habit titles, task titles, and routine names truncate instead of stretching the row.
5. **Human-clarity over raw inputs**:
   - Never expose opaque numeric scales (such as raw `1–10` intensity) when a color-coded selector with plain-language descriptions communicates what each level means.
6. **Mobile layout**:
   - Render a fixed night-sky bottom tab bar (`Home`, `Habits`, `Workouts`, `Nutrition`, `More`) below `md` (`< 768px`), paired with a compact mobile top bar showing the brand mark. `More` opens Schedule, the exercise library, session history, Settings, Teacher when the signed-in user has that role, and Sign out. Settings is the only Account link; it already opens personal information and profile. Desktop keeps Schedule in the header and shows Teacher only for teachers.
   - Respect iOS safe areas (`viewport-fit=cover` + `env(safe-area-inset-bottom)`) and reserve bottom clearance via `--mobile-tab-bar-height` so page content and sticky action bars dock cleanly above the tab bar without overlapping.
   - Use `16px` mobile card padding and stack compact binary segmented controls vertically (`orientation="vertical"`) when paired inline with numeric fields or dropdowns on narrow viewports.

## Decision guide: Ant Design vs. Tailwind

| Case | Prefer | Why |
| --- | --- | --- |
| Forms, inputs, selects, buttons, tables, pagination, modals, drawers | Ant Design | Spec-aligned controls, a11y, consistent states |
| Shared list pagination UI | `app/components/paginator.tsx` | One Paginator across all domains |
| Back navigation | `app/components/back-button.tsx` | Arrow plus a visible label, neutral slate ink; pass `to` or `onClick`. Page headers use the compact icon-only form |
| Page titles | `app/components/page-header.tsx` | Shared title, subtitle, optional back, and actions |
| Row overflow actions | `app/components/action-menu.tsx` | Compact `...` menu for edit/delete on small screens |
| Weekday schedule | `app/components/weekday-picker.tsx` | Shared Sun–Sat toggle used by habits and routines |
| Due time on tasks | `app/components/clock-time-picker.tsx` | Analog clock face; keep due date on Ant Design `DatePicker` |
| Page canvas, spacing rhythm, night frame, gold hairlines, cards | Tailwind | Journal composition without fighting Ant Design CSS-in-JS |
| Drag-and-drop sortable lists | `@dnd-kit` + Ant Design visuals | Ant Design has no free-form reorder primitive |
| Icons inside Ant Design / Tailwind | `@ant-design/icons` or Lucide | Match density (`@ant-design/icons` in Ant controls, Lucide in Tailwind) |
| Validation schemas | Zod | Source of truth; map issues into Ant Design `validateStatus` / `help` |
| HTTP | Axios via `app/lib/api-client.ts` | One shared instance; domains only define endpoints |

## Implementation rules

1. Theme Ant Design tokens centrally in `apps/web/app/theme/antd-theme.ts` (`ConfigProvider`); do not hardcode arbitrary primary colors across components.
2. Keep HTML5 validation off (`noValidate`) and surface Zod errors cleanly in field `help` text.
3. Keep one visual system per view region — Ant Design controls together, or a cohesive Tailwind squircle block.
4. Follow `agents/coding-mode.md` (clean architecture boundaries, files under 200 lines).
