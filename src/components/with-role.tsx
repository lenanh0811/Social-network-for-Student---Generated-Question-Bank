import type { ComponentType } from 'react';
import { useAuth } from '@/context/auth';
import type { Role } from '@/types';
import { isMock } from '@/api/http';
import { Card } from '@/components/card';
import { Empty } from '@/components/empty';
import { Header } from '@/components/header';
import { Screen } from '@/components/screen';

const NAME: Record<Role, string> = { student: 'sinh viên', lecturer: 'giảng viên', admin: 'quản trị viên' };

/** Bọc màn hình: chỉ các vai trò trong `roles` được xem, vai trò khác thấy thông báo. */
export function withRole<P extends object>(Comp: ComponentType<P>, roles: Role[]) {
  return function Guarded(props: P) {
    const { role } = useAuth();
    if (roles.includes(role)) return <Comp {...props} />;
    return (
      <Screen>
        <Header title="Không có quyền truy cập" />
        <Card><Empty icon="lock-closed-outline" text={`Chức năng này dành cho ${roles.map((r) => NAME[r]).join(', ')}.${isMock ? ' Hãy chuyển vai trò ở trang Cá nhân.' : ''}`} /></Card>
      </Screen>
    );
  };
}
