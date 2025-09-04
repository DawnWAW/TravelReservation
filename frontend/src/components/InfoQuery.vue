<template>
  <div class="query-container">
    <div class="query-header">
      <h2>信息查询</h2>
    </div>

<!--    查询类型选择器-->
    <div class="query-type-selector">
      <el-radio-group v-model="queryParams.queryType">
        <el-radio
            v-for="qt in QueryType"
            :key="qt.valueOf()"
            :label="qt.valueOf()"
            size="large"
        >
          {{ qt.valueOf() }}
        </el-radio>
      </el-radio-group>
      <p class="query-type-hint">当前选择: <span class="query-type-value">{{ queryParams.queryType }}</span></p>
    </div>

<!--    查询输入框-->
    <div class="query-form">
      <el-form :model="queryParams" label-width="100px" >

<!--        航班查询-->
        <template v-if="queryParams.queryType===QueryType.FlightQuery">
        <el-row :gutter="20">
          <el-col :span="10">
            <el-form-item label="航班出发地">
              <el-input
                  v-model="queryParams.fromCity"
                  placeholder="请输入出发地"
                  clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="航班目的地">
              <el-input
                  v-model="queryParams.arivCity"
                  placeholder="请输入目的地"
                  clearable
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="20">
            <el-form-item label="(可选)航班号">
              <el-input
                  v-model="queryParams.flightNum"
                  placeholder="(可选)请输入航班号"
                  clearable
              />
            </el-form-item>
          </el-col>
        </el-row>
        </template>

<!--        巴士查询-->
        <template v-else-if="queryParams.queryType===QueryType.BusQuery">
          <el-row :gutter="20">
            <el-col :span="20">
              <el-form-item label="巴士所在地">
                <el-input
                    v-model="queryParams.busLocation"
                    placeholder="请输入巴士所在地"
                    clearable
                />
              </el-form-item>
            </el-col>
          </el-row>
        </template>

<!--        酒店查询-->
        <template v-else-if="queryParams.queryType===QueryType.HotelQuery">
          <el-row :gutter="20">
            <el-col :span="20">
              <el-form-item label="酒店位置">
                <el-input
                    v-model="queryParams.hotelLocation"
                    placeholder="请输入酒店位置"
                    clearable
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="1">
            <el-col :span="20">
              <el-form-item label="最低价格">
                <el-input-number
                    v-model="queryParams.min_price"
                    :step=100
                    :max="queryParams.max_price"
                    size="large">
                  <template #suffix>
                    <span>RMB</span>
                  </template>
                </el-input-number>
              </el-form-item>
            </el-col>
            <el-col :span="30">
              <el-form-item label="最高价格">
                <el-input-number
                    v-model="queryParams.max_price"
                    :step=100
                    :min="queryParams.min_price"
                    placeholder="最高价格"
                    size="large">
                  <template #suffix>
                    <span>RMB</span>
                  </template>
                </el-input-number>
              </el-form-item>
            </el-col>
          </el-row>
        </template>

<!--        用户查询-->
        <template v-else-if="queryParams.queryType===QueryType.CustomersQuery">
          <el-row :gutter="20">
            <el-col :span="20">
              <el-form-item label="用户名">
                <el-input
                    v-model="queryParams.customer_name"
                    placeholder="请输入用户名"
                    clearable
                />
              </el-form-item>
            </el-col>
          </el-row>
        </template>

<!--        预约查询-->
        <template v-else-if="queryParams.queryType===QueryType.ReservationQuery">
          <el-row :gutter="20">
            <el-col :span="20">
              <el-form-item label="预约人">
                <el-input
                    v-model="queryParams.reservation_owner"
                    placeholder="请输入预约人名称"
                    clearable
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="10">
            <el-col :span="20">
              <el-form-item label="预约类型">
                <el-checkbox-group v-model="queryParams.reservation_type">
                  <el-checkbox
                      v-for="rt in ReservationType"
                      :value="rt.valueOf()"
                      :label="rt.valueOf()"
                      name="type">
                  </el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </el-col>
          </el-row>
        </template>

