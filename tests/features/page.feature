@page
Feature: The pages of the demo
  Every page of the demo loads Bulma's style sheet of its version, and passes an accessibility
  audit with its components open. The audits run on Bulma 1.0 only: the default colours of 0.9
  (white on its turquoise primary) fail the contrast rule.

  @v1 @critical
  Scenario: A page loads the style sheet of Bulma 1.0
    Given I am on "/index.html"
    Then the page should use the style sheet
    And the page should use the style sheet at version "1.0"
    And the page should use the style sheet at version "1.0.4"

  @v09
  Scenario: A page loads the style sheet of Bulma 0.9
    Given I am on "/index.html"
    Then the page should use the style sheet at version "0.9.4"

  @v1
  Scenario: The home page lists every component page
    Given I am on "/index.html"
    Then I should see "Drop-down menus"
    And I should see "Pagination and breadcrumb"
    And the page should have no serious accessibility violations

  @v1
  Scenario: An open dialog passes an accessibility audit
    Given I am on "/modal.html"
    When I open the "New note" dialog
    Then the page should have no serious accessibility violations
