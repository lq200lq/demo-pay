// Mock 数据定义

// 处方药品接口
export interface PrescriptionMedicine {
  id: string
  name: string // 药品名称
  pinyin: string // 药品名称拼音
  dosage: string // 用量，如 "10g", "3片"
  unit: string // 单位
}

// 处方接口
export interface Prescription {
  id: string
  prescriptionNo: string // 处方单号
  createdAt: string // 处方时间
  doctorName: string // 开单人（医生姓名）
  symptoms: string // 症状描述
  diagnosis: string // 诊断信息
  medicines: PrescriptionMedicine[]
}

// 药房接口
export interface Pharmacy {
  id: string
  name: string // 药房名称
  address: string // 药房地址
  distance: string // 距离，如 "1.2km"
  availableMedicines: string[] // 可提供的药品ID列表
}

// 药品价格接口
export interface MedicinePrice {
  medicineId: string
  medicineName: string
  beanPrice: number // 充值豆价格（每单位）
  cashPrice: number // 现金价格（每单位）
  available: boolean // 是否有货
}

// 订单接口
export interface Order {
  id: string
  pharmacyId: string
  pharmacyName: string
  pharmacyAddress: string
  deliveryMethod: 'mail' | 'pickup' // 邮寄或自提
  addressId?: string // 邮寄地址ID
  medicines: {
    medicineId: string
    medicineName: string
    dosage: string // 用量
    unit: string // 单位
    beanPrice: number
    cashPrice: number
    quantity: number
    paymentMethod: 'bean' | 'cash' // 付款方式：充值豆或现金
  }[]
  needDecoction: boolean // 是否需要代煎服务（20元，只支持现金）
  shippingFee: number // 邮费（选择邮寄时，只支持现金）
  totalBean: number // 总充值豆
  totalCash: number // 总现金
}

// Mock 处方数据
export const mockPrescription: Prescription = {
  id: 'prescription-001',
  prescriptionNo: 'RX20240115001',
  createdAt: '2024-01-15 14:30',
  doctorName: '张仲景',
  symptoms: '头痛、发热、咳嗽、痰多、口干舌燥',
  diagnosis: '风热感冒，肺热咳嗽',
  medicines: [
    { id: 'med-001', name: '金银花', pinyin: 'Jīn Yín Huā', dosage: '15', unit: 'g' },
    { id: 'med-002', name: '连翘', pinyin: 'Lián Qiáo', dosage: '12', unit: 'g' },
    { id: 'med-003', name: '薄荷', pinyin: 'Bò Hé', dosage: '6', unit: 'g' },
    { id: 'med-004', name: '桔梗', pinyin: 'Jú Gěng', dosage: '10', unit: 'g' },
    { id: 'med-005', name: '甘草', pinyin: 'Gān Cǎo', dosage: '6', unit: 'g' },
    { id: 'med-006', name: '板蓝根', pinyin: 'Bǎn Lán Gēn', dosage: '20', unit: 'g' }
  ]
}

// Mock 药房数据
export const mockPharmacies: Pharmacy[] = [
  {
    id: 'pharmacy-001',
    name: '同仁堂大药房',
    address: '北京市东城区前门大街1号',
    distance: '0.8km',
    availableMedicines: ['med-001', 'med-002', 'med-003', 'med-004', 'med-005']
  },
  {
    id: 'pharmacy-002',
    name: '回春堂中药店',
    address: '北京市西城区西单大街88号',
    distance: '1.5km',
    availableMedicines: ['med-001', 'med-003', 'med-004', 'med-005', 'med-006']
  },
  {
    id: 'pharmacy-003',
    name: '济世堂药房',
    address: '北京市朝阳区建国路99号',
    distance: '2.3km',
    availableMedicines: ['med-002', 'med-003', 'med-005', 'med-006']
  }
]

// Mock 药品价格数据（按药房）
export const mockMedicinePrices: Record<string, MedicinePrice[]> = {
  'pharmacy-001': [
    { medicineId: 'med-001', medicineName: '金银花', beanPrice: 8, cashPrice: 12, available: true },
    { medicineId: 'med-002', medicineName: '连翘', beanPrice: 6, cashPrice: 10, available: true },
    { medicineId: 'med-003', medicineName: '薄荷', beanPrice: 5, cashPrice: 8, available: true },
    { medicineId: 'med-004', medicineName: '桔梗', beanPrice: 7, cashPrice: 11, available: true },
    { medicineId: 'med-005', medicineName: '甘草', beanPrice: 4, cashPrice: 7, available: true },
    { medicineId: 'med-006', medicineName: '板蓝根', beanPrice: 10, cashPrice: 15, available: true }
  ],
  'pharmacy-002': [
    { medicineId: 'med-001', medicineName: '金银花', beanPrice: 9, cashPrice: 13, available: true },
    { medicineId: 'med-003', medicineName: '薄荷', beanPrice: 5, cashPrice: 9, available: true },
    { medicineId: 'med-004', medicineName: '桔梗', beanPrice: 8, cashPrice: 12, available: true },
    { medicineId: 'med-005', medicineName: '甘草', beanPrice: 5, cashPrice: 8, available: true },
    { medicineId: 'med-006', medicineName: '板蓝根', beanPrice: 10, cashPrice: 15, available: true }
  ],
  'pharmacy-003': [
    { medicineId: 'med-002', medicineName: '连翘', beanPrice: 7, cashPrice: 11, available: true },
    { medicineId: 'med-003', medicineName: '薄荷', beanPrice: 6, cashPrice: 10, available: true },
    { medicineId: 'med-005', medicineName: '甘草', beanPrice: 5, cashPrice: 9, available: true },
    { medicineId: 'med-006', medicineName: '板蓝根', beanPrice: 11, cashPrice: 16, available: true }
  ]
}

// Mock 收货地址
export interface Address {
  id: string
  name: string
  phone: string
  address: string
  isDefault: boolean
}

export const mockAddresses: Address[] = [
  {
    id: 'addr-001',
    name: '张三',
    phone: '13800138000',
    address: '北京市海淀区中关村大街1号',
    isDefault: true
  },
  {
    id: 'addr-002',
    name: '李四',
    phone: '13900139000',
    address: '北京市朝阳区三里屯路88号',
    isDefault: false
  }
]

