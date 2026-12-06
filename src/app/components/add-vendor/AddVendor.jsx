"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Avatar,
  Button,
  Chip,
  MenuItem,
  Switch,
  TextField,
} from "@mui/material";

import {
  Building2,
  Camera,
  Check,
  Lock,
  MapPin,
  Phone,
  Settings,
  Star,
  UserRound,
  Wrench,
  X,
} from "lucide-react";

import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import PageHeader from "../common/PageHeader/PageHeader";
import Breadcrumbs from "../common/Breadcrumbs/Breadcrumbs";
import FormSelect from "../createPPM/FormSelect";

import {
  vendorStatuses,
  vendorCategories,
  vendorSkills,
  dialCodes,
  countries,
  states,
  cities,
} from "../../data/vendorOptions";
import { mockVendors } from "../../data/vendors";

import { vendorSchema } from "../../schemas/vendorSchema";

import styles from "./AddVendor.module.css";

const VENDORS_PATH = "/admin/core/administration/vendors";

const MAX_LOGO_SIZE_MB = 2;

// Preview of the next reference number; the backend will assign the real one.
const NEXT_REF_NO = `VR-${String(mockVendors.length + 1).padStart(4, "0")}`;

const defaultValues = {
  vendor_category: "commercial",
  code: "",
  name: "",
  status: "Active",
  trn: "",
  is_primary: false,
  is_locked: false,

  skills: [],

  contact_name: "",
  contact_email: "",
  contact_mobile_code: "+971",
  contact_mobile_no: "",

  country: "",
  state: "",
  city: "",
  street_no: "",
  street_name: "",
  land_mark: "",
  zipcode: "",

  email: "",
  mobile_code: "+971",
  mobile_no: "",
  land_code: "+971",
  land_no: "",
  fax_code: "+971",
  fax: "",
  toll_free: "",
};

/*
 * Card with an icon header, used for every form section.
 */
function Section({ icon, title, subtitle, aside, children, bodyClassName }) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <span className={styles.sectionIcon}>{icon}</span>

        <div className={styles.sectionTitles}>
          <span className={styles.sectionTitle}>{title}</span>
          {subtitle && (
            <span className={styles.sectionSubtitle}>{subtitle}</span>
          )}
        </div>

        {aside}
      </div>

      <div className={`${styles.sectionBody} ${bodyClassName ?? ""}`}>
        {children}
      </div>
    </section>
  );
}

/*
 * Country code dropdown + number input (Mobile No, Land Line, Fax No).
 */
function PhoneField({
  codeName,
  control,
  label,
  required,
  numberProps,
  className,
}) {
  return (
    <div className={`${styles.phoneField} ${className ?? ""}`}>
      <Controller
        name={codeName}
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            select
            size="small"
            label="Code"
            aria-label={`${label} country code`}
            className={styles.dialCode}
          >
            {dialCodes.map((code) => (
              <MenuItem key={code.value} value={code.value}>
                {code.label}
              </MenuItem>
            ))}
          </TextField>
        )}
      />

      <TextField
        label={label}
        required={required}
        type="tel"
        {...numberProps}
      />
    </div>
  );
}

/*
 * Switch row with a title and short description (Primary Vendor, Locked).
 */
function ToggleRow({ name, control, icon, title, description }) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <label className={styles.toggleRow}>
          <span
            className={`${styles.toggleIcon} ${
              field.value ? styles.toggleIconActive : ""
            }`}
          >
            {icon}
          </span>

          <span className={styles.toggleText}>
            <span className={styles.toggleTitle}>{title}</span>
            <span className={styles.toggleDescription}>{description}</span>
          </span>

          <Switch
            checked={field.value}
            onChange={(event) => field.onChange(event.target.checked)}
          />
        </label>
      )}
    />
  );
}

