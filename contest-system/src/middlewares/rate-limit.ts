import rateLimit from 'koa-ratelimit';

const db = new Map();

export default (config, { strapi }) => {
    return rateLimit({
        driver: 'memory',
        db: db,
        duration: 60000 * 15, // 15 minutes
        errorMessage: 'Rate limit exceeded. Please try again later.',
        id: (ctx) => ctx.state.user?.id || ctx.ip,
        headers: {
            remaining: 'Rate-Limit-Remaining',
            reset: 'Rate-Limit-Reset',
            total: 'Rate-Limit-Total',
        },
        max: 1000, // Increased limit
        disableHeader: false,
        skip: (ctx) => {
            const url = ctx.url || ctx.path;
            return (
                url.startsWith('/admin') ||
                url.startsWith('/uploads') ||
                url.startsWith('/content-manager') ||
                url.startsWith('/content-type-builder') ||
                url.startsWith('/email') ||
                url.startsWith('/i18n') ||
                url.startsWith('/upload') ||
                url.startsWith('/users-permissions') ||
                url === '/favicon.ico'
            );
        },
    });
};
