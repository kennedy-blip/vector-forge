import { Capacitor } from '@capacitor/core'
import { createApp } from 'vue'
import App from './App.vue'
import './app.css'

createApp(App).mount('#app')

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('/sw.js').catch(() => {})
}

// Home Beacon is explicitly enabled for production browser hosting only.
// Keep the native Android app and local development free of this third-party request.
if (import.meta.env.PROD && !Capacitor.isNativePlatform()) {
  const beacon = document.createElement('script')
  beacon.src = 'https://home-beacon.vercel.app/home-beacon.js?v=2.2.0'
  beacon.dataset.projectId = '83f2946f-c58c-49db-8d41-1e6444551d2c'
  beacon.dataset.supabaseUrl = 'https://suaukmetnxjciwmejofj.supabase.co'
  beacon.dataset.publishableKey = 'sb_publishable_nHxMdQ3LWqSOVOjxZHDWhQ_T8f0uZO-'
  beacon.async = true
  document.head.append(beacon)
}
