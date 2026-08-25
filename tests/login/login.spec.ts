import { test, expect } from '../../src/fixtures/pages.fixture';
import {
  LOGIN_ERROR_MESSAGE,
  VALID_ADMIN,
  INVALID_USERS,
  EMPTY_FIELD_CASES,
  MALFORMED_EMAILS,
} from '../../src/data/users';
import { DashboardPage } from '../../src/pages/DashboardPage';
import { logger } from '../../src/utils/logger';

test.describe('CRM Admin - Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('@smoke the login form renders all of its controls', async ({ loginPage }) => {
    await loginPage.expectLoginPageVisible();
    await expect(loginPage.rememberMeCheckbox).toBeAttached();
    await expect(loginPage.loginButton).toHaveText(/login/i);
  });

  test('@smoke logs in successfully with valid admin credentials', async ({
    loginPage,
    dashboardPage,
  }) => {
    logger.step(`Logging in as ${VALID_ADMIN.email}`);
    await loginPage.login(VALID_ADMIN.email, VALID_ADMIN.password);

    await dashboardPage.expectLoaded();
    expect(await dashboardPage.isLoggedIn()).toBe(true);
    expect(dashboardPage.getCurrentUrl()).not.toContain('authentication');
  });

  test('logs in with "Remember me" ticked and keeps the session', async ({
    loginPage,
    dashboardPage,
    page,
  }) => {
    await loginPage.login(VALID_ADMIN.email, VALID_ADMIN.password, true);
    await dashboardPage.expectLoaded();

    await page.reload({ waitUntil: 'domcontentloaded' });
    expect(await dashboardPage.isLoggedIn()).toBe(true);
  });

  for (const user of INVALID_USERS) {
    test(`rejects login with ${user.description}`, async ({ loginPage, page }) => {
      await loginPage.login(user.email, user.password);

      await expect(page).toHaveURL(/authentication/);
      const error = await loginPage.getErrorMessage();
      logger.info(`Error shown: ${error}`);
      expect(error).toContain(LOGIN_ERROR_MESSAGE);
    });
  }

  for (const testCase of EMPTY_FIELD_CASES) {
    test(`does not authenticate with ${testCase.description}`, async ({ loginPage, page }) => {
      await loginPage.login(testCase.email, testCase.password);

      // Either HTML5 validation blocks the submit, or the server rejects it —
      // in both cases the user must stay on the authentication page.
      await expect(page).toHaveURL(/authentication/);
    });
  }

  for (const email of MALFORMED_EMAILS) {
    test(`blocks the malformed email "${email}" with client-side validation`, async ({
      loginPage,
      page,
    }) => {
      await loginPage.enterEmail(email);
      await loginPage.enterPassword(VALID_ADMIN.password);
      await loginPage.loginButton.click();

      expect(await loginPage.isEmailFieldInvalid()).toBe(true);
      await expect(page).toHaveURL(/authentication/);
    });
  }

  test('does not expose the password in the DOM as plain text', async ({ loginPage }) => {
    await loginPage.enterPassword(VALID_ADMIN.password);
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
  });

  test('redirects an unauthenticated user away from the dashboard', async ({
    dashboardPage,
    page,
  }) => {
    await dashboardPage.open();
    await expect(page).toHaveURL(/authentication/);
  });
});

test.describe('CRM Admin - Session', () => {
  test('logs out and blocks dashboard access afterwards', async ({
    authenticatedDashboard,
    page,
  }) => {
    await authenticatedDashboard.logout();
    await expect(page).toHaveURL(/authentication/);

    await page.goto(DashboardPage.PATH, { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/authentication/);
  });
});
