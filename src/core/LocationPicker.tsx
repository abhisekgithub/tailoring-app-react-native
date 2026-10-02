import { View, Text, StyleSheet, Alert, Pressable, Button } from 'react-native';
import { useState } from 'react';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import {
  getCurrentPositionAsync,
  PermissionStatus,
  useForegroundPermissions,
} from 'expo-location';

import MapStatic from './MapStatic';
import MtMapView from './MtMapView';

export type MtLocation = {
  lat: number;
  lng: number;
};

const LocationPicker = (props) => {
  const [location, setLocation] = useState<MtLocation>();
  const [permissionResponse, requestPermission] = useForegroundPermissions();
  async function verifyPermission(): Promise<boolean> {
    if (permissionResponse?.status === PermissionStatus.GRANTED) {
      return true;
    }
    if (permissionResponse?.status === PermissionStatus.UNDETERMINED) {
      const result = await requestPermission();
      return result.status === PermissionStatus.GRANTED;
    }
    Alert.alert(
      'Permission required',
      'Enable location access in settings to pick a place on the map.',
    );
    return false;
  }

  async function getLocation() {
    const permission = await verifyPermission();
    if (!permission) {
      return;
    }
    const current = await getCurrentPositionAsync({});
    const { latitude, longitude } = current.coords;
    setLocation({ lat: latitude, lng: longitude });
  }

  return (
    <View style={{ flex: 1 }}>
      <Pressable onPress={getLocation}>
        <Button title="Get Location" onPress={getLocation} />
      </Pressable>
      {location && (
        <View style={styles.container}>
          <Text>Location Lat is ${location.lat}</Text>
          {/* <MapStatic lat={location.lat} lng={location.lng} /> */}
          <MtMapView lat={location.lat} lng={location.lng} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: '100%',
    height: '100%',
  },
});

export default LocationPicker;
