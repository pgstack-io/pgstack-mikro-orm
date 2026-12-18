import fs from "fs";
import path from "path";
import { generateMigrationFile } from "./generate-migration";

describe("generateMigrationFile", () => {
  const tmpRoot = path.join(__dirname, "..", ".tmp-test-migrations");

  beforeEach(() => {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
    fs.mkdirSync(tmpRoot);
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });

  it("writes a timestamped migration that uses the PgStack helpers", async () => {
    const relative = path.relative(process.cwd(), path.join(tmpRoot, "migrations"));
    const filePath = await generateMigrationFile({ path: relative });

    const match = path.basename(filePath).match(/^Migration(\d{14})_pgstack\.ts$/);
    expect(match).not.toBeNull();

    const content = fs.readFileSync(filePath, "utf8");
    expect(content).toContain(`export class Migration${match![1]}_pgstack extends Migration`);
    expect(content).toContain("import { pgStackUpSql, pgStackDownSql } from '@pgstack-io/mikro-orm';");
    expect(content).toContain("this.addSql(pgStackUpSql());");
    expect(content).toContain("this.addSql(pgStackDownSql());");
    expect(content).not.toContain("{{CLASS_NAME}}");
  });
});
