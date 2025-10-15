import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User authentication schema
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Blockchain/Storage data types (in-memory, not DB backed)

export interface Device {
  deviceId: string;
  pubKey: string;
  location: string;
  registeredAt: number;
  owner: string;
}

export interface DataRecord {
  id: string;
  deviceId: string;
  batchCid: string;
  metadataCid: string;
  timestamp: number;
  signature: string;
  blockNumber?: number;
  transactionHash?: string;
}

export interface BatchMetadata {
  deviceId: string;
  batchCid: string;
  metadataCid: string;
  timestamp: number;
  recordCount: number;
  dataType: string;
  location?: string;
  signature?: string;
}

export interface SensorReading {
  timestamp: number;
  pm25?: number;
  pm10?: number;
  temperature?: number;
  humidity?: number;
  co2?: number;
  no2?: number;
  location?: string;
  [key: string]: any;
}

export interface LighthouseProof {
  cid: string;
  dealId?: string;
  miner?: string;
  status?: string;
  pieceCid?: string;
  pieceSize?: number;
  verificationStatus?: string;
  lastUpdate?: number;
}

export interface Vault {
  id: string;
  cid: string;
  unlockAt: number;
  creator: string;
  revealed: boolean;
}

// Validation schemas
export const deviceSchema = z.object({
  deviceId: z.string().min(1, "Device ID is required"),
  pubKey: z.string().startsWith("0x", "Public key must be a valid Ethereum address"),
  location: z.string().min(1, "Location is required"),
});

export const dataRecordSchema = z.object({
  deviceId: z.string().min(1),
  batchCid: z.string().min(1),
  metadataCid: z.string().min(1),
  timestamp: z.number().positive(),
  signature: z.string().startsWith("0x"),
});

export const uploadFormSchema = z.object({
  deviceId: z.string().min(1, "Device ID is required"),
  dataType: z.enum(["air_quality", "weather", "custom"], {
    required_error: "Please select a data type",
  }),
  file: z.any().optional(),
});

export type DeviceInput = z.infer<typeof deviceSchema>;
export type DataRecordInput = z.infer<typeof dataRecordSchema>;
export type UploadFormData = z.infer<typeof uploadFormSchema>;
