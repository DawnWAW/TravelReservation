// src/api/travelApi.ts
import { busApi } from './BusApi.ts';
// 未来可以在这里导入其他API，比如：
import { flightApi } from './FlightApi.ts';
import { hotelApi } from './HotelApi.ts';

// 主API聚合类
class TravelApiClient {
    // 巴士相关API
    readonly bus = busApi;
    readonly flight = flightApi;
    readonly hotel = hotelApi;
    // 未来可以添加其他模块的API
    // readonly customer = customerApi;
    // readonly reservation = reservationApi;

    constructor() {
        // 可以在这里进行一些全局初始化
    }
}

// 创建单例实例
export const travelApi = new TravelApiClient();

// 默认导出
export default travelApi;