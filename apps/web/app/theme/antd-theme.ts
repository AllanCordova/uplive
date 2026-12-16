import type { ThemeConfig } from "antd";

// Tokens blend iPhone / iOS native minimalism with Ant Design guidance:
// Primary brand & interactive color is iOS Blue (#007aff); green (#16a34a) is semantic success only.
export const upliveTheme: ThemeConfig = {
  token: {
    colorPrimary: "#007aff",
    colorPrimaryHover: "#0062cc",
    colorPrimaryActive: "#004ea2",
    colorSuccess: "#16a34a",
    colorWarning: "#f59e0b",
    colorError: "#dc2626",
    colorInfo: "#007aff",
    colorLink: "#007aff",
    colorLinkHover: "#0062cc",
    colorLinkActive: "#004ea2",
    colorText: "#0f172a",
    colorTextSecondary: "#64748b",
    colorBorder: "#e2e8f0",
    colorBorderSecondary: "#eef2f6",
    colorBgContainer: "#ffffff",
    colorBgLayout: "#f2f4f8",
    borderRadius: 10,
    borderRadiusLG: 18,
    fontFamily:
      '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
    controlHeight: 40,
  },
  components: {
    Card: {
      borderRadiusLG: 20,
    },
    Button: {
      controlHeight: 40,
      fontWeight: 600,
      borderRadiusLG: 12,
    },
    Segmented: {
      trackBg: "#e8edf4",
      itemSelectedBg: "#ffffff",
      itemSelectedColor: "#0f172a",
      trackPadding: 3,
    },
    Select: {
      borderRadius: 10,
      borderRadiusLG: 12,
    },
    Input: {
      borderRadius: 10,
      borderRadiusLG: 12,
    },
    InputNumber: {
      borderRadius: 10,
      borderRadiusLG: 12,
    },
    Tag: {
      borderRadiusSM: 999,
    },
    Checkbox: {
      colorPrimary: "#007aff",
      colorPrimaryHover: "#0062cc",
      borderRadiusSM: 6,
    },
  },
};
