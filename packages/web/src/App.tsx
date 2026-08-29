import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Toast } from "@base-ui/react/toast";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { BaseUiButton } from "@/components/ui/BaseUiButton";
import { BaseUiInput } from "@/components/ui/BaseUiInput";
import { BaseUiTextarea } from "@/components/ui/BaseUiTextarea";
import { BaseUiToastProvider } from "@/components/ui/BaseUiToastProvider";
import { BaseUiToastViewport } from "@/components/ui/BaseUiToastViewport";
import { getText, setText } from "@/api";

const toastManager = Toast.createToastManager();

function generateRandomKey(): string {
  return Array.from({ length: 6 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
}

/** Keeps the URL and page title in sync with the key, clearing the value on key changes. */
function useKeySync(key: string, setValue: (value: string) => void): void {
  const previousKey = useRef(key);

  useEffect(() => {
    history.replaceState({}, "", `/${key}`);
    document.title = key ? `${key} - Share Text` : "Share Text";
    if (previousKey.current !== key) {
      previousKey.current = key;
      setValue("");
    }
  }, [key, setValue]);
}

/** Loads the initial key from the URL, or generates a new one. */
function useInitialValue(
  setKey: (value: string) => void,
  setValue: (value: string) => void,
  setGetting: (value: boolean) => void,
): void {
  const booted = useRef(false);

  useEffect(() => {
    if (booted.current) {
      return;
    }
    booted.current = true;

    const initialKey = location.pathname.replace("/", "");
    if (!initialKey) {
      setKey(generateRandomKey());
      return;
    }

    let cancelled = false;
    void getText(initialKey).then((result) => {
      if (cancelled) {
        return;
      }
      if (result.ok) {
        setValue(result.data);
      } else {
        toastManager.add({
          title: "Failed to get the value",
          description: result.err,
        });
      }
      setGetting(false);
    });
    return () => {
      cancelled = true;
    };
  }, [setKey, setValue, setGetting]);
}

/** Generates the QR code for the current URL. */
function useQrCode(key: string, url: string): string {
  const [qrCode, setQrCode] = useState<{ url: string; dataUrl: string } | null>(null);

  useEffect(() => {
    if (!key) {
      return;
    }

    let cancelled = false;
    void QRCode.toDataURL(url).then((result) => {
      if (!cancelled) {
        setQrCode({ url, dataUrl: result });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [key, url]);

  return qrCode?.url === url ? qrCode.dataUrl : "";
}

interface TextActions {
  handleGet: () => void;
  handleSet: () => void;
  handleCopy: () => Promise<void>;
}

function useTextActions(
  key: string,
  value: string,
  setValue: (value: string) => void,
  setGetting: (value: boolean) => void,
  setSetting: (value: boolean) => void,
): TextActions {
  async function handleGet() {
    setGetting(true);
    const result = await getText(key);
    setGetting(false);
    if (result.ok) {
      setValue(result.data);
      toastManager.add({ title: "Got the value" });
    } else {
      toastManager.add({
        title: "Failed to get the value",
        description: result.err,
      });
    }
  }

  async function handleSet() {
    setSetting(true);
    const result = await setText(key, value);
    setSetting(false);
    if (result.ok) {
      toastManager.add({ title: "Set the value" });
    } else {
      toastManager.add({
        title: "Failed to set the value",
        description: result.err,
      });
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(value);
    toastManager.add({ title: "Copied the value" });
  }

  return { handleGet, handleSet, handleCopy };
}

interface KeySectionProps {
  keyValue: string;
  busy: boolean;
  onValueChange: (value: string) => void;
  onGenerate: () => void;
}

function KeySection({ keyValue, busy, onValueChange, onGenerate }: KeySectionProps) {
  return (
    <div className="flex items-center gap-2">
      <BaseUiInput
        value={keyValue}
        onValueChange={onValueChange}
        placeholder="Key"
        aria-label="Key"
        disabled={busy}
      />
      <BaseUiButton type="button" onClick={onGenerate} disabled={busy}>
        Generate
      </BaseUiButton>
    </div>
  );
}

interface ActionsSectionProps {
  keyValue: string;
  value: string;
  getting: boolean;
  setting: boolean;
  onGet: () => void;
  onSet: () => void;
  onCopy: () => void;
}

function ActionsSection({
  keyValue,
  value,
  getting,
  setting,
  onGet,
  onSet,
  onCopy,
}: ActionsSectionProps) {
  const busy = getting || setting;
  return (
    <div className="flex items-center gap-2">
      <BaseUiButton type="button" onClick={onGet} disabled={!keyValue || busy}>
        {getting ? "Getting..." : "Get"}
      </BaseUiButton>
      <BaseUiButton type="button" onClick={onSet} disabled={!keyValue || busy}>
        {setting ? "Setting..." : "Set"}
      </BaseUiButton>
      <BaseUiButton type="button" onClick={onCopy} disabled={!value}>
        Copy
      </BaseUiButton>
    </div>
  );
}

function ShareTextFooter() {
  return (
    <footer className="flex flex-wrap items-center justify-center gap-2 pt-8 text-xs">
      <ThemeToggle />
      <span className="text-neutral-950 dark:text-white">·</span>
      <a href="https://github.com/mys1024/share-text" className="hover:underline">
        GitHub
      </a>
      <span className="text-neutral-950 dark:text-white">·</span>
      <span className="text-neutral-950 dark:text-white">MIT license</span>
      <span className="text-neutral-950 dark:text-white">·</span>
      <span className="text-neutral-950 dark:text-white">
        &copy; {new Date().getFullYear()}&nbsp;
        <a href="https://mys.1024.cab" className="hover:underline">
          mys1024
        </a>
      </span>
    </footer>
  );
}

function AppContent() {
  const [key, setKey] = useState(() => location.pathname.replace("/", ""));
  const [value, setValue] = useState("");
  const [getting, setGetting] = useState(() => Boolean(key));
  const [setting, setSetting] = useState(false);
  const url = `${location.origin}/${key}`;
  const dataUrl = useQrCode(key, url);
  const { handleGet, handleSet, handleCopy } = useTextActions(
    key,
    value,
    setValue,
    setGetting,
    setSetting,
  );

  useKeySync(key, setValue);
  useInitialValue(setKey, setValue, setGetting);

  return (
    <main className="flex min-h-screen flex-col items-center px-6 py-10 dark:bg-zinc-900">
      <div className="flex w-full max-w-2xl flex-1 flex-col items-center gap-4">
        <KeySection
          keyValue={key}
          busy={getting || setting}
          onValueChange={setKey}
          onGenerate={() => setKey(generateRandomKey())}
        />
        {key && <img src={dataUrl} alt={`QR code for ${url}`} className="h-30 w-30" />}
        <BaseUiTextarea
          value={value}
          onValueChange={setValue}
          placeholder="Value (will expire in 24 hours)"
          aria-label="Value"
        />
        <ActionsSection
          keyValue={key}
          value={value}
          getting={getting}
          setting={setting}
          onGet={handleGet}
          onSet={handleSet}
          onCopy={() => void handleCopy()}
        />
      </div>

      <ShareTextFooter />
    </main>
  );
}

function App() {
  return (
    <BaseUiToastProvider toastManager={toastManager}>
      <BaseUiToastViewport />
      <AppContent />
    </BaseUiToastProvider>
  );
}

export default App;
