@tabs
Feature: Tabs
  A Bulma tab is an item of a .tabs list; the page's own script moves is-active to the clicked one
  and shows its panel.

  Background:
    Given I am on "/tabs.html"

  @critical
  Scenario: Each tab shows its panel
    Then the "Tides" tab should be active
    And the "Tides" tab should show "High water at 09:42"
    When I switch to the "Weather" tab
    Then the "Weather" tab should be active
    And the "Tides" tab should not be active
    And the "Weather" tab should show "Forty knots from the south-west."
    And the "Tides" tab should not show "High water"

  Scenario: A tab named without regard to case
    When I switch to the "birds" tab
    Then the "Birds" tab should be active
    And the "Birds" tab should show "Three curlews"
