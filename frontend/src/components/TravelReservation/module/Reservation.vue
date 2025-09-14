<script setup lang="ts">
import {
  QueryType,
  type BusData,
  type CustomersData,
  type FlightData,
  type ReservationData,
  type HotelData,
  type AnyData
} from "../../../types/DataTypes.ts"
// import {type DataKeyType, DataKey} from "../types/keyTypes.ts";
import {inject, ref, watch} from "vue";
import {travelApi} from "../../../api/travelApi.ts"
import {DataKey, type DataKeyType} from "../../../types/keyTypes.ts";

const props = defineProps<{
  queryType: QueryType,
  showReservation: boolean,
  reservationData: AnyData
}>()

const emit = defineEmits<{
  'cancel': [boolean]
}>()

const {isNeedUpdate} = inject<DataKeyType>(DataKey) as DataKeyType;

const loading = ref(false);
const busData = ref<BusData>({
  location: '',
  price: 0,
  availBus: 0,
  totalBus: 10
})
watch(()=>props.reservationData,(newVal:AnyData)=>{
  if (!newVal) return;
  switch(props.queryType){
    case QueryType.BusQuery:Object.assign(busData.value,newVal as BusData);
      // case QueryType.FlightQuery:busData.value = newVal as BusData;
      // case QueryType.BusQuery:busData.value = newVal as BusData;
      // case QueryType.BusQuery:busData.value = newVal as BusData;
      // case QueryType.BusQuery:busData.value = newVal as BusData;
  }
})

// Cancel

const handleCancel = () => {
  emit('cancel',false)
}

// Reservation

const handleBusReservation = async () => {
  loading.value = true;
  try {
    // 调用API
    const response = await travelApi.bus.decrementBusAvailability(busData.value.location)

    if (response.success) {
      ElMessage.success('预约成功');
      emit('cancel', false);
      isNeedUpdate.value = true;
    } else {
      ElMessage.error(response.message || '预约失败');
    }
  } catch (error) {
    console.error('预约巴士出错:', error);
    ElMessage.error('网络错误，请稍后重试');
  } finally {
    loading.value = false;
  }
}


const handleReservation = () => {
  switch (props.queryType){
    case QueryType.BusQuery: handleBusReservation();break;
    case QueryType.FlightQuery: break;
    case QueryType.HotelQuery: break;
    case QueryType.CustomersQuery: break;
    case QueryType.ReservationQuery: break;
    default: break;
  }
}


</script>

<template>
  <!-- TODO: 设计好预约的页面和逻辑 -->
  <el-dialog :model-value="showReservation" title="编辑数据" width="350" :before-close="handleCancel">

    <!--    BusEdit   -->
    <el-form
        v-if="queryType===QueryType.BusQuery"
        :model="busData"
    >
      <el-form-item label="地点" :label-width="100" prop="location">
        <el-input
            v-model="busData.location"
            style="width: 150px"
            disabled
        />
      </el-form-item>
      <el-form-item label="价格" :label-width="100">
        <el-input-number v-model="busData.price" :step="5" :min="0" disabled :controls="false" >
          <template #suffix>
            <span>元</span>
          </template>
        </el-input-number>
      </el-form-item>
      <el-form-item label="巴士剩余" :label-width="100">
        <el-input-number v-model="busData.availBus" :step="1" :max="busData.totalBus" :min="0" disabled :controls="false" />
      </el-form-item>
      <el-form-item label="巴士总数" :label-width="100">
        <el-input-number v-model="busData.totalBus" :step="1" :min="1" disabled :controls="false" />
      </el-form-item>
    </el-form>





    <template #footer>
      <div class="dialog-footer">
        <el-button type="default" @click="handleCancel" :disabled="loading">取消预约</el-button>
        <el-button type="primary" @click="handleReservation" :loading="loading">确认预约</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>

</style>