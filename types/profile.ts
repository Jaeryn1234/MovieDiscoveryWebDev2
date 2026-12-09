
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