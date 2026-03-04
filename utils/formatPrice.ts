/**
 * Форматирование цены для отображения.
 * Для крипто и малых значений — больше знаков; лишние нули в конце отбрасываем.
 */
function trimTrailingZeros(s: string): string {
  return s.replace(/\.?0+$/, '');
}

export function formatPrice(price: number, category?: string): string {
  if (!Number.isFinite(price)) return '—';
  let s: string;
  // Точность совпадает с pricescale в datafeed (4+ значащих цифр)
  if (price >= 10000) s = price.toFixed(2);       // 65432.10
  else if (price >= 1000) s = price.toFixed(2);    // 1234.56
  else if (price >= 100) s = price.toFixed(3);     // 123.456
  else if (price >= 10) s = price.toFixed(4);      // 12.3456
  else if (price >= 1) s = price.toFixed(4);       // 1.2345
  else if (price >= 0.01) s = price.toFixed(6);    // 0.704300
  else if (price >= 0.0001) s = price.toFixed(8);  // 0.00012345
  else if (price > 0) s = price.toFixed(8);
  else s = price.toFixed(2);
  return trimTrailingZeros(s);
}
