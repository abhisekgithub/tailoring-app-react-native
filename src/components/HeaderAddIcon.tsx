import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';

import { COLORS } from 'const/colors';
export function HeaderAddIcon({
  menuItems,
  onMenuSelect,
}: {
  menuItems?: { name: string; id: string }[];
  onMenuSelect?: (id: string) => void;
}) {
  menuItems = menuItems || [];
  const [menuVisible, setMenuVisible] = useState(false);
  function onPress() {
    setMenuVisible((val) => !val);
  }
  return (
    <>
      <Ionicons
        name="add"
        size={28}
        color="#FFFFFF"
        onPress={onPress}
        style={{ alignSelf: 'flex-end', marginRight: 10, marginBottom: 15 }}
      />
      {menuVisible && (
        <View style={styles.menuContainer}>
          {menuItems?.map((item) => (
            <Text
              style={styles.meuItem}
              key={item.id}
              onPress={() => onMenuSelect && onMenuSelect(item.id)}
            >
              {item.name}
            </Text>
          ))}
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  menuContainer: {
    position: 'absolute',
    top: 50,
    right: 10,
    backgroundColor: COLORS.background,
    padding: 8,
    borderRadius: 10,
    zIndex: 1000,
    borderWidth: 1,
    borderColor: COLORS.border,
    minWidth: 140,
  },
  meuItem: {
    color: COLORS.textPrimary,
    margin: 4,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: COLORS.secondary,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalText: {
    color: '#fff',
    fontSize: 18,
  },
});
