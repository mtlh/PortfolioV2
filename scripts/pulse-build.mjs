// Pulse spawns command actions without a shell, so `npm` cannot be launched
// directly on Windows (it is a .cmd shim Node refuses to spawn shell-less).
// This launcher runs the real `npm run build` through a platform shell and
// forwards its exit code, so the timed build is exactly the package script.
import { spawn } from 'node:child_process';

const child = spawn('npm', ['run', 'build'], { shell: true, stdio: 'inherit' });

child.on('error', (error) => {
  console.error(error);
  process.exitCode = 2;
});

child.on('close', (code) => {
  process.exitCode = code ?? 2;
});
