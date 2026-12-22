import {
  Building2,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  ToggleLeft,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Input } from "../components/ui/Input";
import { Select, type SelectOption } from "../components/ui/Select";
import Loader from "../components/ui/loader";
import ModalLayout from "../components/ui/modal";
import {
  useBranches,
  useCreateBranch,
  useDeleteBranch,
  useUpdateBranch,
} from "../hooks/api/useBranches";
import { useDebounce } from "../hooks/useDebounce";
import type {
  IBranch,
  IBranchForm,
  IBranchPayload,
} from "../types/branch.type";
import { getApiErrorMessage } from "../utils/api-error";

const PHONE_REGEX = /^[+\d\s()-]{5,20}$/;

function validateCoordinate(
  value: string,
  min: number,
  max: number,
  label: string,
): true | string {
  const trimmed = value.trim();
  if (!trimmed) return true;
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < min || num > max) {
    return `${label} ${min} dan ${max} gacha bo'lishi kerak`;
  }
  return true;
}

const STATUS_FILTER_OPTIONS: SelectOption[] = [
  { value: "", label: "Barcha holatlar" },
  { value: "true", label: "Faol", dotClass: "bg-emerald-500" },
  { value: "false", label: "Nofaol", dotClass: "bg-slate-400" },
];

const STATUS_FORM_OPTIONS: SelectOption[] = [
  { value: "true", label: "Faol", dotClass: "bg-emerald-500" },
  { value: "false", label: "Nofaol", dotClass: "bg-slate-400" },
];

const DEFAULT_FORM: IBranchForm = {
  name: "",
  address: "",
  phone: "",
  latitude: "",
  longitude: "",
  isActive: "true",
};

