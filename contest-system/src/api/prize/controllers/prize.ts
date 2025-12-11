import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::prize.prize', ({ strapi }) => ({
    // Get user's prizes
    async myPrizes(ctx) {
        const user = ctx.state.user;

        if (!user) {
            return ctx.unauthorized('You must be logged in');
        }

        const prizes = await strapi.db.query('api::prize.prize').findMany({
            where: { user: user.id },
            populate: ['contest'],
            orderBy: { awardedAt: 'desc' },
        });

        return {
            data: prizes.map((prize: any) => ({
                id: prize.id,
                contestName: prize.contest?.name,
                prizeTitle: prize.prizeTitle,
                prizeDescription: prize.prizeDescription,
                prizeValue: prize.prizeValue,
                awardedAt: prize.awardedAt,
                claimed: prize.claimed,
            })),
        };
    },

    // Claim a prize
    async claim(ctx) {
        const { id } = ctx.params;
        const user = ctx.state.user;

        if (!user) {
            return ctx.unauthorized('You must be logged in');
        }

        const prize = await strapi.db.query('api::prize.prize').findOne({
            where: {
                id,
                user: user.id,
            },
        });

        if (!prize) {
            return ctx.notFound('Prize not found');
        }

        if (prize.claimed) {
            return ctx.badRequest('Prize already claimed');
        }

        const updatedPrize = await strapi.entityService.update('api::prize.prize', id, {
            data: { claimed: true },
        });

        return {
            data: updatedPrize,
            message: 'Prize claimed successfully',
        };
    },
}));
