@menus
Feature: Drop-down menus
  A Bulma drop-down menu opens when the page's own script adds is-active to it (and sets
  aria-expanded on its button), or on hover with is-hoverable. A choice closes it and changes the
  page; a click outside it and Escape close it too.

  Background:
    Given I am on "/dropdown.html"

  @critical
  Scenario: A menu opens with its button and closes with it
    When I open the "Tide" drop-down menu
    Then the "Tide" drop-down menu should be shown
    And the "Tide" drop-down menu should show "Slack water"
    When I close the "Tide" drop-down menu
    Then the "Tide" drop-down menu should not be shown

  Scenario: A choice closes the menu and changes the page
    Then "Spring" should be active in the "Tide" drop-down menu
    And "King tide" should be disabled in the "Tide" drop-down menu
    When I choose "Neap" from the "Tide" drop-down menu
    Then I should see "Chosen: Neap"
    And "Neap" should be active in the "Tide" drop-down menu
    And "Spring" should not be active in the "Tide" drop-down menu
    And no drop-down menu should be shown

  Scenario: Escape and a click outside close a menu
    When I open the "Tide" drop-down menu
    And I press Escape in the "Tide" drop-down menu
    Then the "Tide" drop-down menu should not be shown
    When I open the "Tide" dropdown menu
    And I click outside the "Tide" dropdown menu
    Then the "Tide" dropdown menu should not be shown

  Scenario: A menu that opens on hover
    Then the "Birds (on hover)" drop-down menu should not be shown
    When I hover over the "Birds (on hover)" button
    Then the "Birds (on hover)" drop-down menu should be shown
    And the "Birds (on hover)" drop-down menu should show "Heron"

  Scenario: The menu of the navigation bar opens on hover
    Given I am on "/navbar.html"
    When I hover over the "Birds" link
    Then the "Birds" drop-down menu should be shown
    And the "Birds" drop-down menu should show "Curlews"
