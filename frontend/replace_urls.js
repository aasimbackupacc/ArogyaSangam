const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(function(file) {
        file = path.resolve(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else {
            if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js') || file.endsWith('.jsx')) {
                results.push(file);
            }
        }
    });
    return results;
}

const srcDir = path.join(__dirname, 'src');
const files = walk(srcDir);

let changedFiles = 0;

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    // We want to replace exactly "http://localhost:3001/" with "/api/"
    // Note: some fetches might just be "http://localhost:3001" without trailing slash
    // Let's replace "http://localhost:3001/" with "/api/"
    // and "http://localhost:3001" with "/api"
    if (content.includes('http://localhost:3001')) {
        content = content.replace(/http:\/\/localhost:3001\//g, '/api/');
        content = content.replace(/http:\/\/localhost:3001/g, '/api');
        fs.writeFileSync(file, content, 'utf8');
        changedFiles++;
    }
});

console.log(`Successfully updated ${changedFiles} files!`);
