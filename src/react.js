// Dünner React-Adapter über createAppShell. react ist optionale peerDependency und wird injiziert,
// damit dieses Modul ohne installiertes react ladbar bleibt.
// Entscheidung von EOS: Factory statt `import "react"`, kleinste Lösung ohne Dependency im Repo.
import { createAppShell } from "./app-shell.js";

export function createAppShellComponent(React) {
  return function AppShell({ config, className, document }) {
    const ref = React.useRef(null);
    React.useEffect(() => {
      const shell = createAppShell(config, { container: ref.current, document });
      return () => shell.destroy();
    }, [config]);
    return React.createElement("div", { ref, className });
  };
}
