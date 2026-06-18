import type { CSSProperties } from "react";
import type { BuilderModule, BuilderSettings } from "../types/builder.types";

type ModuleCardProps = {
  item: BuilderModule;
  isSelected: boolean;
  settings: BuilderSettings;
  onSelect: (moduleId: string) => void;
  onDelete: (moduleId: string) => void;
  canDelete: boolean;
};

export function ModuleCard({
  item,
  isSelected,
  settings,
  onSelect,
  onDelete,
  canDelete,
}: ModuleCardProps) {
  const statusStyle =
    item.status === "Activo" ? styles.statusActive : styles.statusPending;

  return (
    <article
      style={{
        ...styles.card,
        backgroundColor: settings.cardColor,
        borderColor: isSelected ? settings.primaryColor : "#bae6fd",
        borderRadius: settings.borderRadius,
        padding: settings.cardPadding,
        boxShadow: isSelected ? "0 0 0 2px #e0f2fe" : "none",
      }}
    >
      <div>
        {item.image ? (
          <img src={item.image} alt={item.title} style={styles.image} />
        ) : null}

        <div style={styles.header}>
          <h3
            style={{
              ...styles.title,
              color: settings.textColor,
              fontSize: settings.bodyFontSize + 3,
            }}
          >
            {item.title}
          </h3>
          <span style={statusStyle}>{item.status}</span>
        </div>
        <p
          style={{
            ...styles.description,
            color: settings.mutedTextColor,
            fontSize: settings.bodyFontSize,
          }}
        >
          {item.description}
        </p>
      </div>

      <div style={styles.actions}>
        <button
          type="button"
          onClick={() => onSelect(item.id)}
          style={{
            ...styles.button,
            borderColor: settings.primaryColor,
            borderRadius: settings.borderRadius,
            color: settings.primaryColor,
            fontSize: settings.bodyFontSize,
          }}
        >
          Editar modulo
        </button>
        <button
          type="button"
          disabled={!canDelete}
          onClick={() => onDelete(item.id)}
          style={{
            ...styles.deleteButton,
            opacity: canDelete ? 1 : 0.45,
            borderRadius: settings.borderRadius,
            fontSize: settings.bodyFontSize,
          }}
        >
          Eliminar
        </button>
      </div>
    </article>
  );
}

const styles: Record<string, CSSProperties> = {
  card: {
    minHeight: 176,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    backgroundColor: "#ffffff",
    border: "1px solid #bae6fd",
    borderRadius: 8,
    padding: 20,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "center",
  },
  image: {
    width: "100%",
    height: 110,
    objectFit: "cover",
    borderRadius: 8,
    marginBottom: 14,
  },
  title: {
    margin: 0,
    color: "#075985",
    fontSize: 18,
  },
  description: {
    margin: "10px 0 0",
    color: "#0369a1",
    lineHeight: 1.5,
    fontSize: 14,
  },
  statusActive: {
    borderRadius: 999,
    backgroundColor: "#e0f2fe",
    color: "#0369a1",
    padding: "5px 9px",
    fontSize: 12,
    fontWeight: 800,
  },
  statusPending: {
    borderRadius: 999,
    backgroundColor: "#ffffff",
    border: "1px solid #7dd3fc",
    color: "#0284c7",
    padding: "5px 9px",
    fontSize: 12,
    fontWeight: 800,
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
  },
  button: {
    alignSelf: "flex-start",
    border: "1px solid #0284c7",
    borderRadius: 8,
    backgroundColor: "#ffffff",
    color: "#0284c7",
    padding: "10px 14px",
    fontWeight: 700,
    cursor: "pointer",
  },
  deleteButton: {
    alignSelf: "flex-start",
    border: "1px solid #0284c7",
    borderRadius: 8,
    backgroundColor: "#ffffff",
    color: "#0284c7",
    padding: "10px 14px",
    fontWeight: 700,
    cursor: "pointer",
  },
};
