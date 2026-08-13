import { Input } from "@base-ui/react/input";

export type BaseUiInputProps = Input.Props;

export function BaseUiInput(props: BaseUiInputProps) {
  return (
    <Input
      className="h-8 w-40 border border-neutral-950 bg-white px-2 text-sm font-normal text-neutral-950 placeholder:text-neutral-500 focus:outline-2 focus:-outline-offset-1 focus:outline-neutral-950 dark:border-white dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-400 dark:focus:outline-white any-pointer-coarse:text-base"
      {...props}
    />
  );
}
