import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'src', 'data');

function getFilePath(fileName: string) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  return path.join(DATA_DIR, fileName);
}

export function appendPendingRecord(fileName: string, record: Record<string, any>) {
  try {
    const filePath = getFilePath(fileName);
    const entry = JSON.stringify({ ...record, recorded_at: new Date().toISOString() }) + '\n';
    fs.appendFileSync(filePath, entry, 'utf8');
  } catch (err) {
    console.error(`Failed to append record to ${fileName}:`, err);
  }
}

export async function syncPendingRecords(
  fileName: string,
  insertFn: (record: Record<string, any>) => Promise<void>
): Promise<number> {
  const filePath = getFilePath(fileName);
  if (!fs.existsSync(filePath)) return 0;

  const raw = fs.readFileSync(filePath, 'utf8');
  const lines = raw.split('\n').filter((l) => l.trim().length > 0);
  if (lines.length === 0) return 0;

  let syncedCount = 0;
  let changed = false;
  const updatedLines: string[] = [];

  for (const line of lines) {
    try {
      const item = JSON.parse(line);
      if (item.db_saved === false) {
        await insertFn(item);
        item.db_saved = true;
        item.synced_at = new Date().toISOString();
        syncedCount++;
        changed = true;
      }
      updatedLines.push(JSON.stringify(item));
    } catch (err) {
      // Keep unsynced/malformed line as-is so no data is lost
      updatedLines.push(line);
    }
  }

  if (changed) {
    fs.writeFileSync(filePath, updatedLines.join('\n') + '\n', 'utf8');
  }

  return syncedCount;
}
