import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/prescription'
  },
  {
    path: '/prescription',
    name: 'Prescription',
    component: () => import('@/views/PrescriptionView.vue'),
    meta: { title: '处方详情' }
  },
  {
    path: '/pickup',
    name: 'Pickup',
    component: () => import('@/views/PickupView.vue'),
    meta: { title: '去抓药' }
  },
  {
    path: '/payment',
    name: 'Payment',
    component: () => import('@/views/PaymentView.vue'),
    meta: { title: '支付订单' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  document.title = (to.meta.title as string) || '中药抓药系统'
  next()
})

export default router

