import path from 'path';
import fs from 'fs';

/**
 * Robustly finds the project root by searching upwards for a package.json with workspaces.
 * This ensures consistency across dev, dist, and different start locations.
 */
export function getProjectRoot(startDir: string): string {
    let currentDir = startDir;
    while (currentDir !== path.dirname(currentDir)) {
        const pkgPath = path.join(currentDir, 'package.json');
        if (fs.existsSync(pkgPath)) {
            try {
                const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
                if (pkg.workspaces) return currentDir;
            } catch (e) {
                // Continue searching if file exists but is invalid JSON
            }
        }
        currentDir = path.dirname(currentDir);
    }
    return process.cwd(); // Fallback to current working directory
}
