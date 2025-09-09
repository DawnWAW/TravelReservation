<script setup lang="ts">
import {ref, provide} from 'vue'
import {QueryType, type TableData} from '../types/DataType.ts'
import ModuleSelect from "./ModuleSelect.vue";
import InfoQuery from "./InfoQuery.vue";
import ResultTable from "./ResultTable.vue";
import DataInsert from "./DataInsert.vue";

const queryType = ref<QueryType>(QueryType.BusQuery);
const handleSelect = (val: QueryType) => {
  queryType.value = val;
}
const showResult = ref(false);
const handleShow = (val: boolean) => {
  showResult.value = val;
}
const loading = ref(false)
const handleLoad = (val: boolean) => {
  loading.value = val;
}
const showInsert = ref(false)
const handleInsert = (newVal:boolean)=>{
  showInsert.value = newVal;
}
const tableData = ref<TableData>({
  busData: [],
  flightData: [],
  hotelData: [],
  customerData: [],
  reservationData: []
})
const isNeedUpdate = ref(false);
const needUpdate = () => {
  isNeedUpdate.value = true;
}
const updateData = (newData: TableData) => {
  needUpdate.value = false;
  tableData.value = newData;
}
provide('data',{
  isNeedUpdate,
  needUpdate,
  tableData,
  updateData
})
</script>

<template>
  <div class="query-container">
    <div class="query-header">
      <h2>预约查询</h2>
    </div>

<!--    模块选择    -->
  <module-select
      @selection-change="handleSelect"
  />

<!--    查询表单    -->
  <info-query
      :query-type="queryType"
      @show="handleShow"
      @load="handleLoad"
      @insert="handleInsert"
      @query="(data)=>{tableData = data}"
  />

<!--    数据插入    -->

<DataInsert
    :query-type="queryType"
    :show-insert="showInsert"
    @cancel="handleInsert"
    @refresh="handleRefresh"
/>

<!--    结果表格    -->
  <result-table
      :query-type="queryType"
      :data="tableData"
      :loading="loading"
      :show-results="showResult"
  />

  </div>
</template>

<style scoped>
.query-container {
  padding: 20px;
  background-color:#ffffff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.query-header {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #ebeef5;
}

.query-header h2 {
  margin: 0;
  color: #303133;
  font-size: 18px;
  font-weight: 600;
}

.query-header p {
  margin: 5px 0 0;
  color: #909399;
  font-size: 14px;
}
</style>