#!/usr/bin/env node

import { Command } from "commander";
import { generateMigrationFile } from "./generate-migration";

const program = new Command();

program.name("pgstack-mikro-orm").description("CLI to PgStack utilities").version("0.5.0");

program.
  command("migration:create").
  requiredOption("--path <path>", "Path to the migrations directory").
  description("Create a new MikroORM migration file with PgStack PostgreSQL triggers").
  action((options) => { generateMigrationFile(options) });

program.parseAsync(process.argv);
