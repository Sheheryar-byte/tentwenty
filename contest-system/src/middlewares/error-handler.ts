export default (config, { strapi }) => {
    return async (ctx, next) => {
        try {
            await next();
        } catch (err: any) {
            // Log error
            strapi.log.error(err);

            // Set status code
            ctx.status = err.status || err.statusCode || 500;

            // Format error response
            ctx.body = {
                error: {
                    status: ctx.status,
                    name: err.name || 'InternalServerError',
                    message: err.message || 'An error occurred',
                    details: err.details || {},
                },
            };
        }
    };
};
