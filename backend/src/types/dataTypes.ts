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

export interface ReservationWithDetails extends ReservationData {
    typeName: string;
    itemDetails: string;
    price: number;
}