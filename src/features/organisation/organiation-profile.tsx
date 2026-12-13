"use client";

import { useState, type FormEvent } from "react";

import { Building2, Globe2, MapPin, Save, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialProfile = {
  legalName: "",
  tradingName: "",
  abn: "",
  acn: "",
  industry: "",
  email: "",
  phone: "",
  website: "",
  address: "",
  suburb: "",
  state: "",
  postcode: "",
  timezone: "",
  weekStart: "",
};

type OrganisationProfileData = typeof initialProfile;

const timezones = [
  "Australia/Sydney",
  "Australia/Melbourne",
  "Australia/Brisbane",
  "Australia/Adelaide",
  "Australia/Perth",
  "Australia/Hobart",
  "Australia/Darwin",
  "Australia/Broken_Hill",
  "Australia/Lord_Howe",
  "Australia/Eucla",
];

const states = ["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"];

const industries = [
  "Hospitality",
  "Retail",
  "Healthcare",
  "Aged Care",
  "Disability Support",
  "Manufacturing",
  "Construction",
  "Logistics",
  "Cleaning Services",
  "Professional Services",
  "Education",
  "Agriculture",
  "Security Services",
  "Information Technology",
  "Other",
];

const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const selectClass =
  "h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground invalid:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function OrganisationProfile() {
  const [profile, setProfile] =
    useState<OrganisationProfileData>(initialProfile);

  const [savedProfile, setSavedProfile] =
    useState<OrganisationProfileData>(initialProfile);

  const [message, setMessage] = useState("");

  const hasChanges = Object.keys(profile).some(
    (key) =>
      profile[key as keyof OrganisationProfileData] !==
      savedProfile[key as keyof OrganisationProfileData],
  );

  function updateField(field: keyof OrganisationProfileData, value: string) {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));

    setMessage("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Backend integration will be implemented later.
    setSavedProfile({ ...profile });

    setMessage("Changes saved for this frontend preview.");
  }

  function handleDiscard() {
    setProfile({ ...savedProfile });
    setMessage("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* =========================================
          BUSINESS INFORMATION
      ========================================= */}

      <section className="surface-card overflow-hidden">
        {/* Section header */}
        <div className="flex items-center gap-4 border-b border-border p-5 sm:p-6">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Building2 className="size-6" strokeWidth={1.8} />
          </div>

          <div>
            <h2 className="font-semibold tracking-tight">
              Business information
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Manage your organisation&apos;s legal and business details.
            </p>
          </div>
        </div>

        {/* Business information form */}
        <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-2">
          {/* Legal business name */}
          <div className="space-y-2">
            <Label htmlFor="legalName">
              Legal business name
              <span className="text-destructive">*</span>
            </Label>

            <Input
              id="legalName"
              placeholder="Enter legal business name"
              value={profile.legalName}
              onChange={(event) => updateField("legalName", event.target.value)}
              required
              className="h-10"
            />
          </div>

          {/* Trading name */}
          <div className="space-y-2">
            <Label htmlFor="tradingName">Trading name</Label>

            <Input
              id="tradingName"
              placeholder="Enter trading name"
              value={profile.tradingName}
              onChange={(event) =>
                updateField("tradingName", event.target.value)
              }
              className="h-10"
            />
          </div>

          {/* Australian Business Number */}
          <div className="space-y-2">
            <Label htmlFor="abn">Australian Business Number (ABN)</Label>

            <Input
              id="abn"
              placeholder="Enter 11-digit ABN"
              inputMode="numeric"
              pattern="[0-9]{11}"
              maxLength={11}
              value={profile.abn}
              onChange={(event) =>
                updateField("abn", event.target.value.replace(/\D/g, ""))
              }
              className="h-10"
            />

            <p className="text-xs text-muted-foreground">
              Enter your organisation&apos;s 11-digit ABN.
            </p>
          </div>

          {/* Australian Company Number */}
          <div className="space-y-2">
            <Label htmlFor="acn">Australian Company Number (ACN)</Label>

            <Input
              id="acn"
              placeholder="Enter 9-digit ACN, if applicable"
              inputMode="numeric"
              pattern="[0-9]{9}"
              maxLength={9}
              value={profile.acn}
              onChange={(event) =>
                updateField("acn", event.target.value.replace(/\D/g, ""))
              }
              className="h-10"
            />
          </div>

          {/* Industry */}
          <div className="space-y-2">
            <Label htmlFor="industry">
              Industry
              <span className="text-destructive">*</span>
            </Label>

            <select
              id="industry"
              className={selectClass}
              value={profile.industry}
              onChange={(event) => updateField("industry", event.target.value)}
              required
            >
              <option value="" disabled>
                Select industry
              </option>

              {industries.map((industry) => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
          </div>

          {/* Business email */}
          <div className="space-y-2">
            <Label htmlFor="businessEmail">
              Business email
              <span className="text-destructive">*</span>
            </Label>

            <Input
              id="businessEmail"
              type="email"
              placeholder="Enter business email"
              value={profile.email}
              onChange={(event) => updateField("email", event.target.value)}
              required
              className="h-10"
            />
          </div>

          {/* Contact number */}
          <div className="space-y-2">
            <Label htmlFor="phone">Contact number</Label>

            <Input
              id="phone"
              type="tel"
              placeholder="Enter contact number"
              value={profile.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              className="h-10"
            />
          </div>

          {/* Website */}
          <div className="space-y-2">
            <Label htmlFor="website">Website</Label>

            <Input
              id="website"
              type="url"
              placeholder="https://"
              value={profile.website}
              onChange={(event) => updateField("website", event.target.value)}
              className="h-10"
            />
          </div>
        </div>
      </section>

      {/* =========================================
          BUSINESS ADDRESS
      ========================================= */}

      <section className="surface-card overflow-hidden">
        {/* Section header */}
        <div className="flex items-center gap-4 border-b border-border p-5 sm:p-6">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <MapPin className="size-6" strokeWidth={1.8} />
          </div>

          <div>
            <h2 className="font-semibold tracking-tight">Business address</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Registered or principal business address.
            </p>
          </div>
        </div>

        {/* Address form */}
        <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-2">
          {/* Street address */}
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="address">Street address</Label>

            <Input
              id="address"
              placeholder="Enter street address"
              value={profile.address}
              onChange={(event) => updateField("address", event.target.value)}
              className="h-10"
            />
          </div>

          {/* Suburb / City */}
          <div className="space-y-2">
            <Label htmlFor="suburb">Suburb / City</Label>

            <Input
              id="suburb"
              placeholder="Enter suburb or city"
              value={profile.suburb}
              onChange={(event) => updateField("suburb", event.target.value)}
              className="h-10"
            />
          </div>

          {/* State / Territory */}
          <div className="space-y-2">
            <Label htmlFor="state">
              State / Territory
              <span className="text-destructive">*</span>
            </Label>

            <select
              id="state"
              className={selectClass}
              value={profile.state}
              onChange={(event) => updateField("state", event.target.value)}
              required
            >
              <option value="" disabled>
                Select state or territory
              </option>

              {states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

          {/* Postcode */}
          <div className="space-y-2">
            <Label htmlFor="postcode">Postcode</Label>

            <Input
              id="postcode"
              placeholder="Enter postcode"
              inputMode="numeric"
              pattern="[0-9]{4}"
              maxLength={4}
              value={profile.postcode}
              onChange={(event) =>
                updateField("postcode", event.target.value.replace(/\D/g, ""))
              }
              className="h-10"
            />
          </div>

          {/* Country */}
          <div className="space-y-2">
            <Label htmlFor="country">Country</Label>

            <Input
              id="country"
              value="Australia"
              readOnly
              className="h-10 bg-muted text-muted-foreground"
            />
          </div>
        </div>
      </section>

      {/* =========================================
          REGIONAL PREFERENCES
      ========================================= */}

      <section className="surface-card overflow-hidden">
        {/* Section header */}
        <div className="flex items-center gap-4 border-b border-border p-5 sm:p-6">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Globe2 className="size-6" strokeWidth={1.8} />
          </div>

          <div>
            <h2 className="font-semibold tracking-tight">
              Regional preferences
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Configure your organisation&apos;s regional settings.
            </p>
          </div>
        </div>

        {/* Regional preferences form */}
        <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-2">
          {/* Time zone */}
          <div className="space-y-2">
            <Label htmlFor="timezone">
              Default time zone
              <span className="text-destructive">*</span>
            </Label>

            <select
              id="timezone"
              className={selectClass}
              value={profile.timezone}
              onChange={(event) => updateField("timezone", event.target.value)}
              required
            >
              <option value="" disabled>
                Select time zone
              </option>

              {timezones.map((timezone) => (
                <option key={timezone} value={timezone}>
                  {timezone}
                </option>
              ))}
            </select>

            <p className="text-xs text-muted-foreground">
              Individual workplaces can have their own time zones.
            </p>
          </div>

          {/* Currency */}
          <div className="space-y-2">
            <Label htmlFor="currency">Currency</Label>

            <Input
              id="currency"
              value="AUD — Australian Dollar"
              readOnly
              className="h-10 bg-muted text-muted-foreground"
            />
          </div>

          {/* Date format */}
          <div className="space-y-2">
            <Label htmlFor="dateFormat">Date format</Label>

            <Input
              id="dateFormat"
              value="DD/MM/YYYY"
              readOnly
              className="h-10 bg-muted text-muted-foreground"
            />
          </div>

          {/* Start of roster week */}
          <div className="space-y-2">
            <Label htmlFor="weekStart">
              Start of roster week
              <span className="text-destructive">*</span>
            </Label>

            <select
              id="weekStart"
              className={selectClass}
              value={profile.weekStart}
              onChange={(event) => updateField("weekStart", event.target.value)}
              required
            >
              <option value="" disabled>
                Select start of week
              </option>

              {weekdays.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* =========================================
          FORM FEEDBACK
      ========================================= */}

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-success/20 bg-success-soft p-4 text-sm text-success-text"
        >
          <CheckCircle2 className="size-5 shrink-0" />

          <span>{message}</span>
        </div>
      )}

      {/* =========================================
          FORM ACTIONS
      ========================================= */}

      <div className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        {/* Form status */}
        <p className="text-xs text-muted-foreground">
          {hasChanges ? (
            "You have unsaved changes."
          ) : (
            <>
              Fields marked with <span className="text-destructive">*</span> are
              required.
            </>
          )}
        </p>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleDiscard}
            disabled={!hasChanges}
          >
            Discard changes
          </Button>

          <Button type="submit" disabled={!hasChanges}>
            <Save className="size-4" />
            Save changes
          </Button>
        </div>
      </div>
    </form>
  );
}
