// Dummy data for the Cost Center page.
// `associations` lists what each cost center is linked to (type: project | account | asset).
export const mockCostCenters = [
  {
    id: "CC-0001",
    refNo: "CC-0001",
    code: "CC-HQ-100",
    name: "Head Office Operations",
    associations: [
      { type: "Project", name: "HQ Tower Maintenance" },
      { type: "Account", name: "Al Noor Holdings" },
    ],
  },
  {
    id: "CC-0002",
    refNo: "CC-0002",
    code: "CC-HVAC-210",
    name: "HVAC Services",
    associations: [
      { type: "Project", name: "Central Plant Upgrade" },
      { type: "Asset", name: "Chiller Unit A1" },
      { type: "Asset", name: "AHU-04" },
    ],
  },
  {
    id: "CC-0003",
    refNo: "CC-0003",
    code: "CC-ELEC-220",
    name: "Electrical Works",
    associations: [{ type: "Project", name: "Mall Lighting Retrofit" }],
  },
  {
    id: "CC-0004",
    refNo: "CC-0004",
    code: "CC-PLMB-230",
    name: "Plumbing & Drainage",
    associations: [
      { type: "Account", name: "Gulf Retail Group" },
      { type: "Asset", name: "Booster Pump P-02" },
    ],
  },
  {
    id: "CC-0005",
    refNo: "CC-0005",
    code: "CC-SEC-300",
    name: "Security & Access Control",
    associations: [{ type: "Project", name: "Campus Security Upgrade" }],
  },
  {
    id: "CC-0006",
    refNo: "CC-0006",
    code: "CC-CLN-310",
    name: "Cleaning & Housekeeping",
    associations: [],
  },
  {
    id: "CC-0007",
    refNo: "CC-0007",
    code: "CC-FIRE-320",
    name: "Fire & Life Safety",
    associations: [
      { type: "Project", name: "HQ Tower Maintenance" },
      { type: "Asset", name: "Fire Pump FP-01" },
      { type: "Asset", name: "Sprinkler Zone 3" },
      { type: "Account", name: "Al Noor Holdings" },
    ],
  },
  {
    id: "CC-0008",
    refNo: "CC-0008",
    code: "CC-LAND-400",
    name: "Landscaping",
    associations: [{ type: "Account", name: "Green Valley Estates" }],
  },
];
