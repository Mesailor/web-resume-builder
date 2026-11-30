import mongo from "@prisma/orm-mongo/runtime";
import { contractFromJson } from "@prisma/orm-mongo/static";
import type { Contract } from "./contract.d.js";
import contractJson from "./contract.json" with { type: "json" };
import { env } from "../config/env.ts";

export const contract = contractFromJson<Contract>(contractJson);

export const db = mongo({
  contract,
  url: env.DATABASE_URL,
  dbName: "test",
});
