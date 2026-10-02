import { View, Text, StyleSheet } from 'react-native';
import { useState, useEffect } from 'react';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

const MtMapView = ({ lat, lng }) => {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Give the layout 500ms to stabilize before showing the map
    const timer = setTimeout(() => setIsReady(true), 500);
    return () => clearTimeout(timer);
  }, []);
  if (!isReady) return <Text>Loading...</Text>;
  console.log(lat, lng, 'lat lng');
  const region = {
    latitude: lat,
    longitude: lng,
    longitudeDelta: 0.0922,
    latitudeDelta: 0.0421,
  };
  const shopLocation = {
    longitude: region.longitude,
    latitude: region.latitude,
  };
  return (
    <View style={{ flex: 1 }}>
      <MapView
        provider={PROVIDER_GOOGLE}
        onPress={(a) => console.log(a)}
        initialRegion={region}
        style={{ flex: 1 }}
      >
        <Marker
          coordinate={shopLocation}
          title="Malakar Tailor Shop"
          description="Quality Tailoring & Management"
          pinColor="red" // You can change this to 'blue', 'green', etc.
        />
      </MapView>
    </View>
  );
};

export default MtMapView;
