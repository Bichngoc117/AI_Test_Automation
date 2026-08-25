import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  static readonly PATH = '/admin/authentication';

  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly loginButton: Locator;
  readonly forgotPasswordLink: Locator;
  readonly loginForm: Locator;
  readonly alertMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.loginForm = page.locator('form[action*="authentication"]');
    this.emailInput = page.locator('#email');
    this.passwordInput = page.locator('#password');
    this.rememberMeCheckbox = page.locator('#remember');
    this.loginButton = page.locator('button[type="submit"]');
    this.forgotPasswordLink = page.locator('a[href*="forgot_password"]');
    // Perfex renders server-side flash errors in .alert-danger and client-side
    // validation/toastr popups in .toast-error / [role="alert"].
    this.alertMessage = page.locator(
      '.alert-danger, .alert.alert-danger, .toast-error, .toast-message, [role="alert"]',
    );
  }

  /** Open the admin authentication page. */
  async open(): Promise<void> {
    await this.goto(LoginPage.PATH);
    await this.loginForm.waitFor({ state: 'visible' });
  }

  /** Fill both fields and submit — the happy-path helper. */
  async login(email: string, password: string, rememberMe = false): Promise<void> {
    await this.enterEmail(email);
    await this.enterPassword(password);
    if (rememberMe) {
      await this.checkRememberMe();
    }
    await this.submit();
  }

  async enterEmail(email: string): Promise<void> {
    await this.type(this.emailInput, email);
  }

  async enterPassword(password: string): Promise<void> {
    await this.type(this.passwordInput, password);
  }

  async checkRememberMe(): Promise<void> {
    await this.rememberMeCheckbox.check();
  }

  async submit(): Promise<void> {
    await Promise.all([
      this.page.waitForLoadState('domcontentloaded'),
      this.click(this.loginButton),
    ]);
  }

  async isLoaded(): Promise<boolean> {
    return this.isVisible(this.loginForm);
  }

  async getErrorMessage(): Promise<string> {
    await this.alertMessage.first().waitFor({ state: 'visible' });
    return (await this.alertMessage.first().innerText()).trim();
  }

  async expectLoginPageVisible(): Promise<void> {
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }

  /** True when the browser blocked submission with HTML5 constraint validation. */
  async isEmailFieldInvalid(): Promise<boolean> {
    return this.emailInput.evaluate((el: HTMLInputElement) => !el.validity.valid);
  }

  async getEmailValidationMessage(): Promise<string> {
    return this.emailInput.evaluate((el: HTMLInputElement) => el.validationMessage);
  }
}
