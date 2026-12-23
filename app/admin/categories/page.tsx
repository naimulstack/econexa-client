"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  Package,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  X,
  Image as ImageIcon,
  Loader2,
} from "lucide-react";

import { ConfirmModal } from "@/components/shared/ConfirmModal";
import {
  Category,
  CategoryPayload,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/lib/api/admin-category";

const initialForm: CategoryPayload = {
  name: "",
  description: "",
  acceptedExamples: [],
  pricePerKg: 0,
  imageUrl: "",
  isActive: true,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<Category | null>(null);

  const [form, setForm] = useState<CategoryPayload>(initialForm);
  const [examplesText, setExamplesText] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAdminCategories({
        search,
        isActive: status,
        sort,
        page,
        limit: 10,
      });

      setCategories(result.items);
      setTotal(result.meta.total);
      setTotalPages(result.meta.totalPages);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load categories.",
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, sort, page]);

  useEffect(() => {
    let active = true;

    getAdminCategories({
      search,
      isActive: status,
      sort,
      page,
      limit: 10,
    })
      .then((result) => {
        if (active) {
          setCategories(result.items);
          setTotal(result.meta.total);
          setTotalPages(result.meta.totalPages);
          setError("");
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load categories.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, status, sort, page]);

  const openCreateDialog = () => {
    setEditingCategory(null);
    setForm(initialForm);
    setExamplesText("");
    setError("");
    setIsDialogOpen(true);
  };

  const openEditDialog = (category: Category) => {
    setEditingCategory(category);

    setForm({
      name: category.name,
      description: category.description,
      acceptedExamples: category.acceptedExamples || [],
      pricePerKg: category.pricePerKg,
      imageUrl: category.imageUrl,
      isActive: category.isActive,
    });

    setExamplesText((category.acceptedExamples || []).join(", "));
    setError("");
    setIsDialogOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload: CategoryPayload = {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim(),
        acceptedExamples: examplesText
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        pricePerKg: Number(form.pricePerKg),
      };

      if (editingCategory) {
        await updateCategory(editingCategory._id, payload);
        setSuccess("Category updated successfully.");
        toast.success("Category updated successfully.");
      } else {
        await createCategory(payload);
        setSuccess("Category created successfully.");
        toast.success("Category created successfully.");
      }

      setIsDialogOpen(false);
      await fetchCategories();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setIsDeleting(true);
      setError("");
      setSuccess("");

      const result = await deleteCategory(deleteTarget._id);
      const message = result.message || "Category action completed.";

      setSuccess(message);
      toast.success(message);
      setDeleteTarget(null);
      await fetchCategories();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete category.";
      setError(message);
      toast.error(message);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const activeCount = categories.filter((item) => item.isActive).length;
  const inactiveCount = categories.filter((item) => !item.isActive).length;

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-green-700 dark:text-green-300">
            Admin Management
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-100">
            Waste Categories
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Manage recyclable waste categories and their collection prices.
          </p>
        </div>

        <button
          onClick={openCreateDialog}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700"
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {/* Notifications */}
      {success && (
        <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 dark:border-green-800 dark:bg-green-950/40 dark:text-green-200">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {error && !isDialogOpen && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Categories"
          value={total}
          icon={<Package size={21} />}
          color="blue"
        />
        <StatCard
          title="Active on Page"
          value={activeCount}
          icon={<CheckCircle2 size={21} />}
          color="green"
        />
        <StatCard
          title="Inactive on Page"
          value={inactiveCount}
          icon={<XCircle size={21} />}
          color="orange"
        />
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_180px_180px_auto]">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search category..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 dark:border-slate-800 dark:focus:ring-green-900"
            />
          </div>

          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-green-500 dark:border-slate-800"
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>

          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-green-500 dark:border-slate-800"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <button
            onClick={fetchCategories}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-slate-100">
              All Categories
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {total} categories found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <Loader2 className="animate-spin" size={20} />
            Loading categories...
          </div>
        ) : categories.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <Package size={38} className="text-slate-300" />
            <h3 className="mt-3 font-semibold text-slate-800 dark:text-slate-100">
              No categories found
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Try changing your search or create a new category.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-4 font-semibold">Category</th>
                  <th className="px-5 py-4 font-semibold">Price / KG</th>
                  <th className="px-5 py-4 font-semibold">Examples</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {categories.map((category) => (
                  <tr key={category._id} className="hover:bg-green-50/30 dark:hover:bg-green-950/40">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {category.imageUrl ? (
                          <img
                            src={category.imageUrl}
                            alt={category.name}
                            className="h-12 w-12 rounded-xl border border-slate-100 object-cover dark:border-slate-800"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-400">
                            <ImageIcon size={20} />
                          </div>
                        )}

                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-100">
                            {category.name}
                          </p>
                          <p className="mt-1 max-w-xs truncate text-xs text-slate-500 dark:text-slate-400">
                            {category.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-800 dark:text-slate-100">
                      ৳{category.pricePerKg}{" "}
                      <span className="font-normal text-slate-400">
                        / kg
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex max-w-xs flex-wrap gap-1">
                        {(category.acceptedExamples || [])
                          .slice(0, 2)
                          .map((example) => (
                            <span
                              key={example}
                              className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                            >
                              {example}
                            </span>
                          ))}
                        {category.acceptedExamples?.length > 2 && (
                          <span className="text-xs text-slate-400">
                            +{category.acceptedExamples.length - 2}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          category.isActive
                            ? "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300"
                            : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                        }`}
                      >
                        {category.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditDialog(category)}
                          title="Edit category"
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-green-200 hover:bg-green-50 hover:text-green-700 dark:border-slate-800 dark:text-slate-300 dark:hover:border-green-800 dark:hover:bg-green-950/40 dark:hover:text-green-300"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => setDeleteTarget(category)}
                          title="Delete or deactivate category"
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-800 dark:text-slate-300 dark:hover:border-red-800 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Page {page} of {totalPages} · {total} total categories
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:text-slate-300"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="min-w-8 text-center text-sm font-medium text-slate-700 dark:text-slate-200">
              {page}
            </span>

            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:text-slate-300"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* Create / Edit Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 animate-in fade-in duration-200">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {editingCategory ? "Edit Category" : "Create Category"}
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Add the waste category details below.
                </p>
              </div>

              <button
                onClick={() => setIsDialogOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {error && (
                <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Category Name">
                  <input
                    required
                    minLength={2}
                    maxLength={80}
                    value={form.name}
                    onChange={(event) =>
                      setForm({ ...form, name: event.target.value })
                    }
                    placeholder="e.g. Plastic Waste"
                    className="form-input"
                  />
                </FormField>

                <FormField label="Price per KG (৳)">
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.pricePerKg}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        pricePerKg: Number(event.target.value),
                      })
                    }
                    placeholder="e.g. 25"
                    className="form-input"
                  />
                </FormField>
              </div>

              <FormField label="Description">
                <textarea
                  required
                  minLength={5}
                  maxLength={1000}
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder="Describe this waste category..."
                  className="form-input resize-none"
                />
              </FormField>

              <FormField label="Accepted Examples">
                <input
                  value={examplesText}
                  onChange={(event) => setExamplesText(event.target.value)}
                  placeholder="Plastic bottles, containers, packaging"
                  className="form-input"
                />
                <p className="mt-1 text-xs text-slate-400">
                  Separate each example with a comma.
                </p>
              </FormField>

              <FormField label="Image URL">
                <input
                  required
                  type="url"
                  value={form.imageUrl}
                  onChange={(event) =>
                    setForm({ ...form, imageUrl: event.target.value })
                  }
                  placeholder="https://example.com/category.jpg"
                  className="form-input"
                />
              </FormField>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-900">
                <input
                  type="checkbox"
                  checked={Boolean(form.isActive)}
                  onChange={(event) =>
                    setForm({ ...form, isActive: event.target.checked })
                  }
                  className="h-4 w-4 accent-green-600"
                />
                <span>
                  <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">
                    Active Category
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Customers can select this category when active.
                  </span>
                </span>
              </label>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsDialogOpen(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                >
                  {saving && <Loader2 size={17} className="animate-spin" />}
                  {editingCategory ? "Save Changes" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
        title="Delete Waste Category"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}"? If this category is used in existing records, it will be deactivated instead.`
            : ""
        }
        confirmLabel="Delete Category"
        isLoading={isDeleting}
      />

      <style jsx>{`
        .form-input {
          width: 100%;
          border: 1px solid #e2e8f0;
          border-radius: 0.75rem;
          padding: 0.75rem 0.875rem;
          font-size: 0.875rem;
          color: #1e293b;
          outline: none;
          transition: border-color 150ms, box-shadow 150ms;
        }
        .form-input:focus {
          border-color: #16a34a;
          box-shadow: 0 0 0 3px rgb(22 163 74 / 10%);
        }
      `}</style>
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </label>
      {children}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: "blue" | "green" | "orange";
}) {
  const styles = {
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400",
    green: "bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-400",
    orange: "bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
        <div className={`rounded-xl p-2.5 ${styles[color]}`}>{icon}</div>
      </div>
      <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
    </div>
  );
}