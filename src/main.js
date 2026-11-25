import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import Exhibit from './Exhibit.vue'
import { RouterView } from 'vue-router'
import './style.css'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/themes/qiniandian/' },
    { path: '/themes/:themeId', component: Exhibit },
    { path: '/:pathMatch(.*)*', component: Exhibit },
  ],
})

createApp(RouterView).use(router).mount('#app')
