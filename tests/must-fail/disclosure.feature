@must-fail
Feature: Assertions on the navigation bar and tabs that must fail
  Each scenario asserts something that is not true on the demo site, at its last step.

  Scenario: A navigation bar that does not exist
    Fails with: Expected a navigation bar "Footer" on the page, but there is none.
    Given I am on "/navbar.html"
    Then the "Footer" navigation bar should be expanded

  Scenario: The burger at a wide width
    Fails with: Could not expand the navigation bar: its toggle button is hidden
    Given I am on "/navbar.html"
    When I expand the navigation bar

  Scenario: A collapsed bar is not expanded
    Fails with: Expected the navigation bar to be expanded, but its menu is hidden
    Given I am on "/navbar.html"
    When I set the viewport to the "xs" breakpoint
    Then the navigation bar should be expanded

  Scenario: The toggle button is hidden at a wide width
    Fails with: Expected the navigation bar to show its toggle button, but its menu is shown, its burger is hidden
    Given I am on "/navbar.html"
    Then the navigation bar should show its toggle button

  Scenario: A tab that does not exist
    Fails with: Expected a tab "Fish" on the page, but there is none.
    Given I am on "/tabs.html"
    When I switch to the "Fish" tab

  Scenario: A tab that is not active
    Fails with: Expected the "Weather" tab to be active, but it is not active.
    Given I am on "/tabs.html"
    Then the "Weather" tab should be active

  Scenario: A text a hidden panel holds
    Fails with: Expected the panel of the "Weather" tab to show "Forty knots", but its panel is hidden.
    Given I am on "/tabs.html"
    Then the "Weather" tab should show "Forty knots"
