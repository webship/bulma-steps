@validation
Feature: Form fields
  Bulma draws a valid field with is-success and an invalid one with is-danger, with a help line
  under it; a file input shows the chosen file's name when the page's own script writes it.

  Background:
    Given I am on "/form.html"

  @critical
  Scenario: Valid and invalid fields with their messages
    Then the "Observer" field should be shown as valid
    And the "Observer" field should show the message "This name is free."
    And the "Email" field should be shown as invalid
    And the "Email" field should show the message "This email is not valid."
    And 1 field should be shown as invalid

  Scenario: The file input shows the name of the chosen file
    Then the "Survey report" file field should show the file name "No file chosen"
    When I attach the file "winter-survey.pdf" to "#report"
    Then the "Survey report" file field should show the file name "winter-survey.pdf"
