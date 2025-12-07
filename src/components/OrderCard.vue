<template>
  <div>
    <!-- 删除按钮 -->
    <!-- <div class="flex justify-end mb-2">
      <van-icon name="delete-o" @click="handleDelete" class="text-red-500 text-base cursor-pointer hover:text-red-600 transition-colors" />
    </div> -->
    
    <!-- 药品列表 -->
    <div class="space-y-2 mb-3">
      <div
        v-for="(medicine, index) in order.medicines"
        :key="medicine.medicineId"
        class="p-2.5 bg-white rounded-lg border border-gray-100 relative"
      >
        <div class="flex items-center justify-between">
          <div class="flex-1">
            <div class="text-sm font-semibold text-gray-900 mb-0.5">{{ medicine.medicineName }}</div>
            <div class="text-xs text-gray-500">
              用量: {{ medicine.dosage }}{{ medicine.unit }}
            </div>
          </div>
          <!-- 付款方式选择（一行展示） -->
          <div class="text-right ml-3 relative">
            <!-- 删除按钮 -->
            <div 
              class="absolute -top-1 right-0 z-10"
              @click="handleDeleteMedicine(index)"
            >
              <van-icon 
                name="delete-o" 
                class="text-red-500 text-base cursor-pointer hover:text-red-600 transition-colors" 
              />
            </div>
            <div class="text-xs text-gray-500 mb-1 pt-4">付款方式</div>
            <div class="flex items-center space-x-1.5">
              <span 
                class="px-2 py-0.5 rounded cursor-pointer transition-all text-sm font-bold"
                :class="medicine.paymentMethod === 'bean' 
                  ? 'bg-amber-100 text-amber-700' 
                  : 'text-gray-400 hover:text-gray-600 line-through'"
                @click="handlePaymentMethodChange(index, 'bean')"
              >
                {{ medicine.beanPrice }}豆
              </span>
              <span 
                class="px-2 py-0.5 rounded cursor-pointer transition-all text-sm font-bold"
                :class="medicine.paymentMethod === 'cash' 
                  ? 'bg-blue-100 text-blue-700' 
                  : 'text-gray-400 hover:text-gray-600 line-through'"
                @click="handlePaymentMethodChange(index, 'cash')"
              >
                ¥{{ medicine.cashPrice }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 代煎服务（当订单包含所有处方药品时） -->
    <div v-if="canSelectDecoction" class="mb-4">
      <div class="flex items-center justify-between">
        <div class="text-xs text-gray-500">代煎服务</div>
        <div class="flex items-center space-x-1.5">
          <span 
            class="px-2 py-0.5 rounded cursor-pointer transition-all text-sm font-bold"
            :class="order.needDecoction 
              ? 'bg-amber-100 text-amber-700' 
              : 'text-gray-400 hover:text-gray-600'"
            @click="handleDecoctionChange(true)"
          >
            需要
          </span>
          <span 
            class="px-2 py-0.5 rounded cursor-pointer transition-all text-sm font-bold"
            :class="!order.needDecoction 
              ? 'bg-blue-100 text-blue-700' 
              : 'text-gray-400 hover:text-gray-600'"
            @click="handleDecoctionChange(false)"
          >
            不需要
          </span>
        </div>
      </div>
      <div v-if="order.needDecoction" class="mt-2 text-xs text-gray-500">
        代煎服务费：¥20（仅支持现金支付）
      </div>
    </div>
    
    <!-- 收货方式选择 -->
    <div class="mb-4">
      <div class="flex items-center justify-between">
        <div class="text-xs text-gray-500">收货方式</div>
        <div class="flex items-center space-x-1.5">
          <span 
            class="px-2 py-0.5 rounded cursor-pointer transition-all text-sm font-bold"
            :class="deliveryMethod === 'mail' 
              ? 'bg-amber-100 text-amber-700' 
              : 'text-gray-400 hover:text-gray-600'"
            @click="handleDeliveryMethodClick('mail')"
          >
            邮寄
          </span>
          <span 
            class="px-2 py-0.5 rounded cursor-pointer transition-all text-sm font-bold"
            :class="deliveryMethod === 'pickup' 
              ? 'bg-blue-100 text-blue-700' 
              : 'text-gray-400 hover:text-gray-600'"
            @click="handleDeliveryMethodClick('pickup')"
          >
            自提
          </span>
        </div>
      </div>
      
      <!-- 邮费显示（邮寄时） -->
      <div v-if="deliveryMethod === 'mail'" class="mt-2 text-xs text-gray-500">
        邮费：¥{{ shippingFee }}（仅支持现金支付）
      </div>
      
      <!-- 地址选择（邮寄时） -->
      <div v-if="deliveryMethod === 'mail'" class="mt-3">
        <van-field
          v-model="selectedAddress"
          readonly
          placeholder="选择收货地址"
          is-link
          class="rounded-lg bg-white"
          @click="showAddressPicker = true"
        />
      </div>
      
      <!-- 自提地址显示 -->
      <div v-if="deliveryMethod === 'pickup'" class="mt-3 text-sm text-gray-700 bg-white p-3 rounded-lg border border-gray-200 flex items-start">
        <van-icon name="location-o" class="mr-2 text-tcm-primary mt-0.5 flex-shrink-0" />
        <span>{{ order.pharmacyAddress }}</span>
      </div>
    </div>
    
    <!-- 金额汇总 -->
    <div class="bg-gray-50 rounded-lg p-3 mb-3 border border-gray-100">
      <div v-if="order.totalBean > 0" class="flex items-center justify-between mb-2">
        <span class="text-sm text-gray-600">充值豆合计</span>
        <span class="text-sm font-bold text-amber-600">{{ order.totalBean }} 豆</span>
      </div>
      <div v-if="order.totalCash > 0" class="space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-sm text-gray-600">药品现金</span>
          <span class="text-sm font-bold text-gray-900">¥{{ medicineCashTotal }}</span>
        </div>
        <div v-if="order.needDecoction" class="flex items-center justify-between">
          <span class="text-sm text-gray-600">代煎服务</span>
          <span class="text-sm font-bold text-gray-900">¥20</span>
        </div>
        <div v-if="deliveryMethod === 'mail' && shippingFee > 0" class="flex items-center justify-between">
          <span class="text-sm text-gray-600">邮费</span>
          <span class="text-sm font-bold text-gray-900">¥{{ shippingFee }}</span>
        </div>
        <div class="flex items-center justify-between pt-1.5 border-t border-gray-200">
          <span class="text-sm font-semibold text-gray-700">现金合计</span>
          <span class="text-sm font-bold text-gray-900">¥{{ order.totalCash }}</span>
        </div>
      </div>
      <div v-if="order.totalBean === 0 && order.totalCash === 0" class="text-xs text-gray-500 text-center py-1">
        请选择付款方式
      </div>
    </div>
    
    <!-- 操作按钮 -->
    <div class="flex items-center space-x-3">
      <!-- 继续抓药按钮 -->
      <van-button
        type="default"
        block
        round
        size="large"
        class="flex-1 border-2 border-tcm-primary text-tcm-primary bg-white hover:bg-tcm-primary hover:text-white transition-all"
        @click="handleContinuePickup"
      >
        <span class="flex items-center justify-center">
          <van-icon name="shopping-cart-o" class="mr-2" />
          继续抓药
        </span>
      </van-button>
      
      <!-- 支付按钮 -->
      <van-button
        type="primary"
        block
        round
        size="large"
        class="flex-1 btn-primary"
        @click="handlePay"
      >
        <span class="flex items-center justify-center">
          <van-icon name="gold-coin-o" class="mr-2" />
          去支付
        </span>
      </van-button>
    </div>
    
    <!-- 地址选择弹窗 -->
    <van-popup
      v-model:show="showAddressPicker"
      position="bottom"
      round
      :style="{ maxHeight: '60%' }"
    >
      <div class="p-5">
        <div class="text-lg font-bold mb-5 text-tcm-dark flex items-center">
          <van-icon name="location-o" class="mr-2 text-tcm-primary" />
          选择收货地址
        </div>
        <div class="space-y-3 max-h-96 overflow-y-auto">
          <div
            v-for="address in addresses"
            :key="address.id"
            class="card-modern p-4 cursor-pointer transition-all"
            :class="{ 
              'ring-2 ring-tcm-primary bg-tcm-green-light/30': selectedAddressId === address.id,
              'hover:shadow-medium': selectedAddressId !== address.id
            }"
            @click="selectAddress(address)"
          >
            <div class="flex items-start justify-between mb-2">
              <span class="font-semibold text-tcm-dark">{{ address.name }}</span>
              <span class="text-sm text-gray-600">{{ address.phone }}</span>
            </div>
            <div class="text-sm text-gray-700 mb-2">{{ address.address }}</div>
            <van-tag v-if="address.isDefault" type="primary" size="small" class="badge-modern">
              默认地址
            </van-tag>
          </div>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import type { Order, Address } from '@/mock/data'
