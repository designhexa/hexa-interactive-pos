import { MotionConfig } from 'framer-motion';
import { RouterProvider } from 'react-router-dom';
import { FlyToCartLayer } from '@/experience';
import { router } from './router';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
      <FlyToCartLayer />
    </MotionConfig>
  );
}
