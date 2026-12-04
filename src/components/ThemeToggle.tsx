import { MoonOutlined, SunOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import type { ThemeMode } from "../utils/themeMode";

interface ThemeToggleProps {
  mode: ThemeMode;
  onChange: (mode: ThemeMode) => void;
}

export default function ThemeToggle({ mode, onChange }: ThemeToggleProps) {
  const { t } = useTranslation();
  const next = mode === "dark" ? "light" : "dark";
  const label = t(next === "dark" ? "header.darkMode" : "header.lightMode");

  return (
    <button type="button" className="theme-toggle" onClick={() => onChange(next)} aria-label={label} title={label}>
      {mode === "dark" ? <SunOutlined /> : <MoonOutlined />}
    </button>
  );
}
