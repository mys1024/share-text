import { Toggle } from "@base-ui/react/toggle";

export type BaseUiToggleProps = Toggle.Props;

export function BaseUiToggle(props: BaseUiToggleProps) {
  return (
    <Toggle
      className="flex size-8 items-center justify-center border-none rounded-none bg-transparent text-neutral-950 select-none hover:not-data-disabled:bg-neutral-100 active:not-data-disabled:bg-neutral-200 data-pressed:text-neutral-950 focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-neutral-950 dark:text-white dark:hover:not-data-disabled:bg-neutral-800 dark:active:not-data-disabled:bg-neutral-700 dark:data-pressed:text-white dark:focus-visible:outline-white"
      {...props}
    />
  );
}
