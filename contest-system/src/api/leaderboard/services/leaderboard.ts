import { factories } from '@strapi/strapi';

export default factories.createCoreService('api::leaderboard.leaderboard', ({ strapi }) => ({
    async updateLeaderboard(contestId: number) {
        // Get all submitted user contests for this contest
        const userContests = await strapi.db.query('api::user-contest.user-contest').findMany({
            where: {
                contest: contestId,
                status: { $in: ['submitted', 'completed'] },
            },
            populate: ['user'],
            orderBy: [
                { score: 'desc' },
                { completionTime: 'asc' },
            ],
        });

        // Delete existing leaderboard entries for this contest
        await strapi.db.query('api::leaderboard.leaderboard').deleteMany({
            where: { contest: contestId },
        });

        // Create new leaderboard entries with ranks
        let currentRank = 1;
        for (let i = 0; i < userContests.length; i++) {
            const uc = userContests[i];

            // Check if this user has same score and time as previous (tie)
            if (i > 0) {
                const prev = userContests[i - 1];
                if (uc.score !== prev.score || uc.completionTime !== prev.completionTime) {
                    currentRank = i + 1;
                }
            }

            await strapi.entityService.create('api::leaderboard.leaderboard', {
                data: {
                    contest: contestId,
                    user: uc.user.id,
                    score: uc.score,
                    rank: currentRank,
                    completionTime: uc.completionTime,
                },
            });

            // Update rank in user contest
            await strapi.entityService.update('api::user-contest.user-contest', uc.id, {
                data: { rank: currentRank },
            });
        }

        // Award prizes to rank 1 users
        await this.awardPrizes(contestId);

        return true;
    },

    async awardPrizes(contestId: number) {
        const contest = await strapi.entityService.findOne('api::contest.contest', contestId);

        if (!contest || !contest.prizeTitle) {
            return;
        }

        // Get all rank 1 users
        const winners = await strapi.db.query('api::leaderboard.leaderboard').findMany({
            where: {
                contest: contestId,
                rank: 1,
            },
            populate: ['user'],
        });

        for (const winner of winners) {
            // Check if prize already awarded
            const existingPrize = await strapi.db.query('api::prize.prize').findOne({
                where: {
                    user: winner.user.id,
                    contest: contestId,
                },
            });

            if (!existingPrize) {
                await strapi.entityService.create('api::prize.prize', {
                    data: {
                        user: winner.user.id,
                        contest: contestId,
                        prizeTitle: contest.prizeTitle,
                        prizeDescription: contest.prizeDescription,
                        prizeValue: contest.prizeValue,
                        awardedAt: new Date(),
                    },
                });

                // Update user contest prize status
                const userContest = await strapi.db.query('api::user-contest.user-contest').findOne({
                    where: {
                        user: winner.user.id,
                        contest: contestId,
                    },
                });

                if (userContest) {
                    await strapi.entityService.update('api::user-contest.user-contest', userContest.id, {
                        data: { prizeWon: true },
                    });
                }
            }
        }
    },
}));
