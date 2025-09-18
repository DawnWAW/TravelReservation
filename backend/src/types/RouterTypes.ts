// 地点类型
export interface Location {
    location_name: string;
}

export interface transport{
    from_location: Location;
    to_location: Location;
}