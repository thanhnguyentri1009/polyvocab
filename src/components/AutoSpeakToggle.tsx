import { MutedOutlined, SoundOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { setAutoSpeak, useAutoSpeak } from "../utils/autoSpeak";

export default function AutoSpeakToggle() {
  const { t } = useTranslation();
  const enabled = useAutoSpeak();
  const label = t(enabled ? "autoSpeak.on" : "autoSpeak.off");

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => setAutoSpeak(!enabled)}
      aria-pressed={enabled}
      aria-label={label}
      title={label}
    >
      {enabled ? <SoundOutlined /> : <MutedOutlined />}
    </button>
  );
}
