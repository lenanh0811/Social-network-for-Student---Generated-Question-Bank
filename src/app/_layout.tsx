import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from '@/context/auth';
import { FeedbackHost } from '@/components/feedback';
import { GlassBackdrop } from '@/components/glass-backdrop';
import { Loading } from '@/components/loading';
import { NetworkBanner } from '@/components/network-banner';

function RootStack() {
  const { status } = useAuth();
  // Đang khôi phục phiên: chưa biết đưa người dùng tới đâu.
  if (status === 'loading') return <GlassBackdrop><Loading /></GlassBackdrop>;
  const signedIn = status === 'signedIn';
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Mọi trang cần đăng nhập nằm trong nhóm (app).
          Chưa đăng nhập mà mở link riêng tư => về /login; đăng nhập xong => rời nhóm (auth) về "/" (chuyển tiếp tới trang Cá nhân). */}
      <Stack.Protected guard={signedIn} redirectTo="/login">
        <Stack.Screen name="(app)" />
        <Stack.Screen name="create" options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <RootStack />
      <NetworkBanner />
      <FeedbackHost />
    </AuthProvider>
  );
}
