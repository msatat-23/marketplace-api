import { prisma } from "../../lib/prisma";
import {
    ListingStatus,
    StoreApplicationStatus,
    UserStatus,
} from "../../generated/prisma/client";

const monthNames = [
    "يناير",
    "فبراير",
    "مارس",
    "أبريل",
    "مايو",
    "يونيو",
    "يوليو",
    "أغسطس",
    "سبتمبر",
    "أكتوبر",
    "نوفمبر",
    "ديسمبر",
];

const dayNames = [
    "الأحد",
    "الاثنين",
    "الثلاثاء",
    "الأربعاء",
    "الخميس",
    "الجمعة",
    "السبت",
];

export const getStats = async () => {
    const [
        totalUsers,
        totalStores,
        totalListings,
        totalCategories,
        pendingStoreApplications,
        publishedListings,
    ] = await Promise.all([
        prisma.user.count(),
        prisma.store.count(),
        prisma.listing.count(),
        prisma.category.count(),
        prisma.storeApplication.count({
            where: {
                status: StoreApplicationStatus.PENDING,
            },
        }),
        prisma.listing.count({
            where: {
                status: ListingStatus.PUBLISHED,
            },
        }),
    ]);

    return {
        totalUsers,
        totalStores,
        totalListings,
        totalCategories,
        pendingStoreApplications,
        publishedListings,
    };
};

export const getAttention = async () => {
    const [
        pendingStoreApplications,
        pendingListings,
        pendingUsers,
        unreadNotifications,
    ] = await Promise.all([
        prisma.storeApplication.count({
            where: {
                status: StoreApplicationStatus.PENDING,
            },
        }),
        prisma.listing.count({
            where: {
                status: ListingStatus.PENDING,
            },
        }),
        prisma.user.count({
            where: {
                status: UserStatus.PENDING,
            },
        }),
        prisma.notification.count({
            where: {
                isRead: false,
            },
        }),
    ]);

    return {
        pendingStoreApplications,
        pendingListings,
        pendingUsers,
        unreadNotifications,
    };
};

export const getMonthlyPerformance = async () => {
    const now = new Date();
    const months = Array.from({ length: 7 }).map((_, index) => {
        const date = new Date(now.getFullYear(), now.getMonth() - (6 - index), 1);
        return {
            year: date.getFullYear(),
            month: date.getMonth(),
            name: monthNames[date.getMonth()],
        };
    });

    const users = await prisma.user.findMany({
        where: {
            createdAt: {
                gte: new Date(months[0].year, months[0].month, 1),
            },
        },
        select: {
            createdAt: true,
        },
    });

    const listings = await prisma.listing.findMany({
        where: {
            createdAt: {
                gte: new Date(months[0].year, months[0].month, 1),
            },
        },
        select: {
            createdAt: true,
        },
    });

    return months.map((monthItem) => {
        const usersCount = users.filter((item) => {
            const date = new Date(item.createdAt);
            return (
                date.getFullYear() === monthItem.year &&
                date.getMonth() === monthItem.month
            );
        }).length;

        const listingsCount = listings.filter((item) => {
            const date = new Date(item.createdAt);
            return (
                date.getFullYear() === monthItem.year &&
                date.getMonth() === monthItem.month
            );
        }).length;

        return {
            name: monthItem.name,
            users: usersCount,
            listings: listingsCount,
        };
    });
};

export const getListingsStatus = async () => {
    const [published, pending, rejected, soldOut] = await Promise.all([
        prisma.listing.count({
            where: { status: ListingStatus.PUBLISHED },
        }),
        prisma.listing.count({
            where: { status: ListingStatus.PENDING },
        }),
        prisma.listing.count({
            where: { status: ListingStatus.REJECTED },
        }),
        prisma.listing.count({
            where: { status: ListingStatus.SOLDOUT },
        }),
    ]);

    const total = published + pending + rejected + soldOut;

    const toPercentage = (value: number) => {
        if (total === 0) return 0;
        return Math.round((value / total) * 100);
    };

    return [
        { name: "منشورة", value: toPercentage(published) },
        { name: "معلقة", value: toPercentage(pending) },
        { name: "مرفوضة", value: toPercentage(rejected) },
        { name: "مباعة", value: toPercentage(soldOut) },
    ];
};

export const getWeeklyStoreApplications = async () => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - 6);
    start.setHours(0, 0, 0, 0);

    const applications = await prisma.storeApplication.findMany({
        where: {
            OR: [
                {
                    submittedAt: {
                        gte: start,
                    },
                },
                {
                    createdAt: {
                        gte: start,
                    },
                },
            ],
        },
        select: {
            createdAt: true,
            submittedAt: true,
        },
    });

    const days = Array.from({ length: 7 }).map((_, index) => {
        const date = new Date(start);
        date.setDate(start.getDate() + index);

        return {
            key: date.toDateString(),
            name: dayNames[date.getDay()],
        };
    });

    return days.map((day) => {
        const count = applications.filter((item) => {
            const sourceDate = item.submittedAt ?? item.createdAt;
            return new Date(sourceDate).toDateString() === day.key;
        }).length;

        return {
            name: day.name,
            value: count,
        };
    });
};

export const getRecentActivity = async () => {
    const [latestApplications, latestListings, latestUsers] = await Promise.all([
        prisma.storeApplication.findMany({
            take: 3,
            orderBy: {
                createdAt: "desc",
            },
            include: {
                user: {
                    select: {
                        fullName: true,
                    },
                },
            },
        }),
        prisma.listing.findMany({
            take: 3,
            orderBy: {
                createdAt: "desc",
            },
            include: {
                category: {
                    select: {
                        name: true,
                    },
                },
            },
        }),
        prisma.user.findMany({
            take: 2,
            orderBy: {
                createdAt: "desc",
            },
            select: {
                fullName: true,
                status: true,
                createdAt: true,
            },
        }),
    ]);

    const applicationActivities = latestApplications.map((item) => ({
        title: "تم إرسال طلب متجر جديد",
        description: `${item.name} بواسطة ${item.user.fullName}`,
        time: item.createdAt,
        type: "warning" as const,
    }));

    const listingActivities = latestListings.map((item) => ({
        title: "تم إنشاء إعلان جديد",
        description: `${item.title} ضمن تصنيف ${item.category.name}`,
        time: item.createdAt,
        type:
            item.status === ListingStatus.PUBLISHED
                ? ("success" as const)
                : ("info" as const),
    }));

    const userActivities = latestUsers.map((item) => ({
        title: "تم إنشاء مستخدم جديد",
        description: `${item.fullName} بحالة ${item.status}`,
        time: item.createdAt,
        type:
            item.status === UserStatus.SUSPENDED
                ? ("danger" as const)
                : ("success" as const),
    }));

    return [...applicationActivities, ...listingActivities, ...userActivities]
        .sort((a, b) => b.time.getTime() - a.time.getTime())
        .slice(0, 6);
};