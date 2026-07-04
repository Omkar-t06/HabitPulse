import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const pushTokens = pgTable("push_tokens", {
  id: uuid().primaryKey().defaultRandom(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
