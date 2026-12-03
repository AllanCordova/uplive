import { StyleProvider } from "@ant-design/cssinjs";
import { App, ConfigProvider } from "antd";
import type { ReactNode } from "react";
import { upliveTheme } from "./antd-theme";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <StyleProvider layer>
      <ConfigProvider theme={upliveTheme}>
        <App>{children}</App>
      </ConfigProvider>
    </StyleProvider>
  );
}
