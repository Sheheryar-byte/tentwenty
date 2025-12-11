export default (policyContext, config, { strapi }) => {
    const user = policyContext.state.user;

    if (!user) {
        return false;
    }

    const userRole = user.role?.type;

    // Allow admin users
    if (userRole === 'admin') {
        return true;
    }

    return false;
};
