const fs = require('fs');
const path = require('path');
const { connectToDatabase } = require('../backend/db');

function quoteName(name) {
  return `[${String(name).replace(/]/g, ']]')}]`;
}

function formatType(row) {
  const typeName = String(row.type_name).toLowerCase();
  const maxLength = Number(row.max_length);
  const precision = Number(row.precision_value);
  const scale = Number(row.scale_value);

  if (['varchar', 'char', 'varbinary', 'binary'].includes(typeName)) {
    const len = maxLength === -1 ? 'max' : String(maxLength);
    return `${typeName}(${len})`;
  }

  if (['nvarchar', 'nchar'].includes(typeName)) {
    const len = maxLength === -1 ? 'max' : String(Math.floor(maxLength / 2));
    return `${typeName}(${len})`;
  }

  if (['decimal', 'numeric'].includes(typeName)) {
    return `${typeName}(${precision}, ${scale})`;
  }

  if (['datetime2', 'time', 'datetimeoffset'].includes(typeName)) {
    return `${typeName}(${scale})`;
  }

  return typeName;
}

async function main() {
  const pool = await connectToDatabase();
  try {
    const dbNameRes = await pool.request().query('SELECT DB_NAME() AS DbName');
    const dbName = dbNameRes.recordset[0].DbName;

    const tablesRes = await pool.request().query(`
      SELECT s.name AS schema_name, t.name AS table_name, t.object_id
      FROM sys.tables t
      JOIN sys.schemas s ON s.schema_id = t.schema_id
      WHERE t.is_ms_shipped = 0
      ORDER BY s.name, t.name
    `);

    let out = '';
    out += `USE ${quoteName(dbName)}\n`;
    out += 'GO\n\n';

    for (const tbl of tablesRes.recordset) {
      const schemaName = tbl.schema_name;
      const tableName = tbl.table_name;
      const objectId = tbl.object_id;

      const colRes = await pool.request()
        .input('objectId', objectId)
        .query(`
          SELECT
            c.column_id,
            c.name AS column_name,
            ty.name AS type_name,
            c.max_length,
            c.precision AS precision_value,
            c.scale AS scale_value,
            c.is_nullable,
            c.is_identity,
            ic.seed_value,
            ic.increment_value,
            dc.definition AS default_definition
          FROM sys.columns c
          JOIN sys.types ty ON c.user_type_id = ty.user_type_id
          LEFT JOIN sys.identity_columns ic ON c.object_id = ic.object_id AND c.column_id = ic.column_id
          LEFT JOIN sys.default_constraints dc ON c.default_object_id = dc.object_id
          WHERE c.object_id = @objectId
          ORDER BY c.column_id
        `);

      const pkRes = await pool.request()
        .input('objectId', objectId)
        .query(`
          SELECT kc.name AS constraint_name, c.name AS column_name, ic.key_ordinal
          FROM sys.key_constraints kc
          JOIN sys.index_columns ic ON kc.parent_object_id = ic.object_id AND kc.unique_index_id = ic.index_id
          JOIN sys.columns c ON ic.object_id = c.object_id AND ic.column_id = c.column_id
          WHERE kc.parent_object_id = @objectId AND kc.type = 'PK'
          ORDER BY ic.key_ordinal
        `);

      const uqRes = await pool.request()
        .input('objectId', objectId)
        .query(`
          SELECT i.name AS index_name, c.name AS column_name, ic.key_ordinal
          FROM sys.indexes i
          JOIN sys.index_columns ic ON i.object_id = ic.object_id AND i.index_id = ic.index_id
          JOIN sys.columns c ON ic.object_id = c.object_id AND ic.column_id = c.column_id
          WHERE i.object_id = @objectId
            AND i.is_unique = 1
            AND i.is_primary_key = 0
            AND i.is_hypothetical = 0
          ORDER BY i.name, ic.key_ordinal
        `);

      out += `CREATE TABLE ${quoteName(schemaName)}.${quoteName(tableName)} (\n`;

      const lines = [];
      for (const col of colRes.recordset) {
        let line = `  ${quoteName(col.column_name)} ${formatType(col)}`;
        if (col.is_identity) {
          line += ` IDENTITY(${col.seed_value},${col.increment_value})`;
        }
        line += col.is_nullable ? ' NULL' : ' NOT NULL';
        if (col.default_definition) {
          line += ` DEFAULT ${col.default_definition}`;
        }
        lines.push(line);
      }

      if (pkRes.recordset.length > 0) {
        const pkCols = pkRes.recordset.map(r => quoteName(r.column_name)).join(', ');
        lines.push(`  CONSTRAINT ${quoteName(pkRes.recordset[0].constraint_name)} PRIMARY KEY (${pkCols})`);
      }

      const uqMap = new Map();
      for (const row of uqRes.recordset) {
        if (!uqMap.has(row.index_name)) uqMap.set(row.index_name, []);
        uqMap.get(row.index_name).push(row.column_name);
      }
      for (const [idxName, cols] of uqMap.entries()) {
        lines.push(`  CONSTRAINT ${quoteName(idxName)} UNIQUE (${cols.map(quoteName).join(', ')})`);
      }

      out += lines.join(',\n');
      out += '\n);\nGO\n\n';
    }

    const fkRes = await pool.request().query(`
      SELECT
        fk.name AS fk_name,
        s1.name AS parent_schema,
        t1.name AS parent_table,
        c1.name AS parent_column,
        s2.name AS ref_schema,
        t2.name AS ref_table,
        c2.name AS ref_column,
        fk.delete_referential_action_desc AS on_delete,
        fk.update_referential_action_desc AS on_update,
        fkc.constraint_column_id
      FROM sys.foreign_keys fk
      JOIN sys.foreign_key_columns fkc ON fk.object_id = fkc.constraint_object_id
      JOIN sys.tables t1 ON fkc.parent_object_id = t1.object_id
      JOIN sys.schemas s1 ON t1.schema_id = s1.schema_id
      JOIN sys.columns c1 ON fkc.parent_object_id = c1.object_id AND fkc.parent_column_id = c1.column_id
      JOIN sys.tables t2 ON fkc.referenced_object_id = t2.object_id
      JOIN sys.schemas s2 ON t2.schema_id = s2.schema_id
      JOIN sys.columns c2 ON fkc.referenced_object_id = c2.object_id AND fkc.referenced_column_id = c2.column_id
      ORDER BY fk.name, fkc.constraint_column_id
    `);

    const fkMap = new Map();
    for (const row of fkRes.recordset) {
      if (!fkMap.has(row.fk_name)) {
        fkMap.set(row.fk_name, {
          fkName: row.fk_name,
          parentSchema: row.parent_schema,
          parentTable: row.parent_table,
          refSchema: row.ref_schema,
          refTable: row.ref_table,
          onDelete: row.on_delete,
          onUpdate: row.on_update,
          parentCols: [],
          refCols: []
        });
      }
      const fk = fkMap.get(row.fk_name);
      fk.parentCols.push(row.parent_column);
      fk.refCols.push(row.ref_column);
    }

    if (fkMap.size > 0) {
      out += '-- Foreign keys\n';
      for (const fk of fkMap.values()) {
        out += `ALTER TABLE ${quoteName(fk.parentSchema)}.${quoteName(fk.parentTable)} ADD CONSTRAINT ${quoteName(fk.fkName)} FOREIGN KEY (${fk.parentCols.map(quoteName).join(', ')}) REFERENCES ${quoteName(fk.refSchema)}.${quoteName(fk.refTable)} (${fk.refCols.map(quoteName).join(', ')})`;
        if (fk.onDelete && fk.onDelete !== 'NO_ACTION') out += ` ON DELETE ${fk.onDelete}`;
        if (fk.onUpdate && fk.onUpdate !== 'NO_ACTION') out += ` ON UPDATE ${fk.onUpdate}`;
        out += ';\nGO\n';
      }
    }

    const outputPath = path.join(__dirname, '..', 'Banhkem.sql');
    fs.writeFileSync(outputPath, out, 'utf8');
    console.log(`Schema snapshot exported to: ${outputPath}`);
  } finally {
    await pool.close();
  }
}

main().catch(err => {
  console.error('Failed to export schema snapshot:', err);
  process.exit(1);
});
