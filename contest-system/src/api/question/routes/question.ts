export default {
    routes: [
        {
            method: 'POST',
            path: '/questions',
            handler: 'question.create',
            config: {
                policies: ['global::isAdmin'],
                middlewares: [],
            },
        },
        {
            method: 'PUT',
            path: '/questions/:id',
            handler: 'question.update',
            config: {
                policies: ['global::isAdmin'],
                middlewares: [],
            },
        },
        {
            method: 'DELETE',
            path: '/questions/:id',
            handler: 'question.delete',
            config: {
                policies: ['global::isAdmin'],
                middlewares: [],
            },
        },
        {
            method: 'GET',
            path: '/questions/:id',
            handler: 'question.findOne',
            config: {
                policies: ['global::isAdmin'],
                middlewares: [],
            },
        },
    ],
};
