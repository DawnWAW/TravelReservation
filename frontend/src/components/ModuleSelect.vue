<script setup lang="ts">

import {QueryType} from "../types/DataType.ts";
import {ref,watch} from "vue";
const emit = defineEmits<{
  selectionChange: [newType: QueryType]
}>()

const queryType = ref<QueryType>(QueryType.BusQuery);
watch(queryType,(newType) =>{
  emit('selectionChange',newType);
})
</script>

<template>
  <div class="query-type-selector">
    <el-radio-group v-model="queryType">
      <el-radio
          v-for="qt in QueryType"
          :key="qt.valueOf()"
          :label="qt.valueOf()"
          size="large"
      >
        {{ qt.valueOf() }}
      </el-radio>
    </el-radio-group>
    <p class="query-type-hint">当前选择: <span class="query-type-value">{{ queryType }}</span></p>
  </div>
</template>

<style scoped>
.query-type-selector {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.query-type-hint {
  margin: 10px 0 0;
  font-size: 14px;
  color: royalblue;
}
</style>