const Branches = () => {
  const [search, setSearch] = useState("");
  const [isActiveFilter, setIsActiveFilter] = useState("");

  const debouncedSearch = useDebounce(search, 350);
  const hasActiveFilters = Boolean(search.trim() || isActiveFilter);

  const resetFilters = () => {
    setSearch("");
    setIsActiveFilter("");
  };

  const [openFormModal, setOpenFormModal] = useState(false);
  const [editingBranch, setEditingBranch] = useState<IBranch | null>(null);
  const [deletingBranch, setDeletingBranch] = useState<IBranch | null>(null);

  const {
    data: branches = [],
    isLoading,
    isFetching,
    isError,
    error,
  } = useBranches({ search: debouncedSearch, isActive: isActiveFilter });

  const createMutation = useCreateBranch();
  const updateMutation = useUpdateBranch();
  const deleteMutation = useDeleteBranch();

  const isSaving = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<IBranchForm>({
    defaultValues: DEFAULT_FORM,
  });

  const openCreateModal = () => {
    setEditingBranch(null);
    reset(DEFAULT_FORM);
    setOpenFormModal(true);
  };

  const openEditModal = (branch: IBranch) => {
    setEditingBranch(branch);
    reset({
      name: branch.name,
      address: branch.address,
      phone: branch.phone ?? "",
      latitude: branch.latitude ?? "",
      longitude: branch.longitude ?? "",
      isActive: branch.isActive ? "true" : "false",
    });
    setOpenFormModal(true);
  };

  const closeFormModal = () => {
    setOpenFormModal(false);
    setEditingBranch(null);
  };

  const onSubmit = async (form: IBranchForm) => {
    const isEdit = Boolean(editingBranch);
    const payload: IBranchPayload = {
      name: form.name.trim(),
      address: form.address.trim(),
      isActive: form.isActive === "true",
    };

    const phone = form.phone.trim();
    if (phone) {
      payload.phone = phone;
    } else if (isEdit) {
      payload.phone = null;
    }

    const lat = form.latitude.trim();
    if (lat) {
      payload.latitude = lat;
    } else if (isEdit) {
      payload.latitude = null;
    }

    const lng = form.longitude.trim();
    if (lng) {
      payload.longitude = lng;
    } else if (isEdit) {
      payload.longitude = null;
    }

    try {
      if (editingBranch) {
        await updateMutation.mutateAsync({
          id: editingBranch.id,
          data: payload,
        });
        toast.success("Filial muvaffaqiyatli yangilandi");
      } else {
        await createMutation.mutateAsync(payload);
        toast.success("Filial muvaffaqiyatli yaratildi");
      }
      closeFormModal();
      reset(DEFAULT_FORM);
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Filialni saqlashda xatolik yuz berdi"),
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingBranch) return;
    try {
      await deleteMutation.mutateAsync(deletingBranch.id);
      toast.success("Filial muvaffaqiyatli o'chirildi");
      setDeletingBranch(null);
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Filialni o'chirishda xatolik yuz berdi"),
      );
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Filiallar
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Markaz filiallari va manzillar boshqaruvi
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition"
        >
          <Plus className="h-4 w-4" />
          Filial qo&apos;shish
        </button>
      </div>

      {/* Qidiruv va holat filtri */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <Input
          size="sm"
          icon={Search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filial nomi, manzili yoki telefoni bo'yicha qidirish..."
          className="flex-1"
        />

        <Select
          size="sm"
          icon={ToggleLeft}
          value={isActiveFilter}
          onChange={setIsActiveFilter}
          options={STATUS_FILTER_OPTIONS}
          className="sm:w-48"
        />

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition shrink-0"
          >
            <X className="h-3.5 w-3.5" />
            Tozalash
          </button>
        )}
      </div>

      <div
        className={`overflow-hidden rounded-2xl border border-slate-200 bg-white transition-opacity ${
          isFetching && !isLoading ? "opacity-75" : ""
        }`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Filial nomi</th>
                <th className="px-5 py-3.5">Manzil</th>
                <th className="px-5 py-3.5">Telefon</th>
                <th className="px-5 py-3.5">Koordinata</th>
                <th className="px-5 py-3.5">Holat</th>
                <th className="px-5 py-3.5 text-right">Amal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    <Loader size="md" label="Filiallar yuklanmoqda..." />
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-rose-600">
                    {getApiErrorMessage(
                      error,
                      "Filiallar ro'yxatini yuklashda xatolik yuz berdi",
                    )}
                  </td>
                </tr>
              ) : branches.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    Filiallar topilmadi
                  </td>
                </tr>
              ) : (
                branches.map((branch) => (
                  <tr key={branch.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                          <Building2 className="h-4 w-4" />
                        </span>
                        <span className="font-semibold text-slate-900">
                          {branch.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span>{branch.address}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                      {branch.phone ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          {branch.phone}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                      {branch.latitude && branch.longitude
                        ? `${branch.latitude}, ${branch.longitude}`
                        : "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          branch.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            branch.isActive ? "bg-emerald-500" : "bg-slate-400"
                          }`}
                        />
                        {branch.isActive ? "Faol" : "Nofaol"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(branch)}
                          title="Tahrirlash"
                          className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingBranch(branch)}
                          title="O'chirish"
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Filial yaratish / tahrirlash modali */}
      {openFormModal && (
        <ModalLayout
          title={
            editingBranch ? "Filialni tahrirlash" : "Yangi filial qo'shish"
          }
          size="md"
          onClose={closeFormModal}
        >
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="overflow-y-auto p-6 space-y-4"
          >
            <div>
              <label
                htmlFor="branch-name"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Filial nomi
              </label>
              <Input
                id="branch-name"
                placeholder="Chilonzor filiali"
                error={errors.name?.message}
                {...register("name", {
                  required: "Filial nomi kiritilishi shart",
                  validate: (value) =>
                    value.trim().length > 0 || "Filial nomi bo'sh bo'lmasin",
                  maxLength: {
                    value: 150,
                    message: "150 ta belgidan oshmasin",
                  },
                })}
              />
            </div>

            <div>
              <label
                htmlFor="branch-address"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Manzil
              </label>
              <Input
                id="branch-address"
                placeholder="Toshkent sh., Chilonzor 9-kvartal"
                error={errors.address?.message}
                {...register("address", {
                  required: "Manzil kiritilishi shart",
                  validate: (value) =>
                    value.trim().length > 0 || "Manzil bo'sh bo'lmasin",
                })}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="branch-phone"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Telefon raqami
                </label>
                <Input
                  id="branch-phone"
                  type="tel"
                  placeholder="+998901234567"
                  error={errors.phone?.message}
                  {...register("phone", {
                    validate: (value) => {
                      const trimmed = value.trim();
                      if (!trimmed) return true;
                      return (
                        PHONE_REGEX.test(trimmed) ||
                        "Telefon formati noto'g'ri (masalan: +998901234567)"
                      );
                    },
                  })}
                />
              </div>

              <div>
                <label
                  htmlFor="branch-status"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Holat
                </label>
                <Controller
                  name="isActive"
                  control={control}
                  render={({ field }) => (
                    <Select
                      id="branch-status"
                      value={field.value}
                      onChange={field.onChange}
                      options={STATUS_FORM_OPTIONS}
                    />
                  )}
                />
              </div>

              <div>
                <label
                  htmlFor="branch-latitude"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Latitude (ixtiyoriy)
                </label>
                <Input
                  id="branch-latitude"
                  placeholder="41.285831"
                  error={errors.latitude?.message}
                  {...register("latitude", {
                    validate: (value) =>
                      validateCoordinate(value, -90, 90, "Latitude"),
                  })}
                />
              </div>

              <div>
                <label
                  htmlFor="branch-longitude"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Longitude (ixtiyoriy)
                </label>
                <Input
                  id="branch-longitude"
                  placeholder="69.203574"
                  error={errors.longitude?.message}
                  {...register("longitude", {
                    validate: (value) =>
                      validateCoordinate(value, -180, 180, "Longitude"),
                  })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={closeFormModal}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-70"
              >
                {isSaving ? <Loader label="Saqlanmoqda..." /> : "Saqlash"}
              </button>
            </div>
          </form>
        </ModalLayout>
      )}

      {/* O'chirishni tasdiqlash modali */}
      {deletingBranch && (
        <ModalLayout
          title="Filialni o'chirish"
          size="sm"
          onClose={() => setDeletingBranch(null)}
        >
          <div className="p-6">
            <p className="text-sm text-slate-500">
              <span className="font-semibold text-slate-800">
                {deletingBranch.name}
              </span>{" "}
              filialini o&apos;chirishni tasdiqlaysizmi?
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingBranch(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Bekor qilish
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={handleConfirmDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-70"
              >
                {deleteMutation.isPending ? (
                  <Loader label="O'chirilmoqda..." />
                ) : (
                  "O'chirish"
                )}
              </button>
            </div>
          </div>
        </ModalLayout>
      )}
    </div>
  );
};

export default Branches;
