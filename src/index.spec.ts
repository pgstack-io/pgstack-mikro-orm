import Knex from "knex";

const originalQuery = jest.fn((_conn: any, obj: any) => obj.sql);
(Knex.Client.prototype as any).query = originalQuery;

import { setContext, pgStackContext } from "./index";

const runQuery = (sql: any) =>
  (Knex.Client.prototype as any).query.call({}, {}, typeof sql === "string" ? { sql } : sql);

const withContext = (context: any, fn: () => void) =>
  setContext(() => context)({} as any, {} as any, fn);

describe("PgStack context for MikroORM", () => {
  afterEach(() => originalQuery.mockClear());

  it("appends the context comment to write queries", () => {
    const sqls: string[] = [];
    withContext({ userId: 1, apiEndpoint: "/todo" }, () => {
      sqls.push(runQuery("INSERT INTO todos (task) VALUES (?)"));
      sqls.push(runQuery("update todos set task = ? where id = ?"));
      sqls.push(runQuery("DELETE FROM todos WHERE id = ?"));
    });

    const comment = '/*PgStack {"userId":1,"apiEndpoint":"/todo"} PgStack*/';
    expect(sqls[0]).toBe(`INSERT INTO todos (task) VALUES (?) ${comment}`);
    expect(sqls[1]).toBe(`update todos set task = ? where id = ? ${comment}`);
    expect(sqls[2]).toBe(`DELETE FROM todos WHERE id = ? ${comment}`);
  });

  it("leaves read queries and queries without context untouched", () => {
    expect(runQuery("INSERT INTO todos (task) VALUES (?)")).toBe(
      "INSERT INTO todos (task) VALUES (?)"
    );

    withContext({ userId: 1 }, () => {
      expect(runQuery("SELECT * FROM todos")).toBe("SELECT * FROM todos");
    });
  });

  it("passes non-object query payloads through unchanged", () => {
    withContext({ userId: 1 }, () => {
      (Knex.Client.prototype as any).query.call({}, {}, "INSERT INTO todos DEFAULT VALUES");
      expect(originalQuery).toHaveBeenCalledWith({}, "INSERT INTO todos DEFAULT VALUES");
    });
  });

  it("does not attach contexts larger than 1MB", () => {
    withContext({ blob: "x".repeat(1000001) }, () => {
      expect(runQuery("INSERT INTO todos DEFAULT VALUES")).toBe("INSERT INTO todos DEFAULT VALUES");
    });
  });

  it("pgStackContext sets the context for the current async flow", async () => {
    await Promise.resolve().then(() => {
      pgStackContext({ userId: 7 });
      expect(runQuery("UPDATE todos SET task = 'a'")).toBe(
        'UPDATE todos SET task = \'a\' /*PgStack {"userId":7} PgStack*/'
      );
    });
  });
});
