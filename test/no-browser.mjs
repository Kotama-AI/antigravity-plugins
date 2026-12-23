// Preloaded by signin.test.mjs so mcp-remote does not open a real browser.
import childProcess from "node:child_process";
import { syncBuiltinESMExports } from "node:module";

const real = childProcess.spawn;
childProcess.spawn = (command, ...rest) =>
  /powershell|xdg-open|^open$|^gio$|browser/i.test(String(command))
    ? real(process.execPath, ["-e", ""], { stdio: "ignore", env: {} })
    : real(command, ...rest);
syncBuiltinESMExports();
