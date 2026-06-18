import type { CSSProperties } from "react";
import type { BuilderMetric, BuilderSettings } from "../types/builder.types";

type MetricCardProps = {
  metric: BuilderMetric;
  settings: BuilderSettings;
};

export function MetricCard({ metric, settings }: MetricCardProps) {
  return (
    <article
      style={{
        ...styles.card,
        backgroundColor: settings.cardColor,
        borderRadius: settings.borderRadius,
        padding: settings.cardPadding,
      }}
    >
      <span
        style={{
          ...styles.title,
          color: settings.mutedTextColor,
          fontSize: settings.bodyFontSize,
        }}
      >
        {metric.title}
      </span>
      <strong
        style={{
          ...styles.value,
          color: settings.textColor,
          fontSize: settings.titleFontSize - 6,
        }}
      >
        {metric.value}
      </strong>
      <p
        style={{
          ...styles.detail,
          color: settings.mutedTextColor,
          fontSize: Math.max(settings.bodyFontSize - 2, 11),
        }}
      >
        {metric.detail}
      </p>
    </article>
  );
}

const styles: Record<string, CSSProperties> = {
  card: {
    backgroundColor: "#ffffff",
    border: "1px solid #bae6fd",
    borderRadius: 8,
    padding: 18,
  },
  title: {
    color: "#0369a1",
    fontSize: 14,
  },
  value: {
    display: "block",
    marginTop: 8,
    color: "#075985",
    fontSize: 28,
    fontWeight: 800,
  },
  detail: {
    margin: "8px 0 0",
    color: "#0369a1",
    fontSize: 13,
  },
};
