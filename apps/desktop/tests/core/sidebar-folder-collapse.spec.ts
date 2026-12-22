import { expect, test, type Page } from "@playwright/test";
import {
  chooseThreadGrouping,
  createSessionViaIpc,
  getDesktopState,
  launchDesktop,
  makeUserDataDir,
  makeWorkspace,
  waitForWorkspaceByPath,
} from "../helpers/electron-app";

/** The stored override for one group: `false` expanded, `undefined` folded. */
async function foldEntry(window: Page, workspaceId: string): Promise<boolean | undefined> {
  return (await getDesktopState(window)).collapsedWorkspaces[workspaceId];
}

test("folds a folder group from its row and keeps it folded across restart", async () => {
  test.setTimeout(120_000);
  const userDataDir = await makeUserDataDir();
  const alphaPath = await makeWorkspace("collapse-alpha");
  const betaPath = await makeWorkspace("collapse-beta");
  const emptyPath = await makeWorkspace("collapse-empty");
  const firstRun = await launchDesktop(userDataDir, {
    initialWorkspaces: [alphaPath, betaPath, emptyPath],
    testMode: "background",
  });

  let workspaceId = "";
  try {
    const window = await firstRun.firstWindow();
    const alpha = await waitForWorkspaceByPath(window, alphaPath);
    await waitForWorkspaceByPath(window, betaPath);
    workspaceId = alpha.id;
    await createSessionViaIpc(window, alphaPath, "Alpha planning");
    await createSessionViaIpc(window, betaPath, "Beta planning");
    await chooseThreadGrouping(window, "workspace");

    const group = window.locator(`.workspace-group[data-workspace-id="${workspaceId}"]`);
    const folderRow = group.locator(".workspace-row__select");
    // Selecting a session (which is what creating one does) reveals its folder,
    // so the group is open now and only an explicit fold closes it again.
    await expect(folderRow).toHaveAttribute("aria-expanded", "true");
    await folderRow.click();
    await expect(folderRow).toHaveAttribute("aria-expanded", "false");
    await expect(group.locator(".session-row")).toHaveCount(0);
    await expect.poll(() => foldEntry(window, workspaceId)).toBeUndefined();
    const selectedBefore = (await getDesktopState(window)).selectedSessionId;

    // Expanding records an explicit override; it never changes the selection.
    await folderRow.click();
    await expect(folderRow).toHaveAttribute("aria-expanded", "true");
    await expect(group.locator(".session-row__title")).toHaveText(["Alpha planning"]);
    await expect.poll(() => foldEntry(window, workspaceId)).toBe(false);
    expect((await getDesktopState(window)).selectedSessionId).toBe(selectedBefore);

    // Folding again drops the override: a group without an entry is folded.
    await folderRow.click();
    await expect(folderRow).toHaveAttribute("aria-expanded", "false");
    await expect(group.locator(".session-row")).toHaveCount(0);
    await expect.poll(() => foldEntry(window, workspaceId)).toBeUndefined();

    // A folder with no threads has nothing to fold, so its row still selects it.
    const empty = await waitForWorkspaceByPath(window, emptyPath);
    const emptyRow = window.locator(
      `.workspace-group[data-workspace-id="${empty.id}"] .workspace-row__select`,
    );
    await expect(emptyRow).not.toHaveAttribute("aria-expanded", /.*/);
    await emptyRow.click();
    await expect
      .poll(async () => (await getDesktopState(window)).selectedWorkspaceId)
      .toBe(empty.id);
  } finally {
    await firstRun.close();
  }

  const secondRun = await launchDesktop(userDataDir, { testMode: "background" });
  try {
    const window = await secondRun.firstWindow();
    await waitForWorkspaceByPath(window, alphaPath);
    const group = window.locator(`.workspace-group[data-workspace-id="${workspaceId}"]`);
    const folderRow = group.locator(".workspace-row__select");
    // The fold survived the restart: still folded, still no rows.
    await expect(folderRow).toHaveAttribute("aria-expanded", "false");
    await expect(group.locator(".session-row")).toHaveCount(0);

    await folderRow.click();
    await expect(folderRow).toHaveAttribute("aria-expanded", "true");
    await expect(group.locator(".session-row__title")).toHaveText(["Alpha planning"]);
    await expect.poll(() => foldEntry(window, workspaceId)).toBe(false);

    // Starting a thread in a folded folder opens it so the new row stays in view.
    await folderRow.click();
    await expect(folderRow).toHaveAttribute("aria-expanded", "false");
    await group.getByRole("button", { name: /^New thread in / }).click();
    await expect(folderRow).toHaveAttribute("aria-expanded", "true");
    await expect.poll(() => foldEntry(window, workspaceId)).toBe(false);

    // A folded folder that has since lost all its threads still opens on "+".
    await folderRow.click();
    await expect.poll(() => foldEntry(window, workspaceId)).toBeUndefined();
    const alphaThread = (await getDesktopState(window)).workspaces
      .find((workspace) => workspace.id === workspaceId)
      ?.sessions.find((session) => session.title === "Alpha planning");
    expect(alphaThread).toBeDefined();
    await window.evaluate(
      async (target) => {
        await (
          window as unknown as {
            piApp: {
              archiveSession(t: { workspaceId: string; sessionId: string }): Promise<unknown>;
            };
          }
        ).piApp.archiveSession(target);
      },
      { workspaceId, sessionId: alphaThread!.id },
    );
    await expect(folderRow).not.toHaveAttribute("aria-expanded", /.*/);
    await group.getByRole("button", { name: /^New thread in / }).click();
    await expect.poll(() => foldEntry(window, workspaceId)).toBe(false);
  } finally {
    await secondRun.close();
  }
});
