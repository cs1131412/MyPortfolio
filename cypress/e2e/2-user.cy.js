// E2E: signing up as a regular user, who can view everything but change nothing.
describe('Signed-up user (view only)', () => {
  const email = `cypress.user.${Date.now()}@example.com`
  const password = 'user-pass-123'

  it('validates and completes the Sign Up form', () => {
    cy.visit('/')
    cy.get('header').contains('a', 'Sign Up').click()
    cy.contains('button', 'Sign Up').click()
    cy.contains('Please enter your name.')
    cy.contains('Password must be at least 6 characters.')

    cy.get('#name').type('Cypress User')
    cy.get('#email').type(email)
    cy.get('#password').type(password)
    cy.get('#confirmPassword').type('mismatch')
    cy.contains('button', 'Sign Up').click()
    cy.contains('Passwords do not match.')

    cy.get('#confirmPassword').clear().type(password)
    cy.contains('button', 'Sign Up').click()
    cy.contains('Welcome, Cypress User!')
    cy.get('.role-badge').should('have.text', 'User')
    cy.screenshot('04-signed-up-user')
  })

  it('rejects a duplicate email', () => {
    cy.visit('/signup')
    cy.get('#name').type('Duplicate')
    cy.get('#email').type(email)
    cy.get('#password').type(password)
    cy.get('#confirmPassword').type(password)
    cy.contains('button', 'Sign Up').click()
    cy.get('[role=alert]').should('contain', 'Email already exists')
  })

  it('can view, but not change, projects, qualifications and messages', () => {
    cy.signIn(email, password)

    cy.navTo('Projects')
    cy.get('.project-card').should('have.length.at.least', 4)
    cy.contains('button', '+ Add Project').should('not.exist')
    cy.contains('button', 'Delete').should('not.exist')

    cy.navTo('Education')
    cy.get('.qualification').should('have.length.at.least', 2)
    cy.contains('button', 'Edit').should('not.exist')

    cy.navTo('Messages')
    cy.contains('Hello from an automated end-to-end test!')
    cy.contains('only the admin can change them')
    cy.contains('button', 'Delete').should('not.exist')
    cy.screenshot('05-user-messages-read-only')
  })

  it('signs out', () => {
    cy.signIn(email, password)
    cy.contains('button', 'Sign Out').click()
    cy.contains("You've been signed out.")
    cy.get('header').contains('a', 'Sign In').should('be.visible')
  })

  it('shows an error for a wrong password', () => {
    cy.visit('/signin')
    cy.get('#email').type(email)
    cy.get('#password').type('wrong-password')
    cy.contains('button', 'Sign In').click()
    cy.get('[role=alert]').should('contain', "Email and password don't match.")
  })
})
