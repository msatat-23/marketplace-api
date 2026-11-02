export type DashboardHomeStats = {
    totalUsers: number;
    totalStores: number;
    totalListings: number;
    totalCategories: number;
    pendingStoreApplications: number;
    publishedListings: number;
};

export type DashboardHomeAttention = {
    pendingStoreApplications: number;
    pendingListings: number;
    pendingUsers: number;
    unreadNotifications: number;
};

export type DashboardMonthlyPerformanceItem = {
    name: string;
    users: number;
    listings: number;
};

export type DashboardListingsStatusItem = {
    name: string;
    value: number;
};

export type DashboardWeeklyStoreApplicationsItem = {
    name: string;
    value: number;
};

export type DashboardRecentActivityItem = {
    title: string;
    description: string;
    time: string;
    type: "warning" | "info" | "danger" | "success";
};

export type DashboardHomeResponse = {
    stats: DashboardHomeStats;
    attention: DashboardHomeAttention;
    monthlyPerformance: DashboardMonthlyPerformanceItem[];
    listingsStatus: DashboardListingsStatusItem[];
    weeklyStoreApplications: DashboardWeeklyStoreApplicationsItem[];
    recentActivity: DashboardRecentActivityItem[];
};