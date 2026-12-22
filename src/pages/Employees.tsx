import {
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  ToggleLeft,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Input, Textarea } from "../components/ui/Input";
import { Select, type SelectOption } from "../components/ui/Select";
import Loader from "../components/ui/loader";
import ModalLayout from "../components/ui/modal";
import useEmployeerRegister from "../hooks/api/useEmployeerRegister";
import {
  useDeleteEmployee,
  useEmployees,
  useUpdateEmployee,
} from "../hooks/api/useEmployees";
import { useDebounce } from "../hooks/useDebounce";
import type { IEmployee } from "../types/employee.type";
import type { IRegisterEmployeerForm } from "../types/register.employeer.form";
import { ROLE_OPTIONS } from "../types/role.options";
import { SALARY_TYPE_OPTIONS } from "../types/salary.type";
import { getApiErrorMessage } from "../utils/api-error";

const STATUS_FILTER_OPTIONS: SelectOption[] = [
  { value: "", label: "Barcha holatlar" },
  { value: "ACTIVE", label: "Faol", dotClass: "bg-emerald-500" },
  { value: "BLOCKED", label: "Bloklangan", dotClass: "bg-rose-500" },
];

const DEFAULT_FORM_VALUES: Partial<IRegisterEmployeerForm> = {
  fullName: "",
  email: "",
  phone_number: "",
  role: "DEVELOPER",
  position: "",
  specialization: "",
  hireDate: "",
  salaryType: "HYBRID",
  baseSalary: "",
  percentageRate: "",
  bio: "",
};

