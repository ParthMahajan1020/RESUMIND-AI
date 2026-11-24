/**
 * File size and name formatting utilities
 */

export const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

export const getFileExtensionLabel = (fileName) => {
  if (!fileName) return 'FILE';
  const ext = fileName.split('.').pop()?.toUpperCase();
  return ext || 'FILE';
};
