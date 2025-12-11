import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::user-contest.user-contest', ({ strapi }) => ({
    // Get user's participated contests
    async myContests(ctx) {
        const user = ctx.state.user;

        if (!user) {
            return ctx.unauthorized('You must be logged in');
        }

        const userContests = await strapi.db.query('api::user-contest.user-contest').findMany({
            where: {
                user: user.id,
                status: { $in: ['submitted', 'completed'] },
            },
            populate: ['contest'],
            orderBy: { submittedAt: 'desc' },
        });

        return {
            data: userContests.map((uc: any) => ({
                contestId: uc.contest?.id,
                contestName: uc.contest?.name,
                score: uc.score,
                rank: uc.rank,
                completionTime: uc.completionTime,
                submittedAt: uc.submittedAt,
                prizeWon: uc.prizeWon,
            })),
        };
    },

    // Get user's in-progress contests
    async inProgress(ctx) {
        const user = ctx.state.user;

        if (!user) {
            return ctx.unauthorized('You must be logged in');
        }

        const userContests = await strapi.db.query('api::user-contest.user-contest').findMany({
            where: {
                user: user.id,
                status: 'in-progress',
            },
            populate: ['contest'],
            orderBy: { startedAt: 'desc' },
        });

        return {
            data: userContests.map((uc: any) => ({
                contestId: uc.contest?.id,
                contestName: uc.contest?.name,
                startedAt: uc.startedAt,
                endTime: uc.contest?.endTime,
            })),
        };
    },
}));
