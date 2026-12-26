// The backend includes the current user's role and permission names on login/profile.
// Use this helper so every component checks permissions the same way.
export function can(user, permission) {
    return Array.isArray(user?.permissions) && user.permissions.includes(permission);
}

export function hasRole(user, role) {
    return Array.isArray(user?.roles) && user.roles.includes(role);
}

export function canAssignRoles(user) {
    return hasRole(user, 'super_admin') || hasRole(user, 'admin');
}

export function formatRole(role) {
    return role.replace(/_/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
}
