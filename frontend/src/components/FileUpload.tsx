'use client';

import React, { useState, useRef } from 'react';
import { TaskAttachment } from '../types';
import { api, getApiErrorMessage } from '../lib/api';
import { UploadCloud, FileText, Image as ImageIcon, X, Loader2, Paperclip } from 'lucide-react';

interface FileUploadProps {
  attachments: TaskAttachment[];
  onChange: (attachments: TaskAttachment[]) => void;
  maxFiles?: number;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  attachments,
  onChange,
  maxFiles = 5,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | File[]) => {
    if (attachments.length >= maxFiles) {
      setError(`Maximum of ${maxFiles} attachments allowed`);
      return;
    }

    setError(null);
    setIsUploading(true);

    try {
      const fileToUpload = files[0];
      if (!fileToUpload) return;

      // Validate size (e.g. 10MB limit)
      if (fileToUpload.size > 10 * 1024 * 1024) {
        throw new Error('File size exceeds 10MB limit');
      }

      const formData = new FormData();
      formData.append('file', fileToUpload);

      const response = await api.post('/tasks/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const uploaded: TaskAttachment = {
        url: response.data.url,
        originalName: response.data.originalName || fileToUpload.name,
        size: response.data.size || fileToUpload.size,
        mimeType: response.data.mimeType || fileToUpload.type,
      };

      onChange([...attachments, uploaded]);
    } catch (err: any) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = (index: number) => {
    const updated = attachments.filter((_, i) => i !== index);
    onChange(updated);
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFiles(e.dataTransfer.files);
          }
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-indigo-500 bg-indigo-500/10'
            : 'border-slate-700/80 hover:border-slate-600 bg-slate-900/40 hover:bg-slate-900/70'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              handleFiles(e.target.files);
            }
          }}
        />

        <div className="flex flex-col items-center justify-center gap-1.5 text-slate-400">
          {isUploading ? (
            <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
          ) : (
            <UploadCloud className="w-6 h-6 text-indigo-400" />
          )}
          <span className="text-xs font-medium text-slate-300">
            {isUploading ? 'Uploading attachment...' : 'Drop files here or click to browse'}
          </span>
          <span className="text-[11px] text-slate-500">
            Images, PDFs, documents up to 10MB
          </span>
        </div>
      </div>

      {error && <p className="text-xs text-rose-400">{error}</p>}

      {/* Attachment previews */}
      {attachments.length > 0 && (
        <div className="space-y-2">
          {attachments.map((file, idx) => {
            const isImage = file.mimeType?.startsWith('image/') || file.url.match(/\.(jpeg|jpg|gif|png|webp)$/i);
            return (
              <div
                key={idx}
                className="flex items-center justify-between p-2 rounded-lg bg-slate-800/70 border border-slate-700/60 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {isImage ? (
                    <img
                      src={file.url}
                      alt={file.originalName}
                      className="w-8 h-8 rounded object-cover border border-slate-700"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded bg-slate-700 flex items-center justify-center">
                      <FileText className="w-4 h-4 text-slate-300" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-indigo-300 hover:underline truncate block max-w-[200px]"
                    >
                      {file.originalName}
                    </a>
                    <span className="text-[10px] text-slate-400">
                      {formatFileSize(file.size)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