const Employees = () => {
  const [openFormModal, setOpenFormModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<IEmployee | null>(null);
  const [deletingEmployee, setDeletingEmployee] = useState<IEmployee | null>(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [salaryTypeFilter, setSalaryTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const debouncedSearch = useDebounce(search, 350);
  const hasActiveFilters = Boolean(
    search.trim() || roleFilter || salaryTypeFilter || statusFilter,
  );

  const resetFilters = () => {
    setSearch("");
    setRoleFilter("");
    setSalaryTypeFilter("");
    setStatusFilter("");
  };

  const {
    data: employees = [],
    isLoading,
    isFetching,
    isError,
    error,
  } = useEmployees({
    search: debouncedSearch,
    role: roleFilter,
    salaryType: salaryTypeFilter,
    status: statusFilter,
  });

  const [registerEmployee, isRegisterPending] = useEmployeerRegister();
  const updateEmployeeMutation = useUpdateEmployee();
  const deleteEmployeeMutation = useDeleteEmployee();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<IRegisterEmployeerForm>({
    defaultValues: DEFAULT_FORM_VALUES,
  });

  const isSaving = isRegisterPending || updateEmployeeMutation.isPending;

  const openCreateModal = () => {
    setEditingEmployee(null);
    reset(DEFAULT_FORM_VALUES);
    setOpenFormModal(true);
  };

  const openEditModal = (emp: IEmployee) => {
    setEditingEmployee(emp);
    reset({
      fullName: emp.fullName,
      email: emp.email ?? "",
      phone_number: emp.phone_number ?? "",
      role: emp.role,
      position: emp.position,
      specialization: emp.specialization ?? "",
      hireDate: emp.hireDate ? emp.hireDate.slice(0, 10) : "",
      salaryType: emp.salaryType,
      baseSalary: emp.baseSalary,
      percentageRate: emp.percentageRate,
      bio: emp.bio ?? "",
    });
    setOpenFormModal(true);
  };

  const closeFormModal = () => {
    setOpenFormModal(false);
    setEditingEmployee(null);
  };

  const onSubmit = async (form: IRegisterEmployeerForm) => {
    try {
      if (editingEmployee) {
        await updateEmployeeMutation.mutateAsync({
          id: editingEmployee.id,
          data: {
            fullName: form.fullName.trim(),
            email: form.email?.trim() || null,
            phone_number: form.phone_number.trim(),
            role: form.role,
            position: form.position.trim(),
            specialization: form.specialization?.trim() || null,
            ...(form.hireDate ? { hireDate: form.hireDate } : {}),
            salaryType: form.salaryType,
            ...(form.baseSalary !== "" ? { baseSalary: form.baseSalary } : {}),
            ...(form.percentageRate !== ""
              ? { percentageRate: form.percentageRate }
              : {}),
            bio: form.bio?.trim() || null,
          },
        });
        toast.success("Xodim ma'lumotlari yangilandi");
      } else {
        await registerEmployee(form);
        toast.success("Xodim yaratildi");
      }
      closeFormModal();
      reset(DEFAULT_FORM_VALUES);
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Xodimni saqlashda xatolik yuz berdi"),
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingEmployee) return;
    try {
      await deleteEmployeeMutation.mutateAsync(deletingEmployee.id);
      toast.success("Xodim o'chirildi");
      setDeletingEmployee(null);
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Xodimni o'chirishda xatolik yuz berdi"),
      );
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Xodimlar
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Xodimlar ro&apos;yxati va boshqaruvi
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition"
        >
          <Plus className="h-4 w-4" />
          Xodim qo&apos;shish
        </button>
      </div>

      {/* Qidiruv va filter paneli */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 xl:flex-row xl:items-center">
        <Input
          size="sm"
          icon={Search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ism, username, email, telefon yoki lavozim..."
          className="flex-1"
        />

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 xl:flex xl:items-center">
          <Select
            size="sm"
            icon={ShieldCheck}
            value={roleFilter}
            onChange={setRoleFilter}
            options={[{ value: "", label: "Barcha rollar" }, ...ROLE_OPTIONS]}
            className="xl:w-44"
          />

          <Select
            size="sm"
            icon={Wallet}
            value={salaryTypeFilter}
            onChange={setSalaryTypeFilter}
            options={[
              { value: "", label: "Barcha maosh turlari" },
              ...SALARY_TYPE_OPTIONS,
            ]}
            className="xl:w-48"
          />

          <Select
            size="sm"
            icon={ToggleLeft}
            value={statusFilter}
            onChange={setStatusFilter}
            options={STATUS_FILTER_OPTIONS}
            className="xl:w-40"
          />

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition sm:col-span-3 xl:col-span-1 shrink-0"
            >
              <X className="h-3.5 w-3.5" />
              Tozalash
            </button>
          )}
        </div>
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
                <th className="px-5 py-3.5">F.I.Sh / Aloqa</th>
                <th className="px-5 py-3.5">Rol</th>
                <th className="px-5 py-3.5">Lavozim / Yo&apos;nalish</th>
                <th className="px-5 py-3.5">Maosh</th>
                <th className="px-5 py-3.5">Sana</th>
                <th className="px-5 py-3.5 text-right">Amal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    <Loader size="md" label="Xodimlar yuklanmoqda..." />
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-rose-600">
                    {getApiErrorMessage(
                      error,
                      "Xodimlar ro'yxatini yuklashda xatolik yuz berdi",
                    )}
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    Xodimlar topilmadi
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-slate-900">
                          {emp.fullName}
                        </p>
                        {emp.status === "BLOCKED" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                            Bloklangan
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {emp.email || `@${emp.username}`} &bull; {emp.phone_number}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-md bg-indigo-50 px-2 py-1 font-mono text-xs font-semibold text-indigo-700">
                        {emp.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-800">{emp.position}</p>
                      <p className="text-xs text-slate-500">
                        {emp.specialization || "—"}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-800">
                        {emp.baseSalary} so&apos;m
                      </p>
                      <p className="text-xs text-slate-500">
                        {emp.salaryType} &bull; {emp.percentageRate}%
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                      {emp.hireDate ? emp.hireDate.slice(0, 10) : "—"}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(emp)}
                          title="Tahrirlash"
                          className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingEmployee(emp)}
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

      {/* Xodim yaratish / tahrirlash modali */}
      {openFormModal && (
        <ModalLayout
          title={
            editingEmployee ? "Xodimni tahrirlash" : "Yangi xodim qo'shish"
          }
          onClose={closeFormModal}
        >
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="overflow-y-auto p-6 space-y-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="employee-full-name"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  F.I.Sh (fullName)
                </label>
                <Input
                  id="employee-full-name"
                  placeholder="Azizbek Cho'riyev"
                  error={errors.fullName?.message}
                  {...register("fullName", {
                    required: "F.I.Sh kiritilishi shart",
                  })}
                />
              </div>

              <div>
                <label
                  htmlFor="employee-email"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Email
                </label>
                <Input
                  id="employee-email"
                  type="email"
                  placeholder="bekmurod@zarba.uz"
                  {...register("email")}
                />
              </div>

              <div>
                <label
                  htmlFor="employee-phone-number"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Telefon raqami (phone_number)
                </label>
                <Input
                  id="employee-phone-number"
                  type="tel"
                  autoComplete="tel"
                  placeholder="998901234567"
                  error={errors.phone_number?.message}
                  {...register("phone_number", {
                    required: "Telefon raqami kiritilishi shart",
                  })}
                />
              </div>

              <div>
                <label
                  htmlFor="employee-role"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Rol (role)
                </label>
                <Controller
                  name="role"
                  control={control}
                  render={({ field }) => (
                    <Select
                      id="employee-role"
                      value={field.value}
                      onChange={field.onChange}
                      options={ROLE_OPTIONS}
                    />
                  )}
                />
              </div>

              <div>
                <label
                  htmlFor="employee-position"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Lavozim (position)
                </label>

                <Input
                  id="employee-position"
                  placeholder="Backend"
                  error={errors.position?.message}
                  {...register("position", {
                    required: "Lavozim kiritilishi shart",
                  })}
                />
              </div>

              <div>
                <label
                  htmlFor="employee-specialization"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Mutaxassislik (specialization)
                </label>
                <Input
                  id="employee-specialization"
                  placeholder="Three.js & TypeScript"
                  {...register("specialization")}
                />
              </div>

              <div>
                <label
                  htmlFor="employee-hire-date"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Ishga kirgan sana (hireDate)
                </label>
                <Input
                  id="employee-hire-date"
                  type="date"
                  {...register("hireDate")}
                />
              </div>

              <div>
                <label
                  htmlFor="employee-salary-type"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Maosh turi (salaryType)
                </label>
                <Controller
                  name="salaryType"
                  control={control}
                  render={({ field }) => (
                    <Select
                      id="employee-salary-type"
                      value={field.value}
                      onChange={field.onChange}
                      options={SALARY_TYPE_OPTIONS}
                    />
                  )}
                />
              </div>

              <div>
                <label
                  htmlFor="employee-base-salary"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Asosiy maosh (baseSalary)
                </label>
                <Input
                  id="employee-base-salary"
                  type="number"
                  placeholder="5000000.00"
                  {...register("baseSalary")}
                />
              </div>

              <div>
                <label
                  htmlFor="employee-percentage-rate"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Foiz ulushi (percentageRate)
                </label>
                <Input
                  id="employee-percentage-rate"
                  type="number"
                  placeholder="15.00"
                  {...register("percentageRate")}
                />
              </div>

              {!editingEmployee && (
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Rasm yuklash (avatar)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    className="block w-full rounded-xl border border-slate-200 bg-white text-sm text-slate-500 file:mr-3 file:rounded-l-xl file:border-0 file:bg-indigo-50 file:px-3.5 file:py-2.5 file:text-xs file:font-semibold file:text-indigo-600 hover:file:bg-indigo-100 focus:border-indigo-600 focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="employee-bio"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Bio
              </label>
              <Textarea
                id="employee-bio"
                placeholder="4-oy tajribaga ega Fullstack dasturchi"
                {...register("bio")}
              />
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
      {deletingEmployee && (
        <ModalLayout
          title="Xodimni o'chirish"
          size="sm"
          onClose={() => setDeletingEmployee(null)}
        >
          <div className="p-6">
            <p className="text-sm text-slate-500">
              <span className="font-semibold text-slate-800">
                {deletingEmployee.fullName}
              </span>{" "}
              ismli xodimni ro&apos;yxatdan o&apos;chirishni tasdiqlaysizmi?
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingEmployee(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Bekor qilish
              </button>
              <button
                type="button"
                disabled={deleteEmployeeMutation.isPending}
                onClick={handleConfirmDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-70"
              >
                {deleteEmployeeMutation.isPending ? (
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

export default Employees;
