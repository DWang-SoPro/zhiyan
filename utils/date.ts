/**
 * Format a timestamp to a relative time string (e.g., "2 minutes ago")
 * @param timestamp Unix timestamp in milliseconds
 * @returns Formatted relative time string
 */
export function formatDistanceToNow(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (seconds < 10) {
    return '刚刚';
  }
  
  if (seconds < 60) {
    return `${seconds} 秒前`;
  }
  
  if (minutes < 60) {
    return `${minutes} 分钟前`;
  }
  
  if (hours < 24) {
    return `${hours} 小时前`;
  }
  
  if (days < 30) {
    return `${days} 天前`;
  }
  
  const date = new Date(timestamp);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format a timestamp to a locale date string
 * @param timestamp Unix timestamp in milliseconds
 * @returns Formatted date string
 */
export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format a timestamp to a locale time string
 * @param timestamp Unix timestamp in milliseconds
 * @returns Formatted time string
 */
export function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Format a timestamp to a full datetime string
 * @param timestamp Unix timestamp in milliseconds
 * @returns Formatted datetime string
 */
export function formatDateTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