export default function AddVendor() {
  const router = useRouter();

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(vendorSchema),
    defaultValues,
    mode: "onSubmit",
  });

  const [selectedCountry, selectedState, vendorName] = useWatch({
    control,
    name: ["country", "state", "name"],
  });

  /*
   * Dependent dropdowns: Country -> State -> City
   */

  const filteredStates = useMemo(
    () => states.filter((state) => state.countryId === selectedCountry),
    [selectedCountry],
  );

  const filteredCities = useMemo(
    () => cities.filter((city) => city.stateId === selectedState),
    [selectedState],
  );

  const handleCountryChange = () => {
    setValue("state", "");
    setValue("city", "");
  };

  const handleStateChange = () => {
    setValue("city", "");
  };

  /*
   * Vendor logo
   */

  const [logo, setLogo] = useState(null);
  const [logoError, setLogoError] = useState("");

  const logoRef = useRef(logo);

  useEffect(() => {
    logoRef.current = logo;
  }, [logo]);

  // Release the preview URL when leaving the page.
  useEffect(
    () => () => {
      if (logoRef.current) URL.revokeObjectURL(logoRef.current.url);
    },
    [],
  );

  const handleLogoSelect = (event) => {
    const file = event.target.files?.[0];

    // Allow picking the same file again after it has been removed.
    event.target.value = "";

    if (!file) return;

    if (
      !file.type.startsWith("image/") ||
      file.size > MAX_LOGO_SIZE_MB * 1024 * 1024
    ) {
      setLogoError(`Only image files up to ${MAX_LOGO_SIZE_MB} MB are allowed`);
      return;
    }

    setLogoError("");

    setLogo((current) => {
      if (current) URL.revokeObjectURL(current.url);

      return { file, url: URL.createObjectURL(file) };
    });
  };

  const handleLogoRemove = () => {
    if (logo) URL.revokeObjectURL(logo.url);

    setLogo(null);
  };

  /*
   * Save
   */

  const onSubmit = async (vendor) => {
    console.log("Vendor:", { ...vendor, logo: logo?.file ?? null });

    // API call will be added here later.

    router.push(VENDORS_PATH);
  };

  const handleCancel = () => {
    router.push(VENDORS_PATH);
  };

  const fieldProps = (name) => ({
    fullWidth: true,
    size: "small",
    ...register(name),
    error: Boolean(errors[name]),
    helperText: errors[name]?.message,
  });

  return (
    <div className={styles.container}>
      <PageHeader title="Add Vendor" subtitle="Register a new vendor" />

      <Breadcrumbs
        items={[
          {
            label: "Core",
            icon: <Settings size={18} />,
          },
          {
            label: "Administration",
          },
          {
            label: "Vendors",
            href: VENDORS_PATH,
          },
          {
            label: "Add Vendor",
          },
        ]}
      />

      <form
        className={styles.form}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <div className={styles.layout}>
          {/* =========================
              LEFT: profile card
          ========================== */}

          <div className={`${styles.column} ${styles.sideColumn}`}>
            <section className={styles.section}>
              <div className={styles.profileBanner} />

              <div className={styles.profileBody}>
                <label className={styles.avatarUpload} title="Upload logo">
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleLogoSelect}
                  />

                  <Avatar
                    src={logo?.url}
                    alt="Vendor logo"
                    className={styles.avatar}
                  >
                    <Building2 size={48} />
                  </Avatar>

                  <span className={styles.avatarOverlay}>
                    <Camera size={15} />
                  </span>
                </label>

                {logo && (
                  <Button size="small" color="error" onClick={handleLogoRemove}>
                    Remove logo
                  </Button>
                )}

                {logoError && (
                  <div className={styles.uploadError}>{logoError}</div>
                )}

                <div className={styles.profileName}>
                  {vendorName?.trim() }
                </div>

                <div className={styles.refNo}>
                  Ref No : <strong>{NEXT_REF_NO}</strong>
                </div>
              </div>

              <div className={styles.profileSection}>
                <span className={styles.fieldLabel}>
                  Vendor Category
                  <span className={styles.required}> *</span>
                </span>

                <Controller
                  name="vendor_category"
                  control={control}
                  render={({ field }) => (
                    <div
                      className={styles.segmented}
                      role="radiogroup"
                      aria-label="Vendor Category"
                    >
                      {vendorCategories.map((option) => {
                        const selected = field.value === option.value;

                        return (
                          <button
                            key={option.value}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            className={`${styles.segment} ${
                              selected ? styles.segmentActive : ""
                            }`}
                            onClick={() => field.onChange(option.value)}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                />

                {errors.vendor_category && (
                  <span className={styles.fieldError}>
                    {errors.vendor_category.message}
                  </span>
                )}
              </div>

              <div className={styles.profileSection}>
                <ToggleRow
                  name="is_primary"
                  control={control}
                  icon={<Star size={16} />}
                  title="Primary Vendor"
                  description="Preferred vendor for its skills"
                />

                <ToggleRow
                  name="is_locked"
                  control={control}
                  icon={<Lock size={16} />}
                  title="Locked"
                  description="Cannot be assigned new work"
                />
              </div>
            </section>
          </div>

          {/* =========================
              RIGHT: form sections
          ========================== */}

          <div className={styles.column}>
            <Section
              icon={<Building2 size={18} />}
              title="General Info"
              subtitle="Basic vendor identification"
              bodyClassName={styles.fieldGrid}
            >
              <TextField
                fullWidth
                size="small"
                label="Ref No"
                value={NEXT_REF_NO}
                disabled
                helperText="Generated on save"
                className={styles.span3}
              />

              <TextField
                label="Code"
                required
                className={styles.span3}
                {...fieldProps("code")}
              />

              <TextField
                label="Name"
                required
                className={styles.span6}
                {...fieldProps("name")}
              />

              <div className={styles.span6}>
                <FormSelect
                  name="status"
                  control={control}
                  label="Status"
                  options={vendorStatuses}
                  required
                  error={errors.status}
                />
              </div>

              <TextField
                label="TRN"
                required
                placeholder="15-digit Tax Registration Number"
                className={styles.span6}
                slotProps={{ htmlInput: { inputMode: "numeric", maxLength: 15 } }}
                {...fieldProps("trn")}
              />
            </Section>

            <Controller
              name="skills"
              control={control}
              render={({ field }) => {
                const selected = field.value ?? [];

                const toggleSkill = (value) =>
                  field.onChange(
                    selected.includes(value)
                      ? selected.filter((skill) => skill !== value)
                      : [...selected, value],
                  );

                return (
                  <Section
                    icon={<Wrench size={18} />}
                    title="Skill Set"
                    subtitle="Services this vendor can be assigned to"
                    aside={
                      <span className={styles.countBadge}>
                        {selected.length} selected
                      </span>
                    }
                  >
                    <div className={styles.chipGroup}>
                      {vendorSkills.map((skill) => {
                        const isSelected = selected.includes(skill.value);

                        return (
                          <Chip
                            key={skill.value}
                            label={skill.label}
                            icon={isSelected ? <Check size={14} /> : undefined}
                            color={isSelected ? "primary" : "default"}
                            variant={isSelected ? "filled" : "outlined"}
                            aria-pressed={isSelected}
                            onClick={() => toggleSkill(skill.value)}
                          />
                        );
                      })}
                    </div>
                  </Section>
                );
              }}
            />

            <Section
              icon={<UserRound size={18} />}
              title="Contact Person"
              subtitle="Main point of contact at the vendor"
              bodyClassName={styles.fieldGrid}
            >
              <TextField
                label="Name"
                className={styles.span4}
                {...fieldProps("contact_name")}
              />

              <TextField
                label="Email Address"
                required
                type="email"
                className={styles.span4}
                {...fieldProps("contact_email")}
              />

              <PhoneField
                codeName="contact_mobile_code"
                control={control}
                label="Mobile No"
                required
                className={styles.span4}
                numberProps={fieldProps("contact_mobile_no")}
              />
            </Section>

            <Section
              icon={<MapPin size={18} />}
              title="Current Address"
              bodyClassName={styles.fieldGrid}
            >
              <div className={styles.span4}>
                <FormSelect
                  name="country"
                  control={control}
                  label="Country"
                  options={countries}
                  required
                  error={errors.country}
                  onChange={handleCountryChange}
                />
              </div>

              <div className={styles.span4}>
                <FormSelect
                  name="state"
                  control={control}
                  label="State"
                  options={filteredStates}
                  required
                  disabled={!selectedCountry}
                  error={errors.state}
                  onChange={handleStateChange}
                />
              </div>

              <div className={styles.span4}>
                <FormSelect
                  name="city"
                  control={control}
                  label="City"
                  options={filteredCities}
                  required
                  disabled={!selectedState}
                  error={errors.city}
                />
              </div>

              <TextField
                label="Street No"
                className={styles.span3}
                {...fieldProps("street_no")}
              />

              <TextField
                label="Street Name"
                className={styles.span3}
                {...fieldProps("street_name")}
              />

              <TextField
                label="Land Mark"
                className={styles.span3}
                {...fieldProps("land_mark")}
              />

              <TextField
                label="Zipcode"
                className={styles.span3}
                {...fieldProps("zipcode")}
              />
            </Section>

            <Section
              icon={<Phone size={18} />}
              title="Contact Info"
              subtitle="Company-level contact details"
              bodyClassName={styles.fieldGrid}
            >
              <TextField
                label="Main Email"
                required
                type="email"
                className={styles.span6}
                {...fieldProps("email")}
              />

              <PhoneField
                codeName="mobile_code"
                control={control}
                label="Mobile No"
                required
                className={styles.span6}
                numberProps={fieldProps("mobile_no")}
              />

              <PhoneField
                codeName="land_code"
                control={control}
                label="Land Line"
                required
                className={styles.span4}
                numberProps={fieldProps("land_no")}
              />

              <PhoneField
                codeName="fax_code"
                control={control}
                label="Fax No"
                className={styles.span4}
                numberProps={fieldProps("fax")}
              />

              <TextField
                label="Toll Free Number"
                type="tel"
                className={styles.span4}
                {...fieldProps("toll_free")}
              />
            </Section>
          </div>
        </div>

        <div className={styles.actionBar}>
          <span className={styles.actionHint}>
            Fields marked <span className={styles.required}>*</span> are
            required
          </span>

          <div className={styles.actionButtons}>
            <Button
              variant="outlined"
              startIcon={<X size={15} />}
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              startIcon={<Check size={16} />}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving..." : "Save Vendor"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
