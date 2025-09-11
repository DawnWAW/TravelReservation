<script setup lang="ts">
import {type BusData, QueryType} from "../types/DataTypes.ts"
import {type DataKeyType, DataKey} from "../types/keyTypes.ts";
import {inject, reactive, ref} from "vue";
import {travelApi} from "../api/travelApi.ts"
import type {FormInstance} from "element-plus";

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
const busData = reactive<BusData>({
  location: '',
  price: 0.00,
  availBus: 0,
  totalBus: 10
})
const {isNeedUpdate} = inject<DataKeyType>(DataKey) as DataKeyType;

const handleCancel = () => {
  emit('cancel',false)
}
const resetFormData = (formRef: FormInstance | undefined) => {
  busData.location = '';
  busData.price = 0.00;
  busData.availBus = 0;
  busData.totalBus = 10;

  // 清除验证状态
  ((formRef: FormInstance | undefined) => {if (formRef){
    formRef.resetFields();
  }})(formRef);
}

const handleInsert = () =>{
  switch (props.queryType){
    case QueryType.BusQuery: handleBusInsert();break;
    case QueryType.FlightQuery: break;
    case QueryType.HotelQuery: break;
    case QueryType.CustomersQuery: break;
    case QueryType.ReservationQuery: break;
    default: break;
  }
}

// 提交表单数据
const handleBusInsert = async () => {
  // 校验数据
  if(!busFormRef.value) return;
  const valid = await busFormRef.value.validate().catch(() => false);

  if (!valid) {
    ElMessage.error('插入新数据失败');
    return;
  }
  loading.value = true;
  try {
    // 调用API添加巴士
    const response = await travelApi.addBus(busData);

    if (response.success) {
      ElMessage.success('巴士数据添加成功');
      // 成功后关闭对话框, 重置数据, 触发父组件刷新数据
      resetFormData(busFormRef.value);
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

</script>

<template>
  <el-dialog :model-value="showInsert" title="插入数据" width="350" :before-close="handleCancel">
    <el-form
        ref="busFormRef"
        :model="busData"
        v-if="queryType===QueryType.BusQuery">
      <el-form-item label="地点" :label-width="100" prop="location"
                    :rules="{
                      required: true,
                      message: '地点为必填项',
                      trigger: 'blur',
                    }"
      >
        <el-input
            v-model="busData.location"
            placeholder="请输入巴士运行地点"
            style="width: 150px"
            clearable

        />
      </el-form-item>
      <el-form-item label="价格" :label-width="100">
        <el-input-number v-model="busData.price" :step="5" :min="0">
          <template #suffix>
            <span>RMB</span>
          </template>
        </el-input-number>
      </el-form-item>
      <el-form-item label="巴士剩余" :label-width="100">
        <el-input-number v-model="busData.availBus" :step="1" :max="busData.totalBus" :min="0"/>
      </el-form-item>
      <el-form-item label="巴士总数" :label-width="100">
        <el-input-number v-model="busData.totalBus" :step="1" :min="1" />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel" :disabled="loading">Cancel</el-button>
        <el-button type="primary" @click="handleInsert" :loading="loading">
          Confirm
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>

</style>