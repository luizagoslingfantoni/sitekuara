import { courseAvailability } from '../lib/course-availability.mjs';
export default (request, context) => courseAvailability(request, context);
export const config = { path: '/*', method: ['GET', 'HEAD'] };
