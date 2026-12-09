import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

export type PickResult = { uri: string } | { cancelled: true } | { error: string };

/** Native: pick an image and copy it into app-managed document storage so it survives restarts. */
export async function pickProfilePhoto(): Promise<PickResult> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return { error: 'Photo access was not allowed. You can keep the default avatar.' };
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
  if (result.canceled || !result.assets?.[0]) return { cancelled: true };
  try {
    const dir = new Directory(Paths.document, 'profile');
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
    const ext = (result.assets[0].uri.split('.').pop() ?? 'jpg').split('?')[0].slice(0, 4) || 'jpg';
    const dest = new File(dir, `avatar-${Date.now()}.${ext}`);
    await new File(result.assets[0].uri).copy(dest);
    return { uri: dest.uri };
  } catch {
    return { error: 'Could not save the photo. Please try another image.' };
  }
}

/** Removes previously copied avatars other than the one in use. */
export function cleanupOldPhotos(keepUri: string | null): void {
  try {
    const dir = new Directory(Paths.document, 'profile');
    if (!dir.exists) return;
    for (const entry of dir.list()) {
      if (entry instanceof File && entry.uri !== keepUri) entry.delete();
    }
  } catch {
    // Best effort only.
  }
}
