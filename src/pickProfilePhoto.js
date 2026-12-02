import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

async function pickImage({ aspect }) {
  if (Platform.OS !== 'web') {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return { ok: false, error: 'ဓာတ်ပုံရွေးရန် ခွင့်ပြုချက် လိုအပ်ပါသည်။' };
    }
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect,
    quality: 0.7,
  });

  if (result.canceled) return { ok: false, canceled: true };
  const uri = result.assets?.[0]?.uri;
  if (!uri) return { ok: false, error: 'ဓာတ်ပုံကို မရွေးနိုင်ပါ။' };
  return { ok: true, uri };
}

export function pickProfilePhoto() {
  return pickImage({ aspect: [1, 1] });
}

export function pickClassImage() {
  return pickImage({ aspect: [16, 9] });
}

export async function pickLibraryImages({ multiple = false, limit = 8 } = {}) {
  if (Platform.OS !== 'web') {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return { ok: false, error: 'ဓာတ်ပုံရွေးရန် ခွင့်ပြုချက် လိုအပ်ပါသည်။' };
    }
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: multiple,
    selectionLimit: multiple ? limit : 1,
    orderedSelection: true,
    quality: 0.7,
  });

  if (result.canceled) return { ok: false, canceled: true };
  const images = (result.assets ?? [])
    .filter((asset) => asset?.uri)
    .slice(0, limit)
    .map((asset) => ({
      uri: asset.uri,
      file: asset.file ?? null,
      mimeType: asset.mimeType || '',
    }));
  if (images.length === 0) return { ok: false, error: 'ဓာတ်ပုံကို မရွေးနိုင်ပါ။' };
  return { ok: true, images };
}
