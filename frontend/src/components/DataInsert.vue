<script setup lang="ts">
import { type BusData, type FlightData, QueryType } from "../types/DataTypes.ts"
import { type DataKeyType, DataKey } from "../types/keyTypes.ts";
import { inject, reactive, ref, watch } from "vue";
import { travelApi } from "../api/travelApi.ts"
import type { FormInstance, FormRules } from "element-plus";
import { ElMessage } from "element-plus";

const props = defineProps<{
  queryType: QueryType,
  showInsert: boolean,
}>()

const emit = defineEmits<{
  'cancel': [boolean]
}>()

const loading = ref(false);
// 表单引用
const busFormRef = ref<FormInstance>();
const flightFormRef = ref<FormInstance>();

// 巴士表单数据
const busData = reactive<BusData>({
  location: '',
  price: 0.00,
  availBus: 0,
  totalBus: 10
})

// 航班表单数据
const flightData = reactive<FlightData>({
  flightNum: '',
  fromCity: '',
  arivCity: '',
  price: 0.00,
  availSeat: 0,
  totalSeat: 100
})

// 表单验证规则
const busRules = reactive<FormRules>({
  location:[{
    required: true, message: '地点为必填项', trigger: 'blur'},
    { min: 2, max: 20, message: '长度在2到20个字符', trigger: 'blur' }
  ],

})
const flightRules = reactive<FormRules>({
  flightNum: [
    { required: true, message: '航班号为必填项', trigger: 'blur' },
    { min: 2, max: 20, message: '航班号长度在2到20个字符', trigger: 'blur' }
  ],
  fromCity: [
    { required: true, message: '出发城市为必填项', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在2到20个字符', trigger: 'blur' }
  ],
  arivCity: [
    { required: true, message: '到达城市为必填项', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在2到20个字符', trigger: 'blur' }
  ],
  price: [
    { required: true, message: '价格为必填项', trigger: 'blur' },
    { type: 'number', min: 0, message: '价格不能为负数', trigger: 'blur' }
  ],
  totalSeat: [
    { required: true, message: '座位总数为必填项', trigger: 'blur' },
    { type: 'number', min: 1, message: '座位总数至少为1', trigger: 'blur' }
  ],
  availSeat: [
      { required: true, message: '可用座位为必填项', trigger: 'blur' },
      { type: 'number', min: 0, message: '可用座位至少为0', trigger: 'blur' }
  ]
});

const { isNeedUpdate } = inject<DataKeyType>(DataKey) as DataKeyType;

const handleCancel = () => {
  emit('cancel', false)
}

// 重置巴士表单数据
const resetBusFormData = (formRef: FormInstance | undefined) => {
  busData.location = '';
  busData.price = 0.00;
  busData.availBus = 0;
  busData.totalBus = 10;

  // 清除验证状态
  if (formRef) {
    formRef.resetFields();
  }
}

// 重置航班表单数据
const resetFlightFormData = (formRef: FormInstance | undefined) => {
  flightData.flightNum = '';
  flightData.fromCity = '';
  flightData.arivCity = '';
  flightData.price = 0.00;
  flightData.availSeat = 0;
  flightData.totalSeat = 100;

  // 清除验证状态
  if (formRef) {
    formRef.resetFields();
  }
}

// 根据查询类型重置表单
const resetFormData = () => {
  switch (props.queryType) {
    case QueryType.BusQuery:
      resetBusFormData(busFormRef.value);
      break;
    case QueryType.FlightQuery:
      resetFlightFormData(flightFormRef.value);
      break;
    case QueryType.HotelQuery:
    case QueryType.CustomersQuery:
    case QueryType.ReservationQuery:
      // 其他类型的重置逻辑
      break;
  }
}

const handleInsert = () => {
  switch (props.queryType) {
    case QueryType.BusQuery:
      handleBusInsert();
      break;
    case QueryType.FlightQuery:
      handleFlightInsert();
      break;
    case QueryType.HotelQuery:
      break;
    case QueryType.CustomersQuery:
      break;
    case QueryType.ReservationQuery:
      break;
    default:
      break;
  }
}

// 提交巴士表单数据
const handleBusInsert = async () => {
  if (!busFormRef.value) return;
  const valid = await busFormRef.value.validate().catch(() => false);

  if (!valid) {
    ElMessage.error('请填写正确的巴士数据');
    return;
  }
  loading.value = true;
  try {
    const response = await travelApi.bus.addBus(busData);

    if (response.success) {
      ElMessage.success('巴士数据添加成功');
      resetBusFormData(busFormRef.value);
      emit('cancel', false);
      isNeedUpdate.value = true;
    } else {
      ElMessage.error(response.message || '添加巴士数据失败');
    }
  } catch (error) {
    console.error('添加巴士数据出错:', error);
    ElMessage.error('网络错误，请稍后重试');
  } finally {
    loading.value = false;
  }
}

// 提交航班表单数据
const handleFlightInsert = async () => {
  if (!flightFormRef.value) return;
  const valid = await flightFormRef.value.validate().catch(() => false);

  if (!valid) {
    ElMessage.error('请填写正确的航班数据');
    return;
  }
  loading.value = true;
  try {
    const response = await travelApi.flight.addFlight(flightData);

    if (response.success) {
      ElMessage.success('航班数据添加成功');
      resetFlightFormData(flightFormRef.value);
      emit('cancel', false);
      isNeedUpdate.value = true;
    } else {
      ElMessage.error(response.message || '添加航班数据失败');
    }
  } catch (error) {
    console.error('添加航班数据出错:', error);
    ElMessage.error('网络错误，请稍后重试');
  } finally {
    loading.value = false;
  }
}

// 监听对话框关闭，重置表单
watch(() => props.showInsert, (newVal) => {
  if (!newVal) {
    resetFormData();
  }
});
</script>

<template>
  <el-dialog
      :model-value="showInsert"
      :title="`插入新数据`"
      width="300"
      :before-close="handleCancel"
      @keyup.enter="handleInsert"
  >
    <!-- 巴士表单 -->
    <el-form
        ref="busFormRef"
        :model="busData"
        :rules="busRules"
        v-if="queryType === QueryType.BusQuery"
        label-width="100px"
    >
      <el-form-item label="地点" prop="location">
        <el-input
            v-model="busData.location"
            placeholder="请输入巴士运行地点"
            clearable
        />
      </el-form-item>
      <el-form-item label="价格" >
        <el-input-number v-model="busData.price" :step="5" :min="0" :precision="2">
          <template #suffix>
            <span>元</span>
          </template>
        </el-input-number>
      </el-form-item>
      <el-form-item label="可用巴士">
        <el-input-number v-model="busData.availBus" :step="1" :max="busData.totalBus" :min="0"/>
      </el-form-item>
      <el-form-item label="巴士总数">
        <el-input-number v-model="busData.totalBus" :step="1" :min="1" />
      </el-form-item>
    </el-form>

    <!-- 航班表单 -->
    <el-form
        ref="flightFormRef"
        :model="flightData"
        :rules="flightRules"
        v-else-if="queryType === QueryType.FlightQuery"
        label-width="100px"
    >
      <el-form-item label="航班号" prop="flightNum">
        <el-input
            v-model="flightData.flightNum"
            placeholder="请输入航班号"
            clearable
        />
      </el-form-item>
      <el-form-item label="出发城市" prop="fromCity">
        <el-input
            v-model="flightData.fromCity"
            placeholder="请输入出发城市"
            clearable
        />
      </el-form-item>
      <el-form-item label="到达城市" prop="arivCity">
        <el-input
            v-model="flightData.arivCity"
            placeholder="请输入到达城市"
            clearable
        />
      </el-form-item>
      <el-form-item label="价格" prop="price">
        <el-input-number
            v-model="flightData.price"
            :step="100"
            :min="0"
            :precision="2"
            controls-position="right"
        >
          <template #suffix>
            <span>元</span>
          </template>
        </el-input-number>
      </el-form-item>
      <el-form-item label="可用座位" prop="availSeat">
        <el-input-number
            v-model="flightData.availSeat"
            :step="1"
            :min="0"
            :max="flightData.totalSeat"
            controls-position="right"
        />
      </el-form-item>
      <el-form-item label="座位总数" prop="totalSeat">
        <el-input-number
            v-model="flightData.totalSeat"
            :step="10"
            :min="1"
            :max="1000"
            controls-position="right"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel" :disabled="loading">取消</el-button>
        <el-button type="primary" @click="handleInsert" :loading="loading">
          确认
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
:deep(.el-form-item__label) {
  font-weight: 500;
}
</style>