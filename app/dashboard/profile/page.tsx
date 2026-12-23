"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  MapPin,
  Camera,
  Save,
  RotateCcw,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Leaf,
  ShieldCheck,
  FileText,
  X,
} from "lucide-react";

import { apiClient, ApiError } from "@/lib/apiClient";
import {
  notifyProfileUpdated,
  useAuth,
  type UserProfileData,
} from "@/hooks/useAuth";

interface CustomerProfile {
  _id?: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  division: string;
  district: string;
  city: string;
  streetAddress: string;
  postalCode: string;
  about: string;
  profileImage: string;
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-green-500 focus:ring-4 focus:ring-green-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300";

function toCustomerProfile(data: UserProfileData): CustomerProfile {
  return {
    _id: data._id,
    name: data.name ?? "",
    email: data.email ?? "",
    phone: data.phone ?? "",
    dateOfBirth: data.dateOfBirth ? String(data.dateOfBirth).slice(0, 10) : "",
    gender: data.gender ?? "",
    division: data.division ?? "",
    district: data.district ?? "",
    city: data.city ?? "",
    streetAddress: data.streetAddress ?? "",
    postalCode: data.postalCode ?? "",
    about: data.about ?? "",
    profileImage: data.avatarUrl ?? "",
  };
}

function buildUpdatePayload(source: CustomerProfile) {
  return {
    name: source.name.trim(),
    phone: source.phone.trim(),
    dateOfBirth: source.dateOfBirth
      ? new Date(`${source.dateOfBirth}T00:00:00.000Z`).toISOString()
      : "",
    gender: source.gender,
    division: source.division.trim(),
    district: source.district.trim(),
    city: source.city.trim(),
    streetAddress: source.streetAddress.trim(),
    postalCode: source.postalCode.trim(),
    about: source.about.trim(),
    avatarUrl: source.profileImage,
  };
}

function readImageAsCompressedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error("Could not read the image file."));
    reader.onload = () => {
      const image = new window.Image();

      image.onerror = () => reject(new Error("Please select a valid image."));
      image.onload = () => {
        const maxSize = 320;
        const scale = Math.min(
          1,
          maxSize / Math.max(image.width, image.height),
        );
        const width = Math.max(1, Math.round(image.width * scale));
        const height = Math.max(1, Math.round(image.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Could not process the image."));
          return;
        }

        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, width, height);
        context.drawImage(image, 0, 0, width, height);

        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      image.src = String(reader.result);
    };

    reader.readAsDataURL(file);
  });
}

