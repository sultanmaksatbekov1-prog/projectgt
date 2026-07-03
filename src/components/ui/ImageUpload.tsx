import { useRef, useState, type DragEvent } from 'react';
import styles from './ImageUpload.module.css';

const MAX_PHOTOS = 10;
const MAX_FILE_MB = 10;
const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface ImageUploadProps {
  files: File[];
  onChange: (files: File[]) => void;
  error?: string | null;
}

// Drag & drop загрузка фото (до 10 штук, макс 10 МБ каждое) — п.4.4 ТЗ.
const ImageUpload = ({ files, onChange, error: externalError }: ImageUploadProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [sizeError, setSizeError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (incoming: FileList | File[]) => {
    const oversized = Array.from(incoming).filter((f) => f.size > MAX_FILE_BYTES);
    if (oversized.length > 0) {
      setSizeError(`Файл${oversized.length > 1 ? 'ы' : ''} слишком большой (макс. ${MAX_FILE_MB} МБ): ${oversized.map(f => f.name).join(', ')}`);
      return;
    }
    setSizeError(null);
    const valid = Array.from(incoming).filter((f) => ACCEPTED_TYPES.includes(f.type));
    const merged = [...files, ...valid].slice(0, MAX_PHOTOS);
    onChange(merged);
  };

  const errorMsg = sizeError || externalError;

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
  };

  const removeAt = (index: number) => {
    onChange(files.filter((_, i) => i !== index));
  };

  return (
    <div className={styles.wrapper}>
      <div
        className={`${styles.dropzone} ${isDragging ? styles.dropzoneActive : ''}`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        <p>Перетащите фото сюда или нажмите для выбора</p>
        <span>{files.length}/{MAX_PHOTOS} фото · JPG, PNG, WEBP · макс. {MAX_FILE_MB} МБ</span>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          multiple
          hidden
          onChange={(e) => e.target.files && addFiles(e.target.files)}
        />

      {errorMsg && <p style={{ color: '#C0392B', fontSize: 12, margin: '6px 0 0' }}>{errorMsg}</p>}
      </div>

      {files.length > 0 && (
        <div className={styles.previewGrid}>
          {files.map((file, i) => (
            <div key={`${file.name}-${i}`} className={styles.previewItem}>
              <img src={URL.createObjectURL(file)} alt={`Превью ${i + 1}`} />
              <button
                type="button"
                className={styles.removeBtn}
                onClick={(e) => { e.stopPropagation(); removeAt(i); }}
                aria-label="Удалить фото"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