import { mockAddresses } from '@/mock/data'
import { usePrescriptionStore } from '@/stores/prescription'

interface Props {
  order: Order
}

const props = defineProps<Props>()

const emit = defineEmits<{
  update: [orderId: string, updates: Partial<Order>]
  delete: [orderId: string]
  pay: [order: Order]
  continuePickup: [pharmacyId: string]
}>()

const prescriptionStore = usePrescriptionStore()
const deliveryMethod = ref<'mail' | 'pickup'>(props.order.deliveryMethod || 'mail')
const selectedAddressId = ref<string | undefined>(props.order.addressId)
const selectedAddress = ref<string>('')
const showAddressPicker = ref(false)
const addresses = ref<Address[]>(mockAddresses)

// 邮费（固定10元）
const shippingFee = ref(10)

// 检查订单是否包含所有处方药品（用于判断是否显示代煎服务）
const canSelectDecoction = computed(() => {
  const prescription = prescriptionStore.prescription
  const orderMedicineIds = new Set(props.order.medicines.map(m => m.medicineId))
  const prescriptionMedicineIds = new Set(prescription.medicines.map(m => m.id))
  
  // 检查订单中的药品是否包含所有处方药品
  return prescriptionMedicineIds.size > 0 && 
         Array.from(prescriptionMedicineIds).every(id => orderMedicineIds.has(id))
})

