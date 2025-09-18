<template>
  <div class="travel-route-container">
    <h2>客户旅行路线查询</h2>

    <div class="controls">
      <button @click="fetchTravelRoute">
        {{ loading ? '加载中...' : '查询旅行路线' }}
      </button>
    </div>
    <div v-if="error" class="error">
      {{ error }}
    </div>

    <div v-if="true" class="route-content">
      <h3>{{ authStore.getCustomerName }}的旅行路线</h3>

      <div class="canvas-container">
        <canvas ref="routeCanvas" width="800" height="500"></canvas>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, watch } from 'vue'
import { type FlightData, type BusData, type HotelData, type RoutePoint} from "../../types/DataTypes.ts";
import { useAuthStore } from "../../stores/authStore.ts";
import { api } from "../../api/Api.ts"
const authStore = useAuthStore();

// 响应式数据
const flightData = ref<FlightData[] | null>(null);
const busData = ref<BusData[] | null>(null);
const hotelData = ref<HotelData[] | null>(null);

const loading = ref(false)
const error = ref<string | null>(null)
const routeCanvas = ref<HTMLCanvasElement | null>(null)

// 方法
const fetchTravelRoute = async () => {

  loading.value = true
  error.value = null

  try {
    // TODO: 实际应用中应调用后端API
    let result1, result2, result3;
    result1 = await api.flight.getAllFlights();
    result2 = await api.bus.getAllBuses();
    result3 = await api.hotel.getAllHotels();
    flightData.value = result1.data;
    busData.value = result2.data;
    hotelData.value = result3.data;

    nextTick(() => {
      drawRoute()
    })
  } catch (err: any) {
    error.value = '获取旅行路线失败: ' + err.message
  } finally {
    loading.value = false
  }
}

const getUniqueLocations = (): string[] => {
  const locations = new Set<string>()
  if(flightData.value) {
    flightData.value.forEach(item => {
      locations.add(item.fromCity)
      locations.add(item.arivCity)
    })
  }
  if (busData.value) {
    busData.value.forEach((item) => {
      locations.add(item.location)
    })
  }
  if (hotelData.value) {
    hotelData.value.forEach((item) => {
      locations.add(item.location)
    })
  }
  return Array.from(locations)
}

const calculateCoordinates = (locations: string[]): Record<string, RoutePoint> => {
  const coordinates: Record<string, RoutePoint> = {}
  const centerX = 400
  const centerY = 250
  const radius = 200

  // 将地点均匀分布在圆上
  locations.forEach((location, index) => {
    const angle = (index / locations.length) * 2 * Math.PI
    coordinates[location] = {
      location: location,
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
      isBusReserved: false,
      isHotelReserved: false
    }
  })

  // 处理酒店和巴士的预定
  if (busData.value) {
    busData.value.forEach((item) => {
      coordinates[item.location].isBusReserved = true;
    })
  }
  if (hotelData.value) {
    hotelData.value.forEach((item) => {
      coordinates[item.location].isHotelReserved = true;
    })
  }

  return coordinates
}

const drawArrow = (ctx: CanvasRenderingContext2D, fromX: number, fromY: number, toX: number, toY: number) => {
  const headLength = 15
  const dx = toX - fromX
  const dy = toY - fromY
  const angle = Math.atan2(dy, dx)

  // 箭头头部
  ctx.beginPath()
  ctx.moveTo(toX, toY)
  ctx.lineTo(toX - headLength * Math.cos(angle - Math.PI / 6), toY - headLength * Math.sin(angle - Math.PI / 6))
  ctx.moveTo(toX, toY)
  ctx.lineTo(toX - headLength * Math.cos(angle + Math.PI / 6), toY - headLength * Math.sin(angle + Math.PI / 6))
  ctx.stroke()
}

