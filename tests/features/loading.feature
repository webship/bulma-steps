@loading
Feature: Loading
  A button with Bulma's is-loading while the page works, and a progress bar that fills.

  @critical
  Scenario: An upload shows a spinner and fills the progress bar
    Given I am on "/loading.html"
    Then I should not see a loading spinner
    And the "Upload" progress bar should be at 0%
    When I press "Upload the readings"
    Then I should see a loading spinner
    And the "Upload" progress bar should reach 100%
    When I wait for the loading spinner to disappear
    Then I should not see a loading spinner
