
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FileText, Image as ImageIcon, Upload, X } from "lucide-react";

import StudentNavbar from "../../components/layout/StudentNavbar";
import api, { extractErrorMessage, normalizeProject } from "../../services/api";

import {
  validateEvidenceFile,
  EVIDENCE_ACCEPT,
} from "../../utils/EvidenceValidation";

import "./RequestAccess.css";

function RequestAccess() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  const [reason, setReason] = useState("");
  const [intendedUse, setIntendedUse] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [savedAttachmentInfo, setSavedAttachmentInfo] = useState(null);

  const [attachmentError, setAttachmentError] = useState("");
  const [error, setError] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get(`/projects/${projectId}`),
      api.get("/requests/drafts"),
    ])
      .then(([projRes, draftsRes]) => {
        if (!active) return;
        const proj = normalizeProject(projRes.data?.data?.project);
        setProject(proj);

        const drafts = draftsRes.data?.data?.drafts || [];
        const existingDraft = drafts.find(
          (d) =>
            String(d.projectId?._id || d.projectId) === String(proj?._id) ||
            String(d.projectId?.slug) === String(projectId)
        );
        if (existingDraft) {
          setReason(existingDraft.reason || "");
          setIntendedUse(existingDraft.intendedUse || "");
          setSavedAttachmentInfo(existingDraft.attachment || null);
        }
      })
      .catch(() => {
        if (active) setProject(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [projectId]);

  const previewUrl =
    attachment && attachment.type.startsWith("image/")
      ? URL.createObjectURL(attachment)
      : null;

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (loading) {
    return (
      <div className="student-workspace-page">
        <StudentNavbar active="browse" />
        <main className="student-workspace-main">
          <p>Loading project details...</p>
        </main>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="student-workspace-page">
        <StudentNavbar active="browse" />

        <main className="student-workspace-main">
          <h1 className="workspace-heading-title">
            Project Not Found
          </h1>

          <Link
            to="/student/browse-projects"
            className="workspace-text-link"
          >
            Back to Browse Projects
          </Link>
        </main>
      </div>
    );
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];

    setAttachmentError("");

    if (!file) return;

    const validation = validateEvidenceFile(file);

    if (!validation.valid) {
      setAttachment(null);
      setAttachmentError(validation.message);
      event.target.value = "";
      return;
    }

    setAttachment(file);
    setSavedAttachmentInfo(null);
  }

  async function handleRemoveAttachment() {
    setAttachment(null);
    setSavedAttachmentInfo(null);
    setAttachmentError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleSaveDraft() {
    setError("");
    setAttachmentError("");

    if (isSavingDraft || isSubmitting) return;

    setIsSavingDraft(true);

    try {
      if (attachment) {
        const validation = validateEvidenceFile(attachment);

        if (!validation.valid) {
          setAttachmentError(validation.message);
          setIsSavingDraft(false);
          return;
        }
      }

      const formData = new FormData();
      formData.append("projectId", project._id || project.id);
      formData.append("reason", reason.trim());
      formData.append("intendedUse", intendedUse.trim());
      if (attachment) {
        formData.append("attachment", attachment);
      }

      await api.post("/requests/drafts", formData);

      navigate("/student/requests", {
        state: { draftSaved: true },
      });
    } catch (draftError) {
      setError(
        extractErrorMessage(
          draftError,
          "Something went wrong while saving your draft."
        )
      );
      setIsSavingDraft(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setAttachmentError("");

    if (isSubmitting || isSavingDraft) return;

    setIsSubmitting(true);

    try {
      if (attachment) {
        const validation = validateEvidenceFile(attachment);

        if (!validation.valid) {
          setAttachmentError(validation.message);
          setIsSubmitting(false);
          return;
        }
      }

      const formData = new FormData();
      formData.append("projectId", project._id || project.id);
      formData.append("reason", reason.trim());
      formData.append("intendedUse", intendedUse.trim());
      if (attachment) {
        formData.append("attachment", attachment);
      }

      await api.post("/requests", formData);

      navigate("/student/requests", {
        state: { requestSubmitted: true },
      });
    } catch (submissionError) {
      setError(
        extractErrorMessage(
          submissionError,
          "Something went wrong while submitting your request."
        )
      );

      setIsSubmitting(false);
    }
  }

  return (
    <div className="student-workspace-page">
      <StudentNavbar active="browse" />

      <main className="student-workspace-main request-access-main">
        <header className="workspace-heading">
          <h1>Request Project Access</h1>

          <p className="workspace-breadcrumb">
            <Link to="/student/browse-projects">
              Browse Projects
            </Link>

            <span>/</span>

            <Link
              to={`/projects/${project.id}`}
              state={{ source: "student" }}
            >
              {project.title}
            </Link>

            <span>/</span>

            <span>Request Access</span>
          </p>
        </header>

        <section className="request-access-card">
          <div className="request-access-project">
            <h2>{project.title}</h2>

            <span className="workspace-category">
              {project.category}
            </span>
          </div>

          <form
            className="request-access-form"
            onSubmit={handleSubmit}
          >
            <div className="request-access-field">
              <label htmlFor="request-reason">
                Reason for Requesting Access
              </label>

              <textarea
                id="request-reason"
                placeholder="Explain why you would like access to this project..."
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                required
                minLength={10}
                maxLength={1000}
              />
            </div>

            <div className="request-access-field">
              <label htmlFor="request-intended-use">
                Intended Use
              </label>

              <textarea
                id="request-intended-use"
                placeholder="Describe how you intend to use or learn from this project..."
                value={intendedUse}
                onChange={(event) =>
                  setIntendedUse(event.target.value)
                }
                required
                minLength={10}
                maxLength={1000}
              />
            </div>

            {/* Evidence attachment */}
            <div className="request-access-field">
              <label htmlFor="request-evidence">
                Supporting Evidence
                <span className="request-access-optional">
                  (Optional)
                </span>
              </label>

              <p className="request-evidence-description">
                Attach an image or PDF to support your project
                access request.
              </p>

              <input
                ref={fileInputRef}
                id="request-evidence"
                type="file"
                accept={EVIDENCE_ACCEPT}
                onChange={handleFileChange}
                className="request-evidence-hidden-input"
              />

              {!attachment && !savedAttachmentInfo ? (
                <button
                  type="button"
                  className="request-evidence-upload"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <span className="request-evidence-upload-icon">
                    <Upload size={21} />
                  </span>

                  <span className="request-evidence-upload-text">
                    <strong>Click to upload evidence</strong>
                    <small>
                      JPG, PNG, WEBP or PDF · Maximum 5 MB
                    </small>
                  </span>
                </button>
              ) : attachment ? (
                <div className="request-evidence-selected">
                  <div className="request-evidence-file-info">
                    {attachment.type.startsWith("image/") ? (
                      <ImageIcon size={22} />
                    ) : (
                      <FileText size={22} />
                    )}

                    <div>
                      <strong>{attachment.name}</strong>
                      <small>
                        {(attachment.size / (1024 * 1024)).toFixed(2)} MB
                      </small>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="request-evidence-remove"
                    onClick={handleRemoveAttachment}
                    aria-label="Remove attachment"
                    title="Remove attachment"
                  >
                    <X size={19} />
                  </button>
                </div>
              ) : (
                <div className="request-evidence-selected">
                  <div className="request-evidence-file-info">
                    {savedAttachmentInfo.fileType?.startsWith("image/") ? (
                      <ImageIcon size={22} />
                    ) : (
                      <FileText size={22} />
                    )}

                    <div>
                      <strong>{savedAttachmentInfo.fileName}</strong>
                      <small>
                        Saved with draft. Please re-upload before submitting.
                      </small>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="request-evidence-remove"
                    onClick={handleRemoveAttachment}
                    aria-label="Remove attachment"
                    title="Remove attachment"
                  >
                    <X size={19} />
                  </button>
                </div>
              )}

              {previewUrl && (
                <div className="request-evidence-preview">
                  <img
                    src={previewUrl}
                    alt="Selected evidence preview"
                  />
                  <span>Image preview</span>
                </div>
              )}

              {attachmentError && (
                <p className="request-access-error" role="alert">
                  {attachmentError}
                </p>
              )}
            </div>

            {error && (
              <p className="request-access-error" role="alert">
                {error}
              </p>
            )}

            <p className="request-access-note">
              Your request will be reviewed by an administrator.
            </p>

            <div className="request-access-actions">
              <button
                type="submit"
                className="workspace-primary-button"
                disabled={isSubmitting || isSavingDraft}
              >
                {isSubmitting ? "Submitting..." : "Submit Request"}
              </button>

              <button
                type="button"
                className="workspace-outline-button"
                disabled={isSubmitting || isSavingDraft}
                onClick={handleSaveDraft}
              >
                {isSavingDraft ? "Saving..." : "Save as Draft"}
              </button>

              <button
                type="button"
                className="workspace-outline-button"
                disabled={isSubmitting || isSavingDraft}
                onClick={() =>
                  navigate(`/projects/${project.id}`, {
                    state: { source: "student" },
                  })
                }
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

export default RequestAccess;
