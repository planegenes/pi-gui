import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { PiDesktopApi } from "../../../contracts/ipc";
import { useTranslation } from "../../i18n";
import { RefreshIcon } from "../../ui/icons";
import { useProjectEditors } from "./use-project-editors";

/**
 * Right-click menu for a pi-history row: open the folder in a detected editor,
 * in the OS file manager, or rescan the editors. It portals to the body so the
 * scrolling sidebar list cannot clip it.
 */
export function DiscoveredProjectMenu({
  api,
  label,
  openInEditor,
  onOpenFolder,
  children,
}: {
  readonly api: PiDesktopApi;
  readonly label: string;
  readonly openInEditor: (editorId: string) => Promise<unknown>;
  readonly onOpenFolder: () => Promise<unknown>;
  readonly children: ReactNode;
}) {
  const { t } = useTranslation();
  const { editors, busy, refresh } = useProjectEditors(api);
  const [anchor, setAnchor] = useState<{ readonly x: number; readonly y: number }>();
  const [error, setError] = useState<string>();
  const menuRef = useRef<HTMLDivElement | null>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!anchor || !menu) return;
    restoreFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const place = () => {
      const rect = menu.getBoundingClientRect();
      menu.style.left = `${Math.max(4, Math.min(anchor.x, window.innerWidth - rect.width - 4))}px`;
      menu.style.top = `${Math.max(4, Math.min(anchor.y, window.innerHeight - rect.height - 4))}px`;
    };
    const observer = new ResizeObserver(place);
    observer.observe(menu);
    window.addEventListener("resize", place);
    place();
    menu.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [anchor]);

  useEffect(() => {
    if (!anchor) return undefined;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) {
        setAnchor(undefined);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setAnchor(undefined);
      restoreFocus.current?.focus();
    };
    document.addEventListener("pointerdown", closeOutside, true);
    document.addEventListener("keydown", closeOnEscape, true);
    return () => {
      document.removeEventListener("pointerdown", closeOutside, true);
      document.removeEventListener("keydown", closeOnEscape, true);
    };
  }, [anchor]);

  const run = (action: () => Promise<unknown>) => {
    setError(undefined);
    void action()
      .then(() => setAnchor(undefined))
      .catch((cause: unknown) => {
        console.error("[renderer] project action failed", cause);
        setError(t("sidebar.history.actionFailed"));
      });
  };

  return (
    <>
      <div
        className="pi-history__row"
        onContextMenu={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setAnchor({ x: event.clientX, y: event.clientY });
        }}
      >
        {children}
      </div>
      {anchor
        ? createPortal(
            <div
              aria-label={label}
              className="workspace-menu pi-history__context-menu"
              ref={menuRef}
              role="menu"
              style={{ left: anchor.x, top: anchor.y }}
            >
              {editors.map((editor) => (
                <button
                  className="workspace-menu__item"
                  key={editor.id}
                  role="menuitem"
                  type="button"
                  onClick={() => run(() => openInEditor(editor.id))}
                >
                  {t("sidebar.history.openInEditor", { name: editor.label })}
                </button>
              ))}
              <button
                className="workspace-menu__item"
                role="menuitem"
                type="button"
                onClick={() => run(onOpenFolder)}
              >
                {t("sidebar.history.openFolder")}
              </button>
              <div className="workspace-menu__divider" role="separator" />
              <button
                className="workspace-menu__item"
                disabled={busy}
                role="menuitem"
                type="button"
                onClick={refresh}
              >
                <RefreshIcon />
                {busy
                  ? t("sidebar.workspace.refreshingEditors")
                  : t("sidebar.workspace.refreshEditors")}
              </button>
              {error ? (
                <p className="open-in-editor__error" role="status">
                  {error}
                </p>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