// 药品现金总额（不含代煎和邮费）
const medicineCashTotal = computed(() => {
  return props.order.medicines.reduce((sum, m) => sum + (m.paymentMethod === 'cash' ? m.cashPrice : 0), 0)
})

onMounted(() => {
  if (selectedAddressId.value) {
    const address = addresses.value.find(a => a.id === selectedAddressId.value)
    if (address) {
      selectedAddress.value = `${address.name} ${address.phone} ${address.address}`
    }
  }
  
  // 如果订单已经有邮寄方式，确保邮费已设置
  if (deliveryMethod.value === 'mail' && props.order.shippingFee === 0) {
    recalculateTotal('mail')
  }
})

// 监听订单药品数量变化，自动重新计算总金额（包含代煎和邮费）
watch(() => props.order.medicines.length, () => {
  // 延迟执行，避免在更新过程中重复计算
  setTimeout(() => {
    recalculateTotal(deliveryMethod.value)
  }, 0)
})

const handleDeliveryMethodClick = (method: 'mail' | 'pickup') => {
  deliveryMethod.value = method
  // 重新计算总金额（包含邮费）
  recalculateTotal(method)
}

const handleDecoctionChange = (needDecoction: boolean) => {
  // 重新计算总金额（包含代煎服务）
  recalculateTotal(deliveryMethod.value, needDecoction)
}

