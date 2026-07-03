// Django REST Framework по умолчанию включает пагинацию (PageNumberPagination),
// из-за чего list-эндпоинты могут возвращать либо чистый массив [...],
// либо объект { count, next, previous, results: [...] } — в зависимости от
// настроек конкретного ViewSet. OpenAPI-схема обещает array, но в реальности
// сервер иногда отдаёт пагинированную форму. Эта функция приводит оба варианта
// к единому массиву, чтобы .map()/.filter() на фронте не падали с рантайм-ошибкой.
export function normalizeList<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object' && 'results' in data) {
    const results = (data as { results: unknown }).results;
    if (Array.isArray(results)) return results as T[];
  }
  return [];
}
