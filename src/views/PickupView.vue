<template>
  <div class="min-h-screen bg-gradient-to-b from-amber-50/30 to-orange-50/30 pb-4">
    <!-- 头部 -->
    <van-nav-bar 
      title="抓药" 
      fixed 
      placeholder 
      class="bg-white shadow-sm"
      left-arrow
      @click-left="handleBack"
    />
    
    <!-- 统计信息 -->
    <div class="px-4 py-3 bg-white mb-3 shadow-sm border-b border-gray-100">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-6">
          <div>
            <div class="text-xs text-gray-500 mb-1">处方药品</div>
            <div class="text-base font-semibold text-gray-900">{{ totalMedicineCount }} <span class="text-sm font-normal text-gray-600">味</span></div>
          </div>
          <div class="w-px h-8 bg-gray-200"></div>
          <div>
            <div class="text-xs text-gray-500 mb-1">已抓药品</div>
            <div class="text-base font-semibold text-gray-900">{{ pickedMedicineCount }} <span class="text-sm font-normal text-gray-600">味</span></div>
          </div>
        </div>
        <div class="text-right">
          <div class="text-xs text-gray-500 mb-1">完成度</div>
          <div class="text-base font-semibold text-gray-900">
            {{ totalMedicineCount > 0 ? Math.round((pickedMedicineCount / totalMedicineCount) * 100) : 0 }}%
          </div>
        </div>
      </div>
    </div>
    
    <!-- 药房列表 -->
    <div class="px-4 py-3 space-y-3">
      <div
        v-for="pharmacy in pharmacies"
        :key="pharmacy.id"
        class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
      >
        <!-- 药房信息 -->
        <div class="p-4 border-b border-gray-100">
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <h3 class="text-base font-bold text-gray-900 mb-2">{{ pharmacy.name }}</h3>
              <div class="text-sm text-gray-600 flex items-center">
                <van-icon name="location-o" class="mr-1.5 text-gray-400" />
                <span>{{ pharmacy.address }}</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 订单卡片（如果有订单） -->
        <div v-if="getOrderByPharmacyId(pharmacy.id)" class="p-4">
          <OrderCard
            :order="getOrderByPharmacyId(pharmacy.id)!"
            @update="handleOrderUpdate"
            @delete="handleOrderDelete"
            @pay="handlePay"
            @continue-pickup="handleContinuePickup"
          />
        </div>
        
        <!-- 抓药按钮 -->
        <div v-else class="p-4">
          <van-button
            type="primary"
            block
            round
            size="large"
            class="btn-primary"
            @click="openMedicinePicker(pharmacy)"
          >
            <span class="flex items-center justify-center">
              <van-icon name="shopping-cart-o" class="mr-2" />
              开始抓药
            </span>
          </van-button>
        </div>
      </div>
    </div>
    
    <!-- 药品选择弹窗 -->
    <van-popup
      v-model:show="showPicker"
      position="bottom"
      :style="{ height: '75%' }"
      round
      class="overflow-hidden"
    >
      <div class="h-full flex flex-col bg-white">
        <div class="p-4 border-b border-gray-200 flex items-center justify-between bg-white">
          <h3 class="text-base font-bold text-gray-900">选择药品</h3>
          <van-icon name="cross" @click="showPicker = false" class="text-gray-400 text-lg cursor-pointer" />
        </div>
        
        <div class="flex-1 overflow-y-auto p-4 bg-gray-50">
          <div v-if="availableMedicines.length === 0" class="flex flex-col items-center justify-center h-full text-center py-10">
            <van-icon name="info-o" class="text-4xl text-gray-400 mb-3" size="40"/>
            <div class="text-sm text-gray-600 mb-1">该处方的所有药品已选择</div>
            <!-- <div class="text-xs text-gray-500">请选择其他药房或继续完成当前订单</div> -->
          </div>
          <van-checkbox-group v-else v-model="selectedMedicines">
            <div class="space-y-2.5">
              <div
                v-for="medicine in availableMedicines"
                :key="medicine.medicineId"
                class="bg-white rounded-xl p-3 shadow-sm border transition-all"
                :class="{ 'border-amber-500 ring-2 ring-amber-200': selectedMedicines.includes(medicine.medicineId), 'border-gray-100': !selectedMedicines.includes(medicine.medicineId) }"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center flex-1 min-w-0">
                    <van-checkbox
                      :name="medicine.medicineId"
                      shape="square"
                    >
                      <div class="ml-2">
                        <div class="text-sm font-semibold text-gray-900">{{ medicine.medicineName }}</div>
                        <div class="text-xs text-gray-500 mt-0.5">
                          {{ getMedicineDosage(medicine.medicineId) }}
                        </div>
                      </div>
                    </van-checkbox>
                  </div>
                  <!-- 价格展示（两种付款方式）- 右侧 -->
                  <div class="text-right ml-4 flex-shrink-0">
                    <div class="text-xs text-gray-500 mb-1">付款方式</div>
                    <div class="flex items-center space-x-1.5">
                      <span 
                        class="px-2 py-0.5 rounded cursor-pointer transition-all text-sm font-bold"
                        :class="getSelectedPaymentMethod(medicine.medicineId) === 'bean' 
                          ? 'bg-amber-100 text-amber-700' 
                          : 'text-gray-400 hover:text-gray-600 line-through'"
                        @click.stop="setPaymentMethod(medicine.medicineId, 'bean')"
                      >
                        {{ getMedicinePrice(medicine, 'bean') }}豆
                      </span>
                      <span 
                        class="px-2 py-0.5 rounded cursor-pointer transition-all text-sm font-bold"
                        :class="getSelectedPaymentMethod(medicine.medicineId) === 'cash' 
                          ? 'bg-blue-100 text-blue-700' 
                          : 'text-gray-400 hover:text-gray-600 line-through'"
                        @click.stop="setPaymentMethod(medicine.medicineId, 'cash')"
                      >
                        ¥{{ getMedicinePrice(medicine, 'cash') }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </van-checkbox-group>
        </div>
        
        <div class="p-4 border-t border-gray-200 bg-white">
          <van-button
            type="primary"
            block
            round
            size="large"
            class="btn-primary"
            :disabled="selectedMedicines.length === 0 || availableMedicines.length === 0"
            @click="confirmSelection"
          >
            <span class="flex items-center justify-center">
              <van-icon name="success" class="mr-2" />
              <span v-if="availableMedicines.length === 0">无待抓药品</span>
              <span v-else>确认选择 ({{ selectedMedicines.length }} 项)</span>
            </span>
          </van-button>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePrescriptionStore } from '@/stores/prescription'
