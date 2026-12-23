
"use client";

import { useState } from "react";
import { Loader2, Trash2, AlertTriangle } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import type { RecyclingCenter } from "@/lib/api/admin-recycling-center";
import { deleteRecyclingCenter } from "@/lib/api/admin-recycling-center";

interface DeleteCenterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  center: RecyclingCenter | null;
  onSuccess: () => void;
}

export default function DeleteCenterDialog({
  open,
  onOpenChange,
  center,
  onSuccess,
}: DeleteCenterDialogProps) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!center) return;

    setDeleting(true);

    try {
      await deleteRecyclingCenter(center._id);
      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error("Failed to delete recycling center:", error);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 dark:bg-red-900/50">
            <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
          </div>

          <AlertDialogTitle className="text-lg font-bold">
            Delete Recycling Center?
          </AlertDialogTitle>

          <AlertDialogDescription>
            Are you sure you want to delete{" "}
            <strong className="text-slate-800 dark:text-slate-100">
              {center?.name}
            </strong>
            ?

            <span className="mt-3 block">
              This action will be processed according to the backend's
              deletion policy. If the center is referenced by other records,
              the backend may prevent permanent deletion.
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>
            Cancel
          </AlertDialogCancel>

          <AlertDialogAction
            onClick={(event) => {
              event.preventDefault();
              void handleDelete();
            }}
            disabled={deleting}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            {deleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Center
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
