'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';

export default function MediaPage() {
  const [media, setMedia] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [folder, setFolder] = useState('');
  const [dragOver, setDragOver] = useState(false);

  const fetchMedia = () => {
    const url = folder ? `/api/admin/media?folder=${folder}` : '/api/admin/media';
    fetch(url).then(r => r.json()).then(setMedia);
  };

  useEffect(() => { fetchMedia(); }, [folder]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);

    for (const file of Array.from(files)) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder || 'general');
      await fetch('/api/admin/media', { method: 'POST', body: formData });
    }

    setUploading(false);
    fetchMedia();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this file?')) {
      await fetch(`/api/admin/media?id=${id}`, { method: 'DELETE' });
      fetchMedia();
    }
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    alert('URL copied to clipboard!');
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="luxury-heading text-3xl">Media Library</h1>
        <div className="flex gap-2">
          {['', 'general', 'services', 'categories', 'hero'].map(f => (
            <button
              key={f}
              onClick={() => setFolder(f)}
              className={`px-3 py-1 text-xs uppercase tracking-wider rounded-sm border transition-all ${
                folder === f ? 'bg-gold-500 text-luxury-black border-gold-500' : 'border-gold-500/30 text-gray-400'
              }`}
            >
              {f || 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Upload Zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer.files); }}
        className={`luxury-card mb-8 text-center py-12 border-2 border-dashed transition-all cursor-pointer ${
          dragOver ? 'border-gold-500 bg-gold-500/5' : 'border-gold-500/20'
        }`}
        onClick={() => document.getElementById('file-input')?.click()}
      >
        <input
          id="file-input"
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={e => handleUpload(e.target.files)}
        />
        <div className="text-4xl mb-3">📷</div>
        <p className="text-gray-300">
          {uploading ? 'Uploading...' : 'Drop files here or click to upload'}
        </p>
        <p className="text-gray-500 text-xs mt-2">JPEG, PNG, GIF, WebP, SVG — Max 10MB</p>
      </div>

      {/* Media Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {media.map((item: any) => (
          <div key={item.id} className="luxury-card p-2 group relative">
            <div className="aspect-square bg-luxury-charcoal rounded-sm overflow-hidden mb-2">
              <img
                src={item.url}
                alt={item.alt_text || item.filename}
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-xs text-gray-400 truncate">{item.filename}</p>
            <p className="text-xs text-gray-600">{(item.size / 1024).toFixed(0)} KB</p>
            
            {/* Actions overlay */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 rounded-lg">
              <button onClick={() => copyUrl(item.url)} className="px-2 py-1 bg-gold-500 text-luxury-black text-xs rounded-sm">
                Copy URL
              </button>
              <button onClick={() => handleDelete(item.id)} className="px-2 py-1 bg-red-500 text-white text-xs rounded-sm">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {media.length === 0 && (
        <div className="text-center py-16">
          <p className="text-gray-500">No media uploaded yet. Upload your first image above.</p>
        </div>
      )}
    </AdminLayout>
  );
}
