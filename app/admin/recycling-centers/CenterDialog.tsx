
"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, X } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

import {
  createRecyclingCenter,
  updateRecyclingCenter,
  getActiveAreas,
  getActiveCategories,
  type Area,
  type Category,
  type RecyclingCenter,
  type CreateCenterPayload,
} from "@/lib/api/admin-recycling-center";

const centerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  address: z.string().trim().min(1, "Address is required").max(300),
  areaId: z.string().min(1, "Please select an area"),
  contactPhone: z.string().optional(),
  acceptedCategoryIds: z.array(z.string()),
  isActive: z.boolean(),
});

type CenterFormValues = z.infer<typeof centerSchema>;

interface CenterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  center?: RecyclingCenter | null;
  onSuccess: () => void;
}

export default function CenterDialog({
  open,
  onOpenChange,
  center,
  onSuccess,
}: CenterDialogProps) {
  const [areas, setAreas] = useState<Area[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [optionError, setOptionError] = useState("");

  const isEditing = Boolean(center);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CenterFormValues>({
    resolver: zodResolver(centerSchema),
    defaultValues: {
      name: "",
      address: "",
      areaId: "",
      contactPhone: "",
      acceptedCategoryIds: [],
      isActive: true,
    },
  });

  const selectedCategories = watch("acceptedCategoryIds") || [];
  const isActive = watch("isActive");

  useEffect(() => {
    if (!open) return;

    const loadOptions = async () => {
      setLoadingOptions(true);
      setOptionError("");

      try {
        const [areaData, categoryData] = await Promise.all([
          getActiveAreas(),
          getActiveCategories(),
        ]);

        setAreas(areaData);
        setCategories(categoryData);
      } catch (error) {
        console.error("Failed to load form options:", error);
        setOptionError("Failed to load areas or categories. Please try again.");
      } finally {
        setLoadingOptions(false);
      }
    };

    loadOptions();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    if (center) {
      const areaId =
        typeof center.areaId === "string"
          ? center.areaId
          : center.areaId?._id || "";

      const categoryIds = (center.acceptedCategoryIds || []).map(
        (category) =>
          typeof category === "string" ? category : category._id,
      );

      reset({
        name: center.name,
        address: center.address,
        areaId,
        contactPhone: center.contactPhone || "",
        acceptedCategoryIds: categoryIds,
        isActive: center.isActive,
      });
    } else {
      reset({
        name: "",
        address: "",
        areaId: "",
        contactPhone: "",
        acceptedCategoryIds: [],
        isActive: true,
      });
    }
  }, [center, open, reset]);

  const toggleCategory = (categoryId: string) => {
    const updated = selectedCategories.includes(categoryId)
      ? selectedCategories.filter((id) => id !== categoryId)
      : [...selectedCategories, categoryId];

    setValue("acceptedCategoryIds", updated, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const onSubmit = async (values: CenterFormValues) => {
    setSubmitting(true);

    try {
      const payload: CreateCenterPayload = {
        name: values.name.trim(),
        address: values.address.trim(),
        areaId: values.areaId,
        contactPhone: values.contactPhone?.trim() || undefined,
        acceptedCategoryIds: values.acceptedCategoryIds,
        isActive: values.isActive,
      };

      if (center) {
        await updateRecyclingCenter(center._id, payload);
      } else {
        await createRecyclingCenter(payload);
      }

      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error("Failed to save recycling center:", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-[#14532D] dark:text-green-200">
            {isEditing ? "Edit Recycling Center" : "Add Recycling Center"}
          </DialogTitle>

          <DialogDescription>
            {isEditing
              ? "Update recycling center information."
              : "Add a new recycling facility to EcoNexa."}
          </DialogDescription>
        </DialogHeader>

        {optionError && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">
            {optionError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="center-name">Center Name *</Label>
            <Input
              id="center-name"
              placeholder="Enter recycling center name"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="center-address">Address *</Label>
            <Textarea
              id="center-address"
              placeholder="Enter full center address"
              rows={3}
              {...register("address")}
            />
            {errors.address && (
              <p className="text-xs text-red-500">
                {errors.address.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="center-area">Area *</Label>
            <select
              id="center-area"
              {...register("areaId")}
              disabled={loadingOptions}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="">
                {loadingOptions ? "Loading areas..." : "Select an area"}
              </option>

              {areas.map((area) => (
                <option key={area._id} value={area._id}>
                  {area.name}
                </option>
              ))}
            </select>

            {errors.areaId && (
              <p className="text-xs text-red-500">{errors.areaId.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="center-phone">Contact Phone</Label>
            <Input
              id="center-phone"
              type="tel"
              placeholder="Enter contact number"
              {...register("contactPhone")}
            />
          </div>

          <div className="space-y-3">
            <div>
              <Label>Accepted Waste Categories</Label>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Select all categories accepted by this center.
              </p>
            </div>

            {loadingOptions ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Loading categories...
              </p>
            ) : categories.length === 0 ? (
              <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                No active categories available.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-2 rounded-xl border p-3 sm:grid-cols-2">
                {categories.map((category) => {
                  const checked = selectedCategories.includes(category._id);

                  return (
                    <label
                      key={category._id}
                      className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm transition ${
                        checked
                          ? "border-green-500 bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-200"
                          : "border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCategory(category._id)}
                        className="h-4 w-4 accent-green-600"
                      />

                      <span>{category.name}</span>
                    </label>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {selectedCategories.map((id) => {
                const category = categories.find((item) => item._id === id);

                return (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800 dark:bg-green-900/50 dark:text-green-200"
                  >
                    {category?.name || "Selected category"}

                    <button
                      type="button"
                      onClick={() => toggleCategory(id)}
                      aria-label="Remove category"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border p-4">
            <div>
              <Label>Center Status</Label>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {isActive ? "This center is active" : "This center is inactive"}
              </p>
            </div>

            <Switch
              checked={isActive}
              onCheckedChange={(checked) =>
                setValue("isActive", checked, { shouldDirty: true })
              }
            />
          </div>

          <div className="flex justify-end gap-3 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={submitting || loadingOptions}
              className="bg-[#16A34A] text-white hover:bg-[#15803D]"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  {isEditing ? "Update Center" : "Create Center"}
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
