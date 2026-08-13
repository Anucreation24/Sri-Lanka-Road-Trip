export interface ShareResult {
  success: boolean;
  method: 'native' | 'clipboard' | 'failed';
  message: string;
}

export async function shareGameScore(score: number, distanceKm: number, vehicleName: string): Promise<ShareResult> {
  const url = typeof window !== 'undefined' ? window.location.origin : 'https://thennakoontours.com';
  const shareTitle = 'Thennakoon Sri Lanka Road Trip 🇱🇰🚙';
  const shareText = `I drove ${distanceKm} KM in a ${vehicleName} and scored ${score.toLocaleString()} points on Thennakoon Sri Lanka Road Trip! 🇱🇰🌴 Can you beat my high score?`;

  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: url
      });
      return {
        success: true,
        method: 'native',
        message: 'Score shared successfully!'
      };
    } catch (e: unknown) {
      if ((e as Error)?.name === 'AbortError') {
        return { success: false, method: 'native', message: 'Share dismissed' };
      }
      // Fallback to clipboard on error
    }
  }

  // Clipboard fallback
  try {
    const fullText = `${shareText}\nPlay now: ${url}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(fullText);
    } else {
      const textArea = document.createElement('textarea');
      textArea.value = fullText;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }
    return {
      success: true,
      method: 'clipboard',
      message: 'Score and link copied to clipboard! 📋'
    };
  } catch {
    return {
      success: false,
      method: 'failed',
      message: 'Could not share score on this browser.'
    };
  }
}
