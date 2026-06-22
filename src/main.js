import Vue from 'vue'
import App from './App.vue'
import router from './router'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import auth from './utils/auth'
import { sanitizeHtml } from './utils/sanitize'

Vue.use(ElementUI)
Vue.config.productionTip = false
Vue.prototype.$sanitizeHtml = sanitizeHtml

const activityEvents = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart']

const handleUserActivity = () => {
  auth.refreshTimeout()
}

activityEvents.forEach(event => {
  window.addEventListener(event, handleUserActivity, true)
})

new Vue({
  router,
  render: h => h(App)
}).$mount('#app')
