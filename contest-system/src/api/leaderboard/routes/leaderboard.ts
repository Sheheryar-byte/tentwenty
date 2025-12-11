export default {
    routes: [
        {
            method: 'GET',
            path: '/contests/:contestId/leaderboard',
            handler: 'leaderboard.findByContest',
            config: {
                policies: [],
                middlewares: [],
            },
        },
        {
            method: 'GET',
            path: '/leaderboard/global',
            handler: 'leaderboard.global',
            config: {
                policies: [],
                middlewares: [],
            },
        },
    ],
};
