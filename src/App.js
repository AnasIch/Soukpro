import { MotionConfig } from 'framer-motion';
import { ToastProvider } from 'context/ToastContext';
import { DesignSystemPreview } from 'dev/DesignSystemPreview';

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <DesignSystemPreview />
      </ToastProvider>
    </MotionConfig>
  );
}

export default App;
