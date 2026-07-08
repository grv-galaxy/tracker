import { useState, useEffect } from 'react';
import client from '../api/client';
import toast from 'react-hot-toast';

export default function Sessions() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });

  const fetchSessions = async (page = 1) => {
    setLoading(true);
    try {
      const res = await client.get(`/admin/data/sessions?page=${page}`);
      if (res.data.success) {
        setSessions(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (error) {
      toast.error('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions(1);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight mb-1">Sessions</h1>
        <p className="text-textMuted text-sm">Raw visitor session logs.</p>
      </div>

      <div className="glass rounded-xl overflow-hidden border border-border">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface/50 border-b border-border text-textMuted uppercase tracking-wider text-xs">
              <tr>
                <th className="px-6 py-4 font-medium">Session ID / Date</th>
                <th className="px-6 py-4 font-medium">Country</th>
                <th className="px-6 py-4 font-medium">Device / Browser</th>
                <th className="px-6 py-4 font-medium">Duration</th>
                <th className="px-6 py-4 font-medium">Pages Visited</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {loading ? (
                <tr><td colSpan="5" className="px-6 py-4 text-center text-textMuted">Loading...</td></tr>
              ) : sessions.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-8 text-center text-textMuted">No sessions recorded yet.</td></tr>
              ) : (
                sessions.map(s => (
                  <tr key={s._id} className="hover:bg-surface/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-mono text-xs text-textMuted mb-1">{s.sessionId}</div>
                      <div className="text-textMain">{new Date(s.startTime).toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4">
                      {s.country === 'Unknown' ? <span className="text-textMuted">Unknown</span> : <span className="font-medium">{s.country}</span>}
                    </td>
                    <td className="px-6 py-4 text-textMuted">
                      {s.device || 'Unknown'} / {s.browser || 'Unknown'}
                    </td>
                    <td className="px-6 py-4 font-mono">{s.duration}s</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {s.pagesVisited.map((p, i) => (
                          <span key={i} className="px-2 py-0.5 bg-surface rounded text-xs border border-border text-textMuted">{p}</span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination controls */}
        {pagination.pages > 1 && (
          <div className="p-4 border-t border-border flex justify-between items-center bg-surface/30">
            <span className="text-xs text-textMuted">Page {pagination.page} of {pagination.pages} (Total: {pagination.total})</span>
            <div className="flex gap-2">
              <button 
                disabled={pagination.page === 1}
                onClick={() => fetchSessions(pagination.page - 1)}
                className="px-3 py-1 bg-surface border border-border rounded text-sm disabled:opacity-50 hover:bg-surfaceHover transition-colors"
              >
                Previous
              </button>
              <button 
                disabled={pagination.page === pagination.pages}
                onClick={() => fetchSessions(pagination.page + 1)}
                className="px-3 py-1 bg-surface border border-border rounded text-sm disabled:opacity-50 hover:bg-surfaceHover transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
