
const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const DATABASE_NAME = "SafeDrive360Evidence";
const STORE_NAME = "evidenceFiles";

export const EVIDENCE_ACCEPT = ".jpg,.jpeg,.png,.webp,.pdf";
export const MAX_EVIDENCE_SIZE = MAX_FILE_SIZE;

export function validateEvidenceFile(file) {
  if (!file) {
    return { valid: false, message: "Please select a file." };
  }

  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return {
      valid: false,
      message: "Only JPG, PNG, WEBP and PDF files are allowed.",
    };
  }

  if (file.size === 0) {
    return { valid: false, message: "The selected file is empty." };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      message: "File size must not exceed 5 MB.",
    };
  }

  return { valid: true, message: "File is valid." };
}

function openEvidenceDatabase() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("Your browser does not support file storage."));
      return;
    }

    const request = window.indexedDB.open(DATABASE_NAME, 1);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, {
          keyPath: "requestId",
        });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(new Error("Could not open evidence storage."));
  });
}

export async function saveEvidenceFile(requestId, file) {
  const database = await openEvidenceDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);

    store.put({
      requestId,
      file,
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      savedAt: new Date().toISOString(),
    });

    transaction.oncomplete = () => {
      database.close();
      resolve(true);
    };

    transaction.onerror = () => {
      database.close();
      reject(new Error("Could not save the attachment."));
    };

    transaction.onabort = () => {
      database.close();
      reject(new Error("Saving the attachment was cancelled."));
    };
  });
}

export async function getEvidenceFile(requestId) {
  const database = await openEvidenceDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readonly");
    const request = transaction
      .objectStore(STORE_NAME)
      .get(requestId);

    request.onsuccess = () => {
      database.close();
      resolve(request.result || null);
    };

    request.onerror = () => {
      database.close();
      reject(new Error("Could not retrieve the attachment."));
    };
  });
}

export async function removeEvidenceFile(requestId) {
  const database = await openEvidenceDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).delete(requestId);

    transaction.oncomplete = () => {
      database.close();
      resolve(true);
    };

    transaction.onerror = () => {
      database.close();
      reject(new Error("Could not remove the attachment."));
    };
  });
}
