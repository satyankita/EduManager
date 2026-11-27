export const DATA_BACKUP_APPLICATION = "EduManage";
export const DATA_BACKUP_VERSION = 1;
export const DATA_BACKUP_RECOVERY_KEY = "edumanage:pre-restore-backup";
export const DATA_BACKUP_SUCCESS_KEY = "edumanage:restore-success-message";

export const REQUIRED_BACKUP_COLLECTIONS = [
  "students",
  "departments",
  "courses",
  "batches",
];

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function parseStoredValue(rawValue) {
  try {
    return JSON.parse(rawValue);
  } catch {
    return rawValue;
  }
}

export function createDataBackup(storage = localStorage, createdAt = new Date()) {
  const data = Object.create(null);
  const storageValues = Object.create(null);

  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (!key || key === DATA_BACKUP_RECOVERY_KEY) continue;

    const rawValue = storage.getItem(key);
    if (rawValue === null) continue;
    storageValues[key] = rawValue;
    data[key] = parseStoredValue(rawValue);
  }

  return {
    application: DATA_BACKUP_APPLICATION,
    backupVersion: DATA_BACKUP_VERSION,
    createdAt: createdAt.toISOString(),
    data,
    storageValues,
  };
}

export function validateDataBackup(backup) {
  if (!isRecord(backup)) {
    return { valid: false, error: "The backup must contain a JSON object." };
  }

  if (backup.application !== DATA_BACKUP_APPLICATION) {
    return { valid: false, error: "This file is not an EduManage backup." };
  }

  if (backup.backupVersion !== DATA_BACKUP_VERSION) {
    return {
      valid: false,
      error: `Backup version ${String(backup.backupVersion)} is not supported. This app supports version ${DATA_BACKUP_VERSION}.`,
    };
  }

  if (!Number.isFinite(Date.parse(backup.createdAt))) {
    return { valid: false, error: "The backup creation date is missing or invalid." };
  }

  if (!isRecord(backup.data) || !isRecord(backup.storageValues)) {
    return { valid: false, error: "The backup is missing its data or storage values." };
  }

  for (const collectionName of REQUIRED_BACKUP_COLLECTIONS) {
    const collection = backup.data[collectionName];
    if (!Array.isArray(collection)) {
      return {
        valid: false,
        error: `The backup is missing the required "${collectionName}" collection.`,
      };
    }
    if (collection.some((record) => !isRecord(record))) {
      return {
        valid: false,
        error: `The "${collectionName}" collection contains an invalid record.`,
      };
    }
  }

  for (const [key, value] of Object.entries(backup.data)) {
    if (key === DATA_BACKUP_RECOVERY_KEY || value === undefined) {
      return { valid: false, error: `The backup contains an invalid data entry: "${key}".` };
    }
    if (!Object.hasOwn(backup.storageValues, key)) {
      return {
        valid: false,
        error: `The backup is missing the stored value for "${key}".`,
      };
    }
  }

  for (const [key, value] of Object.entries(backup.storageValues)) {
    if (
      key === DATA_BACKUP_RECOVERY_KEY ||
      typeof value !== "string" ||
      !Object.hasOwn(backup.data, key)
    ) {
      return {
        valid: false,
        error: `The backup contains an invalid stored value for "${key}".`,
      };
    }

    const parsedValue = parseStoredValue(value);
    if (JSON.stringify(parsedValue) !== JSON.stringify(backup.data[key])) {
      return {
        valid: false,
        error: `The data and stored value for "${key}" do not match.`,
      };
    }
  }

  return { valid: true, error: "" };
}

export function getBackupPreview(backup) {
  return {
    createdAt: backup.createdAt,
    collections: REQUIRED_BACKUP_COLLECTIONS.map((name) => ({
      name,
      count: backup.data[name].length,
    })),
    otherKeys: Object.keys(backup.data).filter(
      (key) => !REQUIRED_BACKUP_COLLECTIONS.includes(key)
    ),
  };
}

export function applyDataBackup(backup, storage = localStorage) {
  const validation = validateDataBackup(backup);
  if (!validation.valid) {
    return { success: false, error: validation.error, recoveryAvailable: false };
  }

  const previousStorage = Object.create(null);
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (key && key !== DATA_BACKUP_RECOVERY_KEY) {
      const value = storage.getItem(key);
      if (value !== null) previousStorage[key] = value;
    }
  }

  let recoveryBackup;
  try {
    recoveryBackup = JSON.stringify(createDataBackup(storage));
    storage.setItem(DATA_BACKUP_RECOVERY_KEY, recoveryBackup);
  } catch (error) {
    return {
      success: false,
      error: `Could not create a recovery backup, so no data was changed. ${error instanceof Error ? error.message : ""}`.trim(),
      recoveryAvailable: false,
    };
  }

  try {
    const keysToRemove = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key && key !== DATA_BACKUP_RECOVERY_KEY) keysToRemove.push(key);
    }
    keysToRemove.forEach((key) => storage.removeItem(key));
    Object.entries(backup.storageValues).forEach(([key, value]) => {
      storage.setItem(key, value);
    });

    return { success: true, error: "", recoveryAvailable: true };
  } catch (error) {
    let rollbackError = "";
    try {
      const keysToRemove = [];
      for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index);
        if (key && key !== DATA_BACKUP_RECOVERY_KEY) keysToRemove.push(key);
      }
      keysToRemove.forEach((key) => storage.removeItem(key));
      Object.entries(previousStorage).forEach(([key, value]) => {
        storage.setItem(key, value);
      });
    } catch (restoreError) {
      rollbackError = ` Rollback also failed: ${restoreError instanceof Error ? restoreError.message : "unknown storage error"}.`;
    }

    return {
      success: false,
      error: `Restore failed and the current data${rollbackError ? " could not be fully recovered." : " was rolled back."} ${error instanceof Error ? error.message : "Unknown storage error."}${rollbackError}`,
      recoveryAvailable: Boolean(recoveryBackup),
    };
  }
}

export function getRecoveryBackup(storage = localStorage) {
  const value = storage.getItem(DATA_BACKUP_RECOVERY_KEY);
  if (!value) return null;

  try {
    const backup = JSON.parse(value);
    return validateDataBackup(backup).valid ? backup : null;
  } catch {
    return null;
  }
}

export function getBackupFilename(date = new Date()) {
  const localDate = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

  return `edumanage-backup-${localDate}.json`;
}
