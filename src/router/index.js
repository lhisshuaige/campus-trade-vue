import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../store/user'

const routes = [
  { path: '/', redirect: '/market' },
  { path: '/login', name: 'login', component: () => import('../views/Login.vue'), meta: { public: true } },
  { path: '/market', name: 'market', component: () => import('../views/Market.vue'), meta: { public: true } },
  { path: '/seller/:id', name: 'seller', component: () => import('../views/Seller.vue'), meta: { public: true } },
  { path: '/publish', name: 'publish', component: () => import('../views/Publish.vue') },
  { path: '/mygoods', name: 'mygoods', component: () => import('../views/MyGoods.vue') },
  { path: '/collects', name: 'collects', component: () => import('../views/MyCollects.vue') },
  { path: '/orders', name: 'orders', component: () => import('../views/MyOrders.vue') },
  { path: '/notices', name: 'notices', component: () => import('../views/Notices.vue') },
  { path: '/messages', name: 'messages', component: () => import('../views/Messages.vue') },
  { path: '/chat/:peerId', name: 'chat', component: () => import('../views/Chat.vue') },
  { path: '/profile', name: 'profile', component: () => import('../views/Profile.vue') },
  { path: '/admin', name: 'admin', component: () => import('../views/Admin.vue'), meta: { admin: true } },
  { path: '/:pathMatch(.*)*', redirect: '/market' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  const userStore = useUserStore()
  if (to.meta.admin && !userStore.isAdmin) {
    return '/market'
  }
  if (!to.meta.public && !userStore.isLogin) {
    return '/login'
  }
  return true
})

export default router
