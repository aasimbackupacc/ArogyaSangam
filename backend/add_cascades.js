const fs = require('fs');
const path = './prisma/schema.prisma';

let schema = fs.readFileSync(path, 'utf8');

// The relation often looks like: @relation(fields: [tenantId], references: [id])
// We want to replace references: [id]) with references: [id], onDelete: Cascade)
schema = schema.replace(/references:\s*\[([a-zA-Z0-9_]+)\]\)/g, "references: [$1], onDelete: Cascade)");

fs.writeFileSync(path, schema);
console.log('Successfully added cascading deletes to schema.prisma');
