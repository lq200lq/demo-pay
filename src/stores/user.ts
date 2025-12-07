import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  // 用户充值豆余额
  const beanBalance = ref<number>(500)
  
  // 扣除充值豆
  const deductBeans = (amount: number) => {
    if (beanBalance.value >= amount) {
      beanBalance.value -= amount
      return true
    }
    return false
  }
  
  // 充值充值豆
  const addBeans = (amount: number) => {
    beanBalance.value += amount
  }
  
  return {
    beanBalance,
    deductBeans,
    addBeans
  }
})

