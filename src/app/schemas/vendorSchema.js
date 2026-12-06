import { z } from "zod";

const optionalText = z.string().trim();

const requiredText = (label) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`);

// Number without the country code, which is picked separately.
const phonePattern = /^[\d\s-]{6,15}$/;

const requiredPhone = (label) =>
  requiredText(label).regex(phonePattern, `Enter a valid ${label}`);

const optionalPhone = (label) =>
  optionalText.refine(
    (value) => !value || phonePattern.test(value),
    `Enter a valid ${label}`,
  );

const requiredEmail = (label) =>
  requiredText(label).pipe(z.email("Enter a valid email"));

export const vendorSchema = z.object({
  // --------------------------------
  // General info
  // --------------------------------

  vendor_category: requiredText("Vendor Category"),

  code: requiredText("Code"),

  name: requiredText("Name"),

  status: requiredText("Status"),

  // UAE Tax Registration Number: 15 digits.
  trn: requiredText("TRN").regex(/^\d{15}$/, "TRN must be 15 digits"),

  is_primary: z.boolean(),

  is_locked: z.boolean(),

  // --------------------------------
  // Skill set
  // --------------------------------

  skills: z.array(z.string()),

  // --------------------------------
  // Contact person
  // --------------------------------

  contact_name: optionalText,

  contact_email: requiredEmail("Email Address"),

  contact_mobile_code: requiredText("Code"),

  contact_mobile_no: requiredPhone("Mobile No"),

  // --------------------------------
  // Current address
  // --------------------------------

  country: requiredText("Country"),

  state: requiredText("State"),

  city: requiredText("City"),

  street_no: optionalText,

  street_name: optionalText,

  land_mark: optionalText,

  zipcode: optionalText,

  // --------------------------------
  // Contact info
  // --------------------------------

  email: requiredEmail("Main Email"),

  mobile_code: requiredText("Code"),

  mobile_no: requiredPhone("Mobile No"),

  land_code: requiredText("Code"),

  land_no: requiredPhone("Land Line"),

  fax_code: requiredText("Code"),

  fax: optionalPhone("Fax No"),

  toll_free: optionalText.refine(
    (value) => !value || /^[\d\s-]{3,15}$/.test(value),
    "Enter a valid Toll Free Number",
  ),
});
