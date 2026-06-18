import { useMemo, useState } from "react";
import type { ChangeEvent, CSSProperties } from "react";
import { BuilderLayout } from "../../app/layouts/BuilderLayout";
import { MetricCard } from "../../shared/components/MetricCard";
import { ModuleCard } from "../../shared/components/ModuleCard";
import type {
  BuilderActor,
  BuilderModule,
  BuilderSettings,
  BuilderUseCase,
} from "../../shared/types/builder.types";
import { initialSettings, metrics, modules, workflowSteps } from "./builder.data";

type PanelMode = "constructor" | "module" | "publish";
type AppMode = "builder" | "published";
type PublishOptions = {
  title: string;
  version: string;
  category: string;
  sede: string;
  date: string;
  time: string;
  email: string;
  notes: string;
  includePending: boolean;
};
type PublishedSnapshot = {
  settings: BuilderSettings;
  modules: BuilderModule[];
  publishOptions: PublishOptions;
};
type PublishedTool = "dashboard" | "citas" | "inventario" | "correo";
type AppointmentRecord = {
  id: string;
  patient: string;
  specialty: string;
  category: string;
  sede: string;
  quantity: number;
  date: string;
  time: string;
};
type InventoryRecord = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  sede: string;
};
type VoucherRecord = {
  code: string;
  recipient: string;
  detail: string;
};
type SpecialtySegment = {
  name: string;
  specialties: string[];
};
type SedeCapacity = {
  name: string;
  dailyCapacity: number;
};

const emergencyExtraCapacity = 20;

const specialtySegments: SpecialtySegment[] = [
  {
    name: "Atencion primaria",
    specialties: ["Medicina general", "Pediatria", "Ginecologia", "Obstetricia", "Nutricion"],
  },
  {
    name: "Emergencia y triaje",
    specialties: ["Emergencia", "Triaje", "Topico", "Enfermeria"],
  },
  {
    name: "Especialidades medicas",
    specialties: [
      "Cardiologia",
      "Dermatologia",
      "Neurologia",
      "Traumatologia",
      "Oftalmologia",
      "Otorrinolaringologia",
      "Endocrinologia",
      "Gastroenterologia",
      "Nefrologia",
      "Urologia",
      "Neumologia",
      "Reumatologia",
      "Oncologia",
      "Hematologia",
    ],
  },
  {
    name: "Salud mental y rehabilitacion",
    specialties: ["Psicologia", "Psiquiatria", "Fisioterapia", "Terapia fisica"],
  },
  {
    name: "Apoyo diagnostico",
    specialties: ["Laboratorio clinico", "Radiologia", "Ecografia", "Imagenes"],
  },
  {
    name: "Salud bucal y farmacia",
    specialties: ["Odontologia", "Farmacia", "Control de medicamentos"],
  },
];

const healthSpecialties = specialtySegments.flatMap((segment) => segment.specialties);

const categoryOptions = [
  "Atencion primaria",
  "Consulta",
  "Procedimiento",
  "Control",
  "Emergencia",
  "Emergencia grave",
  "Vacunacion",
  "Campana comunitaria",
  "Triaje",
  "Laboratorio",
  "Imagenes",
  "Farmacia",
];

const sedeCapacities: SedeCapacity[] = [
  { name: "Posta Medica SaludParaTodos", dailyCapacity: 120 },
  { name: "Consultorio externo", dailyCapacity: 70 },
  { name: "Farmacia comunitaria", dailyCapacity: 90 },
  { name: "Area de triaje", dailyCapacity: 60 },
  { name: "Area de vacunacion", dailyCapacity: 80 },
  { name: "Sede Norte", dailyCapacity: 55 },
  { name: "Sede Sur", dailyCapacity: 55 },
  { name: "Teleconsulta", dailyCapacity: 45 },
];

const sedeOptions = sedeCapacities.map((sede) => sede.name);

const defaultPublishOptions: PublishOptions = {
  title: "Posta Medica SaludParaTodos",
  version: "1.0 - Sistema activo",
  category: "Atencion primaria",
  sede: "Posta Medica SaludParaTodos",
  date: new Date().toISOString().slice(0, 10),
  time: "08:00",
  email: "admision@saludparatodos.local",
  notes:
    "Sistema activo para admision, citas, historias clinicas, especialidades, sedes, farmacia, inventario, dashboard, correo y vouchers.",
  includePending: true,
};

