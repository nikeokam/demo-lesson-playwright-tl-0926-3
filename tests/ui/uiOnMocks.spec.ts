import { expect, test } from '@playwright/test'
import { LoginPage } from '../../pom/pages/LoginPage'
import { faker } from '@faker-js/faker/locale/en'
import { OrderPage } from '../../pom/pages/OrderPage'

const beUrl = 'https://backend.tallinn-learning.ee'
const tempJWT =
  'eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJhbmRyZWlrcm0iLCJleHAiOjE3OTU3MzE0NDQsImlhdCI6MTc5NTcxMzQ0NH0 .7 qUZGT9JUahXkTgNzfQ3lJyDNWc4YlTM0drCH9MmmBDs1yS2YrKnw7JQohdE1fPQUrjpU7WHHUcELMrdAfG00Q'
const createdOrderResponse = {
  status: 'OPEN',
  courierId: null,
  customerName: 'test',
  customerPhone: '12341234',
  comment: 'comment',
  id: 212213123,
}

test('TL-22-1 mocked signIn test', async ({ page }) => {
  const loginPage = new LoginPage(page)
  const orderPage = new OrderPage(page)
  await loginPage.open()
  await loginPage.usernameField.fill(faker.lorem.word(10))
  await loginPage.passwordField.fill(faker.lorem.word(10))
  await page.route(`${beUrl}/login/student`, async (route) => {
    await route.fulfill({
      status: 200,
      body: tempJWT,
    })
  })
  await loginPage.signInButton.click()
  await orderPage.statusButton.checkVisible()

})

test('TL-22-2 mocked create order test', async ({ page }) => {
  const loginPage = new LoginPage(page)
  const orderPage = new OrderPage(page)

  await loginPage.open()
  await loginPage.usernameField.fill(faker.lorem.word(10))
  await loginPage.passwordField.fill(faker.lorem.word(10))
  await page.route(`${beUrl}/login/student`, async (route) => {
    await route.fulfill({
      status: 200,
      body: tempJWT,
    })
  })
  await loginPage.signInButton.click()
  await orderPage.statusButton.checkVisible()

  await orderPage.usernameField.fill(faker.lorem.word(10))
  await orderPage.phoneField.fill(faker.lorem.word(10))
  await orderPage.commentField.fill(faker.lorem.word(10))
  await page.route(`${beUrl}/orders**`, async (route) => {
    if (route.request().method() === 'POST') {
      await route.fulfill({
        status: 200,
        body: JSON.stringify(createdOrderResponse),
      })
    } else if (route.request().method() === 'GET') {
    } else {
      await route.abort()
    }
  })
  await orderPage.createOrderBtn.click()
  const innerText = await orderPage.notificationPopupText.innerText()
  expect(innerText.includes(String(createdOrderResponse.id))).toBeTruthy()
})

test('TL-22-3 mocked find order test', async ({ page }) => {
  // добавьте тест заново
})
