const MOCK_UPLOAD_MS = 900;

export function mockUploadFileName(kind: 'document' | 'photo', hint?: string): string {
  if (kind === 'photo') return 'uploaded-photo.jpg';
  const slug =
    hint
      ?.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'document';
  return `${slug}.pdf`;
}

export function simulateMockUpload(ms = MOCK_UPLOAD_MS): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
