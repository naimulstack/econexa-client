
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Recycle,
  CalendarDays,
  Truck,
  Leaf,
  Loader2,
  Minus,
  Plus,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { getAuthToken } from "@/lib/auth-client";
import { getActiveCategories } from "@/lib/services/category.service";
import { getActiveAreas } from "@/lib/services/area.service";
import { createPickupRequest } from "@/lib/services/request.service";

const steps = [
  "Waste Categories",
  "Pickup Address",
  "Schedule",
  "Review",
];

type Category = {
  _id: string;
  name: string;
  description?: string;
  acceptedExamples?: string[];
  pricePerKg: number;
  imageUrl?: string;
  isActive: boolean;
};

type Area = {
  _id: string;
  name: string;
  city: string;
  isActive: boolean;
};

type SelectedItem = {
  categoryId: string;
  weight: number;
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:focus:ring-green-900";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200";

const DIVISION_BY_CITY: Record<string, string> = {
  Dhaka: "Dhaka",
  Chattogram: "Chattogram",
  Sylhet: "Sylhet",
  Khulna: "Khulna",
  Rajshahi: "Rajshahi",
  Cumilla: "Chattogram",
};

function buildPickupAddress(address: {
  division: string;
  district: string;
  city: string;
  streetAddress: string;
  postalCode: string;
}): string {
  return [
    address.streetAddress.trim(),
    address.city.trim(),
    address.district.trim(),
    address.division.trim(),
    address.postalCode.trim(),
  ]
    .filter(Boolean)
    .join(", ");
}

export default function RequestPickupPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);

  const [categories, setCategories] = useState<Category[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);

  const [address, setAddress] = useState({
    division: "Chattogram",
    district: "",
    city: "",
    areaId: "",
    streetAddress: "",
    postalCode: "",
  });

  const [schedule, setSchedule] = useState({
    preferredDate: "",
    preferredTimeSlot: "MORNING",
    instructions: "",
  });

  // ==========================================
  // FETCH CATEGORIES AND AREAS
  // ==========================================

  useEffect(() => {
    let active = true;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [categoryData, areaData] = await Promise.all([
          getActiveCategories(),
          getActiveAreas(),
        ]);

        if (!active) return;

        setCategories(
          Array.isArray(categoryData)
            ? categoryData.filter((item) => item.isActive !== false)
            : [],
        );

        setAreas(
          Array.isArray(areaData)
            ? areaData.filter((item) => item.isActive !== false)
            : [],
        );
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchData();

    return () => {
      active = false;
    };
  }, []);

  // ==========================================
  // SELECT CATEGORY
  // ==========================================

  const toggleCategory = (categoryId: string) => {
    setSelectedItems((previous) => {
      const exists = previous.some(
        (item) => item.categoryId === categoryId,
      );

      if (exists) {
        return previous.filter(
          (item) => item.categoryId !== categoryId,
        );
      }

      return [
        ...previous,
        {
          categoryId,
          weight: 1,
        },
      ];
    });
  };

  // ==========================================
  // UPDATE WEIGHT
  // ==========================================

  const updateWeight = (categoryId: string, weight: number) => {
    setSelectedItems((previous) =>
      previous.map((item) =>
        item.categoryId === categoryId
          ? { ...item, weight }
          : item,
      ),
    );
  };

  const adjustWeight = (categoryId: string, delta: number) => {
    setSelectedItems((previous) =>
      previous.map((item) =>
        item.categoryId === categoryId
          ? {
              ...item,
              weight: Math.max(
                0.1,
                Number((item.weight + delta).toFixed(1)),
              ),
            }
          : item,
      ),
    );
  };

  // ==========================================
  // ESTIMATED TOTAL
  // ==========================================

  const estimatedItems = useMemo(() => {
    return selectedItems.map((item) => {
      const category = categories.find(
        (cat) => cat._id === item.categoryId,
      );

      return {
        ...item,
        category,
        estimatedCost:
          (category?.pricePerKg || 0) * item.weight,
      };
    });
  }, [selectedItems, categories]);

  const totalWeight = Number(
    estimatedItems
      .reduce((sum, item) => sum + item.weight, 0)
      .toFixed(2),
  );

  const estimatedFee = Number(
    estimatedItems
      .reduce((sum, item) => sum + item.estimatedCost, 0)
      .toFixed(2),
  );

  // ==========================================
  // FORM VALIDATION
  // ==========================================

  const validateStep = () => {
    setError("");

    if (step === 0) {
      if (selectedItems.length === 0) {
        setError("Please select at least one waste category.");
        return false;
      }

      if (
        selectedItems.some(
          (item) => !Number.isFinite(item.weight) || item.weight <= 0,
        )
      ) {
        setError(
          "Please enter how many kg you want to give for each selected category.",
        );
        return false;
      }
    }

    if (step === 1) {
      if (
        !address.division.trim() ||
        !address.district.trim() ||
        !address.city.trim() ||
        !address.areaId ||
        !address.streetAddress.trim()
      ) {
        setError("Please complete all required address fields.");
        return false;
      }

      if (buildPickupAddress(address).length > 300) {
        setError("Pickup address cannot exceed 300 characters.");
        return false;
      }
    }

    if (step === 2) {
      if (!schedule.preferredDate) {
        setError("Please select a pickup date.");
        return false;
      }

      const selectedDate = new Date(
        `${schedule.preferredDate}T00:00:00`,
      );

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        setError("Pickup date cannot be in the past.");
        return false;
      }
    }

    return true;
  };

  const nextStep = () => {
    if (!validateStep()) return;

    setStep((previous) => Math.min(previous + 1, 3));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const previousStep = () => {
    setError("");
    setStep((previous) => Math.max(previous - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ==========================================
  // SUBMIT REQUEST
  // ==========================================

  const handleSubmit = async () => {
    if (!validateStep()) return;

    try {
      setSubmitting(true);
      setError("");

      const token = await getAuthToken();
      if (!token) {
        throw new Error("Please sign in again to submit your pickup request.");
      }

      await createPickupRequest(
        {
          items: selectedItems.map((item) => ({
            categoryId: item.categoryId,
            estimatedWeightKg: Number(item.weight),
          })),
          areaId: address.areaId,
          pickupAddress: buildPickupAddress(address),
          preferredDate: new Date(
            `${schedule.preferredDate}T00:00:00`,
          ).toISOString(),
          preferredTimeSlot: schedule.preferredTimeSlot,
          ...(schedule.instructions.trim()
            ? { instructions: schedule.instructions.trim() }
            : {}),
        },
        token,
      );

      router.push("/dashboard/requests");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto mb-3 h-9 w-9 animate-spin text-green-600 dark:text-green-400" />
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Loading pickup information...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-12">

      {/* HEADER */}

      <div>
        <div className="mb-3 flex items-center gap-2 text-sm font-medium text-green-700 dark:text-green-300">
          <Recycle size={18} />
          EcoNexa Pickup Service
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-green-950 sm:text-3xl dark:text-green-100">
          Request a Waste Pickup
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
          Schedule a convenient waste collection and help us
          build a cleaner, greener tomorrow.
        </p>
      </div>

      {/* STEP PROGRESS */}

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-slate-900">

        <div className="mb-6 flex items-center justify-between gap-2">
          {steps.map((title, index) => (
            <div
              key={title}
              className="flex flex-1 flex-col items-center gap-2"
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition ${
                  index <= step
                    ? "bg-green-600 text-white"
                    : "bg-slate-100 text-slate-400 dark:bg-slate-800"
                }`}
              >
                {index < step ? (
                  <Check size={18} />
                ) : (
                  index + 1
                )}
              </div>

              <span
                className={`hidden text-center text-xs font-semibold sm:block ${
                  index <= step
                    ? "text-green-700 dark:text-green-300"
                    : "text-slate-400"
                }`}
              >
                {title}
              </span>
            </div>
          ))}
        </div>

        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <motion.div
            className="h-full rounded-full bg-green-600"
            animate={{
              width: `${((step + 1) / steps.length) * 100}%`,
            }}
            transition={{ duration: 0.3 }}
          />
        </div>

      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {/* STEP CONTENT */}

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="grid gap-6 lg:grid-cols-[1fr_320px]"
        >

          {/* LEFT CONTENT */}

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-slate-900">

            {/* STEP 1 */}

            {step === 0 && (
              <div>
                <div className="mb-6">
                  <div className="mb-2 flex items-center gap-2">
                    <Package className="text-green-600 dark:text-green-400" />
                    <h2 className="text-xl font-bold text-green-950 dark:text-green-100">
                      Select Waste Categories
                    </h2>
                  </div>

                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Select all types of waste you want us to collect.
                  </p>
                </div>

                {categories.length === 0 ? (
                  <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                    No active waste categories are available.
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">

                    {categories.map((category) => {
                      const selected = selectedItems.some(
                        (item) => item.categoryId === category._id,
                      );

                      const selectedItem = selectedItems.find(
                        (item) => item.categoryId === category._id,
                      );

                      return (
                        <div
                          key={category._id}
                          className={`rounded-2xl border p-4 transition ${
                            selected
                              ? "border-green-500 bg-green-50/60 dark:bg-green-950/40"
                              : "border-slate-200 hover:border-green-300 dark:border-slate-800"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              toggleCategory(category._id)
                            }
                            className="w-full text-left"
                          >
                            <div className="flex items-start gap-3">

                              {category.imageUrl ? (
                                <img
                                  src={category.imageUrl}
                                  alt={category.name}
                                  className="h-16 w-16 rounded-xl object-cover"
                                />
                              ) : (
                                <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300">
                                  <Recycle size={28} />
                                </div>
                              )}

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <h3 className="font-bold text-slate-800 dark:text-slate-100">
                                    {category.name}
                                  </h3>

                                  <div
                                    className={`flex h-5 w-5 items-center justify-center rounded border ${
                                      selected
                                        ? "border-green-600 bg-green-600 text-white"
                                        : "border-slate-300 dark:border-slate-700"
                                    }`}
                                  >
                                    {selected && <Check size={13} />}
                                  </div>
                                </div>

                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                  {category.description ||
                                    "Recyclable waste collection"}
                                </p>

                                <p className="mt-2 text-sm font-bold text-green-700 dark:text-green-300">
                                  ৳{category.pricePerKg}/kg
                                </p>
                              </div>

                            </div>
                          </button>

                          {selected && (
                            <div className="mt-4 rounded-xl border border-green-200 bg-white p-4 dark:border-green-800 dark:bg-slate-900">
                              <div className="flex items-center justify-between gap-2">
                                <label
                                  htmlFor={`weight-${category._id}`}
                                  className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                                >
                                  How many kg? <span className="text-red-500">*</span>
                                </label>
                                <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700 dark:bg-green-950/40 dark:text-green-300">
                                  ৳{category.pricePerKg} / kg
                                </span>
                              </div>

                              <div className="mt-3 flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    adjustWeight(category._id, -0.5)
                                  }
                                  aria-label={`Decrease ${category.name} weight by 0.5 kg`}
                                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
                                >
                                  <Minus size={17} />
                                </button>

                                <div className="relative min-w-0 flex-1">
                                  <input
                                    id={`weight-${category._id}`}
                                    type="number"
                                    inputMode="decimal"
                                    min="0.1"
                                    step="0.1"
                                    value={selectedItem?.weight ?? ""}
                                    onFocus={(event) => event.target.select()}
                                    onChange={(event) =>
                                      updateWeight(
                                        category._id,
                                        Number(event.target.value),
                                      )
                                    }
                                    placeholder="Enter kg"
                                    className={`${inputClass} pr-12 text-center text-base font-bold`}
                                  />
                                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                                    kg
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    adjustWeight(category._id, 0.5)
                                  }
                                  aria-label={`Increase ${category.name} weight by 0.5 kg`}
                                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
                                >
                                  <Plus size={17} />
                                </button>
                              </div>

                              <div className="mt-3 flex flex-wrap items-center gap-2">
                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                  Quick select:
                                </span>
                                {[1, 2, 5, 10].map((kg) => (
                                  <button
                                    key={kg}
                                    type="button"
                                    onClick={() =>
                                      updateWeight(category._id, kg)
                                    }
                                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                                      selectedItem?.weight === kg
                                        ? "border-green-600 bg-green-600 text-white"
                                        : "border-slate-200 text-slate-600 hover:border-green-300 hover:bg-green-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-green-950/40"
                                    }`}
                                  >
                                    {kg} kg
                                  </button>
                                ))}
                              </div>

                              <div className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-green-50 px-3 py-2.5 text-sm dark:bg-green-950/40">
                                <span className="text-slate-600 dark:text-slate-300">
                                  ৳{category.pricePerKg} ×{" "}
                                  {selectedItem?.weight || 0} kg
                                </span>
                                <span className="font-bold text-green-700 dark:text-green-300">
                                  = ৳
                                  {(
                                    (category.pricePerKg || 0) *
                                    (selectedItem?.weight || 0)
                                  ).toFixed(2)}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}

                  </div>
                )}
              </div>
            )}

            {/* STEP 2 */}

            {step === 1 && (
              <div>
                <div className="mb-6">
                  <div className="mb-2 flex items-center gap-2">
                    <MapPin className="text-green-600 dark:text-green-400" />
                    <h2 className="text-xl font-bold text-green-950 dark:text-green-100">
                      Pickup Address
                    </h2>
                  </div>

                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Where should our collection team pick up your waste?
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">

                  <div>
                    <label className={labelClass}>Division *</label>
                    <input
                      value={address.division}
                      onChange={(e) =>
                        setAddress({
                          ...address,
                          division: e.target.value,
                        })
                      }
                      className={inputClass}
                      placeholder="Division"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>District *</label>
                    <input
                      value={address.district}
                      onChange={(e) =>
                        setAddress({
                          ...address,
                          district: e.target.value,
                        })
                      }
                      className={inputClass}
                      placeholder="Enter district"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>City *</label>
                    <input
                      value={address.city}
                      onChange={(e) =>
                        setAddress({
                          ...address,
                          city: e.target.value,
                        })
                      }
                      className={inputClass}
                      placeholder="Enter city"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Pickup Area *</label>
                    <select
                      value={address.areaId}
                      onChange={(e) => {
                        const areaId = e.target.value;
                        const selectedArea = areas.find(
                          (area) => area._id === areaId,
                        );
                        setAddress((previous) => ({
                          ...previous,
                          areaId,
                          ...(selectedArea
                            ? {
                                city: selectedArea.city,
                                division:
                                  DIVISION_BY_CITY[selectedArea.city] ??
                                  previous.division,
                                district:
                                  previous.district || selectedArea.city,
                              }
                            : {}),
                        }));
                      }}
                      className={inputClass}
                    >
                      <option value="">Select an area</option>

                      {areas.map((area) => (
                        <option key={area._id} value={area._id}>
                          {area.name}
                          {area.city ? ` — ${area.city}` : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>
                      Street / House Address *
                    </label>
                    <textarea
                      rows={3}
                      value={address.streetAddress}
                      onChange={(e) =>
                        setAddress({
                          ...address,
                          streetAddress: e.target.value,
                        })
                      }
                      className={inputClass}
                      placeholder="House number, road, street, landmark..."
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Postal Code</label>
                    <input
                      value={address.postalCode}
                      onChange={(e) =>
                        setAddress({
                          ...address,
                          postalCode: e.target.value,
                        })
                      }
                      className={inputClass}
                      placeholder="Postal code"
                    />
                  </div>

                </div>
              </div>
            )}

            {/* STEP 3 */}

            {step === 2 && (
              <div>
                <div className="mb-6">
                  <div className="mb-2 flex items-center gap-2">
                    <CalendarDays className="text-green-600 dark:text-green-400" />
                    <h2 className="text-xl font-bold text-green-950 dark:text-green-100">
                      Pickup Schedule
                    </h2>
                  </div>

                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Choose your preferred collection date and time.
                  </p>
                </div>

                <div className="space-y-6">

                  <div>
                    <label className={labelClass}>
                      Preferred Pickup Date *
                    </label>
                    <input
                      type="date"
                      min={new Date().toLocaleDateString("en-CA")}
                      value={schedule.preferredDate}
                      onChange={(e) =>
                        setSchedule({
                          ...schedule,
                          preferredDate: e.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Preferred Time Slot *
                    </label>

                    <div className="grid gap-3 sm:grid-cols-3">

                      {[
                        {
                          value: "MORNING",
                          label: "Morning",
                          time: "8 AM - 12 PM",
                        },
                        {
                          value: "AFTERNOON",
                          label: "Afternoon",
                          time: "12 PM - 4 PM",
                        },
                        {
                          value: "EVENING",
                          label: "Evening",
                          time: "4 PM - 8 PM",
                        },
                      ].map((slot) => (
                        <button
                          key={slot.value}
                          type="button"
                          onClick={() =>
                            setSchedule({
                              ...schedule,
                              preferredTimeSlot: slot.value,
                            })
                          }
                          className={`rounded-xl border p-4 text-left transition ${
                            schedule.preferredTimeSlot === slot.value
                              ? "border-green-500 bg-green-50 dark:bg-green-950/40"
                              : "border-slate-200 hover:border-green-300 dark:border-slate-800"
                          }`}
                        >
                          <Clock
                            className={`mb-3 ${
                              schedule.preferredTimeSlot === slot.value
                                ? "text-green-600 dark:text-green-400"
                                : "text-slate-400"
                            }`}
                          />

                          <p className="font-bold text-slate-800 dark:text-slate-100">
                            {slot.label}
                          </p>

                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {slot.time}
                          </p>
                        </button>
                      ))}

                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Special Instructions
                    </label>

                    <textarea
                      rows={4}
                      value={schedule.instructions}
                      onChange={(e) =>
                        setSchedule({
                          ...schedule,
                          instructions: e.target.value,
                        })
                      }
                      className={inputClass}
                      placeholder="Any special instructions for our collection team?"
                    />
                  </div>

                  <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
                    <p className="font-semibold">
                      <Truck className="mr-2 inline h-4 w-4" />
                      Pickup information
                    </p>

                    <p className="mt-1 text-xs leading-5 text-blue-700 dark:text-blue-300">
                      Our team will review your request and confirm the
                      collection schedule.
                    </p>
                  </div>

                </div>
              </div>
            )}

            {/* STEP 4 */}

            {step === 3 && (
              <div>
                <div className="mb-6">
                  <div className="mb-2 flex items-center gap-2">
                    <CheckCircle2 className="text-green-600 dark:text-green-400" />
                    <h2 className="text-xl font-bold text-green-950 dark:text-green-100">
                      Review Your Request
                    </h2>
                  </div>

                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Check all information before submitting.
                  </p>
                </div>

                {/* SELECTED ITEMS */}

                <div className="mb-6">
                  <h3 className="mb-3 font-bold text-slate-800 dark:text-slate-100">
                    Selected Waste Categories
                  </h3>

                  <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">

                    {estimatedItems.map((item) => (
                      <div
                        key={item.categoryId}
                        className="flex items-center justify-between gap-3 border-b border-slate-100 p-4 last:border-0 dark:border-slate-800"
                      >
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-100">
                            {item.category?.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {item.weight} kg × ৳
                            {item.category?.pricePerKg}
                          </p>
                        </div>

                        <p className="font-bold text-green-700 dark:text-green-300">
                          ৳{item.estimatedCost.toFixed(2)}
                        </p>
                      </div>
                    ))}

                  </div>
                </div>

                {/* ADDRESS */}

                <div className="mb-6 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <h3 className="mb-3 font-bold text-slate-800 dark:text-slate-100">
                    <MapPin className="mr-2 inline text-green-600 dark:text-green-400" size={18} />
                    Pickup Address
                  </h3>

                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {address.streetAddress}
                  </p>

                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {address.city}, {address.district},{" "}
                    {address.division}
                  </p>

                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Area:{" "}
                    {areas.find((area) => area._id === address.areaId)
                      ?.name || "Not selected"}
                  </p>
                </div>

                {/* SCHEDULE */}

                <div className="mb-6 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <h3 className="mb-3 font-bold text-slate-800 dark:text-slate-100">
                    <CalendarDays className="mr-2 inline text-green-600 dark:text-green-400" size={18} />
                    Pickup Schedule
                  </h3>

                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Date: {schedule.preferredDate}
                  </p>

                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Time: {schedule.preferredTimeSlot}
                  </p>

                  {schedule.instructions && (
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                      Instructions: {schedule.instructions}
                    </p>
                  )}
                </div>

                {/* TOTAL */}

                <div className="rounded-xl bg-green-50 p-5 dark:bg-green-950/40">
                  <div className="flex justify-between text-sm text-slate-600 dark:text-slate-300">
                    <span>Total Estimated Weight</span>
                    <span className="font-bold">
                      {totalWeight} kg
                    </span>
                  </div>

                  <div className="mt-3 flex justify-between border-t border-green-200 pt-3 dark:border-green-800">
                    <span className="font-bold text-green-950 dark:text-green-100">
                      Estimated Amount
                    </span>

                    <span className="text-xl font-bold text-green-700 dark:text-green-300">
                      ৳{estimatedFee.toFixed(2)}
                    </span>
                  </div>

                  <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    This is an estimated amount. The final amount
                    will be calculated using the actual collected
                    weight.
                  </p>
                </div>

              </div>
            )}

            {/* FOOTER BUTTONS */}

            <div className="mt-8 flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-6 sm:flex-row dark:border-slate-800">

              <button
                type="button"
                onClick={previousStep}
                disabled={step === 0 || submitting}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
              >
                <ArrowLeft size={17} />
                Previous
              </button>

              {step < 3 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-green-700"
                >
                  Continue
                  <ArrowRight size={17} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-green-700 disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit Request
                      <Check size={17} />
                    </>
                  )}
                </button>
              )}

            </div>

          </div>

          {/* RIGHT SIDEBAR */}

          <aside className="space-y-5">

            <div className="rounded-2xl bg-green-950 p-6 text-white">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-green-800">
                <Leaf size={25} />
              </div>

              <h3 className="text-lg font-bold">
                Make Every Pickup Count
              </h3>

              <p className="mt-2 text-sm leading-6 text-green-100">
                Your recyclable waste can become a valuable resource.
                Together, we can create a cleaner environment.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="mb-4 font-bold text-slate-800 dark:text-slate-100">
                Request Summary
              </h3>

              <div className="space-y-3 text-sm">

                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Selected Categories</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">
                    {selectedItems.length}
                  </span>
                </div>

                {estimatedItems.length > 0 && (
                  <div className="space-y-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-900">
                    {estimatedItems.map((item) => (
                      <div
                        key={item.categoryId}
                        className="flex items-start justify-between gap-2 text-xs"
                      >
                        <span className="text-slate-500 dark:text-slate-400">
                          {item.category?.name || "Category"} ({item.weight} kg ×
                          ৳{item.category?.pricePerKg || 0})
                        </span>
                        <span className="shrink-0 font-bold text-slate-700 dark:text-slate-200">
                          ৳{item.estimatedCost.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Total Weight</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">
                    {totalWeight} kg
                  </span>
                </div>

                <div className="flex justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Total Price
                  </span>

                  <span className="font-bold text-green-700 dark:text-green-300">
                    ৳{estimatedFee.toFixed(2)}
                  </span>
                </div>

                <p className="text-[11px] leading-5 text-slate-400">
                  Total price = weight (kg) × price per kg. Final bill will be
                  calculated using the actual collected weight.
                </p>

              </div>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="mb-3 font-bold text-slate-800 dark:text-slate-100">
                How It Works
              </h3>

              <div className="space-y-4">

                {[
                  "Select recyclable waste",
                  "Provide pickup address",
                  "Choose collection schedule",
                  "Submit your request",
                ].map((item, index) => (
                  <div key={item} className="flex items-center gap-3">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-700 dark:bg-green-900/50 dark:text-green-300">
                      {index + 1}
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {item}
                    </p>
                  </div>
                ))}

              </div>
            </div>

          </aside>

        </motion.div>
      </AnimatePresence>

    </div>
  );
}
