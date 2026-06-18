import type { CSSProperties } from "react";
import type { BuilderModule, BuilderSettings } from "../types/builder.types";

type SidebarProps = {
  modules: BuilderModule[];
  settings: BuilderSettings;
  activeModuleId: string;
  onSelectModule: (moduleId: string) => void;
};

export function Sidebar({
  modules,
  settings,
  activeModuleId,
  onSelectModule,
}: SidebarProps) {
  return (
    <aside style={{ ...styles.sidebar, backgroundColor: settings.sidebarColor }}>
      <section style={styles.brand}>
        <div
          style={{
            ...styles.logo,
            width: settings.logoSize,
            height: settings.logoSize,
            borderRadius: settings.borderRadius,
            backgroundColor: settings.primaryColor,
          }}
        >
          {settings.logoImage ? (
            <img
              src={settings.logoImage}
              alt="Logo"
              style={styles.logoImage}
            />
          ) : (
            settings.logoText || "S"
          )}
        </div>
        <div>
          <strong style={{ ...styles.brandName, color: settings.textColor }}>
            {settings.brandName}
          </strong>
          <span style={{ ...styles.brandText, color: settings.mutedTextColor }}>
            SaludSaaS
          </span>
        </div>
      </section>

      <nav style={styles.nav}>
        {modules.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectModule(item.id)}
            style={
              item.id === activeModuleId
                ? {
                    ...styles.activeButton,
                    backgroundColor: settings.primaryColor,
                    color: settings.buttonTextColor,
                    fontSize: settings.menuFontSize,
                    borderRadius: settings.borderRadius,
                  }
                : {
                    ...styles.navButton,
                    color: settings.mutedTextColor,
                    fontSize: settings.menuFontSize,
                    borderRadius: settings.borderRadius,
                  }
            }
          >
            {item.title}
          </button>
        ))}
      </nav>
    </aside>
  );
}

const styles: Record<string, CSSProperties> = {
  sidebar: {
    backgroundColor: "#e0f2fe",
    color: "#075985",
    padding: 24,
    borderRight: "1px solid #bae6fd",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 34,
  },
  logo: {
    width: 42,
    height: 42,
    display: "grid",
    placeItems: "center",
    borderRadius: 8,
    backgroundColor: "#0284c7",
    color: "#ffffff",
    fontWeight: 800,
    overflow: "hidden",
  },
  logoImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  brandName: {
    display: "block",
    fontSize: 17,
  },
  brandText: {
    display: "block",
    marginTop: 2,
    color: "#0369a1",
    fontSize: 13,
  },
  nav: {
    display: "grid",
    gap: 8,
  },
  navButton: {
    border: 0,
    borderRadius: 8,
    backgroundColor: "transparent",
    color: "#0369a1",
    padding: "12px 14px",
    textAlign: "left",
    fontSize: 15,
    cursor: "pointer",
  },
  activeButton: {
    border: 0,
    borderRadius: 8,
    backgroundColor: "#0284c7",
    color: "#ffffff",
    padding: "12px 14px",
    textAlign: "left",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
  },
};
