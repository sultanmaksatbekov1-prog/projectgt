import { useState } from 'react';
import styles from './AddPlaceForm.module.css';
import { CATEGORY_LABELS, type PlaceCategory } from '../../types/place';
import { useCreatePlace } from '../../hooks/usePlaces';

interface AddPlaceFormProps {
  coords: { lat: number; lng: number };
  onCancel: () => void;
  onSuccess: () => void;
}

// Форма появляется поверх карты (как мини-попап у точки клика), когда
// авторизованный пользователь в режиме "добавить место" кликает по пустой
// области карты (см. MapContainer.tsx / mapStore.isAddingPlace).
const AddPlaceForm = ({ coords, onCancel, onSuccess }: AddPlaceFormProps) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<PlaceCategory>('nature');
  const { mutate, isPending, error } = useCreatePlace();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;

    mutate(
      {
        name: name.trim(),
        description: description.trim(),
        category,
        latitude: coords.lat,
        longitude: coords.lng,
      },
      { onSuccess }
    );
  };

  return (
    <div className={styles.overlay} onClick={onCancel}>
      <form className={styles.form} onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className={styles.header}>
          <h3>Новое место</h3>
          <button type="button" className={styles.closeBtn} onClick={onCancel} aria-label="Закрыть">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className={styles.coords}>
          {coords.lat.toFixed(5)}° с.ш., {coords.lng.toFixed(5)}° в.д.
        </p>

        <label className={styles.label}>
          Название
          <input
            className={styles.input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Например: Водопад Лесной"
            maxLength={255}
            required
          />
        </label>

        <label className={styles.label}>
          Категория
          <select
            className={styles.select}
            value={category}
            onChange={(e) => setCategory(e.target.value as PlaceCategory)}
          >
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>

        <label className={styles.label}>
          Описание
          <textarea
            className={styles.textarea}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Расскажите об этом месте..."
            rows={4}
            required
          />
        </label>

        {error && <p className={styles.error}>Не удалось сохранить место. Попробуйте снова.</p>}

        <div className={styles.actions}>
          <button type="button" className={styles.cancelBtn} onClick={onCancel}>
            Отмена
          </button>
          <button type="submit" className={styles.submitBtn} disabled={isPending}>
            {isPending ? 'Сохранение...' : 'Добавить место'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddPlaceForm;