export function BuilderDashboard() {
  const [settings, setSettings] = useState<BuilderSettings>(initialSettings);
  const [editableModules, setEditableModules] = useState<BuilderModule[]>(modules);
  const [activeModuleId, setActiveModuleId] = useState(modules[0]?.id ?? "");
  const [panelMode, setPanelMode] = useState<PanelMode>("constructor");
  const [publishMessage, setPublishMessage] = useState("");
  const [publishOptions, setPublishOptions] =
    useState<PublishOptions>(defaultPublishOptions);
  const [appMode, setAppMode] = useState<AppMode>("published");
  const [publishedSnapshot, setPublishedSnapshot] = useState<PublishedSnapshot | null>({
    settings: initialSettings,
    modules,
    publishOptions: defaultPublishOptions,
  });

  const selectedModule = useMemo(
    () => editableModules.find((item) => item.id === activeModuleId),
    [activeModuleId, editableModules]
  );

  const activeCount = editableModules.filter((item) => item.status === "Activo").length;
  const pendingCount = editableModules.length - activeCount;

  const editableMetrics = useMemo(
    () =>
      metrics.map((metric) => {
        if (metric.title === "Pantallas") {
          return { ...metric, value: String(editableModules.length) };
        }

        if (metric.title === "Componentes") {
          return { ...metric, value: String(activeCount) };
        }

        return metric;
      }),
    [activeCount, editableModules.length]
  );

  const updateSetting = <Key extends keyof BuilderSettings>(
    field: Key,
    value: BuilderSettings[Key]
  ) => {
    setSettings((current) => ({ ...current, [field]: value }));
  };

  const updateSelectedModule = (
    field: keyof Pick<BuilderModule, "title" | "description" | "status" | "image">,
    value: string
  ) => {
    setEditableModules((current) =>
      current.map((item) =>
        item.id === activeModuleId ? { ...item, [field]: value } : item
      )
    );
  };

  const selectModuleForEdit = (moduleId: string) => {
    setActiveModuleId(moduleId);
    setPanelMode("module");
    setPublishMessage("");
  };

  const openPublishPanel = () => {
    setPanelMode("publish");
    setPublishMessage("");
  };

  const addModule = () => {
    const nextNumber = editableModules.length + 1;
    const newModule: BuilderModule = {
      id: `modulo-${Date.now()}`,
      title: `Nuevo modulo ${nextNumber}`,
      description: "Describe aqui la nueva seccion del constructor.",
      status: "Activo",
      image: "",
      useCases: [
        {
          id: `caso-${Date.now()}`,
          name: "Nuevo caso de uso",
          group: "General",
        },
      ],
      actors: [
        {
          id: `actor-${Date.now()}`,
          name: "Nuevo actor",
        },
      ],
    };

    setEditableModules((current) => [...current, newModule]);
    setActiveModuleId(newModule.id);
    setPanelMode("module");
  };

  const deleteModule = (moduleId: string) => {
    if (editableModules.length <= 1) {
      return;
    }

    const nextModules = editableModules.filter((item) => item.id !== moduleId);
    const nextActiveId =
      moduleId === activeModuleId ? nextModules[0]?.id ?? "" : activeModuleId;

    setEditableModules(nextModules);
    setActiveModuleId(nextActiveId);
    setPanelMode(nextActiveId ? "module" : "constructor");
    setPublishMessage("");
  };

  const publishChanges = () => {
    setPublishedSnapshot({
      settings: { ...settings },
      modules: editableModules.map((item) => ({ ...item, status: "Activo" })),
      publishOptions: { ...publishOptions },
    });
    setPublishMessage(
      `Cambios publicados: ${editableModules.length} modulos activos, 0 pendientes.`
    );
    setAppMode("published");
  };

  const updatePublishOption = <Key extends keyof PublishOptions>(
    field: Key,
    value: PublishOptions[Key]
  ) => {
    setPublishOptions((current) => ({ ...current, [field]: value }));
  };

  const updateModulePublishStatus = (
    moduleId: string,
    status: BuilderModule["status"]
  ) => {
    setEditableModules((current) =>
      current.map((item) => (item.id === moduleId ? { ...item, status } : item))
    );
    setPublishMessage("");
  };

  const handleLogoUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => updateSetting("logoImage", String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleModuleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => updateSelectedModule("image", String(reader.result));
    reader.readAsDataURL(file);
  };

  const addUseCase = () => {
    const newUseCase: BuilderUseCase = {
      id: `caso-${Date.now()}`,
      name: "Nuevo caso de uso",
      group: "General",
    };

    setEditableModules((current) =>
      current.map((item) =>
        item.id === activeModuleId
          ? { ...item, useCases: [...item.useCases, newUseCase] }
          : item
      )
    );
  };

  const updateUseCase = (
    useCaseId: string,
    field: keyof Pick<BuilderUseCase, "name" | "group">,
    value: string
  ) => {
    setEditableModules((current) =>
      current.map((item) =>
        item.id === activeModuleId
          ? {
              ...item,
              useCases: item.useCases.map((useCase) =>
                useCase.id === useCaseId ? { ...useCase, [field]: value } : useCase
              ),
            }
          : item
      )
    );
  };

  const deleteUseCase = (useCaseId: string) => {
    setEditableModules((current) =>
      current.map((item) =>
        item.id === activeModuleId
          ? {
              ...item,
              useCases: item.useCases.filter((useCase) => useCase.id !== useCaseId),
            }
          : item
      )
    );
  };

  const addActor = () => {
    const newActor: BuilderActor = {
      id: `actor-${Date.now()}`,
      name: "Nuevo actor",
    };

    setEditableModules((current) =>
      current.map((item) =>
        item.id === activeModuleId
          ? { ...item, actors: [...item.actors, newActor] }
          : item
      )
    );
  };

  const updateActor = (actorId: string, value: string) => {
    setEditableModules((current) =>
      current.map((item) =>
        item.id === activeModuleId
          ? {
              ...item,
              actors: item.actors.map((actor) =>
                actor.id === actorId ? { ...actor, name: value } : actor
              ),
            }
          : item
      )
    );
  };

  const deleteActor = (actorId: string) => {
    setEditableModules((current) =>
      current.map((item) =>
        item.id === activeModuleId
          ? {
              ...item,
              actors: item.actors.filter((actor) => actor.id !== actorId),
            }
          : item
      )
    );
  };

  if (appMode === "published" && publishedSnapshot) {
    return (
      <PublishedView
        settings={publishedSnapshot.settings}
        modules={publishedSnapshot.modules}
        publishOptions={publishedSnapshot.publishOptions}
        onBackToBuilder={() => setAppMode("builder")}
      />
    );
  }

  return (
    <BuilderLayout
      modules={editableModules}
      settings={settings}
      activeModuleId={activeModuleId}
      onSelectModule={selectModuleForEdit}
      onPublish={openPublishPanel}
    >
      <section style={styles.metricsGrid}>
        {editableMetrics.map((metric) => (
          <MetricCard key={metric.title} metric={metric} settings={settings} />
        ))}
      </section>

      <section style={styles.mainGrid}>
        <section>
          <div style={styles.sectionHeader}>
            <h2
              style={{
                ...styles.sectionTitle,
                color: settings.textColor,
                fontSize: settings.titleFontSize - 10,
              }}
            >
              Modulos del constructor
            </h2>
            <button
              type="button"
              onClick={addModule}
              style={{
                ...styles.primaryButton,
                backgroundColor: settings.primaryColor,
                borderRadius: settings.borderRadius,
                color: settings.buttonTextColor,
                fontSize: settings.bodyFontSize,
              }}
            >
              Agregar modulo
            </button>
          </div>

          <div style={styles.modulesGrid}>
            {editableModules.map((item) => (
              <ModuleCard
                key={item.id}
                item={item}
                isSelected={item.id === activeModuleId}
                settings={settings}
                onSelect={selectModuleForEdit}
                onDelete={deleteModule}
                canDelete={editableModules.length > 1}
              />
            ))}
          </div>
        </section>

        <aside
          style={{
            ...styles.panel,
            backgroundColor: settings.cardColor,
            borderRadius: settings.borderRadius,
          }}
        >
          <div style={styles.panelTabs}>
            {(["constructor", "module", "publish"] as PanelMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setPanelMode(mode)}
                style={{
                  ...styles.tabButton,
                  backgroundColor: panelMode === mode ? settings.primaryColor : "#ffffff",
                  color: panelMode === mode ? settings.buttonTextColor : settings.primaryColor,
                  borderColor: settings.primaryColor,
                  borderRadius: settings.borderRadius,
                }}
              >
                {mode === "constructor"
                  ? "Constructor"
                  : mode === "module"
                    ? "Modulo"
                    : "Publicar"}
              </button>
            ))}
          </div>

          {panelMode === "constructor" ? (
            <ConstructorPanel
              settings={settings}
              updateSetting={updateSetting}
              handleLogoUpload={handleLogoUpload}
              onRemoveLogo={() => updateSetting("logoImage", "")}
            />
          ) : null}

          {panelMode === "module" && selectedModule ? (
            <ModuleEditorPanel
              settings={settings}
              selectedModule={selectedModule}
              updateSelectedModule={updateSelectedModule}
              handleModuleImageUpload={handleModuleImageUpload}
              onDeleteModule={deleteModule}
              canDelete={editableModules.length > 1}
              onAddUseCase={addUseCase}
              onUpdateUseCase={updateUseCase}
              onDeleteUseCase={deleteUseCase}
              onAddActor={addActor}
              onUpdateActor={updateActor}
              onDeleteActor={deleteActor}
            />
          ) : null}

          {panelMode === "publish" ? (
            <PublishPanel
              settings={settings}
              modules={editableModules}
              activeCount={activeCount}
              pendingCount={pendingCount}
              publishMessage={publishMessage}
              publishOptions={publishOptions}
              updatePublishOption={updatePublishOption}
              onUpdateModuleStatus={updateModulePublishStatus}
              onPublish={publishChanges}
              onEditModule={selectModuleForEdit}
              onDeleteModule={deleteModule}
              canDelete={editableModules.length > 1}
            />
          ) : null}
        </aside>
      </section>
    </BuilderLayout>
  );
}

type ConstructorPanelProps = {
  settings: BuilderSettings;
  updateSetting: <Key extends keyof BuilderSettings>(
    field: Key,
    value: BuilderSettings[Key]
  ) => void;
  handleLogoUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemoveLogo: () => void;
};

