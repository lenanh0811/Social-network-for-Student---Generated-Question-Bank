import ErrorReportDetail from '@/modules/exam-bank/screens/error-report-detail';
import { withRole } from '@/components/with-role';

export default withRole(ErrorReportDetail, ['lecturer', 'admin']);
