// 数据接口定义
export interface BusData {
    location: string;
    price: number;
    availBus: number;
    totalBus: number;
}

export interface CustomerData {
    customerName: string;
    customerId: string;
}

export interface FlightData {
    flightNum: string;
    fromCity: string;
    arivCity: string;
    price: number;
    totalSeat: number;
    availSeat: number;
}

export interface HotelData {
    location: string;
    price: number;
    totalRoom: number;
    availRoom: number;
}

export interface ReservationData {
    reservationId?: number;
    customerName: string;
    reservationType: number; // 1:flight, 2:hotel, 3:bus
    reservationKey: string;
}
// 旅游路径点
export interface RoutePoint{
    location:string,
    isBusReserved:boolean,
    isHotelReserved:boolean,
}
// 旅游航班转移
export interface RouteTransport{
    fromCity: string,
    arivCity: string
}