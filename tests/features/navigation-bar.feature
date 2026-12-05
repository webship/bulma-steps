@navigation-bar
Feature: The navigation bar
  Below 1024 pixels, a Bulma navigation bar hides its menu behind its burger; the page's own
  script toggles is-active on the burger and the menu, and aria-expanded on the burger. From 1024
  pixels up the burger is hidden and the menu always shown.

  Background:
    Given I am on "/navbar.html"

  @critical
  Scenario: At a narrow width the burger shows and hides the menu
    When I set the viewport to the "xs" breakpoint
    Then the navigation bar should show its toggle button
    And the navigation bar should be collapsed
    When I expand the navigation bar
    Then the navigation bar should be expanded
    When I collapse the navigation bar
    Then the navigation bar should be collapsed

  Scenario: At a wide width the menu is always shown
    Then the navigation bar should not show its toggle button
    And the navigation bar should be expanded

  Scenario: Two bars on one page, each by its name
    When I set the viewport to the "xs" breakpoint
    And I expand the "Station tools" navigation bar
    Then the "Station tools" navigation bar should be expanded
    And the "Main navigation" navigation bar should be collapsed
    When we collapse the "Station tools" navigation bar
    Then the "Station tools" navigation bar should be collapsed
