describe('Login page', () => {
  beforeEach(() => {
    cy.intercept('GET', '/api/auth/me', {
      statusCode: 401,
      body: { success: false, message: 'Not authenticated' }
    });
    cy.visit('/login');
  });

  it('shows the sign-in form and opens the forgot-password dialog', () => {
    cy.contains('h1', 'ReviewPilot').should('be.visible');
    cy.contains('h2', 'Sign in to your account').should('be.visible');
    cy.get('input[name="email"]').should('be.visible');
    cy.get('input[name="password"]').should('be.visible');

    cy.contains('button', 'Forgot password?').click();
    cy.contains('h3', 'Forgot Password').should('be.visible');
    cy.get('#forgot-email').should('be.visible');
  });

  it('displays the API error when sign-in fails', () => {
    cy.intercept('POST', '/api/auth/login', {
      statusCode: 401,
      body: { message: 'Invalid email or password' }
    }).as('login');

    cy.get('input[name="email"]').type('tester@example.com');
    cy.get('input[name="password"]').type('incorrect-password');
    cy.contains('button', 'Sign In').click();

    cy.wait('@login');
    cy.contains('.alert-error', 'Invalid email or password').should('be.visible');
  });
});
