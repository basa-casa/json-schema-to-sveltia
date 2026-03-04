#!/usr/bin/env node

const { Command } = require('commander');
const { run } = require('../src/convert');

const program = new Command();

program
  .name('json-schema-to-sveltia')
  .description('Convert JSON Schema to Sveltia CMS collections and fields YAML')
  .version('1.0.0')
  .requiredOption('-i, --input <url|path>', 'JSON Schema URL or file path')
  .requiredOption('-o, --output <dir>', 'Output directory for collections and fields')
  .option('-p, --prefix <prefix>', 'Prefix for collection/field names', 'sveltia')
  .parse(process.argv);

const opts = program.opts();

run(opts.input, opts.output, { prefix: opts.prefix })
  .then(({ collections, fields }) => {
    console.log('Done!');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err.message);
    process.exit(1);
  });
