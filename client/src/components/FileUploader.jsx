import React, { useState, useRef, useEffect } from 'react';
import { uploadApi } from '../services/api';

const formatBytes = (bytes) => {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
};

const DEFAULT_POLICIES = {
  'event-poster': {
    accept: 'image/jpeg,image/png,image/webp',
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    maxSizeBytes: 5 * 1024 * 1024,
    label: 'JPG, PNG, or WebP up to 5 MB'
  },
  'event-resource': {
    accept: '.pdf,.jpg,.jpeg,.png,.webp,.pptx,.docx,.txt',
    allowedMimeTypes: [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ],
    maxSizeBytes: 15 * 1024 * 1024,
    label: 'PDF, images, PPTX, DOCX, or TXT up to 15 MB'
  },
  'announcement-attachment': {
    accept: '.pdf,.jpg,.jpeg,.png,.webp',
    allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
    maxSizeBytes: 10 * 1024 * 1024,
    label: 'PDF or image (JPG, PNG, WebP) up to 10 MB'
  }
};

export const FileUploader = ({
  category = 'event-resource',
  eventId = null,
  announcementId = null,
  visibility = null,
  label = 'Upload to Amazon S3',
  helperText = '',
  onUploaded,
  onError
}) => {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('idle'); // idle | requesting | uploading | confirming | success | error
  const [message, setMessage] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [s3Configured, setS3Configured] = useState(null);

  const policy = DEFAULT_POLICIES[category] || DEFAULT_POLICIES['event-resource'];

  useEffect(() => {
    let active = true;
    uploadApi
      .getConfig()
      .then((res) => {
        if (active && res.success) {
          setS3Configured(Boolean(res.configured));
        }
      })
      .catch(() => {
        if (active) setS3Configured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFile = async (file) => {
    if (!file) return;

    setMessage('');
    setProgress(0);

    // Client-side pre-validation (server enforces the authoritative check)
    if (!policy.allowedMimeTypes.includes(file.type)) {
      const errMsg = `Unsupported file type (${file.type || 'unknown'}). Allowed: ${policy.label}.`;
      setStatus('error');
      setMessage(errMsg);
      if (onError) onError(errMsg);
      return;
    }

    if (file.size > policy.maxSizeBytes) {
      const errMsg = `File is too large (${formatBytes(file.size)}). Maximum allowed: ${formatBytes(policy.maxSizeBytes)}.`;
      setStatus('error');
      setMessage(errMsg);
      if (onError) onError(errMsg);
      return;
    }

    if (file.type.startsWith('image/')) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl('');
    }

    try {
      setStatus('requesting');
      setMessage('Requesting secure presigned upload URL...');

      const presignRes = await uploadApi.requestPresignedUrl({
        fileName: file.name,
        mimeType: file.type,
        size: file.size,
        category,
        ...(eventId ? { eventId } : {}),
        ...(announcementId ? { announcementId } : {}),
        ...(visibility ? { visibility } : {})
      });

      setStatus('uploading');
      setMessage('Uploading directly to Amazon S3...');

      await uploadApi.putFileToS3(
        presignRes.uploadUrl,
        file,
        presignRes.requiredHeaders || { 'Content-Type': file.type },
        (pct) => setProgress(pct)
      );

      setStatus('confirming');
      setProgress(100);
      setMessage('Verifying upload with server...');

      const confirmRes = await uploadApi.confirmUpload({
        fileId: presignRes.fileId,
        ...(eventId ? { eventId } : {}),
        ...(announcementId ? { announcementId } : {}),
        ...(visibility ? { visibility } : {})
      });

      setStatus('success');
      setMessage(`Uploaded "${confirmRes.asset.originalName}" securely to Amazon S3.`);
      if (onUploaded) {
        onUploaded(confirmRes.asset, previewUrl);
      }
    } catch (err) {
      setStatus('error');
      setProgress(0);
      const errMsg = err.message || 'Upload failed. Please try again.';
      setMessage(errMsg);
      if (onError) onError(errMsg);
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  };

  const isBusy = status === 'requesting' || status === 'uploading' || status === 'confirming';

  const isDisabled = isBusy || s3Configured === false;

  return (
    <div style={{ marginTop: '0.35rem' }}>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isDisabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={isDisabled ? (e) => e.preventDefault() : onDrop}
        onClick={() => !isDisabled && inputRef.current?.click()}
        role="button"
        tabIndex={isDisabled ? -1 : 0}
        aria-disabled={isDisabled}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !isDisabled) inputRef.current?.click();
        }}
        style={{
          border: `2px dashed ${
            dragging
              ? 'var(--brand-primary)'
              : status === 'error'
              ? '#ef4444'
              : status === 'success'
              ? '#10b981'
              : 'var(--border-medium)'
          }`,
          borderRadius: 'var(--radius-lg)',
          padding: '1.35rem 1.25rem',
          textAlign: 'center',
          backgroundColor: dragging ? 'var(--primary-50)' : 'var(--bg-surface-secondary)',
          cursor: isBusy ? 'wait' : s3Configured === false ? 'not-allowed' : 'pointer',
          opacity: s3Configured === false ? 0.85 : 1,
          transition: 'all var(--transition-fast)'
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={policy.accept}
          style={{ display: 'none' }}
          disabled={isDisabled}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        {previewUrl && category === 'event-poster' && (
          <img
            src={previewUrl}
            alt="Upload preview"
            style={{
              maxHeight: '140px',
              borderRadius: 'var(--radius-md)',
              marginBottom: '0.75rem',
              objectFit: 'cover',
              display: 'inline-block'
            }}
          />
        )}

        <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-main)' }}>
          {isBusy ? '⏳ Processing upload...' : `☁️ ${label}`}
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          {helperText || `Drag & drop or click to browse • ${policy.label}`}
        </div>

        {s3Configured === false && (
          <div
            style={{
              marginTop: '0.6rem',
              padding: '0.45rem 0.7rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: '#fef3c7',
              color: '#92400e',
              fontSize: '0.76rem',
              fontWeight: 600,
              display: 'inline-block'
            }}
          >
            Cloud file storage is temporarily unavailable. Core campus features remain active.
          </div>
        )}
      </div>

      {isBusy && (
        <div style={{ marginTop: '0.65rem' }}>
          <div
            style={{
              width: '100%',
              height: '8px',
              backgroundColor: 'var(--bg-surface-tertiary)',
              borderRadius: 'var(--radius-full)',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                width: `${Math.max(progress, status === 'requesting' ? 12 : 4)}%`,
                height: '100%',
                backgroundColor: 'var(--brand-primary)',
                transition: 'width 0.2s ease'
              }}
            />
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
            {message} {status === 'uploading' ? `(${progress}%)` : ''}
          </div>
        </div>
      )}

      {!isBusy && message && (
        <div
          style={{
            marginTop: '0.5rem',
            fontSize: '0.8rem',
            fontWeight: 600,
            color: status === 'error' ? '#dc2626' : '#059669'
          }}
        >
          {status === 'error' ? '⚠️ ' : '✅ '}
          {message}
        </div>
      )}
    </div>
  );
};
