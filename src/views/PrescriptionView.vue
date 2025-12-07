<template>
  <div class="min-h-screen bg-gradient-to-b from-amber-50/30 to-orange-50/30 pb-24">
    <!-- 头部 -->
    <van-nav-bar title="处方详情" fixed placeholder class="bg-white shadow-sm" />
    
    <!-- 处方内容 -->
    <div class="px-4 py-4">
      <!-- 处方基本信息 -->
      <div class="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <div class="text-xs text-gray-500 mb-1">处方单号</div>
            <div class="text-sm font-semibold text-gray-900">{{ prescription.prescriptionNo }}</div>
          </div>
          <div>
            <div class="text-xs text-gray-500 mb-1">处方时间</div>
            <div class="text-sm font-semibold text-gray-900">{{ prescription.createdAt }}</div>
          </div>
        </div>
        <div class="mt-3 pt-3 border-t border-gray-100">
          <div class="text-xs text-gray-500 mb-1">开单人</div>
          <div class="text-sm font-semibold text-gray-900">{{ prescription.doctorName }}</div>
        </div>
      </div>
      
      <!-- 症状诊断 -->
      <div class="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100">
        <div class="mb-3 pb-3 border-b border-gray-100">
          <div class="text-xs text-gray-500 mb-2">症状描述</div>
          <div class="text-sm leading-relaxed text-gray-900">{{ prescription.symptoms }}</div>
        </div>
        <div>
          <div class="text-xs text-gray-500 mb-2">诊断信息</div>
          <div class="text-base font-semibold text-gray-900">{{ prescription.diagnosis }}</div>
        </div>
      </div>
      
      <!-- 处方药品列表 -->
      <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div class="flex items-center justify-between mb-3 pb-3 border-b border-gray-100">
          <h3 class="text-base font-bold text-gray-900">处方药品</h3>
          <span class="text-xs text-gray-500">
            共 {{ prescription.medicines.length }} 味
          </span>
        </div>
        
        <div class="space-y-2.5">
          <div
            v-for="(medicine, index) in prescription.medicines"
            :key="medicine.id"
            class="flex items-center py-2.5 px-3 bg-gray-50 rounded-lg"
          >
            <!-- 序号 -->
            <div class="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-lg flex items-center justify-center text-xs font-bold mr-3 flex-shrink-0">
              {{ index + 1 }}
            </div>
            
            <!-- 药品信息 -->
            <div class="flex-1 min-w-0">
              <div class="text-sm font-semibold text-gray-900 mb-0.5">{{ medicine.name }}</div>
              <div class="text-xs text-gray-500">{{ medicine.pinyin }}</div>
            </div>
            
            <!-- 用量（右侧） -->
            <div class="flex-shrink-0 ml-3 text-right">
              <div class="text-sm font-bold text-amber-600">
                {{ medicine.dosage }}{{ medicine.unit }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 底部按钮 -->
    <div class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg">
      <van-button
        type="primary"
        block
        round
        size="large"
        class="btn-primary"
        @click="goToPickup"
      >
        <span class="flex items-center justify-center">
          <span>去抓药</span>
          <van-icon name="arrow" class="ml-2" />
        </span>
      </van-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePrescriptionStore } from '@/stores/prescription'

const router = useRouter()
const prescriptionStore = usePrescriptionStore()

const prescription = computed(() => prescriptionStore.prescription)

const goToPickup = () => {
  router.push('/pickup')
}
</script>

<style scoped>
</style>

