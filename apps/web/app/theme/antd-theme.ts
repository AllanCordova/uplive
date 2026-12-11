import type { ThemeConfig } from "antd";

// Tokens follow Ant Design color and values guidance:
// https://ant.design/docs/spec/colors
// https://ant.design/docs/spec/values
export const upliveTheme: ThemeConfig = {
  token: {
    colorPrimary: "#22c55e",
    colorSuccess: "#16a34a",
    colorWarning: "#faad14",
    colorError: "#ff4d4f",
    colorInfo: "#69b1ff",
    colorLink: "#69b1ff",
    colorLinkHover: "#4096ff",
    colorLinkActive: "#1677ff",
    colorText: "rgba(0, 0, 0, 0.88)",
    colorTextSecondary: "rgba(0, 0, 0, 0.65)",
    colorBorder: "#d9d9d9",
    colorBgContainer: "#ffffff",
    colorBgLayout: "#f5f5f5",
    borderRadius: 8,
    fontFamily:
      '"Source Sans 3", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    controlHeight: 40,
  },
  components: {
    Card: {
      borderRadiusLG: 16,
    },
    Button: {
      controlHeight: 40,
    },
    Checkbox: {
      colorPrimary: "#22c55e",
      colorPrimaryHover: "#16a34a",
      borderRadiusSM: 6,
    },
  },
};