function ConstructorPanel({
  settings,
  updateSetting,
  handleLogoUpload,
  onRemoveLogo,
}: ConstructorPanelProps) {
  return (
    <>
      <h2 style={{ ...styles.panelTitle, color: settings.textColor }}>
        Editar constructor
      </h2>

      <div style={styles.formGrid}>
        <TextField
          label="Nombre"
          value={settings.brandName}
          onChange={(value) => updateSetting("brandName", value)}
        />
        <TextField
          label="Letra del logo"
          value={settings.logoText}
          maxLength={2}
          onChange={(value) => updateSetting("logoText", value)}
        />
        <FileField label="Imagen del logo" onChange={handleLogoUpload} />
        {settings.logoImage ? (
          <button
            type="button"
            onClick={onRemoveLogo}
            style={{
              ...styles.secondaryButton,
              borderColor: settings.primaryColor,
              color: settings.primaryColor,
              borderRadius: settings.borderRadius,
            }}
          >
            Eliminar logo
          </button>
        ) : null}
        <ColorField
          label="Color principal"
          value={settings.primaryColor}
          onChange={(value) => updateSetting("primaryColor", value)}
        />
        <ColorField
          label="Color de fondo"
          value={settings.backgroundColor}
          onChange={(value) => updateSetting("backgroundColor", value)}
        />
        <ColorField
          label="Color del menu"
          value={settings.sidebarColor}
          onChange={(value) => updateSetting("sidebarColor", value)}
        />
        <ColorField
          label="Color de tarjetas"
          value={settings.cardColor}
          onChange={(value) => updateSetting("cardColor", value)}
        />
        <ColorField
          label="Color de letra"
          value={settings.textColor}
          onChange={(value) => updateSetting("textColor", value)}
        />
        <ColorField
          label="Color de texto secundario"
          value={settings.mutedTextColor}
          onChange={(value) => updateSetting("mutedTextColor", value)}
        />
        <ColorField
          label="Color de letra en botones"
          value={settings.buttonTextColor}
          onChange={(value) => updateSetting("buttonTextColor", value)}
        />
        <TextField
          label="Titulo de pagina"
          value={settings.pageTitle}
          onChange={(value) => updateSetting("pageTitle", value)}
        />
        <TextAreaField
          label="Descripcion de pagina"
          value={settings.pageSubtitle}
          onChange={(value) => updateSetting("pageSubtitle", value)}
        />
        <RangeField
          label="Tamano del titulo"
          value={settings.titleFontSize}
          min={22}
          max={56}
          onChange={(value) => updateSetting("titleFontSize", value)}
        />
        <RangeField
          label="Tamano del texto"
          value={settings.bodyFontSize}
          min={12}
          max={24}
          onChange={(value) => updateSetting("bodyFontSize", value)}
        />
        <RangeField
          label="Tamano del menu"
          value={settings.menuFontSize}
          min={12}
          max={22}
          onChange={(value) => updateSetting("menuFontSize", value)}
        />
        <RangeField
          label="Tamano del logo"
          value={settings.logoSize}
          min={32}
          max={82}
          onChange={(value) => updateSetting("logoSize", value)}
        />
        <RangeField
          label="Redondez"
          value={settings.borderRadius}
          min={0}
          max={24}
          onChange={(value) => updateSetting("borderRadius", value)}
        />
        <RangeField
          label="Espaciado de tarjetas"
          value={settings.cardPadding}
          min={12}
          max={34}
          onChange={(value) => updateSetting("cardPadding", value)}
        />
      </div>
    </>
  );
}

type ModuleEditorPanelProps = {
  settings: BuilderSettings;
  selectedModule: BuilderModule;
  updateSelectedModule: (
    field: keyof Pick<BuilderModule, "title" | "description" | "status" | "image">,
    value: string
  ) => void;
  handleModuleImageUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onDeleteModule: (moduleId: string) => void;
  canDelete: boolean;
  onAddUseCase: () => void;
  onUpdateUseCase: (
    useCaseId: string,
    field: keyof Pick<BuilderUseCase, "name" | "group">,
    value: string
  ) => void;
  onDeleteUseCase: (useCaseId: string) => void;
  onAddActor: () => void;
  onUpdateActor: (actorId: string, value: string) => void;
  onDeleteActor: (actorId: string) => void;
};

