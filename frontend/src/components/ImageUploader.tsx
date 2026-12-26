'use client';

import { useState } from 'react';
import { Upload, X, Link as LinkIcon } from 'lucide-react';
import { uploadItemImage } from '@/lib/api';

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}

export function ImageUploader({
  value,
  onChange,
  label = 'Item photograph (optional)',
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a PNG, JPG, or WEBP image file.');
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setError('Image size must be under 4 MB.');
      return;
    }

    setError('');
    setUploading(true);
    try {
      const url = await uploadItemImage(file);
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-ink">{label}</label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="flex items-center justify-center gap-2 px-4 py-3 border border-dashed border-hairline rounded bg-canvas hover:bg-subtle cursor-pointer transition-colors text-sm font-medium text-ink">
          <Upload className="w-4 h-4 text-cobalt" />
          <span>{uploading ? 'Uploading image...' : 'Upload file (ImgBB)'}</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>

        <div className="relative flex items-center">
          <LinkIcon className="w-4 h-4 text-ink-muted absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste an image URL"
            className="w-full pl-9 pr-3 py-2.5 text-sm bg-surface border border-hairline rounded focus:border-cobalt focus:outline-none"
          />
        </div>
      </div>

      {error && <p className="text-xs text-signal-lost">{error}</p>}

      {value && (
        <div className="relative inline-block mt-2 border border-hairline rounded bg-subtle p-1.5">
          <img
            src={value}
            alt="Uploaded item preview"
            className="h-32 w-44 object-cover rounded"
          />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-ink text-white flex items-center justify-center hover:bg-signal-lost transition-colors"
            title="Remove image"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
