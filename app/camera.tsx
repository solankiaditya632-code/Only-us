import { useRef, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { CameraView, useCameraPermissions, CameraType } from 'expo-camera';
import { supabase } from '../lib/supabase';
import { theme } from '../lib/theme';

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [cameraReady, setCameraReady] = useState(false);
  const camera = useRef<CameraView>(null);
  const [busy, setBusy] = useState(false);

  async function capture() {
    if (!camera.current || !cameraReady || !supabase) return;
    setBusy(true);
    try {
      const photo = await camera.current.takePictureAsync({ quality: 0.75 });
      if (!photo?.uri) return;
      Alert.alert('Photo captured', 'The photo is ready. Confirm to share it with your connected partner.', [
        { text: 'Retake', style: 'cancel' },
        { text: 'Share photo', onPress: async () => {
          const { data: auth } = await supabase!.auth.getUser();
          if (!auth.user) return;
          const blob = await (await fetch(photo.uri)).blob();
          const path = `${auth.user.id}/${Date.now()}.jpg`;
          const up = await supabase!.storage.from('shared-photos').upload(path, blob, { contentType: 'image/jpeg' });
          if (up.error) return Alert.alert('Upload failed', up.error.message);
          const save = await supabase!.from('memories').insert({ owner_id: auth.user.id, storage_path: path, caption: 'Shared camera photo' });
          Alert.alert(save.error ? 'Could not save' : 'Shared', save.error?.message ?? 'Your photo was shared.');
        }}
      ]);
    } catch (e: any) { Alert.alert('Camera error', e.message ?? 'Please try again.'); }
    finally { setBusy(false); }
  }

  if (!permission) return <View style={{ flex: 1, backgroundColor: theme.bg }} />;
  if (!permission.granted) return <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: theme.bg }}>
    <Text style={{ color: theme.brown, marginBottom: 16 }}>Camera permission is needed only when you choose to take a photo.</Text>
    <Pressable onPress={requestPermission} style={{ backgroundColor: theme.rose, padding: 15, borderRadius: 14 }}><Text style={{ color: theme.white, textAlign: 'center' }}>Allow camera</Text></Pressable>
  </View>;
  return <View style={{ flex: 1, backgroundColor: theme.bg, padding: 14 }}>
    <CameraView ref={camera} style={{ flex: 1, borderRadius: 20, overflow: 'hidden' }} facing={facing} onCameraReady={() => setCameraReady(true)} />
    <View style={{ flexDirection: 'row', justifyContent: 'space-around', padding: 18 }}>
      <Pressable onPress={() => setFacing(facing === 'back' ? 'front' : 'back')}><Text style={{ color: theme.brown }}>Flip camera</Text></Pressable>
      <Pressable onPress={capture} disabled={busy}><Text style={{ color: theme.rose, fontWeight: '700' }}>{busy ? 'Please wait…' : 'Take & review photo'}</Text></Pressable>
    </View>
  </View>;
}
