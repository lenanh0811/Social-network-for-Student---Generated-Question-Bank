import { Tabs } from "expo-router";
import { useAuth } from "@/context/auth";

const page = (title: string) => ({ title, headerShown: false });

/** Các trang chính (giữ nguyên trạng thái khi chuyển qua lại). Navbar, sidebar nằm ở (app)/_layout.tsx. */
export default function TabsLayout() {
  const { role } = useAuth();
  return (
    <Tabs
      tabBar={() => null}
      backBehavior="history"
      screenOptions={{ sceneStyle: { backgroundColor: "transparent" } }}
    >
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="social" options={page("Bảng tin")} />
      <Tabs.Screen name="search" options={page("Tìm kiếm")} />
      <Tabs.Screen name="messages" options={page("Tin nhắn")} />
      <Tabs.Screen
        name="contribute"
        options={{
          ...page("Đóng góp câu hỏi"),
          href: role === "student" ? "/contribute" : null,
        }}
      />
      <Tabs.Screen
        name="review"
        options={{
          ...page("Duyệt câu hỏi"),
          href: role === "lecturer" ? "/review" : null,
        }}
      />
      <Tabs.Screen
        name="games"
        options={{
          ...page("Trò chơi dự đoán"),
          href: role === "student" ? "/games" : null,
        }}
      />
      <Tabs.Screen
        name="exams"
        options={{
          ...page("Đề thi"),
          href: role === "lecturer" ? "/exams" : null,
        }}
      />
      <Tabs.Screen name="profile" options={page("Cá nhân")} />
      {/* Trang con của mạng xã hội: nằm trong (tabs) để giữ navbar + sidebar như Facebook (URL không đổi).
          KHÔNG đặt href: null cho các route này: expo-router sẽ không tạo được tab và đẩy người dùng về /social. */}
      <Tabs.Screen name="friends" options={page("Bạn bè")} />
      <Tabs.Screen name="videos" options={page("Video bài giảng")} />
      <Tabs.Screen name="practice" options={page("Kho luyện tập")} />
      <Tabs.Screen name="users/[userId]" options={page("Trang cá nhân")} />
      <Tabs.Screen name="posts/[id]" options={page("Bài viết")} />
    </Tabs>
  );
}
