import { pgStackUpSql, pgStackDownSql } from "./migration-helpers";

describe("migration helpers", () => {
  it("pgStackUpSql installs the PgStack context triggers", () => {
    const sql = pgStackUpSql();

    expect(sql).toContain("$pgstack_install$");
    expect(sql).toContain("_pgstack_orm_row_trigger_func");
    expect(sql).toContain("_pgstack_orm_create_triggers");
    expect(sql).toContain("_pgstack_orm_create_table_trigger");
    expect(sql).toContain("_bemi_row_trigger_func");
  });

  it("pgStackDownSql removes the PgStack triggers and setup objects", () => {
    const sql = pgStackDownSql();

    expect(sql).toContain("DROP EVENT TRIGGER IF EXISTS _pgstack_orm_create_table_trigger");
    expect(sql).toContain("DROP FUNCTION IF EXISTS public._pgstack_orm_create_table_trigger_func()");
    expect(sql).not.toMatch(/DROP[^;]*_bemi_/);
  });
});
