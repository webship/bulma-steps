@alerts
Feature: Notifications and messages
  Bulma's notifications and messages are the alerts of a page: of a colour, with a delete button
  or not. The page's own script takes one off the page when its delete button is clicked.

  Background:
    Given I am on "/notification.html"

  @critical
  Scenario: Alerts of each kind, and dismissing one
    Then I should see a success alert "The tide gauge is back online."
    And I should see an error alert "The anemometer has stopped."
    And I should see the info alert "The next survey is on Monday."
    And the alert "The tide gauge is back online." should be dismissible
    And the alert "The next survey is on Monday." should not be dismissible
    When I dismiss the alert "The tide gauge is back online."
    Then I should not see the alert "The tide gauge is back online."

  Scenario: A message with a header is dismissed with the delete button of its header
    Then I should see the warning alert "Storm warning"
    And the alert "A gale is expected tonight" should be dismissible
    When I dismiss the alert "Storm warning"
    Then I should not see the warning alert "A gale is expected tonight"
