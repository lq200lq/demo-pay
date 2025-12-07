import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Prescription, Order } from '@/mock/data'
import { mockPrescription } from '@/mock/data'

export const usePrescriptionStore = defineStore('prescription', () => {
  // 当前处方
  const prescription = ref<Prescription>(mockPrescription)
  
  // 订单列表
  const orders = ref<Order[]>([])
  
  // 已抓药品数量
  const pickedMedicineCount = computed(() => {
    const pickedIds = new Set<string>()
    orders.value.forEach(order => {
      order.medicines.forEach(med => {
        pickedIds.add(med.medicineId)
      })
    })
    return pickedIds.size
  })
  
  // 总处方药品数量
  const totalMedicineCount = computed(() => {
    return prescription.value.medicines.length
  })
  
  // 添加订单
  const addOrder = (order: Order) => {
    orders.value.push(order)
  }
  
  // 更新订单
  const updateOrder = (orderId: string, updates: Partial<Order>) => {
    const index = orders.value.findIndex(o => o.id === orderId)
    if (index !== -1) {
      const order = orders.value[index]
      const updatedOrder = { ...order, ...updates }
      
      // 如果更新了药品列表且没有提供新的总金额，重新计算总金额（仅药品部分）
      // 注意：如果updates中已经包含了totalBean和totalCash，说明OrderCard已经计算好了（包含代煎和邮费），直接使用
      if (updates.medicines && updates.totalBean === undefined && updates.totalCash === undefined) {
        updatedOrder.totalBean = updatedOrder.medicines.reduce(
          (sum, m) => sum + (m.paymentMethod === 'bean' ? m.beanPrice : 0), 
          0
        )
        updatedOrder.totalCash = updatedOrder.medicines.reduce(
          (sum, m) => sum + (m.paymentMethod === 'cash' ? m.cashPrice : 0), 
          0
        )
        // 如果订单有代煎服务，需要加上代煎费用
        if (updatedOrder.needDecoction) {
          updatedOrder.totalCash += 20
        }
        // 如果订单是邮寄，需要加上邮费
        if (updatedOrder.deliveryMethod === 'mail') {
          updatedOrder.totalCash += updatedOrder.shippingFee || 10
        }
      }
      
      orders.value[index] = updatedOrder
    }
  }
  
  // 删除订单
  const removeOrder = (orderId: string) => {
    orders.value = orders.value.filter(o => o.id !== orderId)
  }
  
  // 清空订单
  const clearOrders = () => {
    orders.value = []
  }
  
  return {
    prescription,
    orders,
    pickedMedicineCount,
    totalMedicineCount,
    addOrder,
    updateOrder,
    removeOrder,
    clearOrders
  }
})

