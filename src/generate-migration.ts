import fs from "fs";
import path from "path";

const MIGRATION_CONTENT = `import { Migration } from '@mikro-orm/migrations';
import { pgStackUpSql, pgStackDownSql } from '@pgstack-io/mikro-orm';

export class {{CLASS_NAME}} extends Migration {
  async up(): Promise<void> {
    this.addSql(pgStackUpSql());
  }

  async down(): Promise<void> {
    this.addSql(pgStackDownSql());
  }
}`

export const generateMigrationFile = async (options: { path: string }) => {
  const timestamp = new Date().toISOString().split('.')[0].replaceAll(/\D/g, '')

  const dirPath = path.join(process.cwd(), options.path)
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath);

  const filePath = path.join(dirPath, `Migration${timestamp}_pgstack.ts`)
  fs.writeFileSync(filePath, MIGRATION_CONTENT.replace('{{CLASS_NAME}}', `Migration${timestamp}_pgstack`));

  console.log(`Migration file created: ${filePath}`);
  return filePath;
};
