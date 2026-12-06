// Static dropdown options for the Add Vendor form until the APIs are ready.
// Country / State / City and dial codes reuse the existing shared lists.

export { countries, states, cities } from "./projectOptions";
export { dialCodes } from "./customerOptions";

export const vendorStatuses = ["Active", "Inactive", "Pending"];

export const vendorCategories = [
  { value: "commercial", label: "Commercial" },
  { value: "non_commercial", label: "Non-Commercial" },
];

export const vendorSkills = [
  { value: "maintenance", label: "Maintenance" },
  { value: "hvac", label: "HVAC" },
  { value: "electrical", label: "Electrical" },
  { value: "plumbing", label: "Plumbing" },
  { value: "civil", label: "Civil Works" },
  { value: "cleaning", label: "Cleaning" },
  { value: "landscaping", label: "Landscaping" },
  { value: "pest_control", label: "Pest Control" },
  { value: "fire_safety", label: "Fire & Safety" },
  { value: "security", label: "Security" },
  { value: "elevators", label: "Lifts & Elevators" },
  { value: "supplies", label: "Supplies" },
];
