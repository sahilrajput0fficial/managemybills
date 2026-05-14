import React, { useRef, useState, useEffect } from 'react';

/**
 * ImageUploader — A reusable drag-and-drop / click-to-upload component.
 *
 * Props:
 *  - currentImageUrl  {string}   Currently stored image URL (shows preview)
 *  - onUpload         {Function} Called with the selected File object
 *  - isUploading      {boolean}  Show spinner while uploading
 *  - shape            {'circle'|'square'} Default 'square'
 *  - size             {string}   Tailwind size class, e.g. 'h-28 w-28'
 *  - placeholder      {React.Node}  Shown when no image
 *  - accept           {string}   MIME filter for file input
 *  - maxSizeMB        {number}   Client-side size limit in MB
 */
const ImageUploader = ({
  currentImageUrl,
  onUpload,
  isUploading = false,
  shape = 'square',
  size = 'h-28 w-28',
  placeholder,
  accept = 'image/jpeg,image/png,image/webp,image/gif',
  maxSizeMB = 2,
}) => {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState(null);
  // Instant local blob preview — shown immediately after file selection,
  // before the Supabase upload completes.
  const [localPreview, setLocalPreview] = useState(null);

  // Clean up the local blob URL when the parent supplies a real URL
  // (upload complete) or when the component unmounts to prevent memory leaks.
  useEffect(() => {
    if (currentImageUrl && localPreview) {
      URL.revokeObjectURL(localPreview);
      setLocalPreview(null);
    }
  }, [currentImageUrl]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const roundedClass = shape === 'circle' ? 'rounded-full' : 'rounded-2xl';

  const handleFile = (file) => {
    setError(null);
    if (!file) return;

    // Validate type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.');
      return;
    }

    // Validate size
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File size must be under ${maxSizeMB} MB.`);
      return;
    }

    // Show instant local preview before the upload finishes
    const objectUrl = URL.createObjectURL(file);
    setLocalPreview(objectUrl);

    onUpload(file);
  };

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    handleFile(file);
    // Reset input so the same file can be re-selected if needed
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`
          relative ${size} ${roundedClass} overflow-hidden
          border-2 border-dashed transition-all duration-200 group cursor-pointer
          bg-slate-50 dark:bg-slate-900/50
          ${dragOver
            ? 'border-primary scale-105'
            : 'border-slate-200 dark:border-slate-700 hover:border-primary'
          }
        `}
        aria-label="Upload image"
      >
        {/* Image preview — local blob shown instantly; replaced by real URL after upload */}
        {(localPreview || currentImageUrl) ? (
          <img
            src={localPreview || currentImageUrl}
            alt="Preview"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-2 text-center">
            {placeholder || (
              <>
                <span className="material-symbols-outlined text-2xl text-slate-400 group-hover:text-primary transition-colors">
                  add_a_photo
                </span>
                <span className="text-[9px] font-bold text-slate-400 group-hover:text-primary uppercase tracking-widest">
                  Upload
                </span>
              </>
            )}
          </div>
        )}

        {/* Uploading overlay */}
        {isUploading && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <svg
              className="animate-spin h-6 w-6 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
          </div>
        )}

        {/* Hover overlay — show camera icon when image exists */}
        {(localPreview || currentImageUrl) && !isUploading && (
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center">
            <span className="material-symbols-outlined text-white opacity-0 group-hover:opacity-100 transition-opacity text-2xl">
              photo_camera
            </span>
          </div>
        )}
      </button>

      {error && (
        <p className="text-[10px] text-red-500 font-medium text-center max-w-[8rem]">{error}</p>
      )}

      <p className="text-[9px] text-slate-400 text-center uppercase tracking-widest">
        PNG, JPG, WEBP · Max {maxSizeMB} MB
      </p>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
        aria-hidden="true"
      />
    </div>
  );
};

export default ImageUploader;
