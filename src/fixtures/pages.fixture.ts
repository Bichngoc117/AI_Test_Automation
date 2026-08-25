import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { VALID_ADMIN } from '../data/users';

type Pages = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  /** A page that is already authenticated as the admin user. */
  authenticatedDashboard: DashboardPage;
};

export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },

  authenticatedDashboard: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(VALID_ADMIN.email, VALID_ADMIN.password);

    const dashboardPage = new DashboardPage(page);
    await dashboardPage.expectLoaded();
    await use(dashboardPage);
  },
});

export { expect };
