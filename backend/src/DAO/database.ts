// database.ts
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import type { BusData, FlightData, HotelData, CustomerData, ReservationData, ReservationWithDetails } from '../types/dataTypes';
import { BusDAO } from './index';

dotenv.config();

// 创建数据库连接池
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export class DatabaseService {
    // ==================== 巴士操作 ====================

    // 新增巴士
    static async addBus(bus: BusData): Promise<boolean> {
        return BusDAO.addBus(bus);
    }

    // 批量新增巴士
    static async addBuses(buses: BusData[]): Promise<number> {
        return BusDAO.addBuses(buses);
    }

    // 获取所有巴士
    static async getAllBuses(): Promise<BusData[]> {
        return BusDAO.getAllBuses();
    }

    // 根据位置模糊查询巴士
    static async searchBusesByLocation(keyword: string): Promise<BusData[]> {
        return BusDAO.searchBusesByLocation(keyword);
    }

    // 更新巴士数据
    static async updateBus(location: string, updates: Partial<Omit<BusData, 'location'>>): Promise<boolean> {
        return BusDAO.updateBus(location, updates);
    }

    // 更新巴士可用数量
    static async updateBusAvailability(location: string, availBus: number): Promise<boolean> {
        return BusDAO.updateBusAvailability(location, availBus);
    }

    // 删除巴士
    static async deleteBus(location: string): Promise<boolean> {
        return BusDAO.deleteBus(location);
    }

    // 根据位置精确查询巴士
    static async getBusByLocation(location: string): Promise<BusData | null> {
        return BusDAO.getBusByLocation(location);
    }

    // 检查巴士是否存在
    static async busExists(location: string): Promise<boolean> {
        return BusDAO.busExists(location);
    }

    // ==================== 其他实体操作（保持原样或后续拆分） ====================
    // Flight, Hotel, Customer, Reservation 等操作...
}

export default pool;