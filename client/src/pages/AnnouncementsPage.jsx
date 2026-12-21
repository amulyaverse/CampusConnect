import React, { useState, useEffect } from 'react';
import { announcementApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/Modal';
import { FileUploader } from '../components/FileUploader';
import { ResourceList } from '../components/ResourceList';

const CATEGORIES = ['All', 'General', 'Academic', 'Event Update', 'Deadline', 'Society', 'Campus Alert'];

const getCategoryColor = (cat) => {
  switch (cat) {
    case 'Deadline':
    case 'Campus Alert':
      return { bg: '#fef2f2', color: '#dc2626' };
    case 'Event Update':
      return { bg: '#ecfdf5', color: '#059669' };
    case 'Academic':
      return { bg: '#eff6ff', color: '#2563eb' };
    case 'Society':
      return { bg: '#f5f3ff', color: '#7c3aed' };
    default:
      return { bg: '#f1f5f9', color: '#334155' };
  }
};

export const AnnouncementsPage = () => {
  const { user, isStaff, isAdmin } = useAuth();
  const { success, error: toastError } = useToast();

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');

  // Composer modal state (supports both create & edit)
  const [showComposer, setShowComposer] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    content: '',
    category: 'General',
    society: '',
    pinned: false,
    attachments: []
  });

  const canModifyAnnouncement = (item) =>
    Boolean(isAdmin || (isStaff && item.author?._id && user?._id && item.author._id === user._id));

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      title: '',
      content: '',
      category: 'General',
      society: '',
      pinned: false,
      attachments: []
    });
    setShowComposer(true);
  };

  const openEditModal = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title || '',
      content: item.content || '',
      category: item.category || 'General',
      society: item.society || '',
      pinned: Boolean(item.pinned),
      attachments: Array.isArray(item.attachments) ? item.attachments : []
    });
    setShowComposer(true);
  };

  const loadAnnouncements = async (cat = selectedCategory, q = search) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (cat && cat !== 'All') params.set('category', cat);
      if (q.trim()) params.set('search', q.trim());
      const res = await announcementApi.getAll(params.toString());
      if (res.success) {
        setAnnouncements(res.announcements || []);
      }
    } catch (err) {
      toastError(err.message || 'Failed to load announcements.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements(selectedCategory, search);
  }, [selectedCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadAnnouncements(selectedCategory, search);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      toastError('Please provide both a title and announcement content.');
      return;
    }

    try {
      setSaving(true);
      const payload = {
        title: form.title.trim(),
        content: form.content.trim(),
        category: form.category,
        society: form.society.trim() || undefined,
        pinned: form.pinned,
        attachments: form.attachments.map((a) => a._id)
      };

      const res = editingId
        ? await announcementApi.update(editingId, payload)
        : await announcementApi.create(payload);

      if (res.success) {
        success(editingId ? 'Announcement updated!' : 'Announcement published to campus noticeboard!');
        setShowComposer(false);
        setEditingId(null);
        setForm({
          title: '',
          content: '',
          category: 'General',
          society: '',
          pinned: false,
          attachments: []
        });
        loadAnnouncements(selectedCategory, search);
      }
    } catch (err) {
      toastError(err.message || 'Failed to save announcement.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await announcementApi.delete(id);
      success('Announcement removed.');
      setAnnouncements((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      toastError(err.message || 'Failed to delete announcement.');
    }
  };

  return (
    <div style={{ padding: '2.75rem 0 5rem 0' }}>
      <div className="container" style={{ maxWidth: '1040px' }}>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '1.5rem',
            flexWrap: 'wrap',
            marginBottom: '2rem'
          }}
        >
          <div>
            <span className="section-tag">Campus Noticeboard</span>
            <h1 style={{ fontSize: '2.25rem', letterSpacing: '-0.03em', marginBottom: '0.35rem' }}>
              Announcements &amp; Updates
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '600px' }}>
              Official notices, deadline reminders, society bulletins, and downloadable attachments powered by Amazon S3.
            </p>
          </div>

          {isStaff && (
            <button className="btn btn-primary" onClick={openCreateModal}>
              + Post Announcement
            </button>
          )}
        </div>

        {/* Search & Category Filter Bar */}
        <div
          className="card"
          style={{
            padding: '1rem 1.25rem',
            marginBottom: '1.75rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.9rem'
          }}
        >
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Search announcements by keyword or society..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ flex: 1, minWidth: '220px' }}
            />
            <button type="submit" className="btn btn-secondary">
              Search
            </button>
          </form>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={selectedCategory === cat ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                style={{ borderRadius: 'var(--radius-full)' }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Announcements List */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="skeleton" style={{ height: '140px', borderRadius: 'var(--radius-lg)' }} />
            <div className="skeleton" style={{ height: '140px', borderRadius: 'var(--radius-lg)' }} />
          </div>
        ) : announcements.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📢</div>
            <h3 className="empty-state-title">No announcements found</h3>
            <p className="empty-state-desc">
              Try clearing your filters or check back later for new campus updates.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            {announcements.map((item) => {
              const badgeStyle = getCategoryColor(item.category);
              const dateLabel = new Date(item.publishedAt || item.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              });

              return (
                <article
                  key={item._id}
                  className="card"
                  style={{
                    padding: '1.5rem 1.75rem',
                    borderLeft: item.pinned ? '4px solid var(--brand-primary)' : '1px solid var(--border-subtle)'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '1rem',
                      flexWrap: 'wrap',
                      marginBottom: '0.6rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {item.pinned && (
                        <span
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            padding: '0.18rem 0.55rem',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: 'var(--primary-50)',
                            color: 'var(--primary-700)'
                          }}
                        >
                          Pinned
                        </span>
                      )}
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '0.18rem 0.6rem',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: badgeStyle.bg,
                          color: badgeStyle.color
                        }}
                      >
                        {item.category}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {item.society} • {dateLabel}
                      </span>
                    </div>

                    {canModifyAnnouncement(item) && (
                      <div style={{ display: 'flex', gap: '0.45rem' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEditModal(item)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => handleDelete(item._id)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>

                  <h2 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>
                    {item.title}
                  </h2>
                  <p
                    style={{
                      fontSize: '0.93rem',
                      color: 'var(--text-muted)',
                      lineHeight: 1.65,
                      whiteSpace: 'pre-line',
                      marginBottom: item.attachments?.length ? '1rem' : 0
                    }}
                  >
                    {item.content}
                  </p>

                  {item.attachments?.length > 0 && (
                    <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                        ATTACHMENTS
                      </div>
                      <ResourceList resources={item.attachments} />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Organizer / Admin Announcement Composer Modal */}
      <Modal
        isOpen={showComposer}
        onClose={() => {
          setShowComposer(false);
          setEditingId(null);
        }}
        title={editingId ? 'Edit Campus Announcement' : 'Publish Campus Announcement'}
      >
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label className="form-label">
              <span>Title</span>
              <span className="required">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. HackNSUT 2026 Rulebook Released"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-control"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Society / Office</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. IEEE NSUT"
                value={form.society}
                onChange={(e) => setForm((p) => ({ ...p, society: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              <span>Message</span>
              <span className="required">*</span>
            </label>
            <textarea
              rows={4}
              className="form-control"
              placeholder="Write the announcement details for students..."
              value={form.content}
              onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Attachment (Optional — Stored in Amazon S3)</label>
            <FileUploader
              category="announcement-attachment"
              visibility="campus"
              label="Attach PDF or Image Notice"
              onUploaded={(asset) =>
                setForm((p) => ({ ...p, attachments: [...p.attachments, asset] }))
              }
            />
            {form.attachments.length > 0 && (
              <div style={{ marginTop: '0.6rem' }}>
                <ResourceList
                  resources={form.attachments}
                  canDelete
                  onDeleted={(deletedId) =>
                    setForm((p) => ({
                      ...p,
                      attachments: p.attachments.filter((a) => a._id !== deletedId)
                    }))
                  }
                />
              </div>
            )}
          </div>

          {isAdmin && (
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '0.88rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.pinned}
                onChange={(e) => setForm((p) => ({ ...p, pinned: e.target.checked }))}
              />
              Pin this announcement to the top of the noticeboard
            </label>
          )}

          <button type="submit" className="btn btn-primary" disabled={saving} style={{ width: '100%' }}>
            {saving
              ? editingId
                ? 'Saving...'
                : 'Publishing...'
              : editingId
              ? 'Save Changes'
              : 'Publish Announcement'}
          </button>
        </form>
      </Modal>
    </div>
  );
};
