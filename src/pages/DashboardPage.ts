import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  static readonly PATH = '/admin';
  static readonly LOGOUT_PATH = '/admin/authentication/logout';

  readonly sidebar: Locator;
  readonly topNavbar: Locator;
  readonly profileMenu: Locator;
  readonly logoutLink: Locator;
  readonly pageWrapper: Locator;

  constructor(page: Page) {
    super(page);
    this.sidebar = page.locator('#side-menu');
    this.topNavbar = page.locator('#header');
    this.pageWrapper = page.locator('#wrapper');
    this.profileMenu = page.locator('.navbar-nav .dropdown-toggle').last();
    // Present in the DOM but collapsed inside the profile dropdown until opened.
    this.logoutLink = page.locator(`a[href*="${DashboardPage.LOGOUT_PATH}"]`).first();
  }

  async open(): Promise<void> {
    await this.goto(DashboardPage.PATH);
  }

  /** The reliable signal that the session is authenticated. */
  async isLoggedIn(): Promise<boolean> {
    if (this.getCurrentUrl().includes('authentication')) {
      return false;
    }
    return (await this.logoutLink.count()) > 0 && (await this.isVisible(this.sidebar, 10_000));
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/admin\/?(\?.*)?$/);
    await expect(this.sidebar).toBeVisible();
    await expect(this.logoutLink).toHaveCount(1);
  }

  async expectDashboardTitle(): Promise<void> {
    await expect(this.page).toHaveTitle(/dashboard/i);
  }

  async logout(): Promise<void> {
    await this.page.goto(DashboardPage.LOGOUT_PATH, { waitUntil: 'domcontentloaded' });
  }
}
