import { BaseUiToggle } from "@/components/ui/BaseUiToggle";
import { useTheme } from "@/stores/theme";
import DarkMode from "~icons/material-symbols/dark-mode";
import LightMode from "~icons/material-symbols/light-mode";

export function ThemeToggle() {
  const { isDark, setTheme } = useTheme();
  const Icon = isDark ? DarkMode : LightMode;

  function handlePressedChange(isPressed: boolean) {
    setTheme(isPressed ? "dark" : "light");
  }

  return (
    <BaseUiToggle
      pressed={isDark}
      onPressedChange={handlePressedChange}
      aria-label={isDark ? "Dark Mode" : "Light Mode"}
      title={isDark ? "Dark Mode" : "Light Mode"}
      className="flex size-4 items-center justify-center border-none rounded-none bg-transparent text-neutral-950 select-none hover:not-data-disabled:bg-neutral-100 active:not-data-disabled:bg-neutral-200 data-pressed:text-neutral-950 focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-neutral-950 dark:text-white dark:hover:not-data-disabled:bg-neutral-800 dark:active:not-data-disabled:bg-neutral-700 dark:data-pressed:text-white dark:focus-visible:outline-white"
    >
      <Icon className="size-3.5" />
    </BaseUiToggle>
  );
}
