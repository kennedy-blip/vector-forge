import { createApp } from 'vue'
import App from './App.vue'
import './app.css'
createApp(App).mount('#app')
if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('/sw.js').catch(() => {})
