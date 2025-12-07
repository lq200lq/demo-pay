<template>
  <div class="min-h-screen bg-gradient-to-b from-amber-50/30 to-orange-50/30 pb-32">
    <!-- 头部 -->
    <van-nav-bar 
      title="支付订单" 
      fixed 
      placeholder 
      class="bg-white shadow-sm"
      left-arrow
      @click-left="handleBack"
    />
    
    <!-- 订单详情 -->
    <div class="px-4 py-4" v-if="currentOrder">
      <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div class="flex items-center justify-between mb-3 pb-3 border-b border-gray-100">
          <h3 class="text-base font-bold text-gray-900">{{ currentOrder.pharmacyName }}</h3>
          <span class="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">
            {{ currentOrder.deliveryMethod === 'mail' ? '📦 邮寄' : '🏪 自提' }}
          </span>
        </div>
        
        <!-- 药品列表 -->
        <div class="space-y-2 mb-3 pb-3 border-b border-gray-100">
          <div
            v-for="medicine in currentOrder.medicines"
            :key="medicine.medicineId"
            class="text-sm text-gray-900 flex items-center justify-between py-1.5"
          >
            <div class="flex items-center">
              <span class="w-1 h-1 bg-gray-400 rounded-full mr-2"></span>
              <span>{{ medicine.medicineName }}</span>
              <span class="text-xs text-gray-500 ml-2">({{ medicine.dosage }}{{ medicine.unit }})</span>
            </div>
            <span class="text-xs font-semibold text-gray-700">
              {{ medicine.paymentMethod === 'bean' ? `${medicine.beanPrice}豆` : `¥${medicine.cashPrice}` }}
            </span>
          </div>
        </div>
        
        <!-- 金额明细 -->
        <div class="space-y-2">
          <div v-if="currentOrder.totalBean > 0" class="flex items-center justify-between">
            <span class="text-sm text-gray-600">充值豆</span>
            <span class="text-sm font-bold text-amber-600">{{ currentOrder.totalBean }} 豆</span>
          </div>
          <div v-if="currentOrder.totalCash > 0" class="space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600">药品现金</span>
              <span class="text-sm font-bold text-gray-900">¥{{ medicineCashTotal }}</span>
            </div>
            <div v-if="currentOrder.needDecoction" class="flex items-center justify-between">
              <span class="text-sm text-gray-600">代煎服务</span>
              <span class="text-sm font-bold text-gray-900">¥20</span>
            </div>
            <div v-if="currentOrder.deliveryMethod === 'mail' && currentOrder.shippingFee > 0" class="flex items-center justify-between">
              <span class="text-sm text-gray-600">邮费</span>
              <span class="text-sm font-bold text-gray-900">¥{{ currentOrder.shippingFee }}</span>
            </div>
            <div class="flex items-center justify-between pt-1.5 border-t border-gray-200">
              <span class="text-sm font-semibold text-gray-700">现金合计</span>
              <span class="text-sm font-bold text-gray-900">¥{{ currentOrder.totalCash }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 订单不存在提示 -->
    <div v-else class="flex flex-col items-center justify-center h-96 px-4">
      <van-icon name="info-o" class="text-4xl text-gray-400 mb-3" />
      <div class="text-gray-500 text-base mb-2">订单不存在</div>
      <van-button type="primary" round @click="handleBack">返回</van-button>
    </div>
    
    <!-- 支付汇总 -->
    <div v-if="currentOrder" class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg">
      <div class="mb-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
        <div v-if="currentOrder.totalBean > 0" class="flex items-center justify-between mb-2">
          <span class="text-sm text-gray-600">充值豆合计</span>
          <span class="text-sm font-bold text-amber-600">{{ currentOrder.totalBean }} 豆</span>
        </div>
        <div v-if="currentOrder.totalCash > 0" class="flex items-center justify-between mb-2 pb-2 border-b border-gray-200">
          <span class="text-sm text-gray-600">现金合计</span>
          <span class="text-sm font-bold text-gray-900">¥{{ currentOrder.totalCash }}</span>
        </div>
        <div class="text-xs text-gray-500 flex items-center justify-between">
          <span>充值豆余额</span>
          <span class="font-semibold text-gray-700">{{ beanBalance }} 豆</span>
        </div>
      </div>
      
      <van-button
        type="primary"
        block
        round
        size="large"
        class="btn-primary"
        :disabled="!canPay"
        @click="handlePayment"
      >
        <span class="flex items-center justify-center">
          <van-icon name="checked" class="mr-2" />
          确认支付
        </span>
      </van-button>
    </div>
    
    <!-- 支付结果弹窗 -->
    <van-dialog
      v-model:show="showResult"
      title="支付结果"
      :message="paymentMessage"
      :show-cancel-button="false"
      confirm-button-text="确定"
      @confirm="handleConfirm"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { usePrescriptionStore } from '@/stores/prescription'
import { useUserStore } from '@/stores/user'
import type { Order } from '@/mock/data'

const router = useRouter()
const route = useRoute()
const prescriptionStore = usePrescriptionStore()
const userStore = useUserStore()

const beanBalance = computed(() => userStore.beanBalance)

// 获取当前要支付的订单
const currentOrder = computed<Order | null>(() => {
  const orderId = route.query.orderId as string
  if (!orderId) return null
  return prescriptionStore.orders.find(o => o.id === orderId) || null
})

// 药品现金总额（不含代煎和邮费）
const medicineCashTotal = computed(() => {
  if (!currentOrder.value) return 0
  return currentOrder.value.medicines.reduce((sum, m) => sum + (m.paymentMethod === 'cash' ? m.cashPrice : 0), 0)
})

const canPay = computed(() => {
  if (!currentOrder.value) return false
  return beanBalance.value >= currentOrder.value.totalBean
})

const showResult = ref(false)
const paymentMessage = ref('')

const handleBack = () => {
  router.push('/pickup')
}

const handlePayment = () => {
  if (!currentOrder.value) {
    paymentMessage.value = '订单不存在'
    showResult.value = true
    return
  }
  
  if (!canPay.value) {
    paymentMessage.value = '充值豆余额不足，请先充值'
    showResult.value = true
    return
  }
  
  // 扣除充值豆
  const success = userStore.deductBeans(currentOrder.value.totalBean)
  
  if (!success) {
    paymentMessage.value = '充值豆扣除失败，请重试'
    showResult.value = true
    return
  }
  
  // 现金支付跳转到 Stripe（这里模拟）
  if (currentOrder.value.totalCash > 0) {
    // 实际应该跳转到 Stripe 支付页面
    // 这里模拟支付成功
    setTimeout(() => {
      paymentMessage.value = `支付成功！\n已扣除 ${currentOrder.value!.totalBean} 充值豆\n现金支付 ¥${currentOrder.value!.totalCash} 已处理`
      showResult.value = true
    }, 1000)
  } else {
    paymentMessage.value = `支付成功！\n已扣除 ${currentOrder.value.totalBean} 充值豆`
    showResult.value = true
  }
}

const handleConfirm = () => {
  showResult.value = false
  
  // 只删除当前支付的订单，而不是清空所有订单
  if (currentOrder.value) {
    prescriptionStore.removeOrder(currentOrder.value.id)
  }
  
  // 返回抓药页面
  router.push('/pickup')
}

// 如果路由中没有订单ID，返回抓药页面
onMounted(() => {
  if (!route.query.orderId) {
    router.push('/pickup')
  }
})
</script>

<style scoped>
</style>

