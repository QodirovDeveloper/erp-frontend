import {
  ChevronDown,
  CircleDot,
  Layers,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { Input } from "../components/ui/Input";
import { Select, type SelectOption } from "../components/ui/Select";
import ModalLayout from "../components/ui/modal";

interface CourseModule {
  name: string;
  months: number;
}

interface Course {
  id: number;
  name: string;
  direction: string;
  /** Oylik to'lov, so'mda */
  price: number;
  lessonsPerWeek: number;
  isActive: boolean;
  modules: CourseModule[];
}

// Namuna ma'lumotlar: backendda kurs modeli hali yo'q
const COURSES: Course[] = [
  {
    id: 1,
    name: "Fullstack dasturlash",
    direction: "PROGRAMMING",
    price: 1500000,
    lessonsPerWeek: 3,
    isActive: true,
    modules: [
      { name: "HTML va CSS", months: 1 },
      { name: "JavaScript", months: 2 },
      { name: "React", months: 2 },
      { name: "Node.js", months: 2 },
      { name: "Yakuniy loyiha", months: 1 },
    ],
  },
  {
    id: 2,
    name: "Frontend dasturlash",
    direction: "PROGRAMMING",
    price: 1300000,
    lessonsPerWeek: 3,
    isActive: true,
    modules: [
      { name: "HTML va CSS", months: 1 },
      { name: "JavaScript", months: 2 },
      { name: "TypeScript", months: 1 },
      { name: "React va Next.js", months: 2 },
    ],
  },
  {
    id: 3,
    name: "Backend Python",
    direction: "PROGRAMMING",
    price: 1300000,
    lessonsPerWeek: 3,
    isActive: true,
    modules: [
      { name: "Python asoslari", months: 2 },
      { name: "PostgreSQL", months: 1 },
      { name: "Django", months: 2 },
      { name: "Yakuniy loyiha", months: 1 },
    ],
  },
  {
    id: 4,
    name: "UI/UX dizayn",
    direction: "DESIGN",
    price: 1100000,
    lessonsPerWeek: 3,
    isActive: true,
    modules: [
      { name: "Figma asoslari", months: 1 },
      { name: "UX tadqiqot", months: 1 },
      { name: "Interfeys dizayni", months: 2 },
      { name: "Portfolio", months: 1 },
    ],
  },
  {
    id: 5,
    name: "Grafik dizayn",
    direction: "DESIGN",
    price: 900000,
    lessonsPerWeek: 2,
    isActive: true,
    modules: [
      { name: "Kompozitsiya va rang", months: 1 },
      { name: "Photoshop", months: 1 },
      { name: "Illustrator", months: 1 },
      { name: "Portfolio", months: 1 },
    ],
  },
  {
    id: 6,
    name: "SMM va target reklama",
    direction: "MARKETING",
    price: 800000,
    lessonsPerWeek: 2,
    isActive: false,
    modules: [
      { name: "Kontent reja", months: 1 },
      { name: "Instagram va Telegram", months: 1 },
      { name: "Target reklama", months: 1 },
    ],
  },
];

const DIRECTION_OPTIONS: SelectOption[] = [
  { value: "PROGRAMMING", label: "Dasturlash" },
  { value: "DESIGN", label: "Dizayn" },
  { value: "MARKETING", label: "Marketing" },
];

const STATUS_OPTIONS: SelectOption[] = [
  { value: "", label: "Barcha holatlar" },
  { value: "active", label: "Faol", dotClass: "bg-emerald-500" },
  { value: "inactive", label: "Nofaol", dotClass: "bg-slate-400" },
];

const getDirectionLabel = (direction: string) =>
  DIRECTION_OPTIONS.find((o) => o.value === direction)?.label ?? direction;

// Chrome'da "uz-UZ" formati yo'q, "ru-RU" esa kerakli ko'rinishni beradi: 1 500 000
const formatPrice = (price: number) => price.toLocaleString("ru-RU");

const getDuration = (modules: CourseModule[]) =>
  modules.reduce((sum, module) => sum + module.months, 0);

// Modul qaysi oylarga to'g'ri kelishi: "1-oy" yoki "2–3-oylar"
const getPeriod = (modules: CourseModule[], index: number) => {
  const start = getDuration(modules.slice(0, index)) + 1;
  const end = start + modules[index].months - 1;
  return start === end ? `${start}-oy` : `${start}–${end}-oylar`;
};

const Courses = () => {
  const [openCreate, setOpenCreate] = useState(false);
  const [deletingCourse, setDeletingCourse] = useState<Course | null>(null);
  const [search, setSearch] = useState("");
  const [directionFilter, setDirectionFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(COURSES[0].id);

  const query = search.trim().toLowerCase();
  const courses = COURSES.filter((course) => {
    const matchesSearch = [course.name, ...course.modules.map((m) => m.name)]
      .join(" ")
      .toLowerCase()
      .includes(query);
    const matchesDirection =
      !directionFilter || course.direction === directionFilter;
    const matchesStatus =
      !statusFilter || course.isActive === (statusFilter === "active");
    return matchesSearch && matchesDirection && matchesStatus;
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Kurslar
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Yo&apos;nalishlar, o&apos;quv rejalari va narxlar
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpenCreate(true)}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition"
        >
          <Plus className="h-4 w-4" />
          Kurs qo&apos;shish
        </button>
      </div>

      {/* Qidiruv va filter paneli */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <Input
          size="sm"
          icon={Search}
          aria-label="Kurs qidirish"
          placeholder="Kurs yoki modul nomi bo'yicha qidirish..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />

        <div className="grid grid-cols-1 gap-2.5 sm:flex sm:items-center">
          <Select
            size="sm"
            icon={Layers}
            value={directionFilter}
            onChange={setDirectionFilter}
            options={[
              { value: "", label: "Barcha yo'nalishlar" },
              ...DIRECTION_OPTIONS,
            ]}
            className="sm:w-48"
          />
          <Select
            size="sm"
            icon={CircleDot}
            value={statusFilter}
            onChange={setStatusFilter}
            options={STATUS_OPTIONS}
            className="sm:w-44"
          />
        </div>
      </div>

      {courses.length > 0 ? (
        <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {courses.map((course) => {
            const isExpanded = course.id === expandedId;
            const panelId = `course-${course.id}-plan`;

            return (
              <li key={course.id}>
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  onClick={() => setExpandedId(isExpanded ? null : course.id)}
                  className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-500"
                >
                  <span className="min-w-0 flex-1 md:grid md:grid-cols-[minmax(0,1fr)_4rem_9rem_11rem] md:items-center md:gap-4">
                    <span className="block min-w-0">
                      <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span className="text-sm font-semibold text-slate-900">
                          {course.name}
                        </span>
                        {!course.isActive && (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-500/20">
                            Nofaol
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500">
                        {getDirectionLabel(course.direction)}
                      </span>
                    </span>

                    {/* Mobil ekranda bitta qatorda, md dan boshlab alohida ustunlarda */}
                    <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600 md:contents">
                      <span>{getDuration(course.modules)} oy</span>
                      <span>Haftada {course.lessonsPerWeek} dars</span>
                      <span className="md:text-right">
                        <span className="font-semibold text-slate-900">
                          {formatPrice(course.price)}
                        </span>{" "}
                        so&apos;m/oy
                      </span>
                    </span>
                  </span>

                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div
                    id={panelId}
                    className="border-t border-slate-100 bg-slate-50 px-5 pb-5 pt-3"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <h2 className="text-sm font-semibold text-slate-800">
                        O&apos;quv rejasi
                      </h2>
                      <button
                        type="button"
                        aria-label="Kursni o'chirish"
                        onClick={() => setDeletingCourse(course)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Modul kengligi uning davomiyligiga (oylar soniga) teng */}
                    <ol
                      style={{
                        gridTemplateColumns: course.modules
                          .map((module) => `minmax(0, ${module.months}fr)`)
                          .join(" "),
                      }}
                      className="mt-2 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white md:grid md:divide-x md:divide-y-0"
                    >
                      {course.modules.map((module, index) => (
                        <li
                          key={module.name}
                          className="flex items-baseline justify-between gap-4 px-3.5 py-3 md:block"
                        >
                          <p className="text-sm font-medium text-slate-900">
                            {module.name}
                          </p>
                          <p className="shrink-0 text-xs text-indigo-600 md:mt-0.5">
                            {getPeriod(course.modules, index)}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 text-center">
          <p className="text-sm font-semibold text-slate-800">
            Bunday kurs topilmadi
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setDirectionFilter("");
              setStatusFilter("");
            }}
            className="mt-3 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Filterni tozalash
          </button>
        </div>
      )}

      {openCreate && <CreateCourseModal onClose={() => setOpenCreate(false)} />}

      {/* O'chirishni tasdiqlash modali */}
      {deletingCourse && (
        <ModalLayout
          title="Kursni o'chirish"
          size="sm"
          onClose={() => setDeletingCourse(null)}
        >
          <div className="p-6">
            <p className="text-sm text-slate-500">
              <span className="font-semibold text-slate-800">
                {deletingCourse.name}
              </span>{" "}
              kursi ro&apos;yxatdan o&apos;chirilsinmi?
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingCourse(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Bekor qilish
              </button>
              <button
                type="button"
                onClick={() => setDeletingCourse(null)}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500"
              >
                O&apos;chirish
              </button>
            </div>
          </div>
        </ModalLayout>
      )}
    </div>
  );
};

/** Kurs yaratish modali: yopilganda ichidagi state ham tozalanadi */
const CreateCourseModal = ({ onClose }: { onClose: () => void }) => {
  const [direction, setDirection] = useState("PROGRAMMING");
  const [modules, setModules] = useState([{ id: 1, name: "", months: 1 }]);

  const addModule = () => {
    const nextId = Math.max(...modules.map((m) => m.id)) + 1;
    setModules([...modules, { id: nextId, name: "", months: 1 }]);
  };

  const updateModule = (id: number, changes: Partial<CourseModule>) => {
    setModules(modules.map((m) => (m.id === id ? { ...m, ...changes } : m)));
  };

  return (
    <ModalLayout title="Yangi kurs qo'shish" size="md" onClose={onClose}>
      {/* Hozircha faqat dizayn: "Saqlash" modalni yopadi, API keyin ulanadi */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onClose();
        }}
        className="overflow-y-auto p-6 space-y-4"
      >
        <div>
          <label
            htmlFor="course-form-name"
            className="mb-1 block text-xs font-semibold text-slate-700"
          >
            Kurs nomi
          </label>
          <Input
            id="course-form-name"
            name="name"
            required
            placeholder="Fullstack dasturlash"
          />
        </div>

        <div>
          <label
            htmlFor="course-form-direction"
            className="mb-1 block text-xs font-semibold text-slate-700"
          >
            Yo&apos;nalish
          </label>
          <Select
            id="course-form-direction"
            name="direction"
            value={direction}
            onChange={setDirection}
            options={DIRECTION_OPTIONS}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="course-form-price"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Oylik to&apos;lov (so&apos;m)
            </label>
            <Input
              id="course-form-price"
              name="price"
              type="number"
              min={0}
              required
              placeholder="1500000"
            />
          </div>
          <div>
            <label
              htmlFor="course-form-lessons"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Haftadagi darslar
            </label>
            <Input
              id="course-form-lessons"
              name="lessonsPerWeek"
              type="number"
              min={1}
              max={7}
              required
              defaultValue={3}
            />
          </div>
        </div>

        <fieldset>
          <legend className="text-xs font-semibold text-slate-700">
            O&apos;quv rejasi
          </legend>
          <p className="mt-0.5 text-xs text-slate-500">
            Modullarni o&apos;qitish tartibida kiriting. Jami davomiyligi:{" "}
            {getDuration(modules)} oy
          </p>

          <div className="mt-2.5 space-y-2.5">
            {modules.map((module, index) => (
              <div key={module.id} className="flex items-center gap-2">
                <Input
                  aria-label={`${index + 1}-modul nomi`}
                  placeholder="Modul nomi"
                  required
                  value={module.name}
                  onChange={(e) =>
                    updateModule(module.id, { name: e.target.value })
                  }
                  className="min-w-0 flex-1"
                />
                <Input
                  aria-label={`${index + 1}-modul davomiyligi, oy`}
                  type="number"
                  min={1}
                  required
                  value={module.months || ""}
                  onChange={(e) =>
                    updateModule(module.id, { months: Number(e.target.value) })
                  }
                  className="w-18 shrink-0"
                />
                <span className="text-sm text-slate-500">oy</span>
                <button
                  type="button"
                  aria-label={`${index + 1}-modulni olib tashlash`}
                  disabled={modules.length === 1}
                  onClick={() =>
                    setModules(modules.filter((m) => m.id !== module.id))
                  }
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:pointer-events-none disabled:opacity-40"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addModule}
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg py-1 text-sm font-semibold text-indigo-600 hover:text-indigo-500"
          >
            <Plus className="h-4 w-4" />
            Modul qo&apos;shish
          </button>
        </fieldset>

        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked
            className="h-4 w-4 accent-indigo-600"
          />
          Kurs faol
        </label>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Bekor qilish
          </button>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Saqlash
          </button>
        </div>
      </form>
    </ModalLayout>
  );
};

export default Courses;
