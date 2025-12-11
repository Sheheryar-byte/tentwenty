export default {
    routes: [
        {
            method: 'GET',
            path: '/user/prizes',
            handler: 'prize.myPrizes',
            config: {
                policies: [],
                middlewares: [],
            },
        },
        {
            method: 'POST',
            path: '/prizes/:id/claim',
            handler: 'prize.claim',
            config: {
                policies: [],
                middlewares: [],
            },
        },
    ],
};
