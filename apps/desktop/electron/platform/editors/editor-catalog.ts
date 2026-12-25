/**
 * Editors pi-gui knows how to open a checkout in, with the per-platform facts
 * each probe needs. Detection lives in `detect-editors.ts`; this file is data.
 */

export type WindowsInstallRoot =
  "localAppData" | "programFiles" | "programFilesX86" | "userProfile";

export interface WindowsEditorInstall {
  /** Environment root the directory is relative to. */
  readonly root: WindowsInstallRoot;
  /** Directory under that root. */
  readonly directory: string;
  /** Executable inside that directory. */
  readonly executable: string;
}

export interface EditorDefinition {
  readonly id: string;
  readonly label: string;
  /** Compact name for the topbar button, where the full label does not fit. */
  readonly shortLabel: string;
  /** macOS application name without the `.app` suffix. */
  readonly macAppName?: string;
  /** Executable names resolved on the POSIX `PATH`. */
  readonly posixCommands?: readonly string[];
  /** Executable base names resolved as `<name>.exe` on the Windows `PATH`. */
  readonly windowsCommands?: readonly string[];
  /** Executable at the parent of a PATH `bin` directory (VS Code install layout). */
  readonly windowsPathRootExecutable?: string;
  readonly windowsInstalls?: readonly WindowsEditorInstall[];
  /** JetBrains Toolbox products have versioned install directories. */
  /** JetBrains Toolbox product folder, when the install uses versioned builds. */
  readonly windowsToolboxProduct?: string;
  /** JetBrains Toolbox executable inside the product's `bin` folder. */
  readonly windowsToolboxExecutable?: string;
  /** Linux `.desktop` file names, in GLib application-id form. */
  readonly linuxDesktopIds?: readonly string[];
}

/**
 * Order is the menu order. The main button targets the OS default handler when
 * one is detected, the user's last pick after that, and otherwise the first
 * detected entry.
 *
 * An entry's platform fields are the platforms it is detected on. A missing
 * field means the editor has no reliable executable path there, so it is
 * intentionally not offered on that platform rather than silently forgotten.
 */
