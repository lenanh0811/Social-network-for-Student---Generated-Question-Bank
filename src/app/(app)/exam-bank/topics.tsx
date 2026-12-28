import Topics from '@/modules/exam-bank/screens/topics';
import { withRole } from '@/components/with-role';

export default withRole(Topics, ['lecturer']);
