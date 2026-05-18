const fs = require('fs');

// Lire le schema
let schema = fs.readFileSync('prisma/schema.prisma', 'utf8');

// Supprimer tous les @db.VarChar
schema = schema.replace(/@db\.VarChar\(\d+\)/g, '');

// Remplacer les arrays String[] par des strings JSON
// Pour simplifier, on convertit tous les arrays en string JSON
schema = schema.replace(/(\w+)\s+String\[\]/g, '$1 String // JSON array pour SQLite');
schema = schema.replace(/(\w+)\s+PhoneCapability\[\]/g, '$1 String // JSON array pour SQLite');
schema = schema.replace(/(\w+)\s+WebhookEvent\[\]/g, '$1 String // JSON array pour SQLite');

// Remplacer les defaults pour arrays
schema = schema.replace(/@default\(\[.*?\]\)/g, '@default("{}")');

// Écrire le schema modifié
fs.writeFileSync('prisma/schema.prisma', schema);

console.log('✅ Schema adapté pour SQLite');
console.log('- Suppression des @db.VarChar');
console.log('- Conversion des arrays en JSON strings');
console.log('- Ajustement des defaults');