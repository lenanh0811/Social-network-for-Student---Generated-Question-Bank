import { Redirect } from 'expo-router';
import { canSelfRegister } from '@/modules/auth-user/api/client';
import RegisterScreen from '@/modules/auth-user/screens/register';

/** Đề không cho tự đăng ký: chạy với backend thật thì gõ thẳng địa chỉ cũng về trang đăng nhập. */
export default function Route() {
  return canSelfRegister ? <RegisterScreen /> : <Redirect href="/login" />;
}
