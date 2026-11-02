import * as dashboardHomeRepository from "./dashboard-home.repository";

const formatRelativeTime = (date: Date) => {
    const diffInMs = Date.now() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));

    if (diffInMinutes < 1) {
        return "الآن";
    }

    if (diffInMinutes < 60) {
        return `منذ ${diffInMinutes} دقيقة`;
    }

    const diffInHours = Math.floor(diffInMinutes / 60);

    if (diffInHours < 24) {
        return `منذ ${diffInHours} ساعة`;
    }

    const diffInDays = Math.floor(diffInHours / 24);
    return `منذ ${diffInDays} يوم`;
};

export const getDashboardHome = async () => {
    const [
        stats,
        attention,
        monthlyPerformance,
        listingsStatus,
        weeklyStoreApplications,
        recentActivityRaw,
    ] = await Promise.all([
        dashboardHomeRepository.getStats(),
        dashboardHomeRepository.getAttention(),
        dashboardHomeRepository.getMonthlyPerformance(),
        dashboardHomeRepository.getListingsStatus(),
        dashboardHomeRepository.getWeeklyStoreApplications(),
        dashboardHomeRepository.getRecentActivity(),
    ]);

    const recentActivity = recentActivityRaw.map((item) => ({
        title: item.title,
        description: item.description,
        time: formatRelativeTime(item.time),
        type: item.type,
    }));

    return {
        stats,
        attention,
        monthlyPerformance,
        listingsStatus,
        weeklyStoreApplications,
        recentActivity,
    };
};