function ModuleEditorPanel({
  settings,
  selectedModule,
  updateSelectedModule,
  handleModuleImageUpload,
  onDeleteModule,
  canDelete,
  onAddUseCase,
  onUpdateUseCase,
  onDeleteUseCase,
  onAddActor,
  onUpdateActor,
  onDeleteActor,
}: ModuleEditorPanelProps) {
  return (
    <>
      <h2 style={{ ...styles.panelTitle, color: settings.textColor }}>
        Editar modulo
      </h2>
      <p style={{ ...styles.panelCopy, color: settings.mutedTextColor }}>
        Los cambios se aplican al modulo seleccionado en tiempo real.
      </p>

      <div style={styles.formGrid}>
        <TextField
          label="Nombre del modulo"
          value={selectedModule.title}
          onChange={(value) => updateSelectedModule("title", value)}
        />
        <TextAreaField
          label="Descripcion"
          value={selectedModule.description}
          onChange={(value) => updateSelectedModule("description", value)}
        />
        <label style={styles.field}>
          <span style={styles.label}>Estado</span>
          <select
            value={selectedModule.status}
            onChange={(event) =>
              updateSelectedModule("status", event.target.value as BuilderModule["status"])
            }
            style={styles.input}
          >
            <option value="Activo">Activo</option>
            <option value="Pendiente">Pendiente</option>
          </select>
        </label>
        <FileField label="Imagen del modulo" onChange={handleModuleImageUpload} />

        <div style={styles.editorBlock}>
          <div style={styles.inlineHeader}>
            <h3 style={{ ...styles.panelMiniTitle, color: settings.textColor }}>
              Casos de uso
            </h3>
            <button
              type="button"
              onClick={onAddUseCase}
              style={{
                ...styles.smallButton,
                borderColor: settings.primaryColor,
                color: settings.primaryColor,
                borderRadius: settings.borderRadius,
              }}
            >
              Agregar caso
            </button>
          </div>

          {selectedModule.useCases.map((useCase) => (
            <div key={useCase.id} style={styles.editableRow}>
              <input
                value={useCase.group}
                onChange={(event) =>
                  onUpdateUseCase(useCase.id, "group", event.target.value)
                }
                style={styles.input}
              />
              <input
                value={useCase.name}
                onChange={(event) =>
                  onUpdateUseCase(useCase.id, "name", event.target.value)
                }
                style={styles.input}
              />
              <button
                type="button"
                onClick={() => onDeleteUseCase(useCase.id)}
                style={{
                  ...styles.smallButton,
                  borderColor: settings.primaryColor,
                  color: settings.primaryColor,
                  borderRadius: settings.borderRadius,
                }}
              >
                Eliminar
              </button>
            </div>
          ))}
        </div>

        <div style={styles.editorBlock}>
          <div style={styles.inlineHeader}>
            <h3 style={{ ...styles.panelMiniTitle, color: settings.textColor }}>
              Actores
            </h3>
            <button
              type="button"
              onClick={onAddActor}
              style={{
                ...styles.smallButton,
                borderColor: settings.primaryColor,
                color: settings.primaryColor,
                borderRadius: settings.borderRadius,
              }}
            >
              Agregar actor
            </button>
          </div>

          {selectedModule.actors.map((actor) => (
            <div key={actor.id} style={styles.editableRow}>
              <input
                value={actor.name}
                onChange={(event) => onUpdateActor(actor.id, event.target.value)}
                style={styles.input}
              />
              <button
                type="button"
                onClick={() => onDeleteActor(actor.id)}
                style={{
                  ...styles.smallButton,
                  borderColor: settings.primaryColor,
                  color: settings.primaryColor,
                  borderRadius: settings.borderRadius,
                }}
              >
                Eliminar
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          disabled={!selectedModule.image}
          onClick={() => updateSelectedModule("image", "")}
          style={{
            ...styles.secondaryButton,
            opacity: selectedModule.image ? 1 : 0.45,
            borderColor: settings.primaryColor,
            color: settings.primaryColor,
            borderRadius: settings.borderRadius,
          }}
        >
          Eliminar imagen del modulo
        </button>

        <button
          type="button"
          disabled={!canDelete}
          onClick={() => onDeleteModule(selectedModule.id)}
          style={{
            ...styles.secondaryButton,
            opacity: canDelete ? 1 : 0.45,
            borderColor: settings.primaryColor,
            color: settings.primaryColor,
            borderRadius: settings.borderRadius,
          }}
        >
          Eliminar modulo
        </button>
      </div>
    </>
  );
}

type PublishPanelProps = {
  settings: BuilderSettings;
  modules: BuilderModule[];
  activeCount: number;
  pendingCount: number;
  publishMessage: string;
  publishOptions: PublishOptions;
  updatePublishOption: <Key extends keyof PublishOptions>(
    field: Key,
    value: PublishOptions[Key]
  ) => void;
  onUpdateModuleStatus: (moduleId: string, status: BuilderModule["status"]) => void;
  onPublish: () => void;
  onEditModule: (moduleId: string) => void;
  onDeleteModule: (moduleId: string) => void;
  canDelete: boolean;
};

function PublishPanel({
  settings,
  modules,
  activeCount,
  pendingCount,
  publishMessage,
  publishOptions,
  updatePublishOption,
  onUpdateModuleStatus,
  onPublish,
  onEditModule,
  onDeleteModule,
  canDelete,
}: PublishPanelProps) {
  return (
    <>
      <h2 style={{ ...styles.panelTitle, color: settings.textColor }}>
        Publicar cambios
      </h2>
      <p style={{ ...styles.panelCopy, color: settings.mutedTextColor }}>
        Configura los datos finales, selecciona que modulos salen publicados y revisa el resumen.
      </p>

      <div style={styles.formGrid}>
        <TextField
          label="Nombre de publicacion"
          value={publishOptions.title}
          onChange={(value) => updatePublishOption("title", value)}
        />
        <TextField
          label="Version"
          value={publishOptions.version}
          onChange={(value) => updatePublishOption("version", value)}
        />
        <label style={styles.field}>
          <span style={styles.label}>Categoria</span>
          <select
            value={publishOptions.category}
            onChange={(event) => updatePublishOption("category", event.target.value)}
            style={styles.input}
          >
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label style={styles.field}>
          <span style={styles.label}>Sede</span>
          <select
            value={publishOptions.sede}
            onChange={(event) => updatePublishOption("sede", event.target.value)}
            style={styles.input}
          >
            {sedeOptions.map((sede) => (
              <option key={sede} value={sede}>
                {sede}
              </option>
            ))}
          </select>
        </label>
        <label style={styles.field}>
          <span style={styles.label}>Fecha</span>
          <input
            type="date"
            value={publishOptions.date}
            onChange={(event) => updatePublishOption("date", event.target.value)}
            style={styles.input}
          />
        </label>
        <label style={styles.field}>
          <span style={styles.label}>Hora</span>
          <input
            type="time"
            value={publishOptions.time}
            onChange={(event) => updatePublishOption("time", event.target.value)}
            style={styles.input}
          />
        </label>
        <TextField
          label="Correo destino"
          value={publishOptions.email}
          onChange={(value) => updatePublishOption("email", value)}
        />
        <TextAreaField
          label="Notas de publicacion"
          value={publishOptions.notes}
          onChange={(value) => updatePublishOption("notes", value)}
        />
        <label style={styles.checkField}>
          <input
            type="checkbox"
            checked={publishOptions.includePending}
            onChange={(event) =>
              updatePublishOption("includePending", event.target.checked)
            }
          />
          <span style={{ color: settings.mutedTextColor }}>
            Incluir tambien modulos pendientes en la vista publicada
          </span>
        </label>
      </div>

      <div style={styles.publishStats}>
        <SummaryItem label="Modulos" value={modules.length} settings={settings} />
        <SummaryItem label="Activos" value={activeCount} settings={settings} />
        <SummaryItem label="Pendientes" value={pendingCount} settings={settings} />
      </div>

      <div style={styles.divider} />

      <div style={styles.publishList}>
        {modules.map((item) => (
          <article key={item.id} style={styles.publishItem}>
            <div>
              <strong style={{ color: settings.textColor }}>{item.title}</strong>
              <span style={{ ...styles.stepState, color: settings.mutedTextColor }}>
                {item.status}
              </span>
            </div>
            <div style={styles.publishActions}>
              <button
                type="button"
                disabled={item.status === "Activo"}
                onClick={() => onUpdateModuleStatus(item.id, "Activo")}
                style={{
                  ...styles.smallButton,
                  opacity: item.status === "Activo" ? 0.55 : 1,
                  borderColor: settings.primaryColor,
                  color: settings.primaryColor,
                  borderRadius: settings.borderRadius,
                }}
              >
                {item.status === "Activo" ? "Activo" : "Activar"}
              </button>
              <button
                type="button"
                onClick={() => onEditModule(item.id)}
                style={{
                  ...styles.smallButton,
                  borderColor: settings.primaryColor,
                  color: settings.primaryColor,
                  borderRadius: settings.borderRadius,
                }}
              >
                Editar
              </button>
              <button
                type="button"
                disabled={!canDelete}
                onClick={() => onDeleteModule(item.id)}
                style={{
                  ...styles.smallButton,
                  opacity: canDelete ? 1 : 0.45,
                  borderColor: settings.primaryColor,
                  color: settings.primaryColor,
                  borderRadius: settings.borderRadius,
                }}
              >
                Eliminar
              </button>
            </div>
          </article>
        ))}
      </div>

      <button
        type="button"
        onClick={onPublish}
        style={{
          ...styles.fullButton,
          backgroundColor: settings.primaryColor,
          color: settings.buttonTextColor,
          borderRadius: settings.borderRadius,
        }}
      >
        Publicar ahora
      </button>

      {publishMessage ? (
        <p style={{ ...styles.successMessage, color: settings.primaryColor }}>
          {publishMessage}
        </p>
      ) : null}
    </>
  );
}

type PublishedViewProps = {
  settings: BuilderSettings;
  modules: BuilderModule[];
  publishOptions: PublishOptions;
  onBackToBuilder: () => void;
};

function PublishedView({
  settings,
  modules,
  publishOptions,
  onBackToBuilder,
}: PublishedViewProps) {
  const publishedModules = publishOptions.includePending
    ? modules
    : modules.filter((item) => item.status === "Activo");
  const visibleModules = publishedModules.length > 0 ? publishedModules : modules;
  const [activePublishedId, setActivePublishedId] = useState(
    visibleModules[0]?.id ?? ""
  );
  const [activeUseCaseId, setActiveUseCaseId] = useState("");
  const [activeTool, setActiveTool] = useState<PublishedTool>("dashboard");
  const [activeSegmentName, setActiveSegmentName] = useState(specialtySegments[0].name);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([
    {
      id: "cita-1",
      patient: "Paciente demo",
      specialty: "Medicina general",
      category: "Consulta",
      sede: "Sede Central",
      quantity: 1,
      date: new Date().toISOString().slice(0, 10),
      time: "09:00",
    },
  ]);
  const [inventory, setInventory] = useState<InventoryRecord[]>([
    {
      id: "inv-1",
      name: "Paracetamol 500mg",
      category: "Farmacia",
      quantity: 25,
      sede: "Sede Central",
    },
  ]);
  const [appointmentForm, setAppointmentForm] = useState({
    patient: "",
    specialty: healthSpecialties[0],
    category: categoryOptions[0],
    sede: sedeOptions[0],
    quantity: 1,
    date: new Date().toISOString().slice(0, 10),
    time: "08:00",
  });
  const [inventoryForm, setInventoryForm] = useState({
    name: "",
    category: "Farmacia",
    quantity: 1,
    sede: sedeOptions[0],
  });
  const [emailTo, setEmailTo] = useState("");
  const [mailStatus, setMailStatus] = useState("");
  const [voucher, setVoucher] = useState<VoucherRecord | null>(null);

  const activeModule =
    visibleModules.find((item) => item.id === activePublishedId) ?? visibleModules[0];

  const groupedUseCases = useMemo(() => {
    const groups = new Map<string, BuilderUseCase[]>();

    activeModule?.useCases.forEach((useCase) => {
      const group = useCase.group || "General";
      groups.set(group, [...(groups.get(group) ?? []), useCase]);
    });

    return Array.from(groups.entries());
  }, [activeModule]);

  const activeUseCase =
    activeModule?.useCases.find((useCase) => useCase.id === activeUseCaseId) ??
    activeModule?.useCases[0];

  const totalInventory = inventory.reduce((sum, item) => sum + item.quantity, 0);
  const totalDailyCapacity = sedeCapacities.reduce(
    (sum, sede) => sum + sede.dailyCapacity,
    0
  );
  const totalEmergencyCapacity = totalDailyCapacity + sedeCapacities.length * emergencyExtraCapacity;
  const activeSegment =
    specialtySegments.find((segment) => segment.name === activeSegmentName) ??
    specialtySegments[0];

  const addAppointment = () => {
    const newAppointment: AppointmentRecord = {
      id: `cita-${Date.now()}`,
      ...appointmentForm,
    };

    setAppointments((current) => [...current, newAppointment]);
    setVoucher({
      code: `BCH-${Date.now().toString().slice(-6)}`,
      recipient: newAppointment.patient || "Paciente sin nombre",
      detail: `${newAppointment.specialty} - ${newAppointment.sede} - ${newAppointment.date} ${newAppointment.time}`,
    });
    setAppointmentForm((current) => ({ ...current, patient: "", quantity: 1 }));
  };

  const deleteAppointment = (appointmentId: string) => {
    setAppointments((current) => current.filter((item) => item.id !== appointmentId));
  };

  const addInventory = () => {
    const newInventory: InventoryRecord = {
      id: `inv-${Date.now()}`,
      ...inventoryForm,
    };

    setInventory((current) => [...current, newInventory]);
    setInventoryForm((current) => ({ ...current, name: "", quantity: 1 }));
  };

  const deleteInventory = (inventoryId: string) => {
    setInventory((current) => current.filter((item) => item.id !== inventoryId));
  };

  const sendEmail = () => {
    const target = emailTo || "correo@destino.com";
    const detail = voucher
      ? `Voucher ${voucher.code} enviado a ${target}`
      : `Resumen enviado a ${target}`;

    setMailStatus(detail);
  };

  return (
    <main
      style={{
        ...styles.publishedPage,
        backgroundColor: settings.backgroundColor,
        color: settings.textColor,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <header
        style={{
          ...styles.publishedHeader,
          backgroundColor: settings.sidebarColor,
          borderRadius: settings.borderRadius,
        }}
      >
        <div style={styles.publishedBrand}>
          <div
            style={{
              ...styles.publishedLogo,
              width: settings.logoSize,
              height: settings.logoSize,
              borderRadius: settings.borderRadius,
              backgroundColor: settings.primaryColor,
              color: settings.buttonTextColor,
            }}
          >
            {settings.logoImage ? (
              <img src={settings.logoImage} alt="Logo" style={styles.publishedLogoImage} />
            ) : (
              settings.logoText || "S"
            )}
          </div>
          <div>
            <strong
              style={{
                ...styles.publishedBrandName,
                color: settings.textColor,
                fontSize: settings.bodyFontSize + 4,
              }}
            >
              {settings.brandName}
            </strong>
            <span
              style={{
                ...styles.publishedSubtitle,
                color: settings.mutedTextColor,
                fontSize: settings.bodyFontSize,
              }}
            >
              Vista publicada
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackToBuilder}
          style={{
            ...styles.secondaryButton,
            borderColor: settings.primaryColor,
            color: settings.primaryColor,
            borderRadius: settings.borderRadius,
          }}
        >
          Volver al constructor
        </button>
      </header>

      <section style={styles.publishedHero}>
        <span style={{ ...styles.publishedEyebrow, color: settings.primaryColor }}>
          Posta medica activa - {publishOptions.category}
        </span>
        <h1
          style={{
            ...styles.publishedTitle,
            color: settings.textColor,
            fontSize: settings.titleFontSize,
          }}
        >
          {publishOptions.title || settings.pageTitle}
        </h1>
        <p
          style={{
            ...styles.publishedDescription,
            color: settings.mutedTextColor,
            fontSize: settings.bodyFontSize,
          }}
        >
          {publishOptions.notes || settings.pageSubtitle}
        </p>
        <div style={styles.publishedMeta}>
          <MetaChip label={publishOptions.sede} settings={settings} />
          <MetaChip label={`Version ${publishOptions.version}`} settings={settings} />
          <MetaChip label={publishOptions.date} settings={settings} />
          <MetaChip label={publishOptions.time} settings={settings} />
          <MetaChip
            label={publishOptions.email || "Sin correo destino"}
            settings={settings}
          />
        </div>
      </section>

      <section style={styles.publishedLayout}>
        <nav
          style={{
            ...styles.publishedNav,
            backgroundColor: settings.cardColor,
            borderRadius: settings.borderRadius,
          }}
        >
          {visibleModules.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActivePublishedId(item.id);
                setActiveUseCaseId("");
              }}
              style={{
                ...styles.publishedNavButton,
                backgroundColor:
                  activeModule?.id === item.id ? settings.primaryColor : "#ffffff",
                color:
                  activeModule?.id === item.id
                    ? settings.buttonTextColor
                    : settings.primaryColor,
                borderColor: settings.primaryColor,
                borderRadius: settings.borderRadius,
                fontSize: settings.menuFontSize,
              }}
            >
              {item.title}
            </button>
          ))}
        </nav>

        {activeModule ? (
          <article
            style={{
              ...styles.publishedContent,
              backgroundColor: settings.cardColor,
              borderRadius: settings.borderRadius,
              padding: settings.cardPadding + 8,
            }}
          >
            {activeModule.image ? (
              <img
                src={activeModule.image}
                alt={activeModule.title}
                style={{
                  ...styles.publishedImage,
                  borderRadius: settings.borderRadius,
                }}
              />
            ) : null}
            <span
              style={{
                ...styles.publishedStatus,
                color: settings.primaryColor,
                borderColor: settings.primaryColor,
              }}
            >
              {activeModule.status}
            </span>
            <h2
              style={{
                ...styles.publishedModuleTitle,
                color: settings.textColor,
                fontSize: settings.titleFontSize - 8,
              }}
            >
              {activeModule.title}
            </h2>
            <p
              style={{
                ...styles.publishedModuleText,
                color: settings.mutedTextColor,
                fontSize: settings.bodyFontSize,
              }}
            >
              {activeModule.description}
            </p>

            <div style={styles.publishedUseCaseGrid}>
              {groupedUseCases.map(([group, useCases]) => (
                <section
                  key={group}
                  style={{
                    ...styles.useCaseGroup,
                    borderRadius: settings.borderRadius,
                  }}
                >
                  <h3 style={{ ...styles.panelMiniTitle, color: settings.textColor }}>
                    {group}
                  </h3>
                  <div style={styles.useCaseList}>
                    {useCases.map((useCase) => (
                      <button
                        key={useCase.id}
                        type="button"
                        onClick={() => setActiveUseCaseId(useCase.id)}
                        style={{
                          ...styles.useCaseButton,
                          backgroundColor:
                            activeUseCase?.id === useCase.id
                              ? settings.primaryColor
                              : "#ffffff",
                          color:
                            activeUseCase?.id === useCase.id
                              ? settings.buttonTextColor
                              : settings.primaryColor,
                          borderColor: settings.primaryColor,
                          borderRadius: settings.borderRadius,
                          fontSize: settings.bodyFontSize,
                        }}
                      >
                        {useCase.name}
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <section
              style={{
                ...styles.activeUseCasePanel,
                borderRadius: settings.borderRadius,
              }}
            >
              <span style={{ color: settings.mutedTextColor }}>
                Caso de uso seleccionado
              </span>
              <strong style={{ color: settings.textColor }}>
                {activeUseCase?.name ?? "Sin caso de uso"}
              </strong>
              <p style={{ color: settings.mutedTextColor }}>
                Esta accion queda funcional en la vista publicada y puede cambiarse
                desde el constructor.
              </p>
            </section>

            <section style={styles.actorList}>
              {activeModule.actors.map((actor) => (
                <span
                  key={actor.id}
                  style={{
                    ...styles.actorChip,
                    borderColor: settings.primaryColor,
                    color: settings.primaryColor,
                    borderRadius: settings.borderRadius,
                  }}
                >
                  {actor.name}
                </span>
              ))}
            </section>

            <section style={styles.operationalArea}>
              <div style={styles.toolTabs}>
                {(["dashboard", "citas", "inventario", "correo"] as PublishedTool[]).map(
                  (tool) => (
                    <button
                      key={tool}
                      type="button"
                      onClick={() => setActiveTool(tool)}
                      style={{
                        ...styles.toolTab,
                        backgroundColor:
                          activeTool === tool ? settings.primaryColor : "#ffffff",
                        color:
                          activeTool === tool
                            ? settings.buttonTextColor
                            : settings.primaryColor,
                        borderColor: settings.primaryColor,
                        borderRadius: settings.borderRadius,
                      }}
                    >
                      {tool === "dashboard"
                        ? "Dashboard"
                        : tool === "citas"
                          ? "Citas"
                          : tool === "inventario"
                            ? "Inventario"
                            : "Correo y voucher"}
                    </button>
                  )
                )}
              </div>

              {activeTool === "dashboard" ? (
                <section style={styles.toolPanel}>
                  <div style={styles.dashboardGrid}>
                    <SummaryItem
                      label="Citas registradas"
                      value={appointments.length}
                      settings={settings}
                    />
                    <SummaryItem
                      label="Stock total"
                      value={totalInventory}
                      settings={settings}
                    />
                    <SummaryItem
                      label="Especialidades"
                      value={healthSpecialties.length}
                      settings={settings}
                    />
                    <SummaryItem
                      label="Sedes"
                      value={sedeOptions.length}
                      settings={settings}
                    />
                    <SummaryItem
                      label="Capacidad diaria"
                      value={totalDailyCapacity}
                      settings={settings}
                    />
                    <SummaryItem
                      label="Capacidad emergencia grave"
                      value={totalEmergencyCapacity}
                      settings={settings}
                    />
                  </div>

                  <section style={styles.segmentPanel}>
                    <div style={styles.toolTabs}>
                      {specialtySegments.map((segment) => (
                        <button
                          key={segment.name}
                          type="button"
                          onClick={() => setActiveSegmentName(segment.name)}
                          style={{
                            ...styles.toolTab,
                            backgroundColor:
                              activeSegmentName === segment.name
                                ? settings.primaryColor
                                : "#ffffff",
                            color:
                              activeSegmentName === segment.name
                                ? settings.buttonTextColor
                                : settings.primaryColor,
                            borderColor: settings.primaryColor,
                            borderRadius: settings.borderRadius,
                          }}
                        >
                          {segment.name}
                        </button>
                      ))}
                    </div>
                    <div style={styles.specialtyGrid}>
                      {activeSegment.specialties.map((specialty) => (
                        <button
                          key={specialty}
                          type="button"
                          onClick={() =>
                            setAppointmentForm((current) => ({
                              ...current,
                              specialty,
                            }))
                          }
                          style={{
                            ...styles.specialtyChip,
                            borderColor: settings.primaryColor,
                            color: settings.primaryColor,
                            borderRadius: settings.borderRadius,
                          }}
                        >
                          {specialty}
                        </button>
                      ))}
                    </div>
                  </section>

                  <section style={styles.capacityGrid}>
                    {sedeCapacities.map((sede) => (
                      <article key={sede.name} style={styles.capacityCard}>
                        <strong style={{ color: settings.textColor }}>{sede.name}</strong>
                        <span style={{ color: settings.mutedTextColor }}>
                          Atenciones base: {sede.dailyCapacity}
                        </span>
                        <span style={{ color: settings.primaryColor }}>
                          Emergencia grave: {sede.dailyCapacity + emergencyExtraCapacity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setAppointmentForm((current) => ({
                              ...current,
                              sede: sede.name,
                              category: "Emergencia grave",
                              quantity: emergencyExtraCapacity,
                            }))
                          }
                          style={{
                            ...styles.smallButton,
                            borderColor: settings.primaryColor,
                            color: settings.primaryColor,
                            borderRadius: settings.borderRadius,
                          }}
                        >
                          Usar emergencia +20
                        </button>
                      </article>
                    ))}
                  </section>
                </section>
              ) : null}

              {activeTool === "citas" ? (
                <section style={styles.toolPanel}>
                  <div style={styles.formGrid}>
                    <input
                      placeholder="Nombre del paciente"
                      value={appointmentForm.patient}
                      onChange={(event) =>
                        setAppointmentForm((current) => ({
                          ...current,
                          patient: event.target.value,
                        }))
                      }
                      style={styles.input}
                    />
                    <select
                      value={appointmentForm.specialty}
                      onChange={(event) =>
                        setAppointmentForm((current) => ({
                          ...current,
                          specialty: event.target.value,
                        }))
                      }
                      style={styles.input}
                    >
                      {healthSpecialties.map((specialty) => (
                        <option key={specialty} value={specialty}>
                          {specialty}
                        </option>
                      ))}
                    </select>
                    <select
                      value={appointmentForm.category}
                      onChange={(event) =>
                        setAppointmentForm((current) => ({
                          ...current,
                          category: event.target.value,
                          quantity:
                            event.target.value === "Emergencia grave"
                              ? emergencyExtraCapacity
                              : current.quantity,
                        }))
                      }
                      style={styles.input}
                    >
                      {categoryOptions.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    <select
                      value={appointmentForm.sede}
                      onChange={(event) =>
                        setAppointmentForm((current) => ({
                          ...current,
                          sede: event.target.value,
                        }))
                      }
                      style={styles.input}
                    >
                      {sedeOptions.map((sede) => (
                        <option key={sede} value={sede}>
                          {sede}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      value={appointmentForm.quantity}
                      onChange={(event) =>
                        setAppointmentForm((current) => ({
                          ...current,
                          quantity: Number(event.target.value),
                        }))
                      }
                      style={styles.input}
                    />
                    <input
                      type="date"
                      value={appointmentForm.date}
                      onChange={(event) =>
                        setAppointmentForm((current) => ({
                          ...current,
                          date: event.target.value,
                        }))
                      }
                      style={styles.input}
                    />
                    <input
                      type="time"
                      value={appointmentForm.time}
                      onChange={(event) =>
                        setAppointmentForm((current) => ({
                          ...current,
                          time: event.target.value,
                        }))
                      }
                      style={styles.input}
                    />
                    <button
                      type="button"
                      onClick={addAppointment}
                      style={{
                        ...styles.fullButton,
                        backgroundColor: settings.primaryColor,
                        color: settings.buttonTextColor,
                        borderRadius: settings.borderRadius,
                      }}
                    >
                      Agregar cita
                    </button>
                  </div>

                  <div style={styles.recordList}>
                    {appointments.map((appointment) => (
                      <article key={appointment.id} style={styles.recordItem}>
                        <div>
                          <strong style={{ color: settings.textColor }}>
                            {appointment.patient || "Paciente sin nombre"}
                          </strong>
                          <span style={{ color: settings.mutedTextColor }}>
                            {appointment.specialty} - {appointment.sede} -{" "}
                            {appointment.date} {appointment.time}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteAppointment(appointment.id)}
                          style={{
                            ...styles.smallButton,
                            borderColor: settings.primaryColor,
                            color: settings.primaryColor,
                            borderRadius: settings.borderRadius,
                          }}
                        >
                          Eliminar
                        </button>
                      </article>
                    ))}
                  </div>
                </section>
              ) : null}

              {activeTool === "inventario" ? (
                <section style={styles.toolPanel}>
                  <div style={styles.formGrid}>
                    <input
                      placeholder="Medicamento o insumo"
                      value={inventoryForm.name}
                      onChange={(event) =>
                        setInventoryForm((current) => ({
                          ...current,
                          name: event.target.value,
                        }))
                      }
                      style={styles.input}
                    />
                    <select
                      value={inventoryForm.category}
                      onChange={(event) =>
                        setInventoryForm((current) => ({
                          ...current,
                          category: event.target.value,
                        }))
                      }
                      style={styles.input}
                    >
                      {categoryOptions.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      value={inventoryForm.quantity}
                      onChange={(event) =>
                        setInventoryForm((current) => ({
                          ...current,
                          quantity: Number(event.target.value),
                        }))
                      }
                      style={styles.input}
                    />
                    <select
                      value={inventoryForm.sede}
                      onChange={(event) =>
                        setInventoryForm((current) => ({
                          ...current,
                          sede: event.target.value,
                        }))
                      }
                      style={styles.input}
                    >
                      {sedeOptions.map((sede) => (
                        <option key={sede} value={sede}>
                          {sede}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={addInventory}
                      style={{
                        ...styles.fullButton,
                        backgroundColor: settings.primaryColor,
                        color: settings.buttonTextColor,
                        borderRadius: settings.borderRadius,
                      }}
                    >
                      Agregar stock
                    </button>
                  </div>

                  <div style={styles.recordList}>
                    {inventory.map((item) => (
                      <article key={item.id} style={styles.recordItem}>
                        <div>
                          <strong style={{ color: settings.textColor }}>
                            {item.name || "Insumo sin nombre"}
                          </strong>
                          <span style={{ color: settings.mutedTextColor }}>
                            {item.category} - {item.sede} - cantidad {item.quantity}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteInventory(item.id)}
                          style={{
                            ...styles.smallButton,
                            borderColor: settings.primaryColor,
                            color: settings.primaryColor,
                            borderRadius: settings.borderRadius,
                          }}
                        >
                          Eliminar
                        </button>
                      </article>
                    ))}
                  </div>
                </section>
              ) : null}

              {activeTool === "correo" ? (
                <section style={styles.toolPanel}>
                  <input
                    placeholder="correo@destino.com"
                    value={emailTo}
                    onChange={(event) => setEmailTo(event.target.value)}
                    style={styles.input}
                  />
                  {voucher ? (
                    <article style={styles.voucherBox}>
                      <strong style={{ color: settings.textColor }}>
                        Voucher {voucher.code}
                      </strong>
                      <span style={{ color: settings.mutedTextColor }}>
                        {voucher.recipient}
                      </span>
                      <span style={{ color: settings.mutedTextColor }}>
                        {voucher.detail}
                      </span>
                    </article>
                  ) : (
                    <p style={{ color: settings.mutedTextColor }}>
                      Agrega una cita para generar un voucher.
                    </p>
                  )}
                  <div style={styles.publishActions}>
                    <button
                      type="button"
                      onClick={sendEmail}
                      style={{
                        ...styles.smallButton,
                        borderColor: settings.primaryColor,
                        color: settings.primaryColor,
                        borderRadius: settings.borderRadius,
                      }}
                    >
                      Enviar por correo
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      style={{
                        ...styles.smallButton,
                        borderColor: settings.primaryColor,
                        color: settings.primaryColor,
                        borderRadius: settings.borderRadius,
                      }}
                    >
                      Imprimir voucher
                    </button>
                  </div>
                  {mailStatus ? (
                    <strong style={{ color: settings.primaryColor }}>{mailStatus}</strong>
                  ) : null}
                </section>
              ) : null}
            </section>
          </article>
        ) : null}
      </section>
    </main>
  );
}

type SummaryItemProps = {
  label: string;
  value: number;
  settings: BuilderSettings;
};

type MetaChipProps = {
  label: string;
  settings: BuilderSettings;
};

function MetaChip({ label, settings }: MetaChipProps) {
  return (
    <span
      style={{
        ...styles.metaChip,
        borderColor: settings.primaryColor,
        color: settings.primaryColor,
        borderRadius: settings.borderRadius,
      }}
    >
      {label}
    </span>
  );
}

function SummaryItem({ label, value, settings }: SummaryItemProps) {
  return (
    <div style={styles.summaryItem}>
      <strong style={{ color: settings.textColor }}>{value}</strong>
      <span style={{ color: settings.mutedTextColor }}>{label}</span>
    </div>
  );
}

type TextFieldProps = {
  label: string;
  value: string;
  maxLength?: number;
  onChange: (value: string) => void;
};

function TextField({ label, value, maxLength, onChange }: TextFieldProps) {
  return (
    <label style={styles.field}>
      <span style={styles.label}>{label}</span>
      <input
        value={value}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
        style={styles.input}
      />
    </label>
  );
}

type TextAreaFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

function TextAreaField({ label, value, onChange }: TextAreaFieldProps) {
  return (
    <label style={styles.field}>
      <span style={styles.label}>{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        style={styles.textarea}
      />
    </label>
  );
}

type ColorFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

function ColorField({ label, value, onChange }: ColorFieldProps) {
  return (
    <label style={styles.field}>
      <span style={styles.label}>{label}</span>
      <input
        type="color"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        style={styles.colorInput}
      />
    </label>
  );
}

type RangeFieldProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

function RangeField({ label, value, min, max, onChange }: RangeFieldProps) {
  return (
    <label style={styles.field}>
      <span style={styles.label}>
        {label}: {value}px
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        style={styles.rangeInput}
      />
    </label>
  );
}

type FileFieldProps = {
  label: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

function FileField({ label, onChange }: FileFieldProps) {
  return (
    <label style={styles.field}>
      <span style={styles.label}>{label}</span>
      <input type="file" accept="image/*" onChange={onChange} style={styles.fileInput} />
    </label>
  );
}

const styles: Record<string, CSSProperties> = {
  metricsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(150px, 1fr))",
    gap: 16,
    marginBottom: 28,
  },
  mainGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 380px",
    gap: 18,
    alignItems: "start",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    marginBottom: 14,
  },
  sectionTitle: {
    margin: 0,
    color: "#075985",
    fontSize: 22,
  },
  modulesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(240px, 1fr))",
    gap: 16,
  },
  panel: {
    backgroundColor: "#ffffff",
    border: "1px solid #bae6fd",
    borderRadius: 8,
    padding: 18,
    position: "sticky",
    top: 18,
    boxShadow: "0 18px 45px rgba(2, 132, 199, 0.08)",
  },
  panelTabs: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 8,
    marginBottom: 16,
  },
  tabButton: {
    border: "1px solid #0284c7",
    backgroundColor: "#ffffff",
    padding: "9px 8px",
    fontWeight: 800,
    cursor: "pointer",
  },
  panelTitle: {
    margin: "0 0 8px",
    color: "#075985",
    fontSize: 20,
  },
  panelCopy: {
    margin: "0 0 14px",
    lineHeight: 1.5,
    fontSize: 14,
  },
  panelMiniTitle: {
    margin: 0,
    fontSize: 15,
  },
  formGrid: {
    display: "grid",
    gap: 12,
  },
  editorBlock: {
    display: "grid",
    gap: 10,
    borderTop: "1px solid #e0f2fe",
    paddingTop: 12,
  },
  inlineHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  editableRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr auto",
    gap: 8,
    alignItems: "center",
  },
  field: {
    display: "grid",
    gap: 6,
  },
  checkField: {
    display: "flex",
    alignItems: "center",
    gap: 9,
    fontSize: 13,
    fontWeight: 700,
  },
  label: {
    color: "#0369a1",
    fontSize: 13,
    fontWeight: 700,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #bae6fd",
    borderRadius: 8,
    color: "#075985",
    padding: "10px 12px",
    font: "inherit",
  },
  textarea: {
    width: "100%",
    minHeight: 78,
    boxSizing: "border-box",
    border: "1px solid #bae6fd",
    borderRadius: 8,
    color: "#075985",
    padding: "10px 12px",
    resize: "vertical",
    font: "inherit",
  },
  fileInput: {
    color: "#0369a1",
    fontSize: 13,
  },
  colorInput: {
    width: "100%",
    height: 42,
    border: "1px solid #bae6fd",
    borderRadius: 8,
    backgroundColor: "#ffffff",
    cursor: "pointer",
  },
  rangeInput: {
    width: "100%",
    cursor: "pointer",
  },
  primaryButton: {
    border: 0,
    borderRadius: 8,
    color: "#ffffff",
    padding: "10px 14px",
    fontWeight: 700,
    cursor: "pointer",
  },
  secondaryButton: {
    border: "1px solid #0284c7",
    borderRadius: 8,
    backgroundColor: "#ffffff",
    padding: "10px 14px",
    fontWeight: 700,
    cursor: "pointer",
  },
  smallButton: {
    border: "1px solid #0284c7",
    backgroundColor: "#ffffff",
    padding: "8px 10px",
    fontWeight: 700,
    cursor: "pointer",
  },
  fullButton: {
    width: "100%",
    border: 0,
    marginTop: 14,
    padding: "12px 14px",
    fontWeight: 800,
    cursor: "pointer",
  },
  divider: {
    height: 1,
    backgroundColor: "#e0f2fe",
    margin: "16px 0",
  },
  publishStats: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 10,
  },
  summaryItem: {
    display: "grid",
    gap: 3,
    border: "1px solid #bae6fd",
    borderRadius: 8,
    padding: 10,
    textAlign: "center",
    backgroundColor: "#ffffff",
  },
  publishList: {
    display: "grid",
    gap: 10,
  },
  publishItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    borderBottom: "1px solid #e0f2fe",
    paddingBottom: 10,
  },
  publishActions: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    gap: 8,
  },
  stepState: {
    display: "block",
    marginTop: 4,
    color: "#0369a1",
    fontSize: 13,
  },
  successMessage: {
    margin: "12px 0 0",
    fontWeight: 800,
    lineHeight: 1.4,
  },
  publishedPage: {
    minHeight: "100vh",
    padding: 28,
    backgroundImage: "linear-gradient(135deg, rgba(224, 242, 254, 0.65), rgba(255, 255, 255, 0.95))",
  },
  publishedHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    border: "1px solid #bae6fd",
    padding: 18,
    boxShadow: "0 18px 45px rgba(2, 132, 199, 0.10)",
  },
  publishedBrand: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  publishedLogo: {
    display: "grid",
    placeItems: "center",
    overflow: "hidden",
    fontWeight: 900,
  },
  publishedLogoImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  publishedBrandName: {
    display: "block",
  },
  publishedSubtitle: {
    display: "block",
    marginTop: 3,
  },
  publishedHero: {
    padding: "42px 0 30px",
    maxWidth: 980,
  },
  publishedEyebrow: {
    display: "block",
    marginBottom: 8,
    fontWeight: 900,
  },
  publishedTitle: {
    margin: 0,
    lineHeight: 1.05,
  },
  publishedDescription: {
    margin: "12px 0 0",
    lineHeight: 1.6,
  },
  publishedMeta: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 16,
    fontWeight: 800,
  },
  metaChip: {
    display: "inline-flex",
    alignItems: "center",
    border: "1px solid #0284c7",
    backgroundColor: "#ffffff",
    padding: "8px 10px",
    boxShadow: "0 8px 18px rgba(2, 132, 199, 0.08)",
  },
  publishedLayout: {
    display: "grid",
    gridTemplateColumns: "260px 1fr",
    gap: 18,
    alignItems: "start",
  },
  publishedNav: {
    display: "grid",
    gap: 10,
    border: "1px solid #bae6fd",
    padding: 14,
  },
  publishedNavButton: {
    border: "1px solid #0284c7",
    padding: "11px 12px",
    textAlign: "left",
    fontWeight: 800,
    cursor: "pointer",
  },
  publishedContent: {
    border: "1px solid #bae6fd",
  },
  publishedImage: {
    width: "100%",
    maxHeight: 280,
    objectFit: "cover",
    marginBottom: 18,
  },
  publishedStatus: {
    display: "inline-block",
    border: "1px solid #0284c7",
    borderRadius: 999,
    padding: "6px 10px",
    fontWeight: 800,
    marginBottom: 12,
  },
  publishedModuleTitle: {
    margin: "0 0 10px",
  },
  publishedModuleText: {
    margin: "0 0 18px",
    lineHeight: 1.6,
  },
  publishedUseCaseGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(220px, 1fr))",
    gap: 14,
    marginTop: 18,
  },
  useCaseGroup: {
    display: "grid",
    gap: 10,
    border: "1px solid #bae6fd",
    padding: 14,
  },
  useCaseList: {
    display: "grid",
    gap: 8,
  },
  useCaseButton: {
    border: "1px solid #0284c7",
    padding: "10px 12px",
    textAlign: "left",
    fontWeight: 700,
    cursor: "pointer",
  },
  activeUseCasePanel: {
    display: "grid",
    gap: 6,
    border: "1px solid #bae6fd",
    marginTop: 16,
    padding: 14,
  },
  actorList: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 16,
  },
  actorChip: {
    border: "1px solid #0284c7",
    padding: "8px 10px",
    fontWeight: 800,
  },
  operationalArea: {
    borderTop: "1px solid #e0f2fe",
    marginTop: 20,
    paddingTop: 18,
  },
  toolTabs: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  toolTab: {
    border: "1px solid #0284c7",
    padding: "10px 12px",
    fontWeight: 800,
    cursor: "pointer",
  },
  dashboardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(140px, 1fr))",
    gap: 12,
  },
  toolPanel: {
    display: "grid",
    gap: 16,
  },
  segmentPanel: {
    display: "grid",
    gap: 12,
    border: "1px solid #bae6fd",
    borderRadius: 12,
    padding: 14,
    backgroundColor: "#ffffff",
  },
  specialtyGrid: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
  },
  specialtyChip: {
    border: "1px solid #0284c7",
    backgroundColor: "#ffffff",
    padding: "9px 11px",
    fontWeight: 800,
    cursor: "pointer",
  },
  capacityGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(220px, 1fr))",
    gap: 12,
  },
  capacityCard: {
    display: "grid",
    gap: 8,
    border: "1px solid #bae6fd",
    borderRadius: 12,
    padding: 14,
    backgroundColor: "#ffffff",
  },
  recordList: {
    display: "grid",
    gap: 10,
  },
  recordItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    border: "1px solid #e0f2fe",
    borderRadius: 8,
    padding: 12,
  },
  voucherBox: {
    display: "grid",
    gap: 6,
    border: "1px dashed #0284c7",
    borderRadius: 8,
    padding: 14,
  },
};
