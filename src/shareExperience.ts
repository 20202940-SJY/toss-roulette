export function experienceUrl(): string {
  // Share the entry page, never a session query, report hash, or behavioral record.
  return new URL(window.location.pathname, window.location.origin).href;
}

export async function shareExperience(): Promise<'shared' | 'copied' | 'cancelled' | 'manual'> {
  const url = experienceUrl();
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({title:'나의 성향 테스트',text:'60초 동안의 선택을 돌아보는 도박 예방 교육 체험이에요.',url});
      return 'shared';
    } catch (error) {
      if (error && typeof error === 'object' && 'name' in error && error.name === 'AbortError') return 'cancelled';
    }
  }
  try {
    if (!navigator.clipboard?.writeText) return 'manual';
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'manual';
  }
}
