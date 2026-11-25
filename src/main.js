import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import Exhibit from './Exhibit.vue'
import { RouterView } from 'vue-router'
import './style.css'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from, saved) {
    return saved ?? (to.path !== from.path ? { top: 0 } : undefined)
  },
  routes: [
    { path: '/', redirect: '/themes/qiniandian/' },
    { path: '/themes/:themeId', component: Exhibit },
    { path: '/:pathMatch(.*)*', component: Exhibit },
  ],
})

createApp(RouterView).use(router).mount('#app')
