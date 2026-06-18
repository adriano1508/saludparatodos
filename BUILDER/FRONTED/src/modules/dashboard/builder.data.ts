import type {
  BuilderMetric,
  BuilderModule,
  BuilderSettings,
  WorkflowStep,
} from "../../shared/types/builder.types";

export const initialSettings: BuilderSettings = {
  brandName: "SaludParaTodos",
  logoText: "SP",
  logoImage: "",
  pageTitle: "Posta Medica SaludParaTodos",
  pageSubtitle: "Atencion primaria, citas, farmacia, historias clinicas y gestion comunitaria para una salud publica cercana.",
  primaryColor: "#0284c7",
  backgroundColor: "#f6fcff",
  sidebarColor: "#dff7ff",
  cardColor: "#ffffff",
  textColor: "#075985",
  mutedTextColor: "#0e7490",
  buttonTextColor: "#ffffff",
  titleFontSize: 38,
  bodyFontSize: 15,
  menuFontSize: 15,
  logoSize: 50,
  borderRadius: 12,
  cardPadding: 22,
};

export const metrics: BuilderMetric[] = [
  {
    title: "Pantallas",
    value: "12",
    detail: "Vistas listas para revisar",
  },
  {
    title: "Componentes",
    value: "34",
    detail: "Componentes reutilizables",
  },
  {
    title: "Formularios",
    value: "8",
    detail: "Flujos de captura activos",
  },
  {
    title: "Temas",
    value: "3",
    detail: "Variantes visuales creadas",
  },
];

export const modules: BuilderModule[] = [
  {
    id: "clinico-citas",
    title: "Modulo Clinico y Citas",
    description: "Gestiona citas medicas, pacientes, agenda, disponibilidad e historial clinico.",
    status: "Activo",
    image: "",
    useCases: [
      { id: "uc-login-clinico", name: "Iniciar sesion", group: "Acceso" },
      { id: "uc-citas", name: "Gestionar citas medicas", group: "Gestion de Citas" },
      { id: "uc-agenda", name: "Consultar agenda", group: "Gestion de Citas" },
      { id: "uc-disponibilidad", name: "Verificar disponibilidad", group: "Gestion de Citas" },
      { id: "uc-paciente", name: "Registrar paciente", group: "Gestion de Pacientes" },
      { id: "uc-consultar-historial", name: "Consultar / actualizar", group: "Historial Clinico" },
      { id: "uc-crear-historial", name: "Crear historia clinica", group: "Historial Clinico" },
    ],
    actors: [
      { id: "actor-usuario-clinico", name: "Usuario Clinico / Paciente" },
      { id: "actor-paciente", name: "Paciente" },
      { id: "actor-medico", name: "Medico" },
      { id: "actor-personal", name: "Personal administrativo" },
    ],
  },
  {
    id: "administrativo-configuracion",
    title: "Modulo Administrativo y Configuracion",
    description: "Centraliza reportes globales, parametros, entidades, roles, permisos y usuarios.",
    status: "Activo",
    image: "",
    useCases: [
      { id: "uc-login-admin", name: "Iniciar sesion", group: "Acceso" },
      { id: "uc-reportes", name: "Generar reportes globales", group: "Gestion Global" },
      { id: "uc-parametros", name: "Configurar parametros globales", group: "Gestion Global" },
      { id: "uc-entidades", name: "Gestionar entidades", group: "Gestion Global" },
      { id: "uc-apariencia", name: "Personalizar apariencia", group: "Gestion de Entidad" },
      { id: "uc-roles", name: "Asignar roles y permisos", group: "Gestion de Entidad" },
      { id: "uc-usuarios-entidad", name: "Registrar usuarios de entidad", group: "Gestion de Entidad" },
    ],
    actors: [
      { id: "actor-usuario-admin", name: "Usuario Administrador" },
      { id: "actor-admin-general", name: "Administrador General" },
      { id: "actor-admin-entidad", name: "Administrador en Entidad" },
    ],
  },
  {
    id: "inventario-integraciones",
    title: "Modulo de Inventario e Integraciones",
    description: "Administra farmacia, almacen, stock, medicamentos, autenticacion, sincronizacion e integraciones API.",
    status: "Activo",
    image: "",
    useCases: [
      { id: "uc-ingreso-salida", name: "Registrar ingreso / salida", group: "Control de Farmacia" },
      { id: "uc-stock", name: "Consultar stock", group: "Control de Farmacia" },
      { id: "uc-medicamentos", name: "Registrar medicamentos", group: "Control de Farmacia" },
      { id: "uc-autenticacion", name: "Validar autenticacion", group: "Integraciones API" },
      { id: "uc-sincronizar", name: "Sincronizar datos", group: "Integraciones API" },
      { id: "uc-api-info", name: "Consultar info mediante API", group: "Integraciones API" },
    ],
    actors: [
      { id: "actor-farmacia", name: "Farmacia / Almacen" },
      { id: "actor-sistema-externo", name: "Sistema Externo" },
    ],
  },
  {
    id: "forms",
    title: "Formularios",
    description: "Formularios para pacientes, citas y configuracion clinica.",
    status: "Activo",
    image: "",
    useCases: [
      { id: "uc-form-paciente", name: "Editar formulario de paciente", group: "Captura" },
      { id: "uc-form-cita", name: "Editar formulario de cita", group: "Captura" },
    ],
    actors: [{ id: "actor-editor-form", name: "Editor del sistema" }],
  },
  {
    id: "workflows",
    title: "Flujos",
    description: "Secuencias para registro, atencion y seguimiento.",
    status: "Activo",
    image: "",
    useCases: [
      { id: "uc-flujo-registro", name: "Configurar flujo de registro", group: "Automatizacion" },
      { id: "uc-flujo-atencion", name: "Configurar flujo de atencion", group: "Automatizacion" },
    ],
    actors: [{ id: "actor-admin-flujos", name: "Administrador de flujos" }],
  },
  {
    id: "publish",
    title: "Publicacion",
    description: "Revision final antes de publicar cambios del portal.",
    status: "Activo",
    image: "",
    useCases: [
      { id: "uc-revisar", name: "Revisar cambios", group: "Publicacion" },
      { id: "uc-publicar", name: "Publicar portal", group: "Publicacion" },
    ],
    actors: [{ id: "actor-publicador", name: "Responsable de publicacion" }],
  },
];

export const workflowSteps: WorkflowStep[] = [
  {
    id: "design",
    label: "Diseno de pantalla",
    state: "Listo",
  },
  {
    id: "validation",
    label: "Validacion de formularios",
    state: "En progreso",
  },
  {
    id: "publish",
    label: "Publicacion del portal",
    state: "Listo",
  },
];
