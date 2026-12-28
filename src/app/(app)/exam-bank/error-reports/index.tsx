import ErrorReports from '@/modules/exam-bank/screens/error-reports';
import { withRole } from '@/components/with-role';

export default withRole(ErrorReports, ['lecturer', 'admin']);
