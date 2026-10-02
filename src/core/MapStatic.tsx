import { View, StyleSheet, Image } from 'react-native';

import APP_CONFIG from 'const/appConfig';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mapImage: {
    width: '100%',
    height: '100%',
  },
});
const MapStatic = ({ lat, lng }) => {
  const apiKey = APP_CONFIG.GMAPKEY;
  const location = `${lat},${lng}`; // New York coordinates
  const url = `https://maps.googleapis.com/maps/api/staticmap?center=${location}&zoom=14&size=400x400&key=${apiKey}`;

  return (
    <View style={styles.container}>
      <Image source={{ uri: url }} style={styles.mapImage} />
    </View>
  );
};

export default MapStatic;
