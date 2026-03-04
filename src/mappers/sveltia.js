const TYPE_MAPPINGS = {
  StringField: 'string',
  TextField: 'text',
  BooleanField: 'boolean',
  NumberField: 'number',
  MarkdownField: 'markdown',
  DateTimeField: 'datetime',
  ImageField: 'image',
  FileField: 'file',
  SelectField: 'select',
  RelationField: 'relation',
  ListField: 'list',
  ObjectField: 'object',
  KeyValueField: 'map',
  CodeField: 'code',
  ColorField: 'color',
  HiddenField: 'hidden',
  VisibleField: 'hidden',
  UuidField: 'string',
  RichTextField: 'markdown',
  SlugOptions: 'string',
  CommitMessages: 'object',
  MediaLibraries: 'object',
  ViewFilter: 'object',
  ViewGroup: 'object',
  SortableFields: 'object',
  NestedCollectionOptions: 'object',
};

const COLLECTION_DEFINITIONS = [
  'Collection',
  'EntryCollection', 
  'FileCollection',
  'CollectionFile',
  'CollectionFilter',
  'ViewFilter',
  'ViewGroup',
  'SortableFields',
  'I18nOptions',
  'SlugOptions',
  'EditorOptions',
  'OutputOptions',
  'CommitMessages',
];

function getWidgetForField(fieldDef, definitionName) {
  if (definitionName && TYPE_MAPPINGS[definitionName]) {
    return TYPE_MAPPINGS[definitionName];
  }
  
  const props = fieldDef.properties || {};
  const required = fieldDef.required || [];
  
  if (props.widget && props.widget.enum) {
    return props.widget.enum[0];
  }
  
  return 'string';
}

function mapSchemaPropertyToField(propName, propDef, path = []) {
  const field = {
    name: propName,
    label: toLabel(propName),
    required: false,
  };
  
  if (propDef.description) {
    field.hint = propDef.description;
  }
  
  if (propDef.default !== undefined) {
    field.default = propDef.default;
  }
  
  const type = propDef.type;
  const format = propDef.format;
  const enumValues = propDef.enum;
  
  if (enumValues && enumValues.length > 0 && type === 'string') {
    field.widget = 'select';
    field.options = enumValues;
  } else if (format === 'date-time' || format === 'date' || format === 'time') {
    field.widget = 'datetime';
  } else if (type === 'boolean') {
    field.widget = 'boolean';
  } else if (type === 'number' || type === 'integer') {
    field.widget = 'number';
  } else if (propDef.contentMediaType === 'text/markdown') {
    field.widget = 'markdown';
  } else if (type === 'array') {
    field.widget = 'list';
    if (propDef.items && propDef.items.properties) {
      field.fields = Object.entries(propDef.items.properties).map(([name, def]) => 
        mapSchemaPropertyToField(name, def, [...path, name])
      );
    }
  } else if (type === 'object') {
    if (propDef.additionalProperties === true) {
      field.widget = 'map';
    } else {
      field.widget = 'object';
      if (propDef.properties) {
        field.fields = Object.entries(propDef.properties).map(([name, def]) =>
          mapSchemaPropertyToField(name, def, [...path, name])
        );
      }
    }
  } else {
    field.widget = 'string';
  }
  
  if (propDef.pattern) {
    field.pattern = propDef.pattern;
  }
  
  if (propDef.minimum !== undefined) {
    field.min = propDef.minimum;
  }
  
  if (propDef.maximum !== undefined) {
    field.max = propDef.maximum;
  }
  
  return field;
}

function toLabel(str) {
  return str
    .replace(/([A-Z])/g, ' $1')
    .replace(/[-_]/g, ' ')
    .replace(/^./, s => s.toUpperCase())
    .trim();
}

function toKebabCase(str) {
  return str
    .replace(/([A-Z])/g, '-$1')
    .replace(/[-_\s]/g, '-')
    .toLowerCase();
}

function definitionToCollection(definitionName, schemaDef, options = {}) {
  const collection = {
    name: `sveltia-${toKebabCase(definitionName)}`,
    label: toLabel(definitionName),
    description: schemaDef.description || `Sveltia CMS ${definitionName} configuration`,
    fields: [],
  };
  
  const props = schemaDef.properties || {};
  const required = schemaDef.required || [];
  
  for (const [propName, propDef] of Object.entries(props)) {
    const field = mapSchemaPropertyToField(propName, propDef);
    field.required = required.includes(propName);
    collection.fields.push(field);
  }
  
  return collection;
}

function definitionToField(definitionName, schemaDef, options = {}) {
  const props = schemaDef.properties || {};
  const required = schemaDef.required || [];
  
  const field = {
    name: `sveltia-${toKebabCase(definitionName)}`,
    label: toLabel(definitionName),
  };
  
  if (schemaDef.description) {
    field.hint = schemaDef.description;
  }
  
  if (props.widget && props.widget.enum) {
    field.widget = 'select';
    field.options = props.widget.enum;
  } else if (TYPE_MAPPINGS[definitionName]) {
    field.widget = TYPE_MAPPINGS[definitionName];
  } else {
    field.widget = 'object';
  }
  
  const nestedFields = Object.entries(props).map(([propName, propDef]) => {
    const nf = mapSchemaPropertyToField(propName, propDef);
    nf.required = required.includes(propName);
    return nf;
  });
  
  if (nestedFields.length > 0) {
    field.fields = nestedFields;
  }
  
  return field;
}

module.exports = {
  TYPE_MAPPINGS,
  COLLECTION_DEFINITIONS,
  getWidgetForField,
  mapSchemaPropertyToField,
  definitionToCollection,
  definitionToField,
  toLabel,
  toKebabCase,
};
