import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::leaderboard.leaderboard', ({ strapi }) => ({
    // Get leaderboard for a specific contest
    async findByContest(ctx) {
        const { contestId } = ctx.params;

        const leaderboard = await strapi.db.query('api::leaderboard.leaderboard').findMany({
            where: { contest: contestId },
            populate: ['user'],
            orderBy: [
                { rank: 'asc' },
            ],
        });

        return {
            data: leaderboard.map((entry: any) => ({
                rank: entry.rank,
                username: entry.user?.username,
                score: entry.score,
                completionTime: entry.completionTime,
            })),
        };
    },

    // Get global leaderboard (top users across all contests)
    async global(ctx) {
        const limit = parseInt(ctx.query.limit as string) || 100;

        // Get all user contests and aggregate scores
        const userContests = await strapi.db.query('api::user-contest.user-contest').findMany({
            where: {
                status: { $in: ['submitted', 'completed'] },
            },
            populate: ['user'],
        });

        // Aggregate scores by user
        const userScores: any = {};
        userContests.forEach((uc: any) => {
            const userId = uc.user?.id;
            if (!userId) return;

            if (!userScores[userId]) {
                userScores[userId] = {
                    username: uc.user.username,
                    totalScore: 0,
                    contestsParticipated: 0,
                    prizesWon: 0,
                };
            }

            userScores[userId].totalScore += uc.score || 0;
            userScores[userId].contestsParticipated += 1;
            if (uc.prizeWon) {
                userScores[userId].prizesWon += 1;
            }
        });

        // Convert to array and sort
        const rankings = Object.values(userScores)
            .sort((a: any, b: any) => b.totalScore - a.totalScore)
            .slice(0, limit);

        return { data: rankings };
    },
}));
