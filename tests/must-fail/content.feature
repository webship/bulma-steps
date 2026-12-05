@must-fail
Feature: Assertions on forms, pagination, breadcrumbs and the page that must fail
  Each scenario asserts something that is not true on the demo site, at its last step.

  Scenario: An invalid field is not shown as valid
    Fails with: Expected the "Email" field to be shown as valid, but it is shown as invalid.
    Given I am on "/form.html"
    Then the "Email" field should be shown as valid

  Scenario: A field with neither state
    Fails with: Expected the "Tide height" field to be shown as invalid, but it is shown as neither valid nor invalid.
    Given I am on "/form.html"
    Then the "Tide height" field should be shown as invalid

  Scenario: A message the field does not show
    Fails with: Expected the "Email" field to show the message "This name is free.", but it shows another.
    Given I am on "/form.html"
    Then the "Email" field should show the message "This name is free."

  Scenario: Another count of invalid fields
    Fails with: Expected 2 fields to be shown as invalid, but 1 is.
    Given I am on "/form.html"
    Then 2 fields should be shown as invalid

  Scenario: A field that does not exist
    Fails with: Expected a field labelled "Country" on the page, but there is none.
    Given I am on "/form.html"
    Then the "Country" field should be shown as valid

  Scenario: A file name before a file is chosen
    Fails with: Expected the "Survey report" file field to show the file name "winter-survey.pdf", but it shows "No file chosen".
    Given I am on "/form.html"
    Then the "Survey report" file field should show the file name "winter-survey.pdf"

  Scenario: Another current page
    Fails with: Expected the current page of the pagination to be "2", but it is "1".
    Given I am on "/pagination.html"
    Then the current page of the pagination should be "2"

  Scenario: A link of the pagination that can be followed
    Fails with: Expected the "Next" link of the pagination to be disabled, but it is not disabled.
    Given I am on "/pagination.html"
    Then the "Next" link of the pagination should be disabled

  Scenario: Another trail
    Fails with: Expected the breadcrumb to read "Station > Winter", but it reads "Station > Notes > Winter".
    Given I am on "/pagination.html"
    Then the breadcrumb should read "Station > Winter"

  @v1
  Scenario: Another version of the style sheet
    Fails with: Expected the page to use Bulma's style sheet at version "0.9", but it uses "1.0.4".
    Given I am on "/index.html"
    Then the page should use the style sheet at version "0.9"

  @v09
  Scenario: Another version of the style sheet on the 0.9 pages
    Fails with: Expected the page to use Bulma's style sheet at version "1.0", but it uses "0.9.4".
    Given I am on "/index.html"
    Then the page should use the style sheet at version "1.0"

  @v1
  Scenario: A style sheet whose banner was stripped
    Fails with: /css/bulma-no-banner.min.css was stripped, so its version cannot be read.
    Given I am on "/no-banner.html"
    Then the page should use the style sheet at version "1.0"
