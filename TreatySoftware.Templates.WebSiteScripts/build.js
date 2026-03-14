const fs = require('fs-extra');
const path = require('path');
const chokidar = require('chokidar');
const { execSync } = require('child_process');

const args = process.argv.slice(2);
const isDev = args.includes('--dev');
const isWatch = args.includes('--watch');

const sourceDir = path.join(__dirname, 'src');
const distDir = path.join(__dirname, 'dist');

// For local development, copy to your target directory
// For CI build, just copy to dist (CI pipeline will handle the rest)
// Change this path to your destination directory for compiled scripts
const targetScriptsDir = path.join(__dirname);

function build() {
    console.log('Building TypeScript modules...');

    // Clean dist folder
    fs.removeSync(distDir);
    fs.ensureDirSync(distDir);

    try {
        // Compile TypeScript to JavaScript using build config
        console.log('Compiling TypeScript...');

        // Use npm run to ensure cross-platform compatibility
        execSync('npm run tsc', {
            stdio: 'inherit',
            cwd: __dirname
        });

        console.log('Build complete! TypeScript compiled to dist/');
    } catch (error) {
        console.error('TypeScript compilation failed!');
        process.exit(1);
    }

    // If --dev flag, also copy to target directory for local development
    if (isDev) {
        console.log('Copying to target directory for local development...');

        // Copy maintaining folder structure
        fs.copySync(distDir, targetScriptsDir, {
            overwrite: true
        });

        console.log('Files copied to target directory.');
    }
}

if (isWatch) {
    console.log('Watching for changes...');

    // Initial build
    build();

    // Watch for changes
    const watcher = chokidar.watch(sourceDir, {
        ignored: /(^|[\/\\])(__tests__|\.test\.ts$)/,
        persistent: true
    });

    watcher.on('change', (filePath) => {
        console.log(`File changed: ${filePath}`);
        build();
    });

    console.log('Watching for file changes. Press Ctrl+C to stop.');
} else {
    build();
}
