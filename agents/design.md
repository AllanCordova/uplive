# Design mode

upLive blends **iPhone / iOS native minimalism** (Apple Health, Apple Fitness, Things 3, Reminders, Flighty) with **Ant Design** + **Tailwind**. Every screen should feel luminous, tactile, crisp, and visually consistent — never flat gray-on-gray or fragmented with mismatched accent colors.

## Visual principles (iOS-inspired)

1. **Typography & hierarchy**:
   - Use **Plus Jakarta Sans** (`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text"` fallback).
   - Page titles use tight display tracking (`-0.025em`) and confident weight (`700`) in deep slate ink (`#0F172A`), paired with cool slate secondary copy (`#64748B`).
   - Apply `tabular-nums` to all numeric metrics, timers, weights, reps, and counters.
2. **Luminous surfaces & layered depth**:
   - Rest pages on a soft cool iOS canvas (`#F2F4F8`) with cohesive iOS Blue ambient top glows (`.uplive-page`), never flat `#f5f5f5`.
   - Use translucent frosted-glass sticky navigation (`backdrop-blur-xl` + hairline border).
   - Build cards as pure-white squircles (`18px–20px` radius) with subtle hairline borders (`rgba(15, 23, 42, 0.06)`) and soft layered elevation. Nested rows use cool crisp slate tiles (`#F8FAFC`).
3. **Strict primary vs. semantic color standard**:
   - **Primary (`#007AFF`, hover `#0062CC`, active `#004EA2`, soft tint `#EFF6FF`)**: ALL primary buttons, links, switches, selection checkboxes, active steps, active nav pills, focus/selection borders & rings, logo, clock picker, and primary icons.
   - **Success (`#16A34A`)**: STRICTLY completed/done states (task completion checkbox, completed workout set, 100% completion ring, rest-complete state) and the `Easy` effort tier — never for primary buttons, links, switches, or neutral selection highlights.
   - **Warning / Streak (`#F59E0B`)** and **Danger (`#DC2626`)**: streaks, warnings, destructive actions, and errors.
   - **Category / Semantic Badges**: subtle pastel tags (`blue` Strength, `orange` Cardio, `indigo` Sport, `purple` Custom, and the 5-step effort scale) for data classification only, never overriding the primary blue selection border.
4. **Human-clarity over raw inputs**:
   - Never expose opaque numeric scales (such as raw `1–10` intensity) when a color-coded selector with plain-language descriptions communicates what each level means.
5. **Mobile & iPhone layout**:
   - Render a fixed frosted-glass 5-tab iOS bottom tab bar (`Home`, `Schedule`, `Habits`, `Workouts`, `Profile`) below `md` (`< 768px`), paired with a compact mobile top bar showing the brand mark and `Sign out`.
   - Respect iOS safe areas (`viewport-fit=cover` + `env(safe-area-inset-bottom)`) and reserve bottom clearance via `--mobile-tab-bar-height` so page content and sticky action bars dock cleanly above the tab bar without overlapping.
   - Use `16px` mobile card padding and stack compact binary segmented controls vertically (`orientation="vertical"`) when paired inline with numeric fields or dropdowns on narrow viewports.

## Decision guide: Ant Design vs. Tailwind

| Case | Prefer | Why |
| --- | --- | --- |
| Forms, inputs, selects, buttons, tables, pagination, modals, drawers | Ant Design | Spec-aligned controls, a11y, consistent states |
| Shared list pagination UI | `app/components/paginator.tsx` | One Paginator across all domains |
| Back navigation | `app/components/back-button.tsx` | Arrow icon, neutral slate ink; pass `to` or `onClick` |
| Due time on tasks | `app/components/clock-time-picker.tsx` | Analog clock face; keep due date on Ant Design `DatePicker` |
| Page canvas, spacing rhythm, frosted nav, squircle badges, cards | Tailwind | Expressive iOS-style composition without fighting Ant Design CSS-in-JS |
| Drag-and-drop sortable lists | `@dnd-kit` + Ant Design visuals | Ant Design has no free-form reorder primitive |
| Icons inside Ant Design / Tailwind | `@ant-design/icons` or Lucide | Match density (`@ant-design/icons` in Ant controls, Lucide in Tailwind) |
| Validation schemas | Zod | Source of truth; map issues into Ant Design `validateStatus` / `help` |
| HTTP | Axios via `app/lib/api-client.ts` | One shared instance; domains only define endpoints |

## Implementation rules

1. Theme Ant Design tokens centrally in `apps/web/app/theme/antd-theme.ts` (`ConfigProvider`); do not hardcode arbitrary primary colors across components.
2. Keep HTML5 validation off (`noValidate`) and surface Zod errors cleanly in field `help` text.
3. Keep one visual system per view region — Ant Design controls together, or a cohesive Tailwind squircle block.
4. Follow `agents/coding-mode.md` (clean architecture boundaries, files under 200 lines).
