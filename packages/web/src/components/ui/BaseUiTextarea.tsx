import { Input } from "@base-ui/react/input";

export type BaseUiTextareaProps = Input.Props;

export function BaseUiTextarea(props: BaseUiTextareaProps) {
  return (
    <Input
      render={<textarea />}
      className="h-72 w-full resize-y border border-neutral-950 bg-white px-2 py-2 text-sm font-normal text-neutral-950 placeholder:text-neutral-500 focus:outline-2 focus:-outline-offset-1 focus:outline-neutral-950 dark:border-white dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-400 dark:focus:outline-white any-pointer-coarse:text-base"
      {...props}
    />
  );
}
