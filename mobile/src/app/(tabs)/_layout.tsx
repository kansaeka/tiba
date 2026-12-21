import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { C, F, IconName } from '@/components/ui';

function icon(name: IconName, active: IconName) {
  function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
    return <Ionicons name={focused ? active : name} size={24} color={color as string} />;
  }
  return TabIcon;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.green,
        tabBarInactiveTintColor: C.faint,
        tabBarStyle: {
          backgroundColor: C.bg,
          borderTopWidth: 0,
          elevation: 0,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontFamily: F.semibold, fontSize: 12 },
        sceneStyle: { backgroundColor: C.bg },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Alamat', tabBarIcon: icon('home-outline', 'home') }} />
      <Tabs.Screen name="map" options={{ title: 'Peta', tabBarIcon: icon('map-outline', 'map') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil', tabBarIcon: icon('person-circle-outline', 'person-circle') }} />
    </Tabs>
  );
}
