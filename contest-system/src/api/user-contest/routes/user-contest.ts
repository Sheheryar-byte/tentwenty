export default {
    routes: [
        {
            method: 'GET',
            path: '/user/contests',
            handler: 'user-contest.myContests',
            config: {
                policies: [],
                middlewares: [],
            },
        },
        {
            method: 'GET',
            path: '/user/contests/in-progress',
            handler: 'user-contest.inProgress',
            config: {
                policies: [],
                middlewares: [],
            },
        },
    ],
};
