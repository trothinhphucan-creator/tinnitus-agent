const fs = require('fs');
const path = require('path');

let count = 0;

function shouldPatch(pkgName) {
    if (!pkgName) return false;
    // ONLY patch server-side tools (Node.js runners like metro, expo/cli, ajv)
    // NEVER patch UI components (like react-native-reanimated, react-native-web) because
    // their `exports` field is required for Metro to resolve platform-specific (Web vs iOS) bundles!
    const tools = ['metro', '@expo/cli', '@expo/config', '@expo/metro', 'expo-router', 'ajv', 'schema-utils'];
    return tools.some(t => pkgName.startsWith(t) || pkgName.includes('metro-') || pkgName.includes('ajv-'));
}

function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const item of fs.readdirSync(dir)) {
        const full = path.join(dir, item);
        try {
            if (fs.statSync(full).isDirectory()) {
                walk(full);
            } else if (item === 'package.json') {
                const pkg = JSON.parse(fs.readFileSync(full, 'utf8'));
                let changed = false;

                // Only modify tools that crash Node.js v25 during startup
                if (shouldPatch(pkg.name) && pkg.exports) {
                    if (!pkg.main) {
                        const defaultExport = pkg.exports['.'];
                        if (typeof defaultExport === 'string') {
                            pkg.main = defaultExport;
                        } else if (typeof defaultExport === 'object') {
                            if (defaultExport.default) pkg.main = defaultExport.default;
                            else if (defaultExport.require) pkg.main = defaultExport.require;
                        }
                    }
                    delete pkg.exports;
                    changed = true;
                }

                if (changed) {
                    fs.writeFileSync(full, JSON.stringify(pkg, null, 2));
                    count++;
                }

                // Keep the symlink fix for metro/expo tools
                if (shouldPatch(pkg.name)) {
                    const pkgDir = path.dirname(full);
                    const srcDir = path.join(pkgDir, 'src');
                    const privDir = path.join(pkgDir, 'private');
                    if (fs.existsSync(srcDir) && !fs.existsSync(privDir)) {
                        try { fs.symlinkSync('src', privDir); } catch (e) { }
                    }
                }
            }
        } catch (e) { }
    }
}

walk(path.join('.', 'node_modules'));
console.log(`✅ Removed exports from ${count} server-side packages only`);
