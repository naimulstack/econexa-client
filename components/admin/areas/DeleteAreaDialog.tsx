"use client";

import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import type { Area } from "@/lib/api/admin-area";

interface DeleteAreaDialogProps {
  area: Area | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteAreaDialog({
  area,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteAreaDialogProps) {
  return (
    <Modal
      open={Boolean(area)}
      onClose={onClose}
      title="Delete Service Area"
      description={area ? `Target area: ${area.name} (${area.city})` : undefined}
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <p className="font-semibold">
              Are you sure you want to delete this area?
            </p>
            <p className="mt-1 text-xs leading-5 text-amber-800 dark:text-amber-200">
              If this area is already used by recycling centers or collection
              requests, the backend will deactivate it instead of permanently
              deleting it.
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              "Confirm Delete"
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
