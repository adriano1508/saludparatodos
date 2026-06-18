import type { CSSProperties } from "react";
import type { BuilderSettings } from "../types/builder.types";

type TopbarProps = {
  settings: BuilderSettings;
  onPublish: () => void;
};

export function Topbar({ settings, onPublish }: TopbarProps) {
  return (
    <header style={styles.topbar}>
      <div>
        <span style={{ ...styles.eyebrow, color: settings.primaryColor }}>
          Constructor visual
        </span>
        <h1
          style={{
            ...styles.title,
            color: settings.textColor,
            fontSize: settings.titleFontSize,
          }}
        >
          {settings.pageTitle}
        </h1>
        <p
          style={{
            ...styles.subtitle,
            color: settings.mutedTextColor,
            fontSize: settings.bodyFontSize,
          }}
        >
          {settings.pageSubtitle}
        </p>
      </div>

      <button
        type="button"
        onClick={onPublish}
        style={{
          ...styles.button,
          backgroundColor: settings.primaryColor,
          color: settings.buttonTextColor,
          borderRadius: settings.borderRadius,
        }}
      >
        Publicar cambios
      </button>
    </header>
  );
}

const styles: Record<string, CSSProperties> = {
  topbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 20,
    marginBottom: 24,
  },
  eyebrow: {
    display: "block",
    marginBottom: 6,
    color: "#0284c7",
    fontSize: 13,
    fontWeight: 800,
  },
  title: {
    margin: 0,
    color: "#075985",
    fontSize: 34,
  },
  subtitle: {
    margin: "8px 0 0",
    color: "#0369a1",
    fontSize: 15,
  },
  button: {
    border: 0,
    borderRadius: 8,
    backgroundColor: "#0284c7",
    color: "#ffffff",
    padding: "12px 18px",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
  },
};
