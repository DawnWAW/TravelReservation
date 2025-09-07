// src/api/travelApi.ts
import axios from 'axios';
import type { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import type { BusData, ApiResponse } from '../types/DataType.ts'

// API基础配置
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ;



// API客户端类
class TravelApiClient {
    private client: AxiosInstance;

    constructor() {
        this.client = axios.create({
            baseURL: API_BASE_URL,
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        // 请求拦截器
        this.client.interceptors.request.use(
            (config) => {
                console.log(`🚀 发送请求: ${config.method?.toUpperCase()} ${config.url}`);
                return config;
            },
            (error) => {
                console.error('❌ 请求错误:', error);
                return Promise.reject(error);
            }
        );

        // 响应拦截器
        this.client.interceptors.response.use(
            (response: AxiosResponse) => {
                console.log(`✅ 收到响应: ${response.status} ${response.config.url}`);
                return response;
            },
            (error: AxiosError) => {
                console.error('❌ 响应错误:', error.response?.status, error.message);
                return Promise.reject(error);
            }
        );
    }

    // 通用请求方法
    private async request<T>(config: any): Promise<ApiResponse<T>> {
        try {
            const response = await this.client.request<ApiResponse<T>>(config);
            return response.data;
        } catch (error: any) {
            if (error.response) {
                // 服务器返回错误
                return {
                    success: false,
                    message: error.response.data?.message || '请求失败',
                    error: error.response.data?.error,
                };
            } else if (error.request) {
                // 网络错误
                return {
                    success: false,
                    message: '网络连接错误，请检查网络设置',
                };
            } else {
                // 其他错误
                return {
                    success: false,
                    message: error.message || '未知错误',
                };
            }
        }
    }

    // ==================== 巴士相关API ====================

    // 获取所有巴士
    async getAllBuses(): Promise<ApiResponse<BusData[]>> {
        return this.request<BusData[]>({
            method: 'GET',
            url: '/buses',
        });
    }

    // 搜索巴士
    async searchBuses(location: string): Promise<ApiResponse<BusData[]>> {
        return this.request<BusData[]>({
            method: 'GET',
            url: '/buses/search',
            params: { location },
        });
    }

    // 添加新巴士
    async addBus(bus: Omit<BusData, 'availBus'> & { availBus?: number }): Promise<ApiResponse<BusData>> {
        return this.request<BusData>({
            method: 'POST',
            url: '/buses',
            data: {
                ...bus,
                availBus: bus.availBus ?? bus.totalBus, // 默认可用数量等于总数
            },
        });
    }

    // 批量添加巴士
    // async addBuses(buses: BusData[]): Promise<ApiResponse<{ successCount: number; total: number }>> {
    //     return this.request({
    //         method: 'POST',
    //         url: '/buses/batch',
    //         data: buses,
    //     });
    // }

    // 更新巴士信息
    async updateBus(
        location: string,
        updates: Partial<Omit<BusData, 'location'>>
    ): Promise<ApiResponse> {
        return this.request({
            method: 'PUT',
            url: `/buses/${encodeURIComponent(location)}`,
            data: updates,
        });
    }

    // 更新巴士可用数量
    async updateBusAvailability(location: string, availBus: number): Promise<ApiResponse> {
        return this.request({
            method: 'PATCH',
            url: `/buses/${encodeURIComponent(location)}/availability`,
            data: { availBus },
        });
    }

    // 删除巴士
    async deleteBus(location: string): Promise<ApiResponse> {
        return this.request({
            method: 'DELETE',
            url: `/buses/${encodeURIComponent(location)}`,
        });
    }


}

// 创建单例实例
export const travelApi = new TravelApiClient();

// 默认导出
export default travelApi;