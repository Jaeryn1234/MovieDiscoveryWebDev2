/**
 * Author: Jaeryn, Bao Nguyen
 * Date: December 7, 2026
 * Program: The Profile type, matching a row in the profiles table with its role name.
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