const drawConnections = (ctx: CanvasRenderingContext2D, coordinates: Record<string, RoutePoint>) => {
  ctx.strokeStyle = '#3498db'
  ctx.lineWidth = 3

  if(flightData.value) {
    flightData.value.forEach(item => {
      // 绘制航班箭头
      const fromCoord = coordinates[item.fromCity]
      const toCoord = coordinates[item.arivCity]

      if (fromCoord && toCoord) {
        // 绘制连接线
        ctx.beginPath()
        ctx.moveTo(fromCoord.x, fromCoord.y)
        ctx.lineTo(toCoord.x, toCoord.y)
        ctx.stroke()

        // 绘制箭头
        drawArrow(ctx, fromCoord.x, fromCoord.y, toCoord.x, toCoord.y)
      }
    })
  }
}

const drawLocationLabels = (ctx: CanvasRenderingContext2D, coordinates: Record<string, RoutePoint>) => {
  ctx.font = '14px Arial'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#2c3e50'

  // 绘制地点点
  for (const [location, data] of Object.entries(coordinates)) {
    // 绘制圆点
    ctx.beginPath()
    ctx.arc(data.x, data.y, 5, 0, Math.PI * 2)
    ctx.fillStyle = '#e74c3c'
    ctx.fill()

    // 绘制地点名称
    ctx.fillStyle = '#2c3e50'
    ctx.font = '14px Arial';
    ctx.fillText(location, data.x, data.y + 20)

    // 对data.isBusReserved,data.isHotelReserved为真的地点在图上绘制🚌和🛌两个emoji
    if (data.isBusReserved) {
      ctx.font = '20px Arial'; // 设置字体大小以适应emoji
      ctx.fillText('🚌', data.x - 15, data.y - 15);
    }

    if (data.isHotelReserved) {
      ctx.font = '20px Arial'; // 设置字体大小以适应emoji
      ctx.fillText('🛌', data.x + 15, data.y - 15);
    }
  }
}

const drawRoute = () => {
  const canvas = routeCanvas.value
  if (!canvas) return

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, canvas.width, canvas.height)

  // 设置白色背景
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 确定所有唯一地点
  const locations = getUniqueLocations()

  // 为每个地点分配坐标
  const coordinates = calculateCoordinates(locations)

  // 绘制连接线和点
  drawConnections(ctx, coordinates)

  // 绘制地点标签
  drawLocationLabels(ctx, coordinates)
}


</script>

<style scoped>
.travel-route-container {
  padding: 20px;
  max-width: 900px;
  margin: 0 auto;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.controls {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  align-items: flex-end;
}

.input-group {
  display: flex;
  flex-direction: column;
}

.input-group label {
  margin-bottom: 5px;
  font-weight: bold;
  color: #2c3e50;
}

.input-group select {
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: #ffffff;
}

button {
  padding: 10px 20px;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  transition: background-color 0.3s;
}

button:hover {
  background-color: #2980b9;
}

button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.loading, .error, .no-data {
  padding: 20px;
  text-align: center;
  margin: 20px 0;
  background-color: #ffffff;
  border-radius: 4px;
}

.error {
  color: #e74c3c;
  background-color: #fadbd8;
  border: 1px solid #e74c3c;
  border-radius: 4px;
}

.no-data {
  color: #7f8c8d;
  background-color: #f8f9fa;
}

.canvas-container {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  margin: 20px 0;
  overflow: auto;
  background-color: #ffffff;
}

.route-details {
  margin-top: 20px;
  background-color: #ffffff;
  padding: 15px;
  border-radius: 4px;
  border: 1px solid #e0e0e0;
}

.route-item {
  padding: 8px 0;
  border-bottom: 1px solid #eee;
}

.route-item:last-child {
  border-bottom: none;
}

h2, h3 {
  color: #2c3e50;
  margin-bottom: 20px;
}

@media (max-width: 850px) {
  .controls {
    flex-direction: column;
    align-items: flex-start;
  }

  .input-group {
    width: 100%;
  }

  .canvas-container {
    overflow-x: auto;
  }

  .travel-route-container {
    padding: 15px;
    margin: 10px;
  }
}
</style>