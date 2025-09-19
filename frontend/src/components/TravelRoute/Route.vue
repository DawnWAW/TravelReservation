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
      <h4>点位位置与实际地理位置无关, 仅作为路线展示</h4>

      <div class="canvas-container">
        <canvas ref="routeCanvas" width="800" height="500"></canvas>
      </div>
    </div>

<!--    TODO:前端路线详细显示   -->
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue'
import {
  type RoutePoint,
  type RouteTransport, type RoutePointCoordination
} from "../../types/DataTypes.ts";
import { useAuthStore } from "../../stores/authStore.ts";
import { api } from "../../api/Api.ts"
const authStore = useAuthStore();

// 响应式数据
const routePoints = ref<RoutePoint[]>([]);
const routeTransports = ref<RouteTransport[]>([]);

const loading = ref(false)
const error = ref<string | null>(null)
const routeCanvas = ref<HTMLCanvasElement | null>(null)

// 方法
const fetchTravelRoute = async () => {

  loading.value = true
  error.value = null

  try {
    const response = await api.route.getCustomerTravelRoute(authStore.getCustomerName);
    if (response.success) {
      routePoints.value = (response.data as any).routePoints;
      routeTransports.value = (response.data as any).routeTransports;
    }
    else {
      ElMessage.warning(response.message);
    }
    nextTick(() => {
      drawRoute()
    })
  } catch (err: any) {
    console.error(err.message);
  } finally {
    loading.value = false
  }
}


const calculateCoordinates = (routePoints: RoutePoint[]): Record<string, RoutePointCoordination> => {
  const coordinates: Record<string, RoutePointCoordination> = {}
  const centerX = 400
  const centerY = 250
  const radius = 200

  // 将地点均匀分布在圆上
  routePoints.forEach((p, index) => {
    const angle = (index / routePoints.length) * 2 * Math.PI
    coordinates[p.location] = {
      routePoint: p,
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
    }
  })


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

const drawConnections = (ctx: CanvasRenderingContext2D, coordinates: Record<string, RoutePointCoordination>) => {
  ctx.strokeStyle = '#3498db'
  ctx.lineWidth = 3
  routeTransports.value.forEach(item => {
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

const drawLocationLabels = (ctx: CanvasRenderingContext2D, coordinates: Record<string, RoutePointCoordination>) => {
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
    if (data.routePoint.isBusReserved) {
      ctx.font = '20px Arial'; // 设置字体大小以适应emoji
      ctx.fillText('🚌', data.x - 15, data.y - 15);
    }

    if (data.routePoint.isHotelReserved) {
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

  // 为每个地点分配坐标
  const coordinates = calculateCoordinates(routePoints.value)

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