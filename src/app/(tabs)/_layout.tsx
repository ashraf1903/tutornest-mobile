import { Redirect, Tabs } from 'expo-router';
import { CalendarCheck, House, MessageCircle, UserRound } from 'lucide-react-native';
import { useResponsive } from '@/components/useResponsive';
import { useSnapshot } from '@/features/store/AppStore';
import { colors } from '@/theme';

export default function TabsLayout() {
  const { profile } = useSnapshot();
  const { isWide } = useResponsive();
  if (!profile) return <Redirect href="/welcome" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'shift',
        tabBarPosition: isWide ? 'left' : 'bottom',
        tabBarVariant: isWide ? 'material' : 'uikit',
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSubtle,
        tabBarActiveBackgroundColor: isWide ? colors.lavender : undefined,
        tabBarLabelStyle: { fontSize: isWide ? 14 : 12, fontWeight: '700' },
        tabBarStyle: isWide
          ? { width: 200, backgroundColor: colors.white, borderRightColor: colors.border, paddingTop: 24 }
          : { height: 68, paddingTop: 6, paddingBottom: 8, backgroundColor: colors.white, borderTopColor: colors.border },
        tabBarItemStyle: isWide ? { borderRadius: 14, marginHorizontal: 10, marginVertical: 4, minHeight: 52 } : { minHeight: 52 },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home', tabBarButtonTestID: 'tab-home', tabBarIcon: ({ color, size }) => <House color={color} size={size} /> }} />
      <Tabs.Screen name="bookings" options={{ title: 'Bookings', tabBarButtonTestID: 'tab-bookings', tabBarIcon: ({ color, size }) => <CalendarCheck color={color} size={size} /> }} />
      <Tabs.Screen name="messages" options={{ title: 'Chat', tabBarButtonTestID: 'tab-chat', tabBarIcon: ({ color, size }) => <MessageCircle color={color} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarButtonTestID: 'tab-profile', tabBarIcon: ({ color, size }) => <UserRound color={color} size={size} /> }} />
    </Tabs>
  );
}
