import { openDB } from "idb";

export interface QueuedCheckIn {
  idempotency_key: string;
  event_id: string;
  mode: "QR_MEMBER_PASS" | "MANUAL_MEMBER" | "MANUAL_PROSPECTIVE" | "MANUAL_GUEST";
  qr_text?: string;
  member_id?: string;
  prospective_id?: string;
  guest_name?: string;
  queued_at: string;
}

const DB_NAME = "raccc_scanner_offline";
const STORE_NAME = "checkin_queue";

async function getQueueDb() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "idempotency_key" });
      }
    },
  });
}

export async function enqueueOfflineScan(item: QueuedCheckIn): Promise<void> {
  const db = await getQueueDb();
  await db.put(STORE_NAME, item);
}

export async function listOfflineScans(): Promise<QueuedCheckIn[]> {
  const db = await getQueueDb();
  return db.getAll(STORE_NAME);
}

export async function removeOfflineScan(idempotencyKey: string): Promise<void> {
  const db = await getQueueDb();
  await db.delete(STORE_NAME, idempotencyKey);
}
