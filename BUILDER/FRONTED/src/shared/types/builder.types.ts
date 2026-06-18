export type BuilderUseCase = {
  id: string;
  name: string;
  group: string;
};

export type BuilderActor = {
  id: string;
  name: string;
};

export type BuilderModule = {
  id: string;
  title: string;
  description: string;
  status: "Activo" | "Pendiente";
  image: string;
  useCases: BuilderUseCase[];
  actors: BuilderActor[];
};

export type BuilderSettings = {
  brandName: string;
  logoText: string;
  logoImage: string;
  pageTitle: string;
  pageSubtitle: string;
  primaryColor: string;
  backgroundColor: string;
  sidebarColor: string;
  cardColor: string;
  textColor: string;
  mutedTextColor: string;
  buttonTextColor: string;
  titleFontSize: number;
  bodyFontSize: number;
  menuFontSize: number;
  logoSize: number;
  borderRadius: number;
  cardPadding: number;
};

export type BuilderMetric = {
  title: string;
  value: string;
  detail: string;
};

export type WorkflowStep = {
  id: string;
  label: string;
  state: "Listo" | "En progreso" | "Pendiente";
};