import { mockPharmacies, mockMedicinePrices, type Pharmacy, type MedicinePrice, type Order } from '@/mock/data'
import OrderCard from '@/components/OrderCard.vue'

const router = useRouter()
const prescriptionStore = usePrescriptionStore()

const pharmacies = ref<Pharmacy[]>(mockPharmacies)
const showPicker = ref(false)
const currentPharmacy = ref<Pharmacy | null>(null)
const currentOrderId = ref<string | undefined>(undefined) // 当前操作的订单ID（继续抓药时使用）
const availableMedicines = ref<MedicinePrice[]>([])
const selectedMedicines = ref<string[]>([])
// 每个药品的付款方式（在选择药品时）
const medicinePaymentMethods = ref<Record<string, 'bean' | 'cash'>>({})

const totalMedicineCount = computed(() => prescriptionStore.totalMedicineCount)
const pickedMedicineCount = computed(() => prescriptionStore.pickedMedicineCount)

const getOrderByPharmacyId = (pharmacyId: string): Order | undefined => {
  return prescriptionStore.orders.find(o => o.pharmacyId === pharmacyId)
}

const openMedicinePicker = (pharmacy: Pharmacy, orderId?: string) => {
  currentPharmacy.value = pharmacy
  currentOrderId.value = orderId // 保存当前订单ID
  // 获取该药房可提供的药品价格
  const allMedicines = mockMedicinePrices[pharmacy.id] || []
  
  // 获取已选药品的ID
  const pickedMedicineIds = new Set<string>()
  
  if (orderId) {
    // 如果提供了当前订单ID，只过滤当前订单中的药品（继续抓药场景）
    const currentOrder = prescriptionStore.orders.find(o => o.id === orderId)
    if (currentOrder) {
      currentOrder.medicines.forEach(med => {
        pickedMedicineIds.add(med.medicineId)
      })
    }
  } else {
    // 否则过滤所有订单中的药品（新建订单场景）
    prescriptionStore.orders.forEach(order => {
      order.medicines.forEach(med => {
        pickedMedicineIds.add(med.medicineId)
      })
    })
  }
  
  // 过滤掉已选的药品
  availableMedicines.value = allMedicines.filter(m => !pickedMedicineIds.has(m.medicineId))
  selectedMedicines.value = []
  medicinePaymentMethods.value = {} // 重置付款方式
  showPicker.value = true
}

// 获取药品用量
const getMedicineDosage = (medicineId: string): string => {
  const prescription = prescriptionStore.prescription
  const medicine = prescription.medicines.find(m => m.id === medicineId)
  return medicine ? `用量: ${medicine.dosage}${medicine.unit}` : ''
}

