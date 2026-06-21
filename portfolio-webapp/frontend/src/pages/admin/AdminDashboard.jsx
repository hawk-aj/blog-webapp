import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminDashboard.css';

// ── Palette (dynamic / active-state colours only) ─────────────────────────────
const P = {
  espresso:      '#FAF7F2',
  maroon:        '#FAF7F2',
  coral:         '#2E5EF5',
  cream:         '#1A2744',
  sage:          '#5A7BA8',
  border:        'rgba(26,39,68,0.12)',
  borderSubtle:  'rgba(26,39,68,0.06)',
  bgSurface:     '#FFFFFF',
  bgElevated:    '#FFFFFF',
  textSecondary: '#5A7BA8',
  textMuted:     'rgba(90,123,168,0.60)',
  shadowSm:      '0 1px 4px rgba(26,39,68,0.08)',
};

// ── Shared inline styles (colours / component-level, not layout) ──────────────
const c = {
  card: {
    background: P.bgSurface, borderRadius: '12px', padding: '1.5rem',
    border: `1px solid ${P.border}`, boxShadow: P.shadowSm, marginBottom: '1.5rem',
  },
  cardTitle: { fontWeight: '700', color: P.cream, fontSize: '1rem', marginBottom: '1.25rem' },

  label: {
    display: 'block', fontSize: '0.75rem', fontWeight: '600',
    color: P.textMuted, marginBottom: '0.3rem',
    textTransform: 'uppercase', letterSpacing: '0.06em',
  },
  input: {
    width: '100%', padding: '0.6rem 0.85rem',
    border: `1.5px solid ${P.border}`, borderRadius: '8px',
    fontSize: '1rem', outline: 'none', boxSizing: 'border-box',
    fontFamily: 'Inter, sans-serif', background: P.bgElevated,
    color: P.cream, transition: 'border-color 0.2s',
  },
  inputFocus: { borderColor: P.coral },
  textarea: {
    width: '100%', padding: '0.6rem 0.85rem',
    border: `1.5px solid ${P.border}`, borderRadius: '8px',
    fontSize: '1rem', outline: 'none', boxSizing: 'border-box',
    fontFamily: 'Inter, sans-serif', background: P.bgElevated,
    color: P.cream, resize: 'vertical', minHeight: '100px',
  },
  fieldGroup: { marginBottom: '1rem' },
  row: { display: 'flex', gap: '1rem', flexWrap: 'wrap' },

  btn:        { padding: '0.55rem 1.25rem', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '600', fontFamily: 'var(--font-primary)', transition: 'background 0.15s' },
  btnPrimary: { background: P.coral, color: '#FFFFFF' },
  btnDanger:  { background: 'rgba(240,82,122,0.08)', color: '#F0527A', border: '1px solid rgba(240,82,122,0.25)' },
  btnGhost:   { background: P.bgSurface, color: P.sage, border: `1px solid ${P.border}` },

  error:   { background: 'rgba(240,82,122,0.08)', border: '1px solid rgba(240,82,122,0.25)', color: '#F0527A',  borderRadius: '8px', padding: '0.65rem 1rem', fontSize: '0.875rem', marginBottom: '1rem' },
  success: { background: 'rgba(46,94,245,0.08)',  border: '1px solid rgba(46,94,245,0.20)',  color: P.coral,   borderRadius: '8px', padding: '0.65rem 1rem', fontSize: '0.875rem', marginBottom: '1rem' },

  table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' },
  th:    { textAlign: 'left', padding: '0.6rem 0.75rem', borderBottom: `2px solid ${P.borderSubtle}`, color: P.textMuted, fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' },
  td:    { padding: '0.75rem', borderBottom: `1px solid ${P.borderSubtle}`, color: P.cream, verticalAlign: 'top' },

  badge: {
    display: 'inline-block', padding: '0.2rem 0.6rem', borderRadius: '20px',
    fontSize: '0.75rem', fontWeight: '500',
    background: 'rgba(46,94,245,0.08)', color: P.coral,
    marginRight: '0.35rem', marginBottom: '0.2rem',
  },
  tokenBox: {
    background: P.espresso, color: P.cream,
    fontFamily: 'var(--font-mono)',
    borderRadius: '8px', padding: '1rem 1.25rem',
    fontSize: '0.85rem', wordBreak: 'break-all', marginBottom: '0.75rem',
    border: `1px solid ${P.border}`,
  },

  navBtn: {
    display: 'block', width: '100%', textAlign: 'left',
    padding: '0.7rem 1.25rem', background: 'none', border: 'none',
    color: P.textMuted, cursor: 'pointer',
    fontSize: '0.875rem', fontFamily: 'var(--font-primary)', transition: 'all 0.15s',
  },
  navBtnActive: {
    color: P.coral, fontWeight: '600',
    borderLeft: `3px solid ${P.coral}`,
    paddingLeft: 'calc(1.25rem - 3px)',
    background: 'rgba(46,94,245,0.08)',
  },
};

const TABS = [
  { id: 'blogs',      label: 'Blog Posts' },
  { id: 'profile',    label: 'Profile'    },
  { id: 'experience', label: 'Experience' },
  { id: 'ramblings',  label: 'Ramblings'  },
];

// ── API hook ──────────────────────────────────────────────────────────────────
function useApi(token, navigate) {
  return useCallback((method, url, data) => {
    const cfg = { headers: { Authorization: `Bearer ${token}` } };
    const call = method === 'get'    ? axios.get(url, cfg)
               : method === 'delete' ? axios.delete(url, cfg)
               : method === 'put'    ? axios.put(url, data, cfg)
               :                       axios.post(url, data, cfg);
    return call.catch(e => {
      if (e.response?.status === 401) { sessionStorage.removeItem('admin_token'); navigate('/admin'); }
      throw e;
    });
  }, [token, navigate]);
}

function StatusMsg({ error, success }) {
  return (
    <>
      {error   && <div style={c.error}>{error}</div>}
      {success && <div style={c.success}>{success}</div>}
    </>
  );
}

function FocusInput({ name, focused, setFocused, style, ...props }) {
  return (
    <input
      style={{ ...c.input, ...(focused === name ? c.inputFocus : {}), ...style }}
      onFocus={() => setFocused(name)}
      onBlur={() => setFocused('')}
      {...props}
    />
  );
}

// ── Overview ──────────────────────────────────────────────────────────────────
function OverviewPanel({ api }) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [revealed, setReveal] = useState(false);

  const fetch = async () => {
    setLoading(true); setError('');
    try { setData((await api('get', '/api/admin/jupyter-token')).data); setReveal(true); }
    catch (e) { setError(e.response?.data?.error || 'Failed to fetch token'); }
    finally { setLoading(false); }
  };

  return (
    <div style={c.card}>
      <p style={c.cardTitle}>JupyterLab Token</p>
      <p style={{ color: P.textSecondary, fontSize: '0.875rem', marginBottom: '1.25rem', lineHeight: '1.6' }}>
        Retrieve the current authentication token for{' '}
        <strong style={{ color: P.cream }}>jupyter.aaryajha.com</strong>.
      </p>
      <StatusMsg error={error} />
      {revealed && data && (
        <>
          <p style={{ fontSize: '0.72rem', color: P.textMuted, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Token</p>
          <div style={c.tokenBox}>{data.token}</div>
          {data.url && (
            <>
              <p style={{ fontSize: '0.72rem', color: P.textMuted, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>URL</p>
              <div style={{ ...c.tokenBox, color: P.coral }}>{data.url}</div>
            </>
          )}
          <button style={{ ...c.btn, ...c.btnGhost }} onClick={() => { setData(null); setReveal(false); }}>Hide</button>
        </>
      )}
      {!revealed && (
        <button style={{ ...c.btn, ...c.btnPrimary }} onClick={fetch} disabled={loading}>
          {loading ? 'Fetching...' : 'Show Token'}
        </button>
      )}
    </div>
  );
}

// ── Markdown toolbar ──────────────────────────────────────────────────────────
function MarkdownToolbar({ textareaRef, value, onChange }) {
  const insert = (before, after = '', placeholder = 'text') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end   = el.selectionEnd;
    const sel   = value.substring(start, end) || placeholder;
    onChange(value.substring(0, start) + before + sel + after + value.substring(end));
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + sel.length);
    }, 0);
  };

  const insertLine = (prefix) => {
    const el = textareaRef.current;
    if (!el) return;
    const start     = el.selectionStart;
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const newVal    = value.substring(0, lineStart) + prefix + value.substring(lineStart);
    onChange(newVal);
    setTimeout(() => { el.focus(); el.setSelectionRange(lineStart + prefix.length, lineStart + prefix.length); }, 0);
  };

  const tools = [
    { label: 'B',   title: 'Bold',        action: () => insert('**', '**', 'bold text'),       style: { fontWeight: '700' } },
    { label: 'I',   title: 'Italic',      action: () => insert('*',  '*',  'italic text'),     style: { fontStyle: 'italic' } },
    { label: 'H2',  title: 'Heading 2',   action: () => insertLine('## ') },
    { label: 'H3',  title: 'Heading 3',   action: () => insertLine('### ') },
    { label: '`',   title: 'Inline code', action: () => insert('`',  '`',  'code') },
    { label: '```', title: 'Code block',  action: () => insert('\n```\n', '\n```', 'code here') },
    { label: 'Link',title: 'Link',        action: () => insert('[',  '](url)', 'link text') },
    { label: 'Img', title: 'Image (paste URL)', action: () => insert('![', '](https://)', 'alt text') },
    { label: '---', title: 'Divider',     action: () => insert('\n\n---\n\n', '') },
    { label: '• ',  title: 'Bullet list', action: () => insertLine('- ') },
    { label: '1.', title: 'Numbered list',action: () => insertLine('1. ') },
    { label: '>',   title: 'Blockquote',  action: () => insertLine('> ') },
  ];

  const btnStyle = {
    padding: '0.25rem 0.55rem', border: `1px solid ${P.border}`, borderRadius: '4px',
    background: P.bgSurface, cursor: 'pointer', fontSize: '0.75rem',
    fontFamily: 'var(--font-mono)', color: P.cream, lineHeight: 1.4,
    transition: 'background 0.1s, color 0.1s',
  };

  return (
    <div style={{
      display: 'flex', gap: '0.25rem', flexWrap: 'wrap',
      padding: '0.5rem 0.6rem', background: 'var(--bg-primary)',
      borderRadius: '8px 8px 0 0', border: `1.5px solid ${P.border}`, borderBottom: 'none',
    }}>
      {tools.map(t => (
        <button key={t.label} type="button" title={t.title}
          onMouseDown={e => { e.preventDefault(); t.action(); }}
          style={{ ...btnStyle, ...(t.style || {}) }}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

// ── Blogs ─────────────────────────────────────────────────────────────────────
const emptyBlog = { title: '', excerpt: '', date: '', tags: '', content: '' };

function BlogsPanel({ api }) {
  const [blogs, setBlogs]     = useState([]);
  const [editing, setEdit]    = useState(null);
  const [form, setForm]       = useState(emptyBlog);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');
  const [focused, setFocused] = useState('');
  const contentRef            = useRef(null);

  useEffect(() => { load(); }, []);
  const load = async () => {
    try { setBlogs((await api('get', '/api/admin/blogs')).data); }
    catch { setError('Failed to load blogs'); }
  };

  const openNew  = () => { setForm(emptyBlog); setEdit('new'); setError(''); setSuccess(''); };
  const openEdit = (b) => { setForm({ ...b, tags: Array.isArray(b.tags) ? b.tags.join(', ') : b.tags }); setEdit(b); setError(''); setSuccess(''); };
  const cancel   = () => { setEdit(null); setError(''); setSuccess(''); };
  const payload  = (f) => ({ ...f, tags: f.tags.split(',').map(t => t.trim()).filter(Boolean) });

  const save = async () => {
    setError(''); setSuccess('');
    try {
      if (editing === 'new') { await api('post', '/api/admin/blogs', payload(form)); setSuccess('Post created.'); }
      else                   { await api('put', `/api/admin/blogs/${editing.id}`, payload(form)); setSuccess('Post updated.'); }
      await load(); setEdit(null);
    } catch (e) { setError(e.response?.data?.error || 'Save failed'); }
  };

  const del = async (id) => {
    if (!confirm('Delete this post?')) return;
    try { await api('delete', `/api/admin/blogs/${id}`); await load(); }
    catch { setError('Delete failed'); }
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.1rem', color: P.cream }}>Blog Posts</h2>
        {!editing && <button style={{ ...c.btn, ...c.btnPrimary }} onClick={openNew}>+ New Post</button>}
      </div>
      <StatusMsg error={error} success={success} />

      {editing ? (
        <div style={c.card}>
          <p style={c.cardTitle}>{editing === 'new' ? 'New Post' : 'Edit Post'}</p>
          {['title', 'excerpt', 'date'].map(f => (
            <div style={c.fieldGroup} key={f}>
              <label style={c.label}>{f}</label>
              <FocusInput name={f} focused={focused} setFocused={setFocused}
                value={form[f] || ''} onChange={e => setForm({ ...form, [f]: e.target.value })} />
            </div>
          ))}
          <div style={c.fieldGroup}>
            <label style={c.label}>Tags (comma-separated)</label>
            <FocusInput name="tags" focused={focused} setFocused={setFocused}
              value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })}
              placeholder="Machine Learning, Data Science" />
          </div>
          <div style={c.fieldGroup}>
            <label style={c.label}>Content (Markdown)</label>
            <MarkdownToolbar
              textareaRef={contentRef}
              value={form.content || ''}
              onChange={v => setForm({ ...form, content: v })}
            />
            <textarea ref={contentRef} style={{ ...c.textarea, minHeight: '280px', borderTopLeftRadius: 0, borderTopRightRadius: 0 }}
              value={form.content || ''} onChange={e => setForm({ ...form, content: e.target.value })} />
            <p style={{ fontSize: '0.72rem', color: P.textMuted, marginTop: '0.35rem' }}>
              Supports Markdown — use the toolbar or type directly. Images: paste any public URL.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button style={{ ...c.btn, ...c.btnPrimary }} onClick={save}>Save</button>
            <button style={{ ...c.btn, ...c.btnGhost }} onClick={cancel}>Cancel</button>
          </div>
        </div>
      ) : (
        <div style={c.card}>
          <div className="admin-table-wrap">
            <table style={c.table}>
              <thead>
                <tr>
                  <th style={c.th}>Title</th><th style={c.th}>Date</th>
                  <th style={c.th}>Tags</th><th style={c.th}></th>
                </tr>
              </thead>
              <tbody>
                {blogs.map(b => (
                  <tr key={b.id}>
                    <td style={c.td}><strong>{b.title}</strong></td>
                    <td style={{ ...c.td, fontFamily: 'DM Mono, monospace', fontSize: '0.8rem', color: P.textSecondary, whiteSpace: 'nowrap' }}>{b.date}</td>
                    <td style={c.td}>{(b.tags || []).map(t => <span style={c.badge} key={t}>{t}</span>)}</td>
                    <td style={{ ...c.td, whiteSpace: 'nowrap' }}>
                      <button style={{ ...c.btn, ...c.btnGhost, marginRight: '0.5rem' }} onClick={() => openEdit(b)}>Edit</button>
                      <button style={{ ...c.btn, ...c.btnDanger }} onClick={() => del(b.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {!blogs.length && <tr><td colSpan={4} style={{ ...c.td, color: P.textMuted, textAlign: 'center' }}>No posts yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

// ── Profile ───────────────────────────────────────────────────────────────────
function ProfilePanel({ api }) {
  const [form, setForm]       = useState(null);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');
  const [focused, setFocused] = useState('');

  useEffect(() => {
    api('get', '/api/admin/profile').then(r => setForm(r.data)).catch(() => setError('Failed to load'));
  }, []);

  const set   = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const skill = (k, v) => setForm(f => ({ ...f, skills: { ...f.skills, [k]: v.split(',').map(s => s.trim()).filter(Boolean) } }));
  const save  = async () => {
    setError(''); setSuccess('');
    try { await api('put', '/api/admin/profile', form); setSuccess('Profile saved.'); }
    catch (e) { setError(e.response?.data?.error || 'Save failed'); }
  };

  if (!form) return <div style={c.card}><StatusMsg error={error} /></div>;

  return (
    <div style={c.card}>
      <p style={c.cardTitle}>Edit Profile</p>
      <StatusMsg error={error} success={success} />
      <div style={c.row}>
        {['name','title','tagline','location','availability','email','phone','github','linkedin'].map(f => (
          <div style={{ ...c.fieldGroup, flex: '1 1 200px' }} key={f}>
            <label style={c.label}>{f}</label>
            <FocusInput name={f} focused={focused} setFocused={setFocused}
              value={form[f] || ''} onChange={e => set(f, e.target.value)} />
          </div>
        ))}
      </div>
      <div style={c.fieldGroup}>
        <label style={c.label}>Bio</label>
        <textarea style={c.textarea} value={form.bio || ''} onChange={e => set('bio', e.target.value)} />
      </div>
      <p style={{ fontWeight: '600', color: P.textMuted, fontSize: '0.72rem', margin: '1rem 0 0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Skills</p>
      {form.skills && Object.entries(form.skills).map(([k, v]) => (
        <div style={c.fieldGroup} key={k}>
          <label style={c.label}>{k} (comma-separated)</label>
          <FocusInput name={k} focused={focused} setFocused={setFocused}
            value={Array.isArray(v) ? v.join(', ') : v}
            onChange={e => skill(k, e.target.value)} />
        </div>
      ))}
      <button style={{ ...c.btn, ...c.btnPrimary, marginTop: '0.5rem' }} onClick={save}>Save Profile</button>
    </div>
  );
}

// ── Experience ────────────────────────────────────────────────────────────────
const emptyExp = { company: '', position: '', duration: '', location: '', description: '' };

function ExperiencePanel({ api }) {
  const [items, setItems]     = useState([]);
  const [editing, setEdit]    = useState(null);
  const [form, setForm]       = useState(emptyExp);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');
  const [focused, setFocused] = useState('');

  useEffect(() => { load(); }, []);
  const load     = async () => { try { setItems((await api('get', '/api/admin/experience')).data); } catch { setError('Failed to load'); } };
  const openNew  = () => { setForm(emptyExp); setEdit('new'); setError(''); setSuccess(''); };
  const openEdit = (e) => { setForm({ ...e, description: Array.isArray(e.description) ? e.description.join('\n') : e.description }); setEdit(e); setError(''); setSuccess(''); };
  const cancel   = () => { setEdit(null); setError(''); setSuccess(''); };
  const payload  = (f) => ({ ...f, description: f.description.split('\n').map(s => s.trim()).filter(Boolean) });

  const save = async () => {
    setError(''); setSuccess('');
    try {
      if (editing === 'new') { await api('post', '/api/admin/experience', payload(form)); setSuccess('Added.'); }
      else                   { await api('put', `/api/admin/experience/${editing.id}`, payload(form)); setSuccess('Updated.'); }
      await load(); setEdit(null);
    } catch (e) { setError(e.response?.data?.error || 'Save failed'); }
  };

  const del = async (id) => {
    if (!confirm('Delete this entry?')) return;
    try { await api('delete', `/api/admin/experience/${id}`); await load(); }
    catch { setError('Delete failed'); }
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.1rem', color: P.cream }}>Work Experience</h2>
        {!editing && <button style={{ ...c.btn, ...c.btnPrimary }} onClick={openNew}>+ Add Entry</button>}
      </div>
      <StatusMsg error={error} success={success} />

      {editing ? (
        <div style={c.card}>
          <p style={c.cardTitle}>{editing === 'new' ? 'New Entry' : 'Edit Entry'}</p>
          <div style={c.row}>
            {['company','position','duration','location'].map(f => (
              <div style={{ ...c.fieldGroup, flex: '1 1 180px' }} key={f}>
                <label style={c.label}>{f}</label>
                <FocusInput name={f} focused={focused} setFocused={setFocused}
                  value={form[f] || ''} onChange={e => setForm({ ...form, [f]: e.target.value })} />
              </div>
            ))}
          </div>
          <div style={c.fieldGroup}>
            <label style={c.label}>Description (one bullet per line)</label>
            <textarea style={{ ...c.textarea, minHeight: '120px' }}
              value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button style={{ ...c.btn, ...c.btnPrimary }} onClick={save}>Save</button>
            <button style={{ ...c.btn, ...c.btnGhost }} onClick={cancel}>Cancel</button>
          </div>
        </div>
      ) : (
        items.map(item => (
          <div style={c.card} key={item.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <strong style={{ color: P.cream }}>{item.position}</strong>
                <span style={{ color: P.coral, margin: '0 0.4rem' }}>@</span>
                <strong style={{ color: P.coral }}>{item.company}</strong>
                <p style={{ color: P.textMuted, fontSize: '0.78rem', margin: '0.25rem 0 0', fontFamily: 'DM Mono, monospace' }}>
                  {item.duration} &middot; {item.location}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                <button style={{ ...c.btn, ...c.btnGhost }} onClick={() => openEdit(item)}>Edit</button>
                <button style={{ ...c.btn, ...c.btnDanger }} onClick={() => del(item.id)}>Delete</button>
              </div>
            </div>
            <ul style={{ margin: '0.75rem 0 0', paddingLeft: '1.25rem', color: P.textSecondary, fontSize: '0.875rem' }}>
              {(item.description || []).map((d, i) => <li key={i}>{d}</li>)}
            </ul>
          </div>
        ))
      )}
    </>
  );
}

// ── Ramblings ─────────────────────────────────────────────────────────────────
const emptyRambling = { title: '', content: '', date: '', mood: '' };

function RamblingsPanel({ api }) {
  const [items, setItems]     = useState([]);
  const [editing, setEdit]    = useState(null);
  const [form, setForm]       = useState(emptyRambling);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');
  const [focused, setFocused] = useState('');

  useEffect(() => { load(); }, []);
  const load     = async () => { try { setItems((await api('get', '/api/admin/ramblings')).data); } catch { setError('Failed to load'); } };
  const openNew  = () => { setForm(emptyRambling); setEdit('new'); setError(''); setSuccess(''); };
  const openEdit = (r) => { setForm(r); setEdit(r); setError(''); setSuccess(''); };
  const cancel   = () => { setEdit(null); setError(''); setSuccess(''); };

  const save = async () => {
    setError(''); setSuccess('');
    try {
      if (editing === 'new') { await api('post', '/api/admin/ramblings', form); setSuccess('Added.'); }
      else                   { await api('put', `/api/admin/ramblings/${editing.id}`, form); setSuccess('Updated.'); }
      await load(); setEdit(null);
    } catch (e) { setError(e.response?.data?.error || 'Save failed'); }
  };

  const del = async (id) => {
    if (!confirm('Delete this rambling?')) return;
    try { await api('delete', `/api/admin/ramblings/${id}`); await load(); }
    catch { setError('Delete failed'); }
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.1rem', color: P.cream }}>Ramblings</h2>
        {!editing && <button style={{ ...c.btn, ...c.btnPrimary }} onClick={openNew}>+ New</button>}
      </div>
      <StatusMsg error={error} success={success} />

      {editing ? (
        <div style={c.card}>
          <p style={c.cardTitle}>{editing === 'new' ? 'New Rambling' : 'Edit Rambling'}</p>
          <div style={c.row}>
            {['title','date','mood'].map(f => (
              <div style={{ ...c.fieldGroup, flex: '1 1 180px' }} key={f}>
                <label style={c.label}>{f}</label>
                <FocusInput name={f} focused={focused} setFocused={setFocused}
                  value={form[f] || ''} onChange={e => setForm({ ...form, [f]: e.target.value })} />
              </div>
            ))}
          </div>
          <div style={c.fieldGroup}>
            <label style={c.label}>Content</label>
            <textarea style={{ ...c.textarea, minHeight: '140px' }}
              value={form.content || ''} onChange={e => setForm({ ...form, content: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button style={{ ...c.btn, ...c.btnPrimary }} onClick={save}>Save</button>
            <button style={{ ...c.btn, ...c.btnGhost }} onClick={cancel}>Cancel</button>
          </div>
        </div>
      ) : (
        <div style={c.card}>
          <div className="admin-table-wrap">
            <table style={c.table}>
              <thead>
                <tr>
                  <th style={c.th}>Title</th><th style={c.th}>Date</th>
                  <th style={c.th}>Mood</th><th style={c.th}></th>
                </tr>
              </thead>
              <tbody>
                {items.map(r => (
                  <tr key={r.id}>
                    <td style={c.td}><strong>{r.title}</strong></td>
                    <td style={{ ...c.td, fontFamily: 'DM Mono, monospace', fontSize: '0.8rem', color: P.textSecondary, whiteSpace: 'nowrap' }}>{r.date}</td>
                    <td style={c.td}><span style={c.badge}>{r.mood}</span></td>
                    <td style={{ ...c.td, whiteSpace: 'nowrap' }}>
                      <button style={{ ...c.btn, ...c.btnGhost, marginRight: '0.5rem' }} onClick={() => openEdit(r)}>Edit</button>
                      <button style={{ ...c.btn, ...c.btnDanger }} onClick={() => del(r.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {!items.length && <tr><td colSpan={4} style={{ ...c.td, color: P.textMuted, textAlign: 'center' }}>No ramblings yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

// ── Dashboard shell ───────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate = useNavigate();
  const [tab, setTab]         = useState('blogs');
  const [token, setToken]     = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const t = sessionStorage.getItem('admin_token');
    if (!t) { navigate('/admin'); return; }
    setToken(t);
  }, [navigate]);

  const api    = useApi(token, navigate);
  const logout = () => { sessionStorage.removeItem('admin_token'); navigate('/admin'); };
  const label  = TABS.find(t => t.id === tab)?.label || '';

  const switchTab = (id) => { setTab(id); setSidebarOpen(false); };

  return (
    <div className="admin-layout">
      {/* Mobile overlay */}
      <div
        className={`admin-overlay${sidebarOpen ? ' open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`admin-sidebar${sidebarOpen ? ' open' : ''}`}>
        <div className="admin-side-header">
          <p style={{ color: P.cream, fontWeight: '700', fontSize: '1rem', margin: 0 }}>Admin</p>
          <p style={{ color: P.textMuted, fontSize: '0.75rem', margin: '0.25rem 0 0', fontFamily: 'DM Mono, monospace' }}>aaryajha.com</p>
        </div>
        <nav className="admin-nav">
          {TABS.map(t => (
            <button
              key={t.id}
              style={{ ...c.navBtn, ...(tab === t.id ? c.navBtnActive : {}) }}
              onClick={() => switchTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <button className="admin-logout" onClick={logout}>Log out</button>
      </aside>

      {/* Main */}
      <div className="admin-main">
        <div className="admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              className="admin-hamburger"
              onClick={() => setSidebarOpen(o => !o)}
              aria-label="Toggle menu"
            >
              &#9776;
            </button>
            <span style={{ fontWeight: '700', color: P.cream, fontSize: '1.1rem' }}>{label}</span>
          </div>
          <span className="admin-topbar-meta" style={{ fontSize: '0.75rem', color: P.textMuted, fontFamily: 'DM Mono, monospace' }}>
            session &middot; 1h
          </span>
        </div>

        <div className="admin-content">
          {token && tab === 'blogs'      && <BlogsPanel      api={api} />}
          {token && tab === 'profile'    && <ProfilePanel    api={api} />}
          {token && tab === 'experience' && <ExperiencePanel api={api} />}
          {token && tab === 'ramblings'  && <RamblingsPanel  api={api} />}
        </div>
      </div>
    </div>
  );
}
