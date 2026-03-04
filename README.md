# json-schema-to-sveltia

Convert JSON Schema to Sveltia CMS collections and fields YAML files.

## Installation

```bash
npm install -g @basa-casa/json-schema-to-sveltia
```

## Usage

```bash
json-schema-to-sveltia -i <schema-url-or-path> -o <output-dir>
```

### Options

- `-i, --input <url|path>` - JSON Schema URL or file path (required)
- `-o, --output <dir>` - Output directory for collections and fields (required)
- `-p, --prefix <prefix>` - Prefix for collection/field names (default: sveltia)

### Example

```bash
# From UNPKG
json-schema-to-sveltia \
  -i https://unpkg.com/@sveltia/cms@latest/schema/sveltia-cms.json \
  -o ./data/scms/

# From local file
json-schema-to-sveltia -i ./schema.json -o ./output/
```

## Programmatic Usage

```javascript
const { run } = require('@basa-casa/json-schema-to-sveltia');

await run('https://unpkg.com/@sveltia/cms@latest/schema/sveltia-cms.json', './data/scms/');
```

## Output

Generates:
- `data/scms/collections/*.yml` - Collection YAML files
- `data/scms/fields/*.yml` - Field YAML files

## License

MIT