export const EDITOR_CATALOG: readonly EditorDefinition[] = [
  {
    id: "vscode",
    label: "Visual Studio Code",
    shortLabel: "vscode",
    macAppName: "Visual Studio Code",
    posixCommands: ["code"],
    windowsCommands: ["code"],
    windowsPathRootExecutable: "Code.exe",
    windowsInstalls: [
      { root: "localAppData", directory: "Programs\\Microsoft VS Code", executable: "Code.exe" },
      { root: "programFiles", directory: "Microsoft VS Code", executable: "Code.exe" },
      {
        root: "userProfile",
        directory: "AppData\\Local\\Programs\\Microsoft VS Code",
        executable: "Code.exe",
      },
    ],
    linuxDesktopIds: [
      "code.desktop",
      "com.microsoft.VSCode.desktop",
      "com.visualstudio.code.desktop",
      "code_code.desktop",
    ],
  },
  {
    id: "cursor",
    label: "Cursor",
    shortLabel: "Cursor",
    macAppName: "Cursor",
    posixCommands: ["cursor"],
    windowsCommands: ["cursor"],
    windowsInstalls: [
      { root: "localAppData", directory: "Programs\\cursor", executable: "Cursor.exe" },
    ],
    linuxDesktopIds: ["cursor.desktop", "com.cursor.Cursor.desktop"],
  },
  {
    id: "zed",
    label: "Zed",
    shortLabel: "Zed",
    macAppName: "Zed",
    posixCommands: ["zed"],
    linuxDesktopIds: ["dev.zed.Zed.desktop"],
  },
  {
    id: "windsurf",
    label: "Windsurf",
    shortLabel: "Windsurf",
    macAppName: "Windsurf",
    posixCommands: ["windsurf"],
    windowsCommands: ["windsurf"],
    windowsInstalls: [
      { root: "localAppData", directory: "Programs\\Windsurf", executable: "Windsurf.exe" },
    ],
    linuxDesktopIds: ["windsurf.desktop"],
  },
  {
    id: "vscode-insiders",
    label: "Visual Studio Code Insiders",
    shortLabel: "vscode insiders",
    macAppName: "Visual Studio Code - Insiders",
    posixCommands: ["code-insiders"],
    windowsCommands: ["code-insiders"],
    windowsPathRootExecutable: "Code - Insiders.exe",
    windowsInstalls: [
      {
        root: "localAppData",
        directory: "Programs\\Microsoft VS Code Insiders",
        executable: "Code - Insiders.exe",
      },
      {
        root: "userProfile",
        directory: "AppData\\Local\\Programs\\Microsoft VS Code Insiders",
        executable: "Code - Insiders.exe",
      },
    ],
    linuxDesktopIds: ["code-insiders.desktop"],
  },
  {
    id: "sublime",
    label: "Sublime Text",
    shortLabel: "Sublime",
    macAppName: "Sublime Text",
    posixCommands: ["subl"],
    windowsInstalls: [
      { root: "programFiles", directory: "Sublime Text", executable: "sublime_text.exe" },
      { root: "programFiles", directory: "Sublime Text 3", executable: "sublime_text.exe" },
    ],
    linuxDesktopIds: ["sublime_text.desktop"],
  },
  {
    id: "webstorm",
    label: "WebStorm",
    shortLabel: "WebStorm",
    macAppName: "WebStorm",
    posixCommands: ["webstorm"],
    windowsInstalls: [
      { root: "localAppData", directory: "Programs\\WebStorm", executable: "bin\\webstorm64.exe" },
      { root: "programFiles", directory: "JetBrains\\WebStorm", executable: "bin\\webstorm64.exe" },
    ],
    windowsToolboxProduct: "WebStorm",
    windowsToolboxExecutable: "webstorm64.exe",
    linuxDesktopIds: ["jetbrains-webstorm.desktop"],
  },
  {
    id: "intellij",
    label: "IntelliJ IDEA",
    shortLabel: "IntelliJ",
    macAppName: "IntelliJ IDEA",
    posixCommands: ["idea"],
    windowsInstalls: [
      { root: "localAppData", directory: "Programs\\IntelliJ IDEA", executable: "bin\\idea64.exe" },
      {
        root: "programFiles",
        directory: "JetBrains\\IntelliJ IDEA",
        executable: "bin\\idea64.exe",
      },
    ],
    windowsToolboxProduct: "IDEA",
    windowsToolboxExecutable: "idea64.exe",
    linuxDesktopIds: ["jetbrains-idea.desktop", "jetbrains-idea-ce.desktop"],
  },
  {
    id: "pycharm",
    label: "PyCharm",
    shortLabel: "PyCharm",
    macAppName: "PyCharm",
    posixCommands: ["pycharm"],
    windowsInstalls: [
      { root: "localAppData", directory: "Programs\\PyCharm", executable: "bin\\pycharm64.exe" },
      { root: "programFiles", directory: "JetBrains\\PyCharm", executable: "bin\\pycharm64.exe" },
    ],
    windowsToolboxProduct: "PyCharm",
    windowsToolboxExecutable: "pycharm64.exe",
    linuxDesktopIds: ["jetbrains-pycharm.desktop", "jetbrains-pycharm-ce.desktop"],
  },
  {
    id: "clion",
    label: "CLion",
    shortLabel: "CLion",
    macAppName: "CLion",
    posixCommands: ["clion"],
    windowsInstalls: [
      { root: "localAppData", directory: "Programs\\CLion", executable: "bin\\clion64.exe" },
    ],
    windowsToolboxProduct: "CLion",
    windowsToolboxExecutable: "clion64.exe",
    linuxDesktopIds: ["jetbrains-clion.desktop"],
  },
  {
    id: "goland",
    label: "GoLand",
    shortLabel: "GoLand",
    macAppName: "GoLand",
    posixCommands: ["goland"],
    windowsInstalls: [
      { root: "localAppData", directory: "Programs\\GoLand", executable: "bin\\goland64.exe" },
      { root: "programFiles", directory: "JetBrains\\GoLand", executable: "bin\\goland64.exe" },
    ],
    windowsToolboxProduct: "GoLand",
    windowsToolboxExecutable: "goland64.exe",
    linuxDesktopIds: ["jetbrains-goland.desktop"],
  },
  {
    id: "phpstorm",
    label: "PhpStorm",
    shortLabel: "PhpStorm",
    macAppName: "PhpStorm",
    posixCommands: ["phpstorm"],
    windowsInstalls: [
      { root: "localAppData", directory: "Programs\\PhpStorm", executable: "bin\\phpstorm64.exe" },
      { root: "programFiles", directory: "JetBrains\\PhpStorm", executable: "bin\\phpstorm64.exe" },
    ],
    windowsToolboxProduct: "PhpStorm",
    windowsToolboxExecutable: "phpstorm64.exe",
    linuxDesktopIds: ["jetbrains-phpstorm.desktop"],
  },
  {
    id: "rider",
    label: "Rider",
    shortLabel: "Rider",
    macAppName: "Rider",
    posixCommands: ["rider"],
    windowsInstalls: [
      { root: "localAppData", directory: "Programs\\Rider", executable: "bin\\rider64.exe" },
      { root: "programFiles", directory: "JetBrains\\Rider", executable: "bin\\rider64.exe" },
    ],
    windowsToolboxProduct: "Rider",
    windowsToolboxExecutable: "rider64.exe",
    linuxDesktopIds: ["jetbrains-rider.desktop"],
  },
  {
    id: "rubymine",
    label: "RubyMine",
    shortLabel: "RubyMine",
    macAppName: "RubyMine",
    posixCommands: ["rubymine"],
    windowsInstalls: [
      { root: "localAppData", directory: "Programs\\RubyMine", executable: "bin\\rubymine64.exe" },
      { root: "programFiles", directory: "JetBrains\\RubyMine", executable: "bin\\rubymine64.exe" },
    ],
    windowsToolboxProduct: "RubyMine",
    windowsToolboxExecutable: "rubymine64.exe",
    linuxDesktopIds: ["jetbrains-rubymine.desktop"],
  },
  {
    id: "datagrip",
    label: "DataGrip",
    shortLabel: "DataGrip",
    macAppName: "DataGrip",
    posixCommands: ["datagrip"],
    windowsInstalls: [
      { root: "localAppData", directory: "Programs\\DataGrip", executable: "bin\\datagrip64.exe" },
      { root: "programFiles", directory: "JetBrains\\DataGrip", executable: "bin\\datagrip64.exe" },
    ],
    windowsToolboxProduct: "DataGrip",
    windowsToolboxExecutable: "datagrip64.exe",
    linuxDesktopIds: ["jetbrains-datagrip.desktop"],
  },
  {
    id: "rustrover",
    label: "RustRover",
    shortLabel: "RustRover",
    macAppName: "RustRover",
    posixCommands: ["rustrover"],
    windowsInstalls: [
      {
        root: "localAppData",
        directory: "Programs\\RustRover",
        executable: "bin\\rustrover64.exe",
      },
      {
        root: "programFiles",
        directory: "JetBrains\\RustRover",
        executable: "bin\\rustrover64.exe",
      },
    ],
    windowsToolboxProduct: "RustRover",
    windowsToolboxExecutable: "rustrover64.exe",
    linuxDesktopIds: ["jetbrains-rustrover.desktop"],
  },
  {
    id: "android-studio",
    label: "Android Studio",
    shortLabel: "Android Studio",
    macAppName: "Android Studio",
    posixCommands: ["studio"],
    windowsInstalls: [
      {
        root: "localAppData",
        directory: "Programs\\Android Studio",
        executable: "bin\\studio64.exe",
      },
      {
        root: "programFiles",
        directory: "Android\\Android Studio",
        executable: "bin\\studio64.exe",
      },
    ],
    linuxDesktopIds: ["android-studio.desktop", "android-studio_android-studio.desktop"],
  },
  {
    id: "xcode",
    label: "Xcode",
    shortLabel: "Xcode",
    macAppName: "Xcode",
  },
];
