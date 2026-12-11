// E2E: the admin's full CRUD on projects, qualifications and contact messages.
describe('Admin', () => {
  const stamp = Date.now()
  const projectTitle = `Cypress Project ${stamp}`
  const qualificationTitle = `Cypress Certificate ${stamp}`

  beforeEach(() => {
    cy.signInAsAdmin()
  })

  it('creates, edits and deletes a project', () => {
    cy.navTo('Projects')
    cy.contains('button', '+ Add Project').click()
    cy.get('#project-title').type(projectTitle)
    cy.get('#project-completion').type('2026-12-01').blur()
    cy.get('#project-description').type('Created by an automated Cypress test.')
    cy.contains('button', /^Add Project$/).click()
    cy.contains(`Added “${projectTitle}”.`)
    cy.contains('.project-card', projectTitle).should('contain', 'Completed Dec 2026')
    cy.screenshot('06-admin-project-added')

    cy.contains('.project-card', projectTitle).contains('button', 'Edit').click()
    cy.get('#project-title').should('have.value', projectTitle)
    cy.get('#project-description').clear().type('Edited by an automated Cypress test.')
    cy.contains('button', 'Save Changes').click()
    cy.contains('.project-card', projectTitle).should('contain', 'Edited by an automated Cypress test.')

    cy.contains('.project-card', projectTitle).contains('button', 'Delete').click() // confirm() is accepted automatically
    cy.contains(`Deleted “${projectTitle}”.`)
    cy.contains('.project-card', projectTitle).should('not.exist')
  })

  it('creates, edits and deletes a qualification', () => {
    cy.navTo('Education')
    cy.contains('button', '+ Add Qualification').click()
    cy.get('#qualification-title').type(qualificationTitle)
    cy.get('#qualification-description').type('Added by Cypress.')
    cy.contains('button', /^Add Qualification$/).click()
    cy.contains('.qualification', qualificationTitle)

    cy.contains('.qualification', qualificationTitle).contains('button', 'Edit').click()
    // blur() closes the browser's date picker, which otherwise blocks cy.screenshot() in headless Electron
    cy.get('#qualification-completion').type('2027-06-30').blur()
    cy.contains('button', 'Save Changes').click()
    cy.contains('.qualification', qualificationTitle).should('contain', 'Jun 2027')
    cy.screenshot('07-admin-qualification-edited')

    cy.contains('.qualification', qualificationTitle).contains('button', 'Delete').click()
    cy.contains('.qualification', qualificationTitle).should('not.exist')
  })

  it('edits and deletes a contact message', () => {
    cy.navTo('Messages')
    cy.contains('.message', 'Cypress Visitor').contains('button', 'Edit').click()
    cy.get('.message-edit textarea').clear().type('Edited by the admin in a Cypress test.')
    cy.contains('.message-edit button', 'Save').click()
    cy.contains('Saved the message from Cypress Visitor.')
    cy.contains('.message', 'Edited by the admin in a Cypress test.')
    cy.screenshot('08-admin-message-edited')

    cy.contains('.message', 'Cypress Visitor').contains('button', 'Delete').click()
    cy.contains('Deleted the message from Cypress Visitor.')
    cy.contains('.message', 'Cypress Visitor').should('not.exist')
  })
})
