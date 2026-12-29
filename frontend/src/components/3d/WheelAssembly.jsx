import React from 'react';
import { RealisticWheel } from './RealisticWheel.jsx';

// Re-export RealisticWheel as Wheel to maintain 100% backward compatibility
export function Wheel(props) {
  return <RealisticWheel {...props} />;
}

export { RealisticWheel };
export default RealisticWheel;
