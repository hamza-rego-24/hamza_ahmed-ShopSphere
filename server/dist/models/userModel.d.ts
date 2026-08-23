export interface User {
    "id"?: number;
    "name"?: string;
    "email"?: string;
    "password"?: string;
    "token"?: string;
    "team"?: string;
}
export interface Player extends User {
    "manager_id"?: number;
}
export interface Manager extends User {
    "players"?: object;
}
//# sourceMappingURL=userModel.d.ts.map