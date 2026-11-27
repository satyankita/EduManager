import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FileJson,
  RotateCcw,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import {
  applyDataBackup,
  createDataBackup,
  DATA_BACKUP_SUCCESS_KEY,
  getBackupFilename,
  getBackupPreview,
  getRecoveryBackup,
  validateDataBackup,
} from "../dataBackup.js";
import "./DataBackupPage.css";

function downloadBackup(backup, filename) {
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function formatBackupDate(dateString) {
  const date = new Date(dateString);
  return Number.isNaN(date.getTime()) ? dateString : date.toLocaleString();
}

function DataBackupPage() {
  const restoreInputRef = useRef(null);
  const [backupCounts, setBackupCounts] = useState(null);
  const [restorePreview, setRestorePreview] = useState(null);
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(
    () => sessionStorage.getItem(DATA_BACKUP_SUCCESS_KEY) || ""
  );
  const [isReading, setIsReading] = useState(false);
  const [recoveryBackup, setRecoveryBackup] = useState(() => getRecoveryBackup());

  useEffect(() => {
    if (success) sessionStorage.removeItem(DATA_BACKUP_SUCCESS_KEY);
  }, [success]);

  const handleDownloadBackup = () => {
    setError("");
    setSuccess("");

    try {
      const backup = createDataBackup();
      const validation = validateDataBackup(backup);
      if (!validation.valid) {
        setError(`Could not create a valid backup. ${validation.error}`);
        return;
      }

      downloadBackup(backup, getBackupFilename());
      setBackupCounts(getBackupPreview(backup));
      setSuccess("Backup downloaded successfully. Store the file somewhere safe.");
    } catch (backupError) {
      setError(
        `Could not create the backup. ${backupError instanceof Error ? backupError.message : "Unknown browser storage error."}`
      );
    }
  };

  const handleFileSelected = async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setIsReading(true);
    setError("");
    setSuccess("");
    setRestorePreview(null);
    setConfirmRestore(false);

    try {
      const backup = JSON.parse(await file.text());
      const validation = validateDataBackup(backup);
      if (!validation.valid) {
        setError(validation.error);
        return;
      }

      setRestorePreview({
        fileName: file.name,
        backup,
        preview: getBackupPreview(backup),
      });
    } catch (readError) {
      setError(
        readError instanceof SyntaxError
          ? "This file is not valid JSON. Select an EduManage JSON backup."
          : `Could not read the backup file. ${readError instanceof Error ? readError.message : ""}`.trim()
      );
    } finally {
      input.value = "";
      setIsReading(false);
    }
  };

  const handleRestore = () => {
    if (!restorePreview) return;

    const result = applyDataBackup(restorePreview.backup);
    if (!result.success) {
      setError(result.error);
      setRecoveryBackup(getRecoveryBackup());
      setConfirmRestore(false);
      return;
    }

    try {
      sessionStorage.setItem(
        DATA_BACKUP_SUCCESS_KEY,
        `Backup restored successfully from "${restorePreview.fileName}". Your admin session was preserved.`
      );
      window.location.reload();
    } catch (restoreError) {
      setError(
        `Data was restored, but the page could not reload automatically. Refresh the page to continue. ${restoreError instanceof Error ? restoreError.message : ""}`.trim()
      );
    }
  };

  const handleDownloadRecoveryBackup = () => {
    const backup = getRecoveryBackup();
    if (!backup) {
      setRecoveryBackup(null);
      setError("The recovery backup is missing or invalid.");
      return;
    }

    downloadBackup(backup, getBackupFilename(new Date(backup.createdAt)));
    setSuccess("Recovery backup downloaded.");
  };

  const cancelRestoreReview = () => {
    setConfirmRestore(false);
    setRestorePreview(null);
  };

  return (
    <div className="data-backup-page">
      <section className="data-backup-intro">
        <div className="data-backup-intro-icon"><Database size={24} /></div>
        <div>
          <span className="backup-eyebrow">ADMIN DATA TOOLS</span>
          <h2>Data Backup &amp; Restore</h2>
          <p>Download a portable backup or restore EduManage data from a backup file.</p>
        </div>
      </section>

      {success && (
        <div className="backup-message backup-message-success" role="status">
          <CheckCircle2 size={18} />
          <span>{success}</span>
          <button type="button" onClick={() => setSuccess("")} aria-label="Dismiss success message">
            <X size={16} />
          </button>
        </div>
      )}
      {error && (
        <div className="backup-message backup-message-error" role="alert">
          <AlertTriangle size={18} />
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error message">
            <X size={16} />
          </button>
        </div>
      )}

      <section className="backup-panel">
        <div className="backup-panel-icon"><Download size={20} /></div>
        <div className="backup-panel-copy">
          <span className="backup-eyebrow">CREATE A COPY</span>
          <h3>Download a data backup</h3>
          <p>
            Save students, departments, courses, batches, and other data stored by
            EduManage in this browser.
          </p>
          {backupCounts && (
            <div className="backup-last-created">
              Last download included {backupCounts.collections.reduce(
                (total, collection) => total + collection.count,
                0
              )} records across the four main collections.
            </div>
          )}
        </div>
        <button type="button" className="primary-btn backup-action" onClick={handleDownloadBackup}>
          <Download size={17} /> Download Backup
        </button>
      </section>

      <section className="backup-panel backup-restore-panel">
        <div className="backup-panel-icon"><RotateCcw size={20} /></div>
        <div className="backup-panel-copy">
          <span className="backup-eyebrow">RESTORE A COPY</span>
          <h3>Restore from a backup</h3>
          <p>
            Choose a previously downloaded EduManage JSON backup. The file is
            validated before anything is changed.
          </p>
        </div>
        <input
          ref={restoreInputRef}
          className="backup-file-input"
          type="file"
          accept=".json,application/json"
          aria-label="Choose an EduManage JSON backup"
          onChange={handleFileSelected}
        />
        <button
          type="button"
          className="secondary-backup-action"
          onClick={() => restoreInputRef.current?.click()}
          disabled={isReading}
        >
          <Upload size={17} /> {isReading ? "Reading backup..." : "Select Backup"}
        </button>
      </section>

      {restorePreview && (
        <section className={`backup-review${confirmRestore ? " backup-review-confirm" : ""}`}>
          <div className="backup-review-heading">
            <div className="backup-panel-icon">
              {confirmRestore ? <AlertTriangle size={20} /> : <FileJson size={20} />}
            </div>
            <div>
              <span className="backup-eyebrow">
                {confirmRestore ? "FINAL CONFIRMATION" : "BACKUP PREVIEW"}
              </span>
              <h3>{confirmRestore ? "Replace current application data?" : "Review backup contents"}</h3>
              <p>{restorePreview.fileName}</p>
            </div>
            <button
              type="button"
              className="backup-dismiss"
              onClick={cancelRestoreReview}
              aria-label="Cancel restore"
            >
              <X size={18} />
            </button>
          </div>

          <dl className="backup-metadata">
            <div><dt>Application</dt><dd>EduManage</dd></div>
            <div><dt>Backup version</dt><dd>{restorePreview.backup.backupVersion}</dd></div>
            <div>
              <dt>Created</dt>
              <dd>{formatBackupDate(restorePreview.preview.createdAt)}</dd>
            </div>
          </dl>

          <div className="backup-collection-list">
            {restorePreview.preview.collections.map(({ name, count }) => (
              <div key={name}>
                <span>{name}</span><strong>{count}</strong>
              </div>
            ))}
            {restorePreview.preview.otherKeys.length > 0 && (
              <div>
                <span>Other stored data</span>
                <strong>{restorePreview.preview.otherKeys.length} keys</strong>
              </div>
            )}
          </div>

          {confirmRestore ? (
            <>
              <div className="backup-warning" role="alert">
                <AlertTriangle size={19} />
                <p>
                  <strong>This will replace all current EduManage LocalStorage data.</strong>
                  {" "}A recovery backup of the current data will be created before applying
                  this file. Your admin session is kept separately and will not be changed.
                </p>
              </div>
              <div className="backup-review-actions">
                <button type="button" className="secondary-backup-action" onClick={() => setConfirmRestore(false)}>
                  Go Back
                </button>
                <button type="button" className="danger-backup-action" onClick={handleRestore}>
                  <RotateCcw size={17} /> Replace Data &amp; Restore
                </button>
              </div>
            </>
          ) : (
            <div className="backup-review-actions">
              <button type="button" className="secondary-backup-action" onClick={cancelRestoreReview}>
                Cancel
              </button>
              <button type="button" className="primary-btn backup-action" onClick={() => setConfirmRestore(true)}>
                Review Restore
              </button>
            </div>
          )}
        </section>
      )}

      {recoveryBackup && (
        <section className="backup-recovery">
          <div className="backup-recovery-icon"><ShieldCheck size={19} /></div>
          <div>
            <h3>Pre-restore recovery copy available</h3>
            <p>
              A safety copy was saved before the last restore. Download it if you need
              to recover the previous data.
            </p>
          </div>
          <button type="button" className="secondary-backup-action" onClick={handleDownloadRecoveryBackup}>
            <Download size={16} /> Download Recovery Copy
          </button>
        </section>
      )}

      <p className="backup-security-note">
        Backups contain personal student information. Store downloaded files securely.
        Authentication data is kept separately from application data and is not included.
      </p>
    </div>
  );
}

export default DataBackupPage;
