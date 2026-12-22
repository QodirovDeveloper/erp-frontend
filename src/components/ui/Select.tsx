import { Check, ChevronDown, type LucideIcon } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  /** Tailwind rang klassi, masalan: "bg-emerald-500" */
  dotClass?: string;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  icon?: LucideIcon;
  size?: "sm" | "md";
  id?: string;
  name?: string;
  className?: string;
  disabled?: boolean;
}

const PANEL_MAX_HEIGHT = 288;
const PANEL_GAP = 6;

/**
 * Panel modal kabi `overflow-hidden` konteynerlarda kesilib qolmasligi uchun
 * body'ga portal qilinadi va `fixed` bilan trigger yoniga joylashtiriladi.
 * Pastda joy yetmasa, panel tepaga ochiladi.
 */
const getPanelStyle = (trigger: HTMLElement): CSSProperties => {
  const rect = trigger.getBoundingClientRect();
  const spaceBelow = window.innerHeight - rect.bottom;
  const openUp =
    spaceBelow < PANEL_MAX_HEIGHT + PANEL_GAP && rect.top > spaceBelow;

  return {
    left: rect.left,
    minWidth: Math.max(rect.width, 200),
    maxHeight: PANEL_MAX_HEIGHT,
    ...(openUp
      ? {
          bottom: window.innerHeight - rect.top + PANEL_GAP,
          transformOrigin: "bottom",
        }
      : { top: rect.bottom + PANEL_GAP, transformOrigin: "top" }),
  };
};

export const Select = ({
  value,
  onChange,
  options,
  placeholder = "Tanlang",
  icon: Icon,
  size = "md",
  id,
  name,
  className = "",
  disabled = false,
}: SelectProps) => {
  const generatedId = useId();
  const triggerId = id ?? `select-${generatedId}`;
  const listboxId = `${triggerId}-listbox`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLUListElement>(null);

  // null — panel yopiq, aks holda panelning joylashuvi
  const [panelStyle, setPanelStyle] = useState<CSSProperties | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const open = panelStyle !== null;

  const selected = options.find((o) => o.value === value);

  const openMenu = () => {
    if (!triggerRef.current) return;
    setActiveIndex(selected ? options.indexOf(selected) : 0);
    setPanelStyle(getPanelStyle(triggerRef.current));
  };

  const closeMenu = (focusTrigger = false) => {
    setPanelStyle(null);
    if (focusTrigger) triggerRef.current?.focus();
  };

  const selectOption = (option: SelectOption) => {
    onChange(option.value);
    closeMenu(true);
  };

  // Panel ochiq paytda: scroll/resize'da joyini yangilash, tashqariga bosilsa yopish
  useEffect(() => {
    if (!open) return;

    const reposition = () => {
      if (triggerRef.current) setPanelStyle(getPanelStyle(triggerRef.current));
    };
    const closeOnOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !panelRef.current?.contains(target)
      ) {
        setPanelStyle(null);
      }
    };

    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
      document.removeEventListener("mousedown", closeOnOutsideClick);
    };
  }, [open]);

  // Faol variantni ko'rinadigan joyga scroll qilish
  useEffect(() => {
    if (open) {
      panelRef.current?.children[activeIndex]?.scrollIntoView({
        block: "nearest",
      });
    }
  }, [open, activeIndex]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    const last = options.length - 1;
    switch (e.key) {
      case "ArrowDown":
        setActiveIndex((i) => (i >= last ? 0 : i + 1));
        break;
      case "ArrowUp":
        setActiveIndex((i) => (i <= 0 ? last : i - 1));
        break;
      case "Home":
        setActiveIndex(0);
        break;
      case "End":
        setActiveIndex(last);
        break;
      case "Enter":
      case " ":
        if (options[activeIndex]) selectOption(options[activeIndex]);
        break;
      case "Escape":
        closeMenu(true);
        break;
      case "Tab":
        // Fokus keyingi elementga o'tishi kerak, shuning uchun preventDefault yo'q
        closeMenu();
        return;
      default:
        return;
    }
    e.preventDefault();
  };

  const sizeClass =
    size === "sm"
      ? "py-2 pl-3 pr-2.5 text-xs font-medium"
      : "py-2.5 pl-3.5 pr-3 text-sm";

  return (
    <>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={
          open ? `${listboxId}-option-${activeIndex}` : undefined
        }
        disabled={disabled}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={handleKeyDown}
        className={`group flex w-full items-center gap-2 rounded-xl border bg-white text-left shadow-xs transition duration-150 focus:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${sizeClass} ${
          open
            ? "border-indigo-500 ring-4 ring-indigo-500/10"
            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/60 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/10"
        } ${className}`}
      >
        {Icon && (
          <Icon
            className={`h-4 w-4 shrink-0 transition-colors ${
              open || selected ? "text-indigo-500" : "text-slate-400"
            }`}
          />
        )}
        {selected?.dotClass && (
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${selected.dotClass}`}
          />
        )}
        <span
          className={`flex-1 truncate ${
            selected ? "text-slate-900" : "text-slate-400"
          }`}
        >
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 group-hover:text-slate-600 ${
            open ? "rotate-180 text-indigo-500" : ""
          }`}
        />
      </button>

      {name && <input type="hidden" name={name} value={value} />}

      {panelStyle &&
        createPortal(
          <ul
            ref={panelRef}
            id={listboxId}
            role="listbox"
            aria-labelledby={triggerId}
            style={panelStyle}
            className="fixed z-[100] overflow-y-auto rounded-xl border border-slate-200/80 bg-white/95 p-1.5 shadow-xl shadow-slate-900/10 ring-1 ring-slate-900/5 backdrop-blur-md animate-[select-in_140ms_ease-out]"
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              return (
                <li
                  key={option.value || "__empty"}
                  id={`${listboxId}-option-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => selectOption(option)}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                    index === activeIndex ? "bg-slate-100/80" : ""
                  } ${isSelected ? "text-indigo-700" : "text-slate-700"}`}
                >
                  {option.dotClass && (
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${option.dotClass}`}
                    />
                  )}
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block truncate ${
                        isSelected ? "font-semibold" : "font-medium"
                      }`}
                    >
                      {option.label}
                    </span>
                    {option.description && (
                      <span className="block truncate text-xs font-normal text-slate-500">
                        {option.description}
                      </span>
                    )}
                  </span>
                  <Check
                    className={`h-4 w-4 shrink-0 text-indigo-600 transition-opacity ${
                      isSelected ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </li>
              );
            })}
          </ul>,
          document.body,
        )}
    </>
  );
};

export default Select;
