import { Toast } from "@base-ui/react/toast";
import { BaseUiToast } from "@/components/ui/BaseUiToast";

export type BaseUiToastViewportProps = Toast.Viewport.Props;

export function BaseUiToastViewport(props: BaseUiToastViewportProps) {
  const { toasts } = Toast.useToastManager();

  return (
    <Toast.Portal>
      <Toast.Viewport
        className="fixed top-auto right-[1rem] bottom-[1rem] z-1 mx-auto w-[calc(100vw-2rem)] sm:right-[2rem] sm:bottom-[2rem] sm:w-[22.5rem]"
        {...props}
      >
        {toasts.map((toast) => (
          <BaseUiToast key={toast.id} toast={toast} />
        ))}
      </Toast.Viewport>
    </Toast.Portal>
  );
}
