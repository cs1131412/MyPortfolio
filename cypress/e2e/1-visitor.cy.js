// E2E: what a visitor (not signed in) can do.
describe('Visitor', () => {
  it('browses the portfolio pages', () => {
    cy.visit('/')
    cy.contains('h1', "Hi, I'm Colby Smith")
    cy.screenshot('01-home')

    cy.navTo('About')
    cy.contains('h1', 'About Me')
    cy.get('img.about-photo').should('be.visible').and(($img) => expect($img[0].naturalWidth).to.be.greaterThan(0))

    cy.navTo('Services')
    cy.contains('h1', 'Services')
    cy.get('.service-card').should('have.length.at.least', 3)
  })

  it('sees projects and qualifications loaded from the database, with no edit controls', () => {
    cy.visit('/projects')
    cy.contains('.project-card h2', 'Interactive Power BI Dashboards')
    cy.get('.project-card').should('have.length', 4)
    cy.contains('button', '+ Add Project').should('not.exist')
    cy.contains('button', 'Edit').should('not.exist')
    cy.screenshot('02-projects-visitor')

    cy.navTo('Education')
    cy.contains('.qualification h2', 'Ontario College Advanced Diploma')
    cy.contains('button', '+ Add Qualification').should('not.exist')
  })

  it('validates and sends the contact form', () => {
    cy.visit('/contact')
    cy.contains('button', 'Send Message').click()
    cy.contains('Please enter your first name.')
    cy.contains('Please enter a message.')

    cy.get('#firstName').type('Cypress')
    cy.get('#lastName').type('Visitor')
    cy.get('#email').type('cypress.visitor@example.com')
    cy.get('#contactNumber').type('416-555-0100')
    cy.get('#message').type('Hello from an automated end-to-end test!')
    cy.screenshot('03-contact-form')
    cy.contains('button', 'Send Message').click()

    cy.location('pathname').should('eq', '/')
    cy.contains('Thanks, Cypress!')
  })

  it('is sent to Sign In when opening the Messages page', () => {
    cy.visit('/messages')
    cy.location('pathname').should('eq', '/signin')
    cy.contains('Please sign in to continue.')
  })

  it('gets a "Page not found" page for unknown URLs', () => {
    cy.visit('/no-such-page')
    cy.contains('h1', 'Page not found')
  })
})
