import type { ThemeConfig } from "antd";

// Night-journal frame: antique gold for actions, green only for completed work.
export const upliveTheme: ThemeConfig = {
  token: {
    colorPrimary: "#8a6232",
    colorPrimaryHover: "#6f4e27",
    colorPrimaryActive: "#5a3e1e",
    colorSuccess: "#16a34a",
    colorWarning: "#c6a15a",
    colorError: "#dc2626",
    colorInfo: "#8a6232",
    colorLink: "#8a6232",
    colorLinkHover: "#6f4e27",
    colorLinkActive: "#5a3e1e",
    colorText: "#1c1915",
    colorTextSecondary: "#6b645b",
    colorBorder: "#e4d9c4",
    colorBorderSecondary: "#efe6d6",
    colorBgContainer: "#f7f3ea",
    colorBgLayout: "#ebe4d4",
    borderRadius: 10,
    borderRadiusLG: 18,
    fontFamily:
      '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
    controlHeight: 40,
    motionEaseOut: "cubic-bezier(0.23, 1, 0.32, 1)",
    motionEaseInOut: "cubic-bezier(0.77, 0, 0.175, 1)",
    motionEaseOutCirc: "cubic-bezier(0.23, 1, 0.32, 1)",
    motionEaseInOutCirc: "cubic-bezier(0.77, 0, 0.175, 1)",
    motionEaseOutQuint: "cubic-bezier(0.23, 1, 0.32, 1)",
    motionEaseInQuint: "cubic-bezier(0.77, 0, 0.175, 1)",
    motionEaseOutBack: "cubic-bezier(0.23, 1, 0.32, 1)",
    motionEaseInBack: "cubic-bezier(0.77, 0, 0.175, 1)",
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
      trackBg: "#e4d9c4",
      itemSelectedBg: "#f7f3ea",
      itemSelectedColor: "#1c1915",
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
      colorPrimary: "#8a6232",
      colorPrimaryHover: "#6f4e27",
      borderRadiusSM: 6,
    },
  },
};
