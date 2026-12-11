export type Company = {
  id: string;
  n: string;
  e?: number;
  ad?: boolean;
  addrKind?: string;
  rank?: number;
  short?: string;
  ticker?: string;
  v: string;
  i?: string;
  h?: string;
  also?: { v: string; c: string; d?: string; label: string }[];
  pointScopes?: string[];
  aliases?: string[];
  c: string;
  branch?: string[];
  a?: string;
  p?: number;
  d?: string;
  t: string[];
};
export type Point = {
  n?: string;
  v?: string;
  x: number;
  y: number;
  city?: string;
  label: string;
  url: string;
  address?: string;
  rawCrs?: string;
  official?: string;
  method?: string;
  basis?: string;
  source?: string;
  date?: string;
};
export type VisitBrief = {focus?:string;who?:string;question?:string;sample?:string;site?:string;angle?:string;priority?:string;region?:string;area?:string;originalName?:string;originalAddress?:string;addressQuality?:string;sourceUrls?:string[];sourceLabels?:string[];plays?:string[];origin?:string};
export type Details = {
  visitBrief?: VisitBrief;
  facts?: {
    officialName?: Fact;
    industry?: Fact;
    website?: Fact;
    profile?: Fact;
    ticker?: Fact;
    notes?: string[];
  };
  addresses?: (Fact & { type: string })[];
  addressNote?: string;
  address?: string;
  quality?: string;
  profile?: string;
  angle?: string;
  question?: string;
  changes?: {
    year: number;
    kind: string;
    old: string;
    new: string;
    source: string;
  }[];
  projects?: { name: string; source: string; city: string }[];
  origNo?: number;
  priority?: string;
  refs?: { label: string; url: string }[];
  credit?: string;
  rows?: [string, string][];
};
export type Source = {
  id: string;
  title: string;
  url: string;
  date?: string;
  attachment?: string;
  category?: string;
  license?: string;
  count?: number;
};
export type Geometry = { name: string; path: string; x: number; y: number };
export type Province = {
  code: string;
  zone: string;
  count: number;
  cities: Record<string, number>;
  unknown: number;
  located: number;
};
export type Summary = {
  evidence: {
    enriched: number;
    websites: number;
    offices: number;
    registered: number;
    addressed: number;
    sourceOffices: number;
    credit: number;
    localReserve: number;
  };
  provinces: Record<string, Province>;
  provinceOrder: string[];
  tags: Record<string, number>;
  industries: Record<string, number>;
  cityCount: number;
  openMapDownload?: string;
  files: Record<string, string>;
  campus: number[];
  count: number;
  cities: Record<string, number>;
  located: number;
  pointCities: number;
  points: number;
  rows: number;
  sources: Source[];
  date: string;
  map: Geometry[];
  mapSource?: string;
};
export type Status = {
  company: string;
  reserved: number;
  visits: number;
  pilots: number;
  deliveries: number;
  latest: number;
};
export type Report = {
  byline: string;
  stage: string;
  updated: number;
  mine: number;
};
export type Plan = { byline: string; expires: number; mine: number };
export type Followup = {
  company: string;
  priority: string;
  due: string;
  note: string;
  updated: number;
};
export type Field = {
  followup: Followup | null;
  plan: Plan | null;
  visits: Report[];
  total: number;
  myVisit: Report | null;
};
export type Story = {
  id: string;
  title: string;
  body: string;
  byline: string;
  company: string | null;
  created: number;
  mine?: number;
};
export type PrivateClient = Omit<Followup, "company"> & {
  id: string;
  name: string;
  province: string;
  city: string;
  address: string;
};
export type Mine = {
  history: Touchpoint[];
  clients: PrivateClient[];
  followups: Followup[];
  plans: { company: string; expires: number }[];
  visits: { company: string; stage: string; updated: number }[];
  stories: Story[];
};

export type Origin = {
  coords: [number, number];
  name: string;
  city?: string;
  accuracy?: number;
};
export type Fact = {
  value: string;
  source: string;
  url: string;
  date?: string;
};
export type Archive = Details & { card: Company; locations?: Point[] };
export type Stop = { id: string; point?: string; done: boolean };
export type Trip = { revision: number; stops: Stop[] };
export type Touchpoint = {
  id: string;
  company: string;
  day: string;
  channel: string;
  body: string;
  created: number;
};
