import { render, type RenderResult } from "@testing-library/react";
import type { ReactNode } from "react";
import { createMemoryRouter, RouterProvider, type RouteObject } from "react-router";
import { AppProviders } from "../theme/app-providers";

export function renderWithRouter(ui: ReactNode, initialPath = "/"): RenderResult {
  return renderRoutes([{ path: "*", element: ui }], [initialPath]);
}

export function renderRoutes(routes: RouteObject[], initialEntries: string[]): RenderResult {
  const router = createMemoryRouter(routes, { initialEntries });
  return render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
}
