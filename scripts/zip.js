const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

const rootDir = path.resolve(__dirname, '..');
const outputDir = path.join(rootDir, 'dist');
const outputFile = path.join(outputDir, 'focusgram.zip');

const excludeDirs = ['node_modules', 'dist', '.git', '.github', 'scripts'];

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const output = fs.createWriteStream(outputFile);
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', () => {
  console.log(`Created ${outputFile} (${archive.pointer()} bytes)`);
});

archive.on('error', (err) => {
  throw err;
});

archive.pipe(output);

const manifestFiles = [
  'manifest.json',
  'background.js',
  'CHANGELOG.md',
  'LICENSE',
  'README.md',
  'privacy_policy.txt'
];

const directories = ['icons', 'src'];

for (const file of manifestFiles) {
  const filePath = path.join(rootDir, file);
  if (fs.existsSync(filePath)) {
    archive.file(filePath, { arcname: file });
  }
}

for (const dir of directories) {
  const dirPath = path.join(rootDir, dir);
  if (fs.existsSync(dirPath)) {
    archive.directory(dirPath, dir);
  }
}

archive.finalize();
