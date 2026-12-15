import { StyleProvider } from "@ant-design/cssinjs";
import { QueryClientProvider } from "@tanstack/react-query";
import { App, ConfigProvider } from "antd";
import type { ReactNode } from "react";
import { queryClient } from "../lib/query-client";
import { upliveTheme } from "./antd-theme";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <StyleProvider layer>
        <ConfigProvider theme={upliveTheme}>
          <App>{children}</App>
        </ConfigProvider>
      </StyleProvider>
    </QueryClientProvider>
  );
}
