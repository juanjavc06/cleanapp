export function parseDuration(text: string): number {
  const match = text.trim().match(/^(\d+)([smhd])$/i);
  if (!match) {
    const value = parseInt(text, 10);
    return isNaN(value) ? 0 : value;
  }
  const num = parseInt(match[1], 10);
  const unit = match[2].toLowerCase();
  switch (unit) {
    case 's':
      return num * 1000;
    case 'm':
      return num * 1000 * 60;
    case 'h':
      return num * 1000 * 60 * 60;
    case 'd':
      return num * 1000 * 60 * 60 * 24;
    default:
      return num;
  }
}
