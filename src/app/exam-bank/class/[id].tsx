import ClassDetail from '@/modules/exam-bank/screens/class-detail';
import { withRole } from '@/components/with-role';

export default withRole(ClassDetail, ['lecturer']);
