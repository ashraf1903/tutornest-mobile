import * as ImagePicker from 'expo-image-picker';

export type PickResult = { uri: string } | { cancelled: true } | { error: string };

/** ~1.2 MB of base64 keeps the snapshot comfortably inside browser storage limits. */
const MAX_DATA_URI_LENGTH = 1_600_000;

/** Web: store a small data: URI (blob: URLs do not survive a refresh). Large images fall back to the default avatar. */
export async function pickProfilePhoto(): Promise<PickResult> {
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], base64: true, quality: 0.6 });
  if (result.canceled || !result.assets?.[0]) return { cancelled: true };
  const asset = result.assets[0];
  const uri = asset.uri.startsWith('data:') ? asset.uri : asset.base64 ? `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}` : null;
  if (!uri) return { error: 'This browser could not read the image. The default avatar will be used.' };
  if (uri.length > MAX_DATA_URI_LENGTH) return { error: 'That image is too large for browser storage. Please choose one under 1 MB.' };
  return { uri };
}

export function cleanupOldPhotos(_keepUri: string | null): void {}