function ProfileEditor({
  initialProfile,
  token,
}: {
  initialProfile: CustomerProfile;
  token: string;
}) {
  const [profile, setProfile] = useState<CustomerProfile>(initialProfile);
  const [form, setForm] = useState<CustomerProfile>(initialProfile);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateField = (field: keyof CustomerProfile, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: "" }));
    setSuccess("");
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!form.name.trim()) {
      newErrors.name = "Full name is required.";
    } else if (form.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters.";
    }

    if (!form.phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (!/^\+?[0-9\s-]{7,20}$/.test(form.phone.trim())) {
      newErrors.phone = "Enter a valid phone number.";
    }

    if (
      form.postalCode &&
      !/^[a-zA-Z0-9 -]{3,12}$/.test(form.postalCode)
    ) {
      newErrors.postalCode = "Enter a valid postal code.";
    }

    if (form.about.length > 500) {
      newErrors.about = "Maximum 500 characters allowed.";
    }

    if (form.dateOfBirth) {
      const date = new Date(form.dateOfBirth);
      if (Number.isNaN(date.getTime()) || date.getTime() > Date.now()) {
        newErrors.dateOfBirth = "Enter a valid past date.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validateForm()) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const res = await apiClient<UserProfileData>("/users/me", {
        method: "PATCH",
        token,
        body: buildUpdatePayload(form),
      });

      const updated = toCustomerProfile(res.data);
      setProfile(updated);
      setForm(updated);
      notifyProfileUpdated();
      setSuccess("Profile updated successfully!");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Unable to save profile.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    event.target.value = "";

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5MB.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const dataUrl = await readImageAsCompressedDataUrl(file);

      const res = await apiClient<UserProfileData>("/users/me", {
        method: "PATCH",
        token,
        body: { avatarUrl: dataUrl },
      });

      const nextAvatar = res.data.avatarUrl ?? dataUrl;
      setProfile((previous) => ({ ...previous, profileImage: nextAvatar }));
      setForm((previous) => ({ ...previous, profileImage: nextAvatar }));
      notifyProfileUpdated();
      setSuccess("Profile picture updated successfully.");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Image upload failed.",
      );
    } finally {
      setUploading(false);
    }
  };

  const removeImage = async () => {
    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const res = await apiClient<UserProfileData>("/users/me", {
        method: "PATCH",
        token,
        body: { avatarUrl: "" },
      });

      const nextAvatar = res.data.avatarUrl ?? "";
      setProfile((previous) => ({ ...previous, profileImage: nextAvatar }));
      setForm((previous) => ({ ...previous, profileImage: nextAvatar }));
      notifyProfileUpdated();
      setSuccess("Profile picture removed.");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Unable to remove profile picture.",
      );
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setForm(profile);
    setErrors({});
    setError("");
    setSuccess("");
  };

  const renderInput = (
    label: string,
    field: keyof CustomerProfile,
    placeholder: string,
    type = "text",
    icon?: React.ReactNode,
  ) => (
    <div>
      <label htmlFor={field} className={labelClass}>
        {label}
      </label>

      <div className="relative">
        {icon && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </span>
        )}

        <input
          id={field}
          type={type}
          value={String(form[field] || "")}
          onChange={(event) => updateField(field, event.target.value)}
          placeholder={placeholder}
          className={`${inputClass} ${icon ? "pl-11" : ""} ${
            errors[field] ? "border-red-500 focus:border-red-500" : ""
          }`}
        />
      </div>

      {errors[field] && (
        <p className="mt-1 text-xs text-red-500">{errors[field]}</p>
      )}
    </div>
  );

  // =====================================
  // MAIN PAGE
  // =====================================

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-[#020617] md:px-8 md:py-10">
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-green-600 dark:text-green-400">
            <Leaf size={17} />
            EcoNexa Customer Account
          </div>

          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h1 className="text-3xl font-extrabold text-green-950 dark:text-green-50 md:text-4xl">
                My Profile
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500 dark:text-slate-400">
                Manage your personal information, contact details
                and pickup address from one place.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start rounded-full border border-green-200 bg-green-50 px-4 py-2 text-sm font-semibold text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-300">
              <ShieldCheck size={17} />
              Customer Account
            </div>
          </div>
        </motion.div>

        {/* NOTIFICATIONS */}
        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300">
            <CheckCircle2 size={20} />
            {success}
          </div>
        )}

        {error && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            <span className="flex items-center gap-2">
              <AlertCircle size={19} />
              {error}
            </span>

            <button
              type="button"
              onClick={() => setError("")}
              className="flex shrink-0 items-center gap-2 font-semibold"
            >
              <X size={15} />
              Dismiss
            </button>
          </div>
        )}

        {/* PROFILE FORM */}
        <motion.form
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          onSubmit={handleSave}
          className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >

          {/* PROFILE TOP */}
          <div className="border-b border-slate-100 p-6 dark:border-slate-800 md:p-8">
            <div className="flex flex-col gap-7 md:flex-row md:items-center">

              {/* PROFILE IMAGE */}
              <div className="flex w-full flex-col items-center gap-4 rounded-2xl bg-slate-50 p-6 dark:bg-slate-950/50 md:w-64">
                <div className="relative">
                  <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-green-100 shadow-lg dark:border-slate-800 dark:bg-green-950">
                    {form.profileImage ? (
                      <img
                        src={form.profileImage}
                        alt="Profile"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserRound size={55} className="text-green-600 dark:text-green-400" />
                    )}
                  </div>

                  <label className="absolute bottom-1 right-1 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-green-600 text-white shadow-lg transition hover:bg-green-700">
                    {uploading ? (
                      <LoaderCircle size={18} className="animate-spin" />
                    ) : (
                      <Camera size={18} />
                    )}

                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      disabled={uploading}
                      onChange={handleImageUpload}
                    />
                  </label>
                </div>

                <div className="text-center">
                  <p className="font-bold text-slate-800 dark:text-white">
                    {form.name || "Your Profile"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    JPG, PNG or WEBP · Maximum 5MB
                  </p>
                </div>

                {form.profileImage && (
                  <button
                    type="button"
                    onClick={() => void removeImage()}
                    disabled={uploading}
                    className="flex items-center gap-1 text-sm font-semibold text-red-500 hover:text-red-600 disabled:opacity-50 dark:hover:text-red-400"
                  >
                    <X size={15} />
                    Remove picture
                  </button>
                )}
              </div>

              {/* PROFILE INFO */}
              <div className="flex-1">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Personal Profile
                </h2>

                <p className="mt-2 max-w-lg text-sm leading-7 text-slate-500 dark:text-slate-400">
                  Keep your information updated to make waste
                  pickup scheduling and communication easier.
                </p>

                <div className="mt-5 flex flex-wrap gap-3 text-xs font-medium text-green-700 dark:text-green-400">
                  <span className="rounded-full bg-green-50 px-3 py-2 dark:bg-green-950">
                    Personal details
                  </span>

                  <span className="rounded-full bg-green-50 px-3 py-2 dark:bg-green-950">
                    Pickup address
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* FORM CONTENT */}
          <div className="space-y-10 p-6 md:p-8">

            {/* PERSONAL INFORMATION */}
            <section>
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-green-100 p-3 text-green-700 dark:bg-green-950 dark:text-green-400">
                  <UserRound size={20} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">
                    Personal Information
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Your basic personal details
                  </p>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {renderInput(
                  "Full Name *",
                  "name",
                  "Enter your full name",
                  "text",
                  <UserRound size={17} />,
                )}

                {/* EMAIL READ ONLY */}
                <div>
                  <label className={labelClass}>
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="email"
                      value={profile.email}
                      readOnly
                      disabled
                      className={`${inputClass} cursor-not-allowed bg-slate-100 pl-11 dark:bg-slate-800`}
                    />
                  </div>

                  <p className="mt-1 text-xs text-slate-400">
                    Email address cannot be changed.
                  </p>
                </div>

                {renderInput(
                  "Phone Number *",
                  "phone",
                  "Enter your phone number",
                  "tel",
                  <Phone size={17} />,
                )}

                {renderInput(
                  "Date of Birth",
                  "dateOfBirth",
                  "",
                  "date",
                  <CalendarDays size={17} />,
                )}

                <div>
                  <label className={labelClass}>
                    Gender
                  </label>

                  <select
                    value={form.gender}
                    onChange={(event) =>
                      updateField("gender", event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="">Select gender</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>
            </section>

            {/* ADDRESS INFORMATION */}
            <section className="border-t border-slate-100 pt-8 dark:border-slate-800">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-blue-100 p-3 text-blue-700 dark:bg-blue-950 dark:text-blue-400">
                  <MapPin size={20} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">
                    Address Information
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Your waste pickup location
                  </p>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {renderInput("Division", "division", "Enter division")}

                {renderInput("District", "district", "Enter district")}

                {renderInput("City / Area", "city", "Enter city or area")}

                {renderInput("Postal Code", "postalCode", "Enter postal code")}
              </div>

              <div className="mt-5">
                <label className={labelClass}>
                  Street Address
                </label>

                <textarea
                  rows={3}
                  value={form.streetAddress}
                  onChange={(event) =>
                    updateField("streetAddress", event.target.value)
                  }
                  placeholder="House number, road, block, landmark..."
                  className={inputClass}
                />
              </div>
            </section>

            {/* ABOUT ME */}
            <section className="border-t border-slate-100 pt-8 dark:border-slate-800">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-purple-100 p-3 text-purple-700 dark:bg-purple-950 dark:text-purple-400">
                  <FileText size={20} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">
                    About Me
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tell us a little about yourself
                  </p>
                </div>
              </div>

              <textarea
                rows={4}
                maxLength={500}
                value={form.about}
                onChange={(event) => updateField("about", event.target.value)}
                placeholder="Write something about yourself..."
                className={inputClass}
              />

              <div className="mt-2 flex justify-between">
                {errors.about ? (
                  <p className="text-xs text-red-500">{errors.about}</p>
                ) : (
                  <span />
                )}

                <p className="text-xs text-slate-400">
                  {form.about.length}/500
                </p>
              </div>
            </section>

            {/* SAVE BUTTONS */}
            <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-7 dark:border-slate-800 sm:flex-row">
              <button
                type="button"
                onClick={resetForm}
                disabled={saving || uploading}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw size={17} />
                Reset
              </button>

              <button
                type="submit"
                disabled={saving || uploading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-green-600/20 transition hover:-translate-y-0.5 hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <Save size={18} />
                )}

                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </motion.form>

        {/* BOTTOM SECURITY NOTE */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-green-100 bg-green-50/70 p-5 dark:border-green-900 dark:bg-green-950/20">
          <ShieldCheck size={22} className="shrink-0 text-green-600 dark:text-green-400" />

          <div>
            <h4 className="text-sm font-bold text-green-900 dark:text-green-300">
              Your Account Security Matters
            </h4>

            <p className="mt-1 text-xs leading-6 text-green-800/80 dark:text-green-400">
              Your email address is protected and cannot be changed
              from this profile page. Your profile information is
              saved to your EcoNexa account.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function CustomerProfilePage() {
  const { userProfile, token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <main className="min-h-screen bg-slate-50 p-6 dark:bg-[#020617]">
        <div className="mx-auto max-w-6xl animate-pulse space-y-6">
          <div className="h-12 w-64 rounded-lg bg-slate-200 dark:bg-slate-800" />

          <div className="rounded-3xl bg-white p-8 dark:bg-slate-900">
            <div className="mb-8 h-28 w-28 rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="grid gap-6 md:grid-cols-2">
              {Array.from({ length: 10 }).map((_, index) => (
                <div
                  key={index}
                  className="h-14 rounded-xl bg-slate-200 dark:bg-slate-800"
                />
              ))}
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!userProfile || !token) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-[#020617]">
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-white p-8 text-sm font-semibold text-red-600 shadow-sm dark:border-red-900 dark:bg-slate-900 dark:text-red-400">
          <AlertCircle size={20} />
          Unable to load your profile. Please sign in again.
        </div>
      </main>
    );
  }

  return (
    <ProfileEditor
      initialProfile={toCustomerProfile(userProfile)}
      token={token}
    />
  );
}
