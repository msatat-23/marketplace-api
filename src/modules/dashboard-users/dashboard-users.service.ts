import { AppError } from "../../core/errors/app-error";
import { UserRole } from "../../generated/prisma/client";
import * as adminUserRepository from "./dashboard-users.repository";
import {
    AdminUserListFilters,
    UpdateUserRoleInput,
    UpdateUserStatusInput,
} from "./dashboard-users.types";

const sanitizeUser = (user: any) => {
    const { passwordHash, ...safeUser } = user;
    return safeUser;
};

export const listUsers = async (filters: AdminUserListFilters = {}) => {
    const result = await adminUserRepository.listUsers(filters);

    return {
        items: result.items.map(sanitizeUser),
        pagination: result.pagination,
    };
};

export const getUsersSummary = async () => {
    return adminUserRepository.getUsersSummary();
};

export const getUserById = async (id: string) => {
    const user = await adminUserRepository.findUserById(id);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return sanitizeUser(user);
};

export const updateUserStatus = async (
    id: string,
    payload: UpdateUserStatusInput,
    currentAdmin: { id: string; role: UserRole }
) => {
    const user = await adminUserRepository.findUserById(id);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    if (currentAdmin.role === UserRole.ADMIN && user.role !== UserRole.USER) {
        throw new AppError("Admins can manage users only", 403);
    }

    if (currentAdmin.role === UserRole.SUPERADMIN && currentAdmin.id === user.id) {
        throw new AppError("Super admin cannot manage نفسه", 403);
    }

    const updatedUser = await adminUserRepository.updateUserStatus(id, payload);

    return sanitizeUser(updatedUser);
};

export const updateUserRole = async (
    id: string,
    payload: UpdateUserRoleInput,
    currentAdmin: { id: string; role: UserRole }
) => {
    const user = await adminUserRepository.findUserById(id);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    if (currentAdmin.role !== UserRole.SUPERADMIN) {
        throw new AppError("Only super admin can change user roles", 403);
    }

    if (currentAdmin.id === user.id) {
        throw new AppError("Super admin cannot manage نفسه", 403);
    }

    const updatedUser = await adminUserRepository.updateUserRole(id, payload);

    return sanitizeUser(updatedUser);
};