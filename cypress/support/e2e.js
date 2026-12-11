// Shared Cypress commands, loaded before every spec.

// Signs in through the Sign In page and waits for the role badge in the header.
Cypress.Commands.add('signIn', (email, password) => {
  cy.visit('/signin')
  cy.get('#email').type(email)
  cy.get('#password').type(password, { log: false })
  cy.contains('button', 'Sign In').click()
  cy.get('.role-badge').should('be.visible')
})

// Signs in as the seeded admin account. The credentials come from scripts/e2e.mjs via
// the config's `env` key; Cypress 16 reads sensitive values with cy.env() (never logged).
Cypress.Commands.add('signInAsAdmin', () => {
  cy.env(['adminEmail', 'adminPassword'], { log: false }).then(({ adminEmail, adminPassword }) => {
    cy.signIn(adminEmail, adminPassword)
  })
  cy.get('.role-badge').should('have.text', 'Admin')
})

// Clicks a nav link by its text.
Cypress.Commands.add('navTo', (label) => {
  cy.get('nav').contains('a', label).click()
})
