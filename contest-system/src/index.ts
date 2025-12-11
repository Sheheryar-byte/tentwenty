export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/*{ strapi }*/) { },

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }) {
    // Create VIP role if it doesn't exist
    const vipRole = await strapi.db.query('plugin::users-permissions.role').findOne({
      where: { type: 'vip' },
    });

    if (!vipRole) {
      await strapi.db.query('plugin::users-permissions.role').create({
        data: {
          name: 'VIP',
          description: 'VIP users with access to special contests',
          type: 'vip',
        },
      });
      strapi.log.info('VIP role created successfully');
    }

    // Create Admin role if it doesn't exist (though usually created by default, good to ensure for our logic)
    // Note: Strapi has a default 'Authenticated' and 'Public' role. 
    // We are adding 'VIP'. 'Admin' usually refers to the panel admin, but if we want a user role 'Admin' for API:
    const adminRole = await strapi.db.query('plugin::users-permissions.role').findOne({
      where: { type: 'admin' },
    });

    if (!adminRole) {
      await strapi.db.query('plugin::users-permissions.role').create({
        data: {
          name: 'Admin',
          description: 'Admin users with full access',
          type: 'admin',
        },
      });
      strapi.log.info('Admin role created successfully');
    }

    // Create a Test Admin User
    const adminUser = await strapi.db.query('plugin::users-permissions.user').findOne({
      where: { email: 'admin@contest.com' },
    });

    if (!adminUser) {
      const adminRole = await strapi.db.query('plugin::users-permissions.role').findOne({
        where: { type: 'admin' },
      });

      await strapi.plugin('users-permissions').service('user').add({
        username: 'admin_api',
        email: 'admin@contest.com',
        password: 'Password123!',
        role: adminRole.id,
        confirmed: true,
      });
      strapi.log.info('Test Admin User created: admin@contest.com / Password123!');
    }

    strapi.log.info('Bootstrap completed');
  },
};
