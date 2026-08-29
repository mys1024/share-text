import { Toast } from "@base-ui/react/toast";

export type BaseUiToastProviderProps = Toast.Provider.Props;

export function BaseUiToastProvider(props: BaseUiToastProviderProps) {
  return <Toast.Provider {...props} />;
}
