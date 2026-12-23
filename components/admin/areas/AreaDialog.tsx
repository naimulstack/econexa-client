"use client";

import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { Area, AreaPayload } from "@/lib/api/admin-area";

const areaFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Area name must be at least 2 characters")
    .max(100, "Area name cannot exceed 100 characters"),
  city: z
    .string()
    .trim()
    .min(2, "City or district is required")
    .max(100, "City cannot exceed 100 characters"),
  description: z
    .string()
    .trim()
    .max(300, "Description cannot exceed 300 characters")
    .optional(),
  isActive: z.boolean(),
});

type AreaFormValues = z.infer<typeof areaFormSchema>;

interface AreaDialogProps {
  open: boolean;
  onClose: () => void;
  editingArea: Area | null;
  onSubmit: (payload: AreaPayload) => Promise<void>;
  serverError?: string | null;
}

export function AreaDialog({
  open,
  onClose,
  editingArea,
  onSubmit,
  serverError,
}: AreaDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AreaFormValues>({
    resolver: zodResolver(areaFormSchema),
    defaultValues: {
      name: "",
      city: "",
      description: "",
      isActive: true,
    },
  });

  const isActiveValue = useWatch({ control, name: "isActive" });

  useEffect(() => {
    if (!open) return;

    if (editingArea) {
      reset({
        name: editingArea.name,
        city: editingArea.city ?? "",
        description: editingArea.description ?? "",
        isActive: editingArea.isActive,
      });
    } else {
      reset({
        name: "",
        city: "",
        description: "",
        isActive: true,
      });
    }
  }, [editingArea, open, reset]);

  const handleFormSubmit = async (values: AreaFormValues) => {
    await onSubmit({
      name: values.name,
      city: values.city,
      description: values.description?.trim() || undefined,
      isActive: values.isActive,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingArea ? "Edit Service Area" : "Add New Service Area"}
      description={
        editingArea
          ? "Update area details and control its availability."
          : "Add a new service area to expand EcoNexa collection coverage."
      }
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        {serverError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
            {serverError}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#1E293B] dark:text-slate-100">
            Area Name <span className="text-red-500">*</span>
          </label>
          <Input placeholder="Enter area name" {...register("name")} />
          {errors.name && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#1E293B] dark:text-slate-100">
            City / District <span className="text-red-500">*</span>
          </label>
          <Input placeholder="e.g. Dhaka" {...register("city")} />
          {errors.city && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.city.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#1E293B] dark:text-slate-100">
            Description
          </label>
          <textarea
            rows={3}
            placeholder="Describe this service area..."
            className="w-full resize-none rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] placeholder:text-[#64748B] focus-visible:border-[#16A34A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400"
            {...register("description")}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.description.message}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-slate-700 dark:bg-slate-950">
          <div>
            <p className="text-sm font-medium text-[#1E293B] dark:text-slate-100">Active Status</p>
            <p className="text-xs text-[#64748B] dark:text-slate-400">
              Customers can request pickups in active areas.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isActiveValue}
            onClick={() => setValue("isActive", !isActiveValue)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              isActiveValue ? "bg-[#16A34A]" : "bg-slate-300 dark:bg-slate-700"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform dark:bg-slate-900${
                isActiveValue ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        <div className="flex flex-col-reverse gap-2.5 border-t border-[#E2E8F0] pt-4 sm:flex-row sm:justify-end dark:border-slate-700">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-[#16A34A] text-white hover:bg-[#15803D]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : editingArea ? (
              "Save Changes"
            ) : (
              "Create Area"
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
