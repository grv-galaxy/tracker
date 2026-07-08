import { useState, useEffect } from 'react';
import client from '../api/client';
import { Plus, Trash2, Edit2, Link as LinkIcon } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TrackedLinks() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ label: '', selector: '', isActive: true });

  const fetchLinks = async () => {
    try {
      const res = await client.get('/admin/data/links');
      if (res.data.success) setLinks(res.data.data);
    } catch (error) {
      toast.error('Failed to load links');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await client.put(`/admin/data/links/${editingId}`, formData);
        toast.success('Link updated');
      } else {
        await client.post('/admin/data/links', formData);
        toast.success('Link added');
      }
      setShowModal(false);
      fetchLinks();
    } catch (error) {
      toast.error('Failed to save link');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this link tracking?')) return;
    try {
      await client.delete(`/admin/data/links/${id}`);
      toast.success('Link deleted');
      fetchLinks();
    } catch (error) {
      toast.error('Failed to delete link');
    }
  };

  const openModal = (link = null) => {
    if (link) {
      setEditingId(link._id);
      setFormData({ label: link.label, selector: link.selector, isActive: link.isActive });
    } else {
      setEditingId(null);
      setFormData({ label: '', selector: '', isActive: true });
    }
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight mb-1">Tracked Links</h1>
          <p className="text-textMuted text-sm">Manage which UI elements are tracked for clicks.</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="flex items-center gap-2 bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Link
        </button>
      </div>

      <div className="glass rounded-xl overflow-hidden border border-border">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface/50 border-b border-border text-textMuted uppercase tracking-wider text-xs">
              <tr>
                <th className="px-6 py-4 font-medium">Label</th>
                <th className="px-6 py-4 font-medium">CSS Selector</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Total Clicks</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {loading ? (
                <tr><td colSpan="5" className="px-6 py-4 text-center text-textMuted">Loading...</td></tr>
              ) : links.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-8 text-center text-textMuted">No links tracked yet.</td></tr>
              ) : (
                links.map(link => (
                  <tr key={link._id} className="hover:bg-surface/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-surface border border-border flex items-center justify-center">
                          <LinkIcon className="w-4 h-4 text-textMuted" />
                        </div>
                        <span className="font-medium text-textMain">{link.label}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-textMuted bg-surface/30 inline-block mt-3 ml-6 rounded px-2">{link.selector}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${link.isActive ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                        {link.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold">{link.clicks}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => openModal(link)} className="p-2 text-textMuted hover:text-primary transition-colors"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(link._id)} className="p-2 text-textMuted hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass w-full max-w-md rounded-2xl border border-border p-6 animate-slide-up">
            <h2 className="text-xl font-semibold mb-6">{editingId ? 'Edit Link' : 'Add Tracked Link'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-textMuted mb-1.5 uppercase tracking-wider">Label (Friendly Name)</label>
                <input 
                  type="text" required value={formData.label} onChange={e => setFormData({...formData, label: e.target.value})}
                  className="w-full bg-surface border border-border rounded-lg py-2.5 px-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  placeholder="e.g. Resume Button"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-textMuted mb-1.5 uppercase tracking-wider">CSS Selector</label>
                <input 
                  type="text" required value={formData.selector} onChange={e => setFormData({...formData, selector: e.target.value})}
                  className="w-full bg-surface border border-border rounded-lg py-2.5 px-3 font-mono text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  placeholder="e.g. #download-resume or .btn-primary"
                />
              </div>
              <div className="flex items-center gap-2 pt-2">
                <input 
                  type="checkbox" id="isActive" checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})}
                  className="w-4 h-4 rounded border-border bg-surface text-primary focus:ring-primary focus:ring-offset-background"
                />
                <label htmlFor="isActive" className="text-sm text-textMain">Active (Tracking enabled)</label>
              </div>
              
              <div className="flex justify-end gap-3 pt-6 border-t border-border mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-surface transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg text-sm font-medium bg-primary text-white hover:bg-blue-600 transition-colors">Save Link</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
