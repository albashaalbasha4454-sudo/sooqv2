import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// 3. كتم استثناءات WebSocket غير الممسوكة
window.addEventListener('unhandledrejection', (event) => {
  if (event.reason && (event.reason.message?.includes('WebSocket') || event.reason?.toString().includes('WebSocket'))) {
    event.preventDefault(); // منع الخطأ من تعطيل التطبيق
  }
});

// 2. تقييد تسجيل الـ Service Worker في بيئة التطوير
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // تجاهل أخطاء التسجيل في بيئات الاختبار
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
