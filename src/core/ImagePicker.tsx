import { Button, View, Image } from 'react-native';
import { getCurrentPositionAsync, PermissionResponse } from 'expo-location';
import {
  launchCameraAsync,
  useCameraPermissions,
  PermissionStatus,
  ImagePickerResult,
} from 'expo-image-picker';
import { useState } from 'react';

function ImagePicker() {
  const [imageData, setImageData] = useState<ImagePickerResult | null>(null);
  const [permissionResponse, requestPermission] = useCameraPermissions();
  async function verifyCameraPermission() {
    if (permissionResponse?.status === PermissionStatus.UNDETERMINED) {
      const permissionResponse = await requestPermission();
    }
    if (permissionResponse?.status !== PermissionStatus.GRANTED) {
      return false;
    }
    return true;
  }
  async function takeImageHandler() {
    const permission = await verifyCameraPermission();
    if (permission) {
      const image = await launchCameraAsync({
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.5,
      });
      setImageData(image);
      console.log(image);
    }
  }

  return (
    <View>
      {imageData && !imageData.canceled && imageData.assets?.[0]?.uri ? (
        <Image
          source={{ uri: imageData.assets[0].uri }}
          height={300}
          width={300}
        />
      ) : null}
      <Button title="Take Image" onPress={takeImageHandler} />
    </View>
  );
}

export default ImagePicker;
