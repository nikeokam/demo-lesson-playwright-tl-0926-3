import { Locator, Page } from '@playwright/test'
import { Button } from '../atoms/Button'
import { Input } from '../atoms/Input'

export class OrderPage {
  readonly page: Page
  readonly statusButton: Button
  readonly usernameField: Input
  readonly phoneField: Input
  readonly commentField: Input
  readonly createOrderBtn: Button
  readonly notificationPopupText: Locator;
  readonly statusInput: Input;
  readonly closePopupButton: Button;
  readonly trackButton: Button;
  readonly serverErrorText: Locator;
  readonly orderNotFoundText: Locator;

  constructor(page: Page) {
    this.page = page
    this.statusButton = new Button(page, 'openStatusPopup-button')//page.getByTestId('openStatusPopup-button')
    this.usernameField = new Input(page, 'username-input')
    this.phoneField = new Input(page, 'phone-input')
    this.commentField = new Input(page, 'comment-input')
    this.createOrderBtn = new Button(page, 'createOrder-button')
    this.notificationPopupText = this.page.locator('span.notification-popup__text')
    this.statusInput = new Input(page, 'searchOrder-input')
    this.closePopupButton = new Button(page, 'orderSuccessfullyCreated-popup-close-button')
    this.trackButton = new Button(page, 'searchOrder-submitButton')
    this.serverErrorText = this.page.locator('[data-name="serverError-title"]')
    this.orderNotFoundText = this.page.getByTestId('orderNotFound-title')
  }

  async getOrderId(): Promise<number> {
    return Number((await (this.notificationPopupText.innerText())).split(':')[1].trim())
  }

  trackingCodeText(orderId: number): Locator {
    return this.page.getByText(`Tracking code: ${orderId}`, { exact: true })
  }
}
