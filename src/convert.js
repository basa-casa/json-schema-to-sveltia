const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const { COLLECTION_DEFINITIONS, definitionToCollection, definitionToField, toKebabCase } = require('./mappers/sveltia');

async function loadSchema(schemaUrl) {
  let schemaContent;
  
  if (schemaUrl.startsWith('http://') || schemaUrl.startsWith('https://')) {
    const { default: fetch } = await import('node-fetch');
    const response = await fetch(schemaUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch schema: ${response.status} ${response.statusText}`);
    }
    schemaContent = await response.text();
  } else {
    schemaContent = fs.readFileSync(schemaUrl, 'utf-8');
  }
  
  return JSON.parse(schemaContent);
}

function extractDefinitions(schema) {
  return schema.definitions || schema.$defs || {};
}

function isFieldDefinition(name) {
  const fieldSuffixes = ['Field', 'Options'];
  return fieldSuffixes.some(suffix => name.endsWith(suffix)) && !name.startsWith('Collection');
}

function isCollectionDefinition(name) {
  const collectionTypes = ['Collection', 'EntryCollection', 'FileCollection'];
  return collectionTypes.includes(name) || 
    name === 'CollectionFile' ||
    name === 'CollectionFilter' ||
    name === 'ViewFilter' ||
    name === 'ViewGroup' ||
    name === 'SortableFields';
}

function convert(schema, options = {}) {
  const definitions = extractDefinitions(schema);
  const collections = [];
  const fields = [];
  
  for (const [defName, defSchema] of Object.entries(definitions)) {
    if (isCollectionDefinition(defName)) {
      const collection = definitionToCollection(defName, defSchema, options);
      collections.push(collection);
    } else if (isFieldDefinition(defName)) {
      const field = definitionToField(defName, defSchema, options);
      fields.push(field);
    }
  }
  
  return { collections, fields };
}

function saveOutput(collections, fields, outputDir) {
  const collectionsDir = path.join(outputDir, 'collections');
  const fieldsDir = path.join(outputDir, 'fields');
  
  fs.mkdirSync(collectionsDir, { recursive: true });
  fs.mkdirSync(fieldsDir, { recursive: true });
  
  for (const collection of collections) {
    const filename = `${collection.name}.yml`;
    const filepath = path.join(collectionsDir, filename);
    const yamlContent = yaml.dump(collection, { lineWidth: -1, noRefs: true });
    fs.writeFileSync(filepath, yamlContent);
    console.log(`Created: ${filepath}`);
  }
  
  for (const field of fields) {
    const filename = `${field.name}.yml`;
    const filepath = path.join(fieldsDir, filename);
    const yamlContent = yaml.dump(field, { lineWidth: -1, noRefs: true });
    fs.writeFileSync(filepath, yamlContent);
    console.log(`Created: ${filepath}`);
  }
  
  console.log(`\nGenerated ${collections.length} collections and ${fields.length} fields.`);
}

async function run(schemaUrl, outputDir, options = {}) {
  console.log(`Loading schema from: ${schemaUrl}`);
  const schema = await loadSchema(schemaUrl);
  
  console.log('Converting schema to collections and fields...');
  const { collections, fields } = convert(schema, options);
  
  console.log(`Saving to: ${outputDir}`);
  saveOutput(collections, fields, outputDir);
  
  return { collections, fields };
}

module.exports = {
  loadSchema,
  extractDefinitions,
  convert,
  saveOutput,
  run,
};