// 重新计算总金额（包含代煎服务和邮费）
const recalculateTotal = (method: 'mail' | 'pickup', needDecoction?: boolean) => {
  const updatedOrder = { ...props.order, deliveryMethod: method }
  
  // 使用传入的needDecoction值，如果没有传入则使用订单中的值
  const decoction = needDecoction !== undefined ? needDecoction : updatedOrder.needDecoction
  
  // 药品金额
  const medicineBean = updatedOrder.medicines.reduce((sum, m) => sum + (m.paymentMethod === 'bean' ? m.beanPrice : 0), 0)
  const medicineCash = updatedOrder.medicines.reduce((sum, m) => sum + (m.paymentMethod === 'cash' ? m.cashPrice : 0), 0)
  
  // 代煎服务（20元，只支持现金）
  const decoctionFee = decoction ? 20 : 0
  
  // 邮费（选择邮寄时，10元，只支持现金）
  const shipping = method === 'mail' ? shippingFee.value : 0
  
  const totalBean = medicineBean
  const totalCash = medicineCash + decoctionFee + shipping
  
  emit('update', props.order.id, {
    deliveryMethod: method,
    addressId: method === 'mail' ? selectedAddressId.value : undefined,
    needDecoction: decoction,
    shippingFee: shipping,
    totalBean,
    totalCash
  })
}

const selectAddress = (address: Address) => {
  selectedAddressId.value = address.id
  selectedAddress.value = `${address.name} ${address.phone} ${address.address}`
  showAddressPicker.value = false
  emit('update', props.order.id, {
    addressId: address.id
  })
}

const handlePaymentMethodChange = (index: number, paymentMethod: 'bean' | 'cash') => {
  const updatedMedicines = [...props.order.medicines]
  updatedMedicines[index] = {
    ...updatedMedicines[index],
    paymentMethod
  }
  
  // 重新计算总金额（包含代煎服务和邮费）
  const medicineBean = updatedMedicines.reduce((sum, m) => sum + (m.paymentMethod === 'bean' ? m.beanPrice : 0), 0)
  const medicineCash = updatedMedicines.reduce((sum, m) => sum + (m.paymentMethod === 'cash' ? m.cashPrice : 0), 0)
  
  const decoctionFee = props.order.needDecoction ? 20 : 0
  const shipping = deliveryMethod.value === 'mail' ? shippingFee.value : 0
  
  const totalBean = medicineBean
  const totalCash = medicineCash + decoctionFee + shipping
  
  emit('update', props.order.id, {
    medicines: updatedMedicines,
    totalBean,
    totalCash
  })
}

const handleDeleteMedicine = (index: number) => {
  const updatedMedicines = [...props.order.medicines]
  updatedMedicines.splice(index, 1)
  
  // 如果删除后没有药品了，删除整个订单
  if (updatedMedicines.length === 0) {
    emit('delete', props.order.id)
    return
  }
  
  // 重新计算总金额（包含代煎服务和邮费）
  const medicineBean = updatedMedicines.reduce((sum, m) => sum + (m.paymentMethod === 'bean' ? m.beanPrice : 0), 0)
  const medicineCash = updatedMedicines.reduce((sum, m) => sum + (m.paymentMethod === 'cash' ? m.cashPrice : 0), 0)
  
  const decoctionFee = props.order.needDecoction ? 20 : 0
  const shipping = deliveryMethod.value === 'mail' ? shippingFee.value : 0
  
  const totalBean = medicineBean
  const totalCash = medicineCash + decoctionFee + shipping
  
  emit('update', props.order.id, {
    medicines: updatedMedicines,
    totalBean,
    totalCash
  })
}

const handlePay = () => {
  // 通过路由传递订单ID，而不是通过事件
  emit('pay', props.order)
}

const handleContinuePickup = () => {
  // 触发继续抓药事件，传递药店ID
  emit('continuePickup', props.order.pharmacyId)
}
</script>

<style scoped>
</style>