// 获取药品价格（按用量计算）
const getMedicinePrice = (medicine: MedicinePrice, method: 'bean' | 'cash'): number => {
  const prescription = prescriptionStore.prescription
  const prescriptionMed = prescription.medicines.find(pm => pm.id === medicine.medicineId)
  const dosage = prescriptionMed ? parseFloat(prescriptionMed.dosage) : 1
  const price = method === 'bean' ? medicine.beanPrice : medicine.cashPrice
  return Math.round(price * dosage * 100) / 100 // 保留两位小数
}

// 获取药品的付款方式
const getSelectedPaymentMethod = (medicineId: string): 'bean' | 'cash' => {
  return medicinePaymentMethods.value[medicineId] || 'bean'
}

// 设置药品的付款方式
const setPaymentMethod = (medicineId: string, method: 'bean' | 'cash') => {
  medicinePaymentMethods.value[medicineId] = method
}

const confirmSelection = () => {
  if (!currentPharmacy.value || selectedMedicines.value.length === 0) return
  
  // 计算选中的药品
  const selectedMedicineList = availableMedicines.value.filter(m => 
    selectedMedicines.value.includes(m.medicineId)
  )
  
  // 获取处方信息以获取药品的用量和单位
  const prescription = prescriptionStore.prescription
  
  // 创建新药品列表
  const newMedicines = selectedMedicineList.map(m => {
    const prescriptionMed = prescription.medicines.find(pm => pm.id === m.medicineId)
    const dosage = prescriptionMed ? parseFloat(prescriptionMed.dosage) : 1
    const paymentMethod = medicinePaymentMethods.value[m.medicineId] || 'bean'
    
    // 按用量计算价格
    const beanPrice = Math.round(m.beanPrice * dosage * 100) / 100
    const cashPrice = Math.round(m.cashPrice * dosage * 100) / 100
    
    return {
      medicineId: m.medicineId,
      medicineName: m.medicineName,
      dosage: prescriptionMed?.dosage || '1',
      unit: prescriptionMed?.unit || 'g',
      beanPrice,
      cashPrice,
      quantity: 1,
      paymentMethod: paymentMethod as 'bean' | 'cash'
    }
  })
  
  if (currentOrderId.value) {
    // 继续抓药：将新药品添加到现有订单
    const existingOrder = prescriptionStore.orders.find(o => o.id === currentOrderId.value)
    if (existingOrder) {
      const updatedMedicines = [...existingOrder.medicines, ...newMedicines]
      
      // 重新计算总金额（初始不包含代煎和邮费，会在OrderCard中根据选择添加）
      const totalBean = updatedMedicines.reduce((sum, m) => sum + (m.paymentMethod === 'bean' ? m.beanPrice : 0), 0)
      const totalCash = updatedMedicines.reduce((sum, m) => sum + (m.paymentMethod === 'cash' ? m.cashPrice : 0), 0)
      
      prescriptionStore.updateOrder(currentOrderId.value, {
        medicines: updatedMedicines,
        totalBean,
        totalCash
      })
    }
  } else {
    // 新建订单
    const totalBean = newMedicines.reduce((sum, m) => sum + (m.paymentMethod === 'bean' ? m.beanPrice : 0), 0)
    const totalCash = newMedicines.reduce((sum, m) => sum + (m.paymentMethod === 'cash' ? m.cashPrice : 0), 0)
    
    const order: Order = {
      id: `order-${Date.now()}`,
      pharmacyId: currentPharmacy.value.id,
      pharmacyName: currentPharmacy.value.name,
      pharmacyAddress: currentPharmacy.value.address,
      deliveryMethod: 'mail',
      medicines: newMedicines,
      needDecoction: false, // 初始为false，用户可以在OrderCard中选择
      shippingFee: 0, // 初始为0，选择邮寄时会在OrderCard中更新
      totalBean,
      totalCash
    }
    
    prescriptionStore.addOrder(order)
  }
  
  showPicker.value = false
  currentOrderId.value = undefined // 重置
}

const handleOrderUpdate = (orderId: string, updates: Partial<Order>) => {
  prescriptionStore.updateOrder(orderId, updates)
}

const handleOrderDelete = (orderId: string) => {
  prescriptionStore.removeOrder(orderId)
}

const handleBack = () => {
  router.push('/prescription')
}

const handleContinuePickup = (pharmacyId: string) => {
  // 找到对应的药店和订单，并打开药品选择弹窗
  const pharmacy = pharmacies.value.find(p => p.id === pharmacyId)
  const order = getOrderByPharmacyId(pharmacyId)
  if (pharmacy) {
    // 传递当前订单ID，这样只会过滤当前订单中的药品
    openMedicinePicker(pharmacy, order?.id)
  }
}

const handlePay = (order: Order) => {
  // 跳转到支付页面，传递订单ID
  router.push({
    path: '/payment',
    query: { orderId: order.id }
  })
}
</script>

<style scoped>
</style>

