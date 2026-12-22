import { useCallback, useEffect, useState } from "react";
import type { DesktopEditorDescriptor } from "../../../contracts/editors";
import type { PiDesktopApi } from "../../../contracts/ipc";

/** Editors main can actually launch on this machine, plus an explicit rescan. */
export function useProjectEditors(api: PiDesktopApi): {
  readonly editors: readonly DesktopEditorDescriptor[];
  readonly busy: boolean;
  readonly refresh: () => void;
} {
  const [editors, setEditors] = useState<readonly DesktopEditorDescriptor[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void api
      .listEditors()
      .then((list) => {
        if (!cancelled) setEditors(list.editors);
      })
      .catch((cause: unknown) => {
        console.error("[renderer] listEditors failed", cause);
      });
    return () => {
      cancelled = true;
    };
  }, [api]);

  const refresh = useCallback(() => {
    setBusy(true);
    void api
      .listEditors(true)
      .then((list) => setEditors(list.editors))
      .catch((cause: unknown) => {
        console.error("[renderer] editor rescan failed", cause);
      })
      .finally(() => setBusy(false));
  }, [api]);

  return { editors, busy, refresh };
}