<!--        查询按钮-->
        <el-form-item class="form-actions">
          <el-button type="primary" @click="handleQuery" :loading="loading">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>




    <!-- 查询结果展示区域 -->
    <div class="query-results" v-if="showResults">
<!--      显示航班-->
      <template v-if="queryParams.queryType===QueryType.FlightQuery">

        <div class="results-header">
          <h3>查询结果</h3>
        </div>

        <el-table :data="data?.flightData" stripe style="width: 100%" v-loading="loading">
          <el-table-column prop="flightNum" label="航班号" width="120" />
          <el-table-column prop="fromCity" label="出发地" width="100" />
          <el-table-column prop="arivCity" label="目的地" width="100" />
          <el-table-column label="状态" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.availSeat>0 ? 'success' : 'danger'">
                {{ scope.row.availSeat>0 ? '有座' : '售空' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="availSeat" label="座位剩余" width="80" />
          <el-table-column prop="totalSeat" label="座位总数" min-width="60" />
          <el-table-column prop="price" label="价格" min-width="100" />
          <el-table-column label="操作" width="120" fixed="right">
            <template #default>
              <el-button size="large" type="primary" link>编辑</el-button>
              <el-button size="large" type="primary" link>预约</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-container">
          <el-pagination
              :page-size="10"
              :current-page="currentPage"
              layout="total, prev, pager, next, jumper"
              :total="data?.flightData.length"
              @current-change="handlePageChange"
          />
        </div>
      </template>
<!--      显示巴士-->
      <template v-if="queryParams.queryType===QueryType.BusQuery">

        <div class="results-header">
          <h3>查询结果</h3>
        </div>

        <el-table :data="data?.busData" stripe style="width: 100%" v-loading="loading">
          <el-table-column prop="location" label="所在地" width="200" />
          <el-table-column label="状态" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.availBus>0 ? 'success' : 'danger'">
                {{ scope.row.availBus>0 ? '有车' : '售空' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="availBus" label="巴士剩余" width="80" />
          <el-table-column prop="totalBus" label="巴士总数" min-width="60" />
          <el-table-column prop="price" label="价格" min-width="100" />
          <el-table-column label="操作" width="120" fixed="right">
            <template #default>
              <el-button size="large" type="primary" link>编辑</el-button>
              <el-button size="large" type="primary" link>预约</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-container">
          <el-pagination
              :page-size="10"
              :current-page="currentPage"
              layout="total, prev, pager, next, jumper"
              :total="data?.busData.length"
              @current-change="handlePageChange"
          />
        </div>
      </template>
<!--      显示酒店-->
      <template v-if="queryParams.queryType===QueryType.HotelQuery">

        <div class="results-header">
          <h3>查询结果</h3>
        </div>

        <el-table :data="data?.hotelData" stripe style="width: 100%" v-loading="loading">
          <el-table-column prop="location" label="所在地" width="200" />
          <el-table-column label="状态" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.availRoom>0 ? 'success' : 'danger'">
                {{ scope.row.availRoom>0 ? '有房' : '售空' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="availRoom" label="房间剩余" width="80" />
          <el-table-column prop="totalRoom" label="房间总数" min-width="60" />
          <el-table-column prop="price" label="价格" min-width="100" />
          <el-table-column label="操作" width="120" fixed="right">
            <template #default>
              <el-button size="large" type="primary" link>预约</el-button>
              <el-button size="large" type="primary" link>编辑</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-container">
          <el-pagination
              :page-size="10"
              :current-page="currentPage"
              layout="total, prev, pager, next, jumper"
              :total="data?.hotelData.length"
              @current-change="handlePageChange"
          />
        </div>
      </template>
<!--      显示用户-->
      <template v-if="queryParams.queryType===QueryType.CustomersQuery">

        <div class="results-header">
          <h3>查询结果</h3>
        </div>

        <el-table :data="data?.customerData" stripe style="width: 100%" v-loading="loading">
          <el-table-column prop="customerName" label="用户名" width="200"/>
          <el-table-column prop="customerId" label="用户ID" width="200"/>
          <el-table-column label="操作" width="120" fixed="right">
            <template #default>
              <el-button size="large" type="primary" link>编辑</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-container">
          <el-pagination
              :page-size="10"
              :current-page="currentPage"
              layout="total, prev, pager, next, jumper"
              :total="data?.customerData.length"
              @current-change="handlePageChange"
          />
        </div>
      </template>
<!--      显示预约-->
      <template v-if="queryParams.queryType===QueryType.ReservationQuery">

        <div class="results-header">
          <h3>查询结果</h3>
        </div>

        <el-table :data="data?.reservationData" stripe style="width: 100%" v-loading="loading">
          <el-table-column prop="customerName" label="用户名" width="200" />
          <el-table-column prop="reservationType" label="预约类型" min-width="100">
            <template #default="scope">
              <el-tag :type="getReservationTagType(scope.row.reservationType)">
                {{ ReservationType[scope.row.reservationType] }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="reservationKey" label="预约码" width="200" />
          <el-table-column label="操作" width="120" fixed="right">
            <template #default>
              <el-button size="large" type="primary" link>编辑</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-container">
          <el-pagination
              :page-size="10"
              :current-page="currentPage"
              layout="total, prev, pager, next, jumper"
              :total="data?.reservationData.length"
              @current-change="handlePageChange"
          />
        </div>
      </template>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'

// 查询的项目类型
enum QueryType {
  FlightQuery = '航班查询',
  BusQuery = '巴士查询',
  HotelQuery = '酒店查询',
  CustomersQuery = '用户查询',
  ReservationQuery = '预约查询'
}
// 预约类型
enum ReservationType {
  Flight = '航班',
  Bus = '巴士',
  Hotel = '酒店'
}

// 定义查询参数类型
interface QueryParams {
  // 查询类型
  queryType: QueryType;

  // 航班查询参数
  flightNum: string,
  fromCity: string,
  arivCity: string,

  // 巴士查询
  busLocation: string,

  //酒店查询
  hotelLocation: string,
  max_price: number,
  min_price: number,

  // 用户
  customer_name: string,

  // 预约
  reservation_owner: string,
  reservation_type: Array<ReservationType>,
}
// 查询参数
const queryParams = reactive<QueryParams>({
  // 查询类型
  queryType: QueryType.FlightQuery,

  // 航班查询
  flightNum: '',
  fromCity: '',
  arivCity: '',

  // 巴士查询
  busLocation: '',

  //酒店查询
  hotelLocation: '',
  max_price: 1000,
  min_price: 0,

  // 用户
  customer_name: '',

  // 预约
  reservation_owner: '',
  reservation_type: [] as Array<ReservationType>,
})


// 航班
interface FlightData {
  flightNum: string,
  price: number,
  totalSeat: number,
  availSeat: number,
  fromCity: string,
  arivCity: string
}
// 巴士
interface BusData {
  location: string,
  price: number,
  totalBus: number,
  availBus: number,
}
// 酒店信息
interface HotelData {
  location: string,
  price: number,
  totalRoom: number,
  availRoom: number
}
// 用户信息
interface CustomersData {
  customerName: string,
  customerId: string
}
interface ReservationData {
  customerName: string,
  reservationType: string,
  reservationKey: string
}
// 定义表格数据类型
interface TableData {
  flightData: FlightData[],
  busData: BusData[],
  hotelData: HotelData[],
  customerData: CustomersData[],
  reservationData: ReservationData[],
}

// 表格数据
const data = ref<TableData>()
const loading = ref(false)
const showResults = ref(false)
const currentPage = ref(1)

// 测试数据
data.value = {
  flightData: [
    { flightNum: 'CA1234', price: 1200, totalSeat: 180, availSeat: 23, fromCity: '北京', arivCity: '上海' },
    { flightNum: 'MU5678', price: 980, totalSeat: 160, availSeat: 0, fromCity: '上海', arivCity: '广州' },
    { flightNum: 'CZ9012', price: 1500, totalSeat: 200, availSeat: 45, fromCity: '广州', arivCity: '成都' },
    { flightNum: 'HU3456', price: 800, totalSeat: 140, availSeat: 12, fromCity: '深圳', arivCity: '杭州' },
    { flightNum: 'MF7890', price: 1100, totalSeat: 170, availSeat: 89, fromCity: '厦门', arivCity: '重庆' }
  ],
  busData: [
    { location: '北京市区至北京机场', price: 40, totalBus: 15, availBus: 3 },
    { location: '上海虹桥至迪士尼', price: 35, totalBus: 12, availBus: 0 },
    { location: '广州南站至长隆', price: 25, totalBus: 10, availBus: 5 },
    { location: '深圳北站至世界之窗', price: 20, totalBus: 8, availBus: 2 },
    { location: '杭州东站至西湖', price: 15, totalBus: 6, availBus: 1 }
  ],
  hotelData: [
    { location: '北京王府井希尔顿酒店', price: 880, totalRoom: 200, availRoom: 15 },
    { location: '上海外滩华尔道夫酒店', price: 1200, totalRoom: 150, availRoom: 0 },
    { location: '广州白天鹅宾馆', price: 750, totalRoom: 180, availRoom: 32 },
    { location: '深圳福田香格里拉', price: 920, totalRoom: 170, availRoom: 45 },
    { location: '杭州西湖国宾馆', price: 680, totalRoom: 120, availRoom: 12 }
  ],
  customerData: [
    { customerName: '张小明', customerId: 'C10001' },
    { customerName: '李华', customerId: 'C10002' },
    { customerName: '王芳', customerId: 'C10003' },
    { customerName: '赵伟', customerId: 'C10004' },
    { customerName: '刘洋', customerId: 'C10005' },
    { customerName: '陈静', customerId: 'C10006' },
    { customerName: '杨帆', customerId: 'C10007' },
    { customerName: '黄磊', customerId: 'C10008' }
  ],
  reservationData: [
    { customerName: '张小明', reservationType: 'Flight', reservationKey: 'CA1234 - 北京 to 上海' },
    { customerName: '李华', reservationType: 'Hotel', reservationKey: '上海外滩华尔道夫酒店 - 3晚' },
    { customerName: '王芳', reservationType: 'Bus', reservationKey: '上海虹桥至迪士尼 - 2人' },
    { customerName: '赵伟', reservationType: 'Flight', reservationKey: 'CZ9012 - 广州 to 成都' },
    { customerName: '刘洋', reservationType: 'Hotel', reservationKey: '广州白天鹅宾馆 - 2晚' },
    { customerName: '陈静', reservationType: 'Bus', reservationKey: '广州南站至长隆 - 4人' },
    { customerName: '杨帆', reservationType: 'Flight', reservationKey: 'MU5678 - 上海 to 广州' },
    { customerName: '黄磊', reservationType: 'Hotel', reservationKey: '杭州西湖国宾馆 - 5晚' }
  ]
}

//TODO
// 处理查询
const handleQuery = () => {
  loading.value = true
  showResults.value = false

  // 模拟API调用
  setTimeout(() => {
    // 模拟数据
    loading.value = false
    showResults.value = true
  }, 1000)
}

// 处理重置
const handleReset = () => {
  Object.assign(queryParams,{
    // 查询类型
    queryType: queryParams.queryType,

    // 航班查询
    flightNum: '',
    fromCity: '',
    arivCity: '',

    // 巴士查询
    busLocation: '',

    //酒店查询
    hotelLocation: '',
    max_price: 1000,
    min_price: 0,

    // 用户
    customer_name: '',

    // 预约
    reservation_owner: '',
    reservation_type: [] as Array<ReservationType>,
  })
  showResults.value = false
}

// 处理分页变化
const handlePageChange = (page: number) => {
  currentPage.value = page
}

// 获取预订类型标签样式
const getReservationTagType = (type:string) => {
  switch(type) {
    case 'Flight': return 'primary';
    case 'Bus': return 'success';
    case 'Hotel': return 'warning';
    default: return 'info';
  }
};
</script>

<style scoped>
.query-container {
  padding: 20px;
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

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

.query-form {
  margin-bottom: 20px;
}

.form-actions {
  margin-top: 15px;
  text-align: center;
}

.query-results {
  margin-top: 30px;
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.results-header h3 {
  margin: 0;
  color: #303133;
  font-size: 16px;
}

.total-count {
  color: #606266;
  font-size: 14px;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

:deep(.el-table .el-table__cell) {
  padding: 12px 0;
}
</style>