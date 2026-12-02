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
const deliveredOrderResponse = {
  status: 'DELIVERED',
  courierId: null,
  customerName: 'test customer',
  customerPhone: '12341234',
  comment: 'delivered order',
  id: 212213124,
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
  await expect(orderPage.trackingCodeText(createdOrderResponse.id)).toBeVisible()
})

test('TL-22-3 mocked find order test', async ({ page }) => {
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
      await route.fulfill({
        status: 200,
        body: JSON.stringify(createdOrderResponse),
      })
    } else {
      await route.abort()
    }
  })
  await orderPage.createOrderBtn.click()
  await expect(orderPage.trackingCodeText(createdOrderResponse.id)).toBeVisible()

  await orderPage.closePopupButton.click()
  await orderPage.statusButton.click()
  await orderPage.statusInput.fill(createdOrderResponse.id)
  await orderPage.trackButton.click()
  await expect(page.locator('.order-details')).toBeVisible()
})

test('TL-22-4 mocked search order returns server error', async ({ page }) => {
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

  await page.route(`${beUrl}/orders**`, async (route) => {
    if (route.request().method() === 'POST') {
      await route.fulfill({
        status: 200,
        body: JSON.stringify(createdOrderResponse),
      })
    } else if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 500,
        body: JSON.stringify(createdOrderResponse),
      })
    } else {
      await route.abort()
    }
  })

  await orderPage.statusButton.click()
  await orderPage.statusInput.fill(faker.string.numeric(9))
  await orderPage.trackButton.click()
  await expect(orderPage.serverErrorText).toBeVisible()
})

test('TL-22-5 mocked create order then search returns server error', async ({ page }) => {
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
      await route.fulfill({
        status: 500,
        body: JSON.stringify(createdOrderResponse),
      })
    } else {
      await route.abort()
    }
  })
  await orderPage.createOrderBtn.click()
  await expect(orderPage.trackingCodeText(createdOrderResponse.id)).toBeVisible()

  await orderPage.closePopupButton.click()
  await orderPage.statusButton.click()
  await orderPage.statusInput.fill(faker.string.numeric(9))
  await orderPage.trackButton.click()
  await expect(orderPage.serverErrorText).toBeVisible()
})

test('TL-22-6 mocked search order with DELIVERED status', async ({ page }) => {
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

  await page.route(`${beUrl}/orders**`, async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 200,
        body: JSON.stringify(deliveredOrderResponse),
      })
    } else {
      await route.abort()
    }
  })

  await orderPage.statusButton.click()
  await orderPage.statusInput.fill(String(deliveredOrderResponse.id))
  await orderPage.trackButton.click()
  const orderDetails = page.locator('.order-details')
  await expect(orderDetails).toBeVisible()
  await expect(orderDetails).toContainText('DELIVERED')
})

test('TL-22-7 mocked search order not found', async ({ page }) => {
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

  await page.route(`${beUrl}/orders**`, async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 404,
        body: JSON.stringify({ message: 'Order not found' }),
      })
    } else {
      await route.abort()
    }
  })

  await orderPage.statusButton.click()
  await orderPage.statusInput.fill(faker.string.numeric(9))
  await orderPage.trackButton.click()

  await expect(orderPage.orderNotFoundText).toBeVisible()
  await expect(orderPage.orderNotFoundText).toContainText('Order not found')
})
