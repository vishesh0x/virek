import { useId, useRef, useState, type ChangeEvent } from 'react';
import { Image as ImageIcon, Upload, RefreshCw } from 'lucide-react';
import { toSafeDisplayImageUrl } from '../../utils/securityValidation';
import { OptimizedImage } from '../OptimizedImage';

interface AdminImageFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  token: string;
}

const MAX_CLIENT_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

export function AdminImageField({
  label,
  value,
  onChange,
  token,
}: AdminImageFieldProps) {
  const urlInputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const safePreview = toSafeDisplayImageUrl(value);

  const handleFilePick = async (e: ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setUploadError('Select a PNG, JPEG, or WebP image file.');
      return;
    }

    if (file.size > MAX_CLIENT_FILE_BYTES) {
      setUploadError('Image file must be under 2 MB.');
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          dataBase64: dataUrl,
        }),
      });

      const result = (await res.json()) as {
        success?: boolean;
        url?: string;
        message?: string;
      };

      if (!res.ok || !result.success || !result.url) {
        setUploadError(result.message || 'Image upload failed.');
        return;
      }

      onChange(result.url);
    } catch {
      setUploadError('Upload failed. Check your connection and try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={urlInputId}
          className="text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
        >
          {label}
        </label>
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFilePick}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] hover:border-[#111111] cursor-pointer disabled:opacity-60"
          >
            {uploading ? (
              <>
                <RefreshCw className="w-3 h-3 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-3 h-3" />
                Upload Image
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-3 items-start">
        <div className="aspect-[16/10] w-full rounded-[4px] border border-[#E2E2DC] dark:border-[#232327] bg-[#EFEFEA] dark:bg-[#1A1A1E] overflow-hidden flex items-center justify-center">
          <OptimizedImage
            src={safePreview}
            alt="Asset preview"
            width={240}
            fit="cover"
            className="w-full h-full object-cover"
            fallback={<ImageIcon className="w-5 h-5 text-[#8E8E88]" />}
          />
        </div>

        <div className="space-y-1.5">
          <input
            id={urlInputId}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://... or /uploads/..."
            className="w-full px-3 py-2 text-xs font-mono rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
          />
          <p className="text-[11px] text-[#666660] dark:text-[#8E8E88]">
            Upload PNG/JPEG/WebP (stored in R2 when configured or server uploads) or paste a valid HTTPS image URL.
          </p>
          {uploadError && (
            <p className="text-xs text-red-600 dark:text-red-400" role="alert">
              {uploadError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
