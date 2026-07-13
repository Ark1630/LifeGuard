const { spawn } = require('child_process');
const path = require('path');

// Use local Node and npm
const nodePath = path.join(__dirname, '.node', 'node.exe');
const npmPath = path.join(__dirname, '.node', 'node_modules', 'npm', 'bin', 'npm-cli.js');

console.log('====================================================');
console.log(' Starting LifeGuard AI System (Backend & Frontend)...');
console.log('====================================================\n');

// Start Express Backend
const backend = spawn(nodePath, ['server.js'], {
  cwd: path.join(__dirname, 'server'),
  stdio: 'inherit',
  shell: true
});

// Start Vite Client
const frontend = spawn(nodePath, [npmPath, 'run', 'dev'], {
  cwd: path.join(__dirname, 'client'),
  stdio: 'inherit',
  shell: true
});

// Handle graceful shutdown
const cleanup = () => {
  console.log('\nShutting down servers...');
  backend.kill();
  frontend.kill();
  process.exit();
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
