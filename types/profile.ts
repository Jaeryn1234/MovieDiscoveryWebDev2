/**
 * Author: Jaeyrn
 * Date: December 1, 2026
 * Program: Profile describes the shape of a user's profile record.
 * It includes profile and role identifiers, names, active status, and a nested role name.
 * TypeScript uses this contract to check profile data passed between authentication and UI code.
 * This declaration is erased at runtime and does not fetch or validate profile data.
 */
export type Profile = {
    profile_id: string;
    role_id: number;
    first_name: string;
    last_name: string;
    active: boolean;

    roles: {
        role_name: string;
    };
};