import type { CSSProperties, ReactNode } from "react";
import { Sidebar } from "../../shared/components/Sidebar";
import { Topbar } from "../../shared/components/Topbar";
import type { BuilderModule, BuilderSettings } from "../../shared/types/builder.types";

type BuilderLayoutProps = {
  children: ReactNode;
  modules: BuilderModule[];
  settings: BuilderSettings;
  activeModuleId: string;
  onSelectModule: (moduleId: string) => void;
  onPublish: () => void;
};

export function BuilderLayout({
  children,
  modules,
  settings,
  activeModuleId,
  onSelectModule,
  onPublish,
}: BuilderLayoutProps) {
  return (
    <main
      style={{
        ...styles.layout,
        backgroundColor: settings.backgroundColor,
        color: settings.textColor,
      }}
    >
      <Sidebar
        modules={modules}
        settings={settings}
        activeModuleId={activeModuleId}
        onSelectModule={onSelectModule}
      />

      <section style={styles.workspace}>
        <Topbar settings={settings} onPublish={onPublish} />
        {children}
      </section>
    </main>
  );
}

const styles: Record<string, CSSProperties> = {
  layout: {
    minHeight: "100vh",
    display: "grid",
    gridTemplateColumns: "260px 1fr",
    fontFamily: "Inter, Arial, sans-serif",
  },
  workspace: {
    minWidth: 0,
    padding: 28,
  },
};
