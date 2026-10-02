import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { useContext } from 'react';
import { View, StyleSheet } from 'react-native';

import MtProductList from '@/core/MtProductList';
import AddProduct from '@/core/AddProduct';
import AddOrder from '@/core/AddOrder';
import UsersScreen from '@/screens/UsersScreen';
import OrdersList from '@/screens/OrdersList';
import OrderDetail from '@/screens/OrderDetail';
import { InvoicesList, InvoiceDetail } from '@/screens/InvoiceScreens';
import WorkflowsScreen from '@/screens/WorkflowsScreen';
import OwnerHome from '@/screens/owner/OwnerHome';
import MtButton from '@/components/MtButton';
import { AuthContext } from '@/store/auth.store';
import { COLORS } from 'const/colors';

const Drawer = createDrawerNavigator();

function Dashboard() {
  const auth = useContext(AuthContext);
  return (
    <View style={styles.screen}>
      <OwnerHome />
      <View style={styles.logoutWrap}>
        <MtButton
          title="Logout"
          onPress={() => auth.logout()}
          buttonConfig={{ variant: 'secondary' }}
        />
      </View>
    </View>
  );
}

export default function OwnerApp() {
  return (
    <NavigationContainer>
      <Drawer.Navigator
        screenOptions={{
          drawerStyle: {
            width: '78%',
            backgroundColor: COLORS.background,
          },
          drawerActiveBackgroundColor: COLORS.secondary,
          drawerActiveTintColor: COLORS.primary,
          drawerInactiveTintColor: COLORS.textSecondary,
          drawerLabelStyle: {
            fontWeight: '600',
            fontSize: 14,
          },
          headerStyle: {
            backgroundColor: COLORS.primary,
            elevation: 0,
            shadowOpacity: 0,
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: '700',
            letterSpacing: 0.2,
          },
          sceneStyle: {
            backgroundColor: COLORS.accent,
          },
        }}
      >
        <Drawer.Screen name="Dashboard" component={Dashboard} />
        <Drawer.Screen name="Users" component={UsersScreen} options={{ title: 'Users' }} />
        <Drawer.Screen
          name="MtProductList"
          component={MtProductList}
          options={{ title: 'Products' }}
        />
        <Drawer.Screen
          name="AddProduct"
          component={AddProduct}
          options={{ title: 'Add Product', drawerItemStyle: { display: 'none' } }}
        />
        <Drawer.Screen
          name="EditProduct"
          component={AddProduct}
          options={{ title: 'Edit Product', drawerItemStyle: { display: 'none' } }}
        />
        <Drawer.Screen
          name="Workflows"
          component={WorkflowsScreen}
          options={{ title: 'Workflows & Skills' }}
        />
        <Drawer.Screen
          name="OrdersList"
          component={OrdersList}
          options={{ title: 'Orders' }}
        />
        <Drawer.Screen
          name="AddOrder"
          component={AddOrder}
          options={{ title: 'New Order' }}
        />
        <Drawer.Screen
          name="OrderDetail"
          component={OrderDetail}
          options={{ title: 'Order Detail', drawerItemStyle: { display: 'none' } }}
        />
        <Drawer.Screen
          name="Invoices"
          component={InvoicesList}
          options={{ title: 'Invoices' }}
        />
        <Drawer.Screen
          name="InvoiceDetail"
          component={InvoiceDetail}
          options={{ title: 'Invoice', drawerItemStyle: { display: 'none' } }}
        />
      </Drawer.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.accent,
    padding: 16,
  },
  logoutWrap: {
    marginTop: 8,
    marginBottom: 8,
  },
});
