import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::contest.contest', ({ strapi }) => ({
    // Get all contests based on user role
    async find(ctx) {
        const user = ctx.state.user;

        if (!user) {
            // Guest users can only view contests
            const contests = await strapi.entityService.findMany('api::contest.contest', {
                filters: { isActive: true },
                populate: ['questions'],
            });
            return { data: contests };
        }

        const userRole = user.role?.type || 'authenticated';

        let filters: any = { isActive: true };

        // Normal users can only see normal contests
        if (userRole === 'authenticated') {
            filters.accessLevel = 'normal';
        }
        // VIP and admin can see all contests

        const contests = await strapi.entityService.findMany('api::contest.contest', {
            filters,
            populate: ['questions'],
        });

        return { data: contests };
    },

    // Join a contest
    async join(ctx) {
        const { id } = ctx.params;
        const user = ctx.state.user;

        if (!user) {
            return ctx.unauthorized('You must be logged in to join a contest');
        }

        const contest = await strapi.entityService.findOne('api::contest.contest', id, {
            populate: ['questions'],
        });

        if (!contest) {
            return ctx.notFound('Contest not found');
        }

        // Check if contest is active
        if (!contest.isActive) {
            return ctx.badRequest('Contest is not active');
        }

        // Check if contest has started
        const now = new Date();
        if (new Date(contest.startTime) > now) {
            return ctx.badRequest('Contest has not started yet');
        }

        // Check if contest has ended
        if (new Date(contest.endTime) < now) {
            return ctx.badRequest('Contest has already ended');
        }

        // Check access level
        const userRole = user.role?.type || 'authenticated';
        if (contest.accessLevel === 'vip' && userRole !== 'vip' && userRole !== 'admin') {
            return ctx.forbidden('This is a VIP-only contest');
        }

        // Check if user already joined
        const existing = await strapi.db.query('api::user-contest.user-contest').findOne({
            where: {
                user: user.id,
                contest: id,
            },
        });

        if (existing) {
            return ctx.badRequest('You have already joined this contest');
        }

        // Create user contest entry
        const userContest = await strapi.entityService.create('api::user-contest.user-contest', {
            data: {
                user: user.id,
                contest: id,
                status: 'in-progress',
                startedAt: new Date(),
            },
        });

        return { data: userContest, message: 'Successfully joined the contest' };
    },

    // Submit contest answers
    async submit(ctx) {
        const { id } = ctx.params;
        const { answers } = ctx.request.body;
        const user = ctx.state.user;

        if (!user) {
            return ctx.unauthorized('You must be logged in');
        }

        // Find user contest
        const userContest = await strapi.db.query('api::user-contest.user-contest').findOne({
            where: {
                user: user.id,
                contest: id,
            },
            populate: ['contest', 'answers'],
        });

        if (!userContest) {
            return ctx.badRequest('You have not joined this contest');
        }

        if (userContest.status === 'submitted' || userContest.status === 'completed') {
            return ctx.badRequest('You have already submitted this contest');
        }

        // Get all questions for the contest
        const questions = await strapi.entityService.findMany('api::question.question', {
            filters: { contest: id },
        });

        let totalScore = 0;
        const answerRecords = [];

        // Process each answer
        for (const answer of answers) {
            const question = questions.find((q: any) => q.id === answer.questionId);

            if (!question) continue;

            // Check if answer is correct
            const isCorrect = JSON.stringify((answer.selectedAnswers as any[]).sort()) ===
                JSON.stringify((question.correctAnswers as any[]).sort());

            const pointsEarned = isCorrect ? question.points : -question.negativePoints;
            totalScore += pointsEarned;

            // Create answer record
            const answerRecord = await strapi.entityService.create('api::answer.answer', {
                data: {
                    userContest: userContest.id,
                    question: question.id,
                    selectedAnswers: answer.selectedAnswers,
                    isCorrect,
                    pointsEarned,
                    answeredAt: new Date(),
                },
            });

            answerRecords.push(answerRecord);
        }

        // Calculate completion time in seconds
        const completionTime = Math.floor(
            (new Date().getTime() - new Date(userContest.startedAt).getTime()) / 1000
        );

        // Update user contest
        const updatedUserContest = await strapi.entityService.update(
            'api::user-contest.user-contest',
            userContest.id,
            {
                data: {
                    status: 'submitted',
                    score: totalScore,
                    submittedAt: new Date(),
                    completionTime,
                },
            }
        );

        // Update leaderboard
        await strapi.service('api::leaderboard.leaderboard').updateLeaderboard(id);

        return {
            data: {
                score: totalScore,
                completionTime,
                answersCount: answerRecords.length,
            },
            message: 'Contest submitted successfully',
        };
    },
}));
