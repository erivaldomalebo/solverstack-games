import { sql } from "drizzle-orm";
import {
	boolean,
	check,
	date,
	foreignKey,
	index,
	integer,
	numeric,
	pgTable,
	primaryKey,
	smallint,
	text,
	timestamp,
	uuid,
	varchar,
} from "drizzle-orm/pg-core";

export const dictionaryVersion = pgTable("dictionary_version", {
	id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
	publishedAt: timestamp("published_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});

export const word = pgTable(
	"word",
	{
		versionId: integer("version_id")
			.notNull()
			.references(() => dictionaryVersion.id),
		normalized: varchar("normalized", { length: 8 }).notNull(),
		display: varchar("display", { length: 8 }).notNull(),
		isCommon: boolean("is_common").notNull().default(false),
	},
	(table) => [primaryKey({ columns: [table.versionId, table.normalized] })],
);

export const puzzle = pgTable(
	"puzzle",
	{
		id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
		versionId: integer("version_id").notNull(),
		startWord: varchar("start_word", { length: 8 }).notNull(),
		targetWord: varchar("target_word", { length: 8 }).notNull(),
		minSteps: smallint("min_steps").notNull(),
		dailyDate: date("daily_date").unique(),
	},
	(table) => [
		foreignKey({
			name: "puzzle_start_word_fk",
			columns: [table.versionId, table.startWord],
			foreignColumns: [word.versionId, word.normalized],
		}),
		foreignKey({
			name: "puzzle_target_word_fk",
			columns: [table.versionId, table.targetWord],
			foreignColumns: [word.versionId, word.normalized],
		}),
		check("puzzle_min_steps_positive", sql`${table.minSteps} > 0`),
	],
);

export const player = pgTable("player", {
	id: uuid("id").primaryKey().defaultRandom(),
	nickname: varchar("nickname", { length: 24 }).notNull(),
	isGuest: boolean("is_guest").notNull().default(true),
	createdAt: timestamp("created_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});

export const match = pgTable(
	"match",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		puzzleId: integer("puzzle_id")
			.notNull()
			.references(() => puzzle.id),
		mode: varchar("mode", { length: 10 }).notNull(),
		startedAt: timestamp("started_at", { withTimezone: true }),
		finishedAt: timestamp("finished_at", { withTimezone: true }),
	},
	(table) => [
		check(
			"match_mode_valid",
			sql`${table.mode} in ('daily', 'practice', 'race')`,
		),
	],
);

export const matchPlayer = pgTable(
	"match_player",
	{
		matchId: uuid("match_id")
			.notNull()
			.references(() => match.id, { onDelete: "cascade" }),
		playerId: uuid("player_id")
			.notNull()
			.references(() => player.id),
		path: text("path").array().notNull().default(sql`'{}'::text[]`),
		lives: smallint("lives").notNull().default(5),
		status: varchar("status", { length: 10 }).notNull().default("playing"),
		score: numeric("score", { precision: 5, scale: 2 }),
		elapsedMs: integer("elapsed_ms"),
	},
	(table) => [
		primaryKey({ columns: [table.matchId, table.playerId] }),
		check("match_player_lives_range", sql`${table.lives} between 0 and 5`),
		check(
			"match_player_status_valid",
			sql`${table.status} in ('playing', 'solved', 'eliminated', 'timeout')`,
		),
		index("match_player_history").on(table.playerId),
	],
);

export const wordReport = pgTable(
	"word_report",
	{
		id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
		playerId: uuid("player_id")
			.notNull()
			.references(() => player.id),
		word: varchar("word", { length: 8 }).notNull(),
		status: varchar("status", { length: 10 }).notNull().default("pending"),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [
		check(
			"word_report_status_valid",
			sql`${table.status} in ('pending', 'accepted', 'rejected')`,
		),
	],
);
