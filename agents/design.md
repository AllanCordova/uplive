# Design mode

upLive uses **both** Ant Design and Tailwind. Pick the tool that fits the case; do not mix styles randomly inside one component.

## Decision guide

| Case | Prefer | Why |
| --- | --- | --- |
| Forms, inputs, buttons, tables, pagination, modals, menus, feedback | Ant Design | Spec-aligned components, a11y, consistent states |
| Shared list pagination UI | `app/components/paginator.tsx` | One Paginator for all domains; domains pass `page` / `pageSize` / `total` |
| Back navigation | `app/components/back-button.tsx` | Arrow icon, neutral black; pass `to` or `onClick` |
| Due time on tasks | `app/components/clock-time-picker.tsx` | Analog clock face (hour then minute, AM/PM); keep due date on Ant Design `DatePicker` |
| Page layout shell, spacing rhythm, one-off marketing/hero sections | Tailwind | Flexible composition without fighting Ant Design CSS-in-JS |
| Todolist / schedule planner screens | Ant Design + light Tailwind chrome | CSS grid rows (title / notes / due), green complete checkbox, Google Tasks–style card background colors |
| Drag-and-drop sortable lists | `@dnd-kit` + Ant Design visuals | Ant Design has no strong free-form reorder primitive |
| Icons inside Ant Design controls | `@ant-design/icons` | Matches Ant Design density and stroke |
| Icons in custom Tailwind-only UI | Lucide | Lightweight and explicit |
| Validation schemas | Zod | Source of truth; map issues into Ant Design `validateStatus` / `help` |
| HTTP | Axios via `app/lib/api-client.ts` | One shared instance; domains only define endpoints |

## Rules

1. Follow Ant Design [colors](https://ant.design/docs/spec/colors) and [values](https://ant.design/docs/spec/values): clarity, efficiency, consistency, and purposeful hierarchy.
2. Theme only through `ConfigProvider` tokens in `apps/web/app/theme/` — do not hardcode one-off brand colors on Ant Design components.
3. Prefer Ant Design primitives for interactive CRUD UI. Use Tailwind for page chrome (`min-h-screen`, max width, section gaps).
4. Do not restyle Ant Design internals with long Tailwind class stacks; use theme tokens or `styles`/`classNames` props sparingly.
5. Keep HTML5 validation off (`noValidate` / Ant Design Form rules) and surface Zod errors in field `help` text with error status.
6. One visual system per view region: either Ant Design controls or a custom Tailwind block — not both competing for the same control.

## Examples

```tsx
// bad — custom button next to Ant Design Input in the same form row
<Input />
<button className="rounded bg-blue-600 px-3 py-2 text-white">Save</button>

// good — Ant Design controls together
<Input />
<Button type="primary">Save</Button>
```

```tsx
// bad — Tailwind recreating pagination
<button className="border px-2">Next</button>

// good — Ant Design Pagination for list paging
<Pagination current={page} pageSize={25} total={total} onChange={onPageChange} />
```

## When redesigning

1. Start from Ant Design layout primitives (`Flex`, `Space`, `Card`, `Typography`).
2. Apply the shared theme tokens.
3. Add Tailwind only for the outer page frame.
4. Preserve behavior (Zod, Axios, dnd-kit, page size) unless the task changes